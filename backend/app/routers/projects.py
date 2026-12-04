"""
Projects Router

Handles project management - converting ideas into actionable projects.

Main features:
- Create projects from approved ideas
- Track project progress and milestones
- Manage project team assignments
- Monitor budget and resources
"""

from datetime import date, datetime
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth import get_current_active_user, get_current_user
from app.database import get_db
from app.models import Idea, Project, Team, TeamMember, User
from app.schemas import (
    MilestoneCreate,
    MilestoneResponse,
    MilestoneUpdate,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
)

router = APIRouter()


# ==================== CRUD Operations ====================

@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Создание нового проекта из идеи.
    
    Требования:
    - Идея должна существовать
    - Идея должна иметь статус 'approved' (или текущий пользователь = автор)
    - Пользователь должен быть автором идеи или админом
    """
    # Проверяем идею
    idea = db.query(Idea).filter(Idea.id == project_data.idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Проверяем права доступа
    if idea.author_id != current_user.id and current_user.role != "admin":
        if idea.status != "approved":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only approved ideas can be converted to projects"
            )
    
    # Проверяем, нет ли уже проекта для этой идеи
    existing_project = db.query(Project).filter(Project.idea_id == project_data.idea_id).first()
    if existing_project:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project already exists for this idea"
        )
    
    # Если указана команда, проверяем её существование
    if project_data.team_id:
        team = db.query(Team).filter(Team.id == project_data.team_id).first()
        if not team:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found"
            )
        
        # Проверяем, что пользователь - член команды
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project_data.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership and current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not a member of this team"
            )
    
    # Создаём проект
    new_project = Project(
        title=project_data.title or idea.title,
        description=project_data.description or idea.description,
        idea_id=project_data.idea_id,
        team_id=project_data.team_id,
        owner_id=current_user.id,
        status="planning",  # Начальный статус
        start_date=project_data.start_date,
        end_date=project_data.end_date,
        resources=project_data.resources or {},
        milestones=project_data.milestones or [],
        progress=0,
    )
    
    db.add(new_project)
    
    # Обновляем статус идеи
    if idea.status == "approved":
        idea.status = "implemented"
    
    db.commit()
    db.refresh(new_project)
    
    return new_project


@router.get("", response_model=List[ProjectResponse])
async def get_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    team_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение списка проектов.
    
    Фильтры:
    - status: planning, active, on_hold, completed, cancelled
    - team_id: фильтр по команде
    """
    query = db.query(Project)
    
    # Фильтрация по статусу
    if status:
        query = query.filter(Project.status == status)
    
    # Фильтрация по команде
    if team_id:
        query = query.filter(Project.team_id == team_id)
        
        # Проверяем доступ к команде
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership and current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to this team's projects"
            )
    else:
        # Показываем только проекты команд пользователя или публичные
        user_teams = db.query(TeamMember.team_id).filter(
            TeamMember.user_id == current_user.id
        ).all()
        team_ids = [t[0] for t in user_teams]
        
        if current_user.role != "admin":
            query = query.filter(
                (Project.team_id.in_(team_ids)) | (Project.team_id.is_(None))
            )
    
    projects = query.order_by(
        Project.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение детальной информации о проекте.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем доступ
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership and current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление проекта.
    
    Требуется роль admin или owner в команде проекта.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["admin", "owner"]:
            if current_user.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Admin or Owner role required"
                )
    
    # Обновляем только переданные поля
    update_data = project_data.dict(exclude_unset=True)
    
    for field, value in update_data.items():
        if hasattr(project, field):
            setattr(project, field, value)
    
    db.commit()
    db.refresh(project)
    
    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление проекта.
    
    Требуется роль admin или owner команды.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["admin", "owner"]:
            if current_user.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Admin or Owner role required"
                )
    
    # Обновляем связанную идею
    if project.idea_id:
        idea = db.query(Idea).filter(Idea.id == project.idea_id).first()
        if idea and idea.status == "implemented":
            idea.status = "approved"  # Возвращаем статус
    
    db.delete(project)
    db.commit()


# ==================== Milestones Management ====================

@router.post("/{project_id}/milestones", response_model=MilestoneResponse, status_code=status.HTTP_201_CREATED)
async def add_milestone(
    project_id: int,
    milestone_data: MilestoneCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Добавление milestone к проекту.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    # Добавляем milestone
    milestones = project.milestones or []
    new_milestone = {
        "id": len(milestones) + 1,
        "title": milestone_data.title,
        "description": milestone_data.description,
        "due_date": milestone_data.due_date.isoformat() if milestone_data.due_date else None,
        "completed": False,
        "completed_at": None,
        "created_at": datetime.utcnow().isoformat(),
    }
    
    milestones.append(new_milestone)
    project.milestones = milestones
    
    db.commit()
    db.refresh(project)
    
    return new_milestone


@router.get("/{project_id}/milestones")
async def get_milestones(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение списка milestones проекта.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем доступ
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership and current_user.role != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    return project.milestones or []


@router.put("/{project_id}/milestones/{milestone_id}", response_model=MilestoneResponse)
async def update_milestone(
    project_id: int,
    milestone_id: int,
    milestone_data: MilestoneUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление milestone.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    # Находим и обновляем milestone
    milestones = project.milestones or []
    milestone_found = False
    
    for milestone in milestones:
        if milestone.get("id") == milestone_id:
            milestone_found = True
            update_data = milestone_data.dict(exclude_unset=True)
            
            for field, value in update_data.items():
                if field == "due_date" and value:
                    milestone[field] = value.isoformat()
                elif field == "completed" and value and not milestone.get("completed"):
                    milestone[field] = value
                    milestone["completed_at"] = datetime.utcnow().isoformat()
                else:
                    milestone[field] = value
            break
    
    if not milestone_found:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found"
        )
    
    project.milestones = milestones
    
    # Пересчитываем прогресс проекта
    completed_count = sum(1 for m in milestones if m.get("completed"))
    total_count = len(milestones)
    project.progress = int((completed_count / total_count) * 100) if total_count > 0 else 0
    
    db.commit()
    db.refresh(project)
    
    # Возвращаем обновлённый milestone
    for milestone in milestones:
        if milestone.get("id") == milestone_id:
            return milestone


@router.delete("/{project_id}/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_milestone(
    project_id: int,
    milestone_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление milestone.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["admin", "owner"]:
            if current_user.role != "admin":
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied"
                )
    
    # Удаляем milestone
    milestones = project.milestones or []
    project.milestones = [m for m in milestones if m.get("id") != milestone_id]
    
    # Пересчитываем прогресс
    remaining_milestones = project.milestones
    if remaining_milestones:
        completed_count = sum(1 for m in remaining_milestones if m.get("completed"))
        total_count = len(remaining_milestones)
        project.progress = int((completed_count / total_count) * 100)
    else:
        project.progress = 0
    
    db.commit()


# ==================== Progress Tracking ====================

@router.put("/{project_id}/progress")
async def update_progress(
    project_id: int,
    progress: int = Query(..., ge=0, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление прогресса проекта (0-100%).
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Проверяем права доступа
    if project.team_id:
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == project.team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    project.progress = progress
    
    # Автоматически обновляем статус
    if progress == 100 and project.status != "completed":
        project.status = "completed"
    elif progress > 0 and project.status == "planning":
        project.status = "active"
    
    db.commit()
    db.refresh(project)
    
    return {
        "message": "Progress updated",
        "progress": project.progress,
        "status": project.status
    }