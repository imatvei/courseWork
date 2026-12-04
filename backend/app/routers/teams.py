"""
Teams Router

Handles team management - creating teams, managing members, and permissions.

Main features:
- Create and manage teams
- Add/remove team members
- Role-based access control (owner, admin, member)
- Team membership tracking
"""

from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth import get_current_active_user, get_current_user
from app.database import get_db
from app.models import Team, TeamMember, User
from app.schemas import (
    TeamCreate,
    TeamMemberAdd,
    TeamMemberResponse,
    TeamResponse,
    TeamUpdate,
)

router = APIRouter()

# Допустимые роли в команде
VALID_ROLES = ["owner", "admin", "member"]


# ==================== Team CRUD ====================

@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    team_data: TeamCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Создание новой команды.
    
    Создатель автоматически становится владельцем (owner) команды.
    """
    # Создаём команду
    new_team = Team(
        name=team_data.name,
        description=team_data.description,
        is_public=team_data.is_public,
    )
    
    db.add(new_team)
    db.commit()
    db.refresh(new_team)
    
    # Добавляем создателя как владельца команды
    owner = TeamMember(
        team_id=new_team.id,
        user_id=current_user.id,
        role="owner"
    )
    db.add(owner)
    db.commit()
    
    return new_team


@router.get("", response_model=List[TeamResponse])
async def get_teams(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение списка команд.
    
    Обычные пользователи видят только свои команды.
    Администраторы видят все команды.
    """
    if current_user.role == "admin":
        # Админы видят все команды
        teams = db.query(Team).offset(skip).limit(limit).all()
    else:
        # Обычные пользователи видят только свои команды
        memberships = db.query(TeamMember).filter(
            TeamMember.user_id == current_user.id
        ).all()
        
        team_ids = [m.team_id for m in memberships]
        
        if not team_ids:
            return []
        
        teams = (
            db.query(Team)
            .filter(Team.id.in_(team_ids))
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    return teams


@router.get("/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение детальной информации о команде.
    
    Доступно только членам команды или администраторам.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем доступ
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not a member of this team"
            )
    
    return team


@router.put("/{team_id}", response_model=TeamResponse)
async def update_team(
    team_id: int,
    team_data: TeamUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление информации о команде.
    
    Доступно только владельцу или администраторам команды.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем права
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["owner", "admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team owner or admin can update team info"
            )
    
    # Обновляем только переданные поля
    update_data = team_data.dict(exclude_unset=True)
    
    for field, value in update_data.items():
        if hasattr(team, field):
            setattr(team, field, value)
    
    db.commit()
    db.refresh(team)
    
    return team


@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление команды.
    
    Доступно только владельцу команды или системным администраторам.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем права
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role != "owner":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team owner can delete the team"
            )
    
    # Удаляем всех участников
    db.query(TeamMember).filter(TeamMember.team_id == team_id).delete()
    
    # Удаляем команду
    db.delete(team)
    db.commit()


# ==================== Team Members Management ====================

@router.get("/{team_id}/members", response_model=List[TeamMemberResponse])
async def get_team_members(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение списка участников команды.
    
    Доступно только членам команды или администраторам.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем доступ
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    # Получаем участников с информацией о пользователях
    members = db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).all()
    
    return members


@router.post("/{team_id}/members", status_code=status.HTTP_201_CREATED)
async def add_team_member(
    team_id: int,
    member_data: TeamMemberAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Добавление участника в команду.
    
    Доступно только владельцу или администраторам команды.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем права
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["owner", "admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team owners/admins can add members"
            )
    
    # Валидация роли
    if member_data.role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Must be one of: {', '.join(VALID_ROLES)}"
        )
    
    # Нельзя назначать владельца
    if member_data.role == "owner":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot assign owner role. Team can have only one owner"
        )
    
    # Находим пользователя по id или email
    if member_data.user_id is not None:
        user = db.query(User).filter(User.id == member_data.user_id).first()
    elif member_data.email is not None:
        user = db.query(User).filter(User.email == member_data.email).first()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either user_id or email must be provided"
        )
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Проверяем, не является ли уже членом
    existing = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == user.id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a team member"
        )
    
    # Добавляем участника
    new_member = TeamMember(
        team_id=team_id,
        user_id=user.id,
        role=member_data.role or "member"
    )
    db.add(new_member)
    db.commit()
    db.refresh(new_member)
    
    return {
        "message": "Member added successfully",
        "member": new_member
    }


@router.put("/{team_id}/members/{user_id}/role")
async def update_member_role(
    team_id: int,
    user_id: int,
    role: str = Query(..., pattern="^(admin|member)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Изменение роли участника команды.
    
    Доступно только владельцу команды.
    Нельзя изменить роль владельца.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем права (только owner)
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role != "owner":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team owner can change member roles"
            )
    
    # Находим участника
    target_member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == user_id
    ).first()
    
    if not target_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member not found"
        )
    
    # Нельзя изменить роль владельца
    if target_member.role == "owner":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change owner role"
        )
    
    # Обновляем роль
    target_member.role = role
    db.commit()
    
    return {
        "message": "Member role updated",
        "user_id": user_id,
        "new_role": role
    }


@router.delete("/{team_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_team_member(
    team_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление участника из команды.
    
    Доступно:
    - Владельцу или администратору команды (для удаления других)
    - Самому участнику (для выхода из команды)
    
    Нельзя удалить владельца команды.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Находим участника для удаления
    target_member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == user_id
    ).first()
    
    if not target_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member not found"
        )
    
    # Нельзя удалить владельца
    if target_member.role == "owner":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot remove team owner. Transfer ownership first or delete the team"
        )
    
    # Проверяем права
    is_self_removal = user_id == current_user.id
    
    if not is_self_removal and current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership or membership.role not in ["owner", "admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only team owners/admins can remove members"
            )
    
    # Удаляем участника
    db.delete(target_member)
    db.commit()


@router.post("/{team_id}/join", status_code=status.HTTP_200_OK)
async def join_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Вступление в публичную команду.

    Повторное вступление невозможно; в закрытые команды вступать нельзя.
    """
    team = db.query(Team).filter(Team.id == team_id).first()

    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )

    if not team.is_public:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This team is private"
        )

    existing = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are already a member of this team"
        )

    member = TeamMember(team_id=team_id, user_id=current_user.id, role="member")
    db.add(member)
    db.commit()

    return {"message": "Successfully joined the team", "team_id": team_id}


@router.post("/{team_id}/leave", status_code=status.HTTP_200_OK)
async def leave_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Выход из команды (самостоятельно).
    
    Владелец не может покинуть команду (нужно сначала передать права).
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    membership = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == current_user.id
    ).first()
    
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="You are not a member of this team"
        )
    
    if membership.role == "owner":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Owner cannot leave the team. Transfer ownership first or delete the team"
        )
    
    db.delete(membership)
    db.commit()
    
    return {"message": "Successfully left the team"}


# ==================== Team Statistics ====================

@router.get("/{team_id}/stats")
async def get_team_stats(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение статистики команды.
    
    Доступно только членам команды или администраторам.
    """
    team = db.query(Team).filter(Team.id == team_id).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Проверяем доступ
    if current_user.role != "admin":
        membership = db.query(TeamMember).filter(
            TeamMember.team_id == team_id,
            TeamMember.user_id == current_user.id
        ).first()
        
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
    
    # Подсчитываем статистику
    members = db.query(TeamMember).filter(TeamMember.team_id == team_id).all()
    
    stats = {
        "team_id": team_id,
        "team_name": team.name,
        "total_members": len(members),
        "members_by_role": {
            "owner": sum(1 for m in members if m.role == "owner"),
            "admin": sum(1 for m in members if m.role == "admin"),
            "member": sum(1 for m in members if m.role == "member"),
        },
        "created_at": team.created_at,
    }
    
    return stats