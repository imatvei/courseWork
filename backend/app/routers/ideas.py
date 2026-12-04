"""
Ideas Router

Handles idea management, voting, and commenting.

Main features:
- CRUD operations for ideas
- Voting system (upvote/downvote)
- Commenting system
- Filtering and sorting
"""

from datetime import datetime
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, or_
from sqlalchemy.orm import Session

from app.auth import get_current_active_user, get_current_user
from app.database import get_db
from app.models import Comment, Idea, User, Vote
from app.schemas import (
    CommentCreate,
    CommentResponse,
    CommentUpdate,
    IdeaCreate,
    IdeaResponse,
    IdeaUpdate,
    VoteCreate,
)

router = APIRouter()


# ==================== CRUD Operations ====================

@router.post("", response_model=IdeaResponse, status_code=status.HTTP_201_CREATED)
async def create_idea(
    idea_data: IdeaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Создание новой идеи.
    
    - **title**: Название идеи (обязательно)
    - **description**: Описание идеи (обязательно)
    - **category**: Категория (technology, business, social, education, other)
    - **tags**: Список тегов (опционально)
    - **status**: Статус (по умолчанию 'submitted')
    """
    # Создаём новую идею
    new_idea = Idea(
        title=idea_data.title,
        description=idea_data.description,
        category=idea_data.category,
        status="submitted",  # По умолчанию
        author_id=current_user.id,
        tags=idea_data.tags if idea_data.tags else [],
        published_at=datetime.utcnow(),
    )
    
    db.add(new_idea)
    db.commit()
    db.refresh(new_idea)
    
    return new_idea


@router.get("", response_model=List[IdeaResponse])
async def get_ideas(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = Query("created_at", regex="^(created_at|votes_count|views_count)$"),
    order: str = Query("desc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение списка всех идей с фильтрацией и пагинацией.
    
    **Фильтры:**
    - category: technology, business, social, education, other
    - status: draft, submitted, under_review, approved, rejected, archived
    - search: поиск по названию и описанию
    
    **Сортировка:**
    - created_at: по дате создания
    - votes_count: по количеству голосов
    - views_count: по просмотрам
    """
    query = db.query(Idea)
    
    # Фильтрация по категории
    if category:
        query = query.filter(Idea.category == category)
    
    # Фильтрация по статусу
    if status:
        query = query.filter(Idea.status == status)
    else:
        # По умолчанию показываем только опубликованные
        query = query.filter(Idea.status.in_(["submitted", "under_review", "approved"]))
    
    # Поиск по тексту
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Idea.title.ilike(search_term),
                Idea.description.ilike(search_term)
            )
        )
    
    # Сортировка
    if order == "desc":
        query = query.order_by(desc(getattr(Idea, sort_by)))
    else:
        query = query.order_by(getattr(Idea, sort_by))
    
    # Пагинация
    ideas = query.offset(skip).limit(limit).all()
    
    return ideas


@router.get("/{idea_id}", response_model=IdeaResponse)
async def get_idea(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение детальной информации об идее.
    
    Увеличивает счётчик просмотров.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Увеличиваем счётчик просмотров
    idea.views_count += 1
    db.commit()
    db.refresh(idea)
    
    return idea


@router.put("/{idea_id}", response_model=IdeaResponse)
async def update_idea(
    idea_id: int,
    idea_data: IdeaUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление идеи.
    
    Только автор идеи может её обновить.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Проверяем права доступа
    if idea.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this idea"
        )
    
    # Обновляем только переданные поля
    update_data = idea_data.dict(exclude_unset=True)
    
    for field, value in update_data.items():
        if hasattr(idea, field):
            setattr(idea, field, value)
    
    db.commit()
    db.refresh(idea)
    
    return idea


@router.delete("/{idea_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_idea(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление идеи.
    
    Только автор или администратор могут удалить идею.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Проверяем права доступа
    if idea.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this idea"
        )
    
    db.delete(idea)
    db.commit()


# ==================== Voting System ====================

@router.post("/{idea_id}/vote", status_code=status.HTTP_200_OK)
async def vote_on_idea(
    idea_id: int,
    vote_data: VoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Голосование за идею (upvote/downvote).
    
    - **vote_type**: "upvote" или "downvote"
    
    Если пользователь уже голосовал, его голос будет обновлён.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Проверяем существующий голос
    existing_vote = db.query(Vote).filter(
        Vote.idea_id == idea_id,
        Vote.user_id == current_user.id
    ).first()
    
    if existing_vote:
        # Обновляем существующий голос
        old_vote_type = existing_vote.vote_type
        existing_vote.vote_type = vote_data.vote_type
        
        # Пересчитываем счётчики
        if old_vote_type == "upvote" and vote_data.vote_type == "downvote":
            idea.votes_count -= 2  # -1 upvote, +1 downvote = -2
        elif old_vote_type == "downvote" and vote_data.vote_type == "upvote":
            idea.votes_count += 2  # -1 downvote, +1 upvote = +2
        
        message = "Vote updated"
    else:
        # Создаём новый голос
        new_vote = Vote(
            idea_id=idea_id,
            user_id=current_user.id,
            vote_type=vote_data.vote_type
        )
        db.add(new_vote)
        
        # Обновляем счётчик
        if vote_data.vote_type == "upvote":
            idea.votes_count += 1
        else:
            idea.votes_count -= 1
        
        message = "Vote added"
    
    db.commit()
    db.refresh(idea)
    
    return {
        "message": message,
        "votes_count": idea.votes_count
    }


@router.delete("/{idea_id}/vote", status_code=status.HTTP_200_OK)
async def remove_vote(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Удаление своего голоса с идеи.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    vote = db.query(Vote).filter(
        Vote.idea_id == idea_id,
        Vote.user_id == current_user.id
    ).first()
    
    if not vote:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vote not found"
        )
    
    # Обновляем счётчик
    if vote.vote_type == "upvote":
        idea.votes_count -= 1
    else:
        idea.votes_count += 1
    
    db.delete(vote)
    db.commit()
    db.refresh(idea)
    
    return {
        "message": "Vote removed",
        "votes_count": idea.votes_count
    }


@router.get("/{idea_id}/votes")
async def get_votes(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение статистики голосов по идее.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    votes = db.query(Vote).filter(Vote.idea_id == idea_id).all()
    
    upvotes = sum(1 for v in votes if v.vote_type == "upvote")
    downvotes = sum(1 for v in votes if v.vote_type == "downvote")
    
    # Проверяем, голосовал ли текущий пользователь
    user_vote = db.query(Vote).filter(
        Vote.idea_id == idea_id,
        Vote.user_id == current_user.id
    ).first()
    
    return {
        "total_votes": len(votes),
        "upvotes": upvotes,
        "downvotes": downvotes,
        "score": idea.votes_count,
        "user_vote": user_vote.vote_type if user_vote else None
    }


# ==================== Comments System ====================

@router.post("/{idea_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def add_comment(
    idea_id: int,
    comment_data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Добавление комментария к идее.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    # Создаём комментарий
    new_comment = Comment(
        idea_id=idea_id,
        user_id=current_user.id,
        text=comment_data.text
    )
    
    db.add(new_comment)
    
    # Обновляем счётчик комментариев
    idea.comments_count += 1
    
    db.commit()
    db.refresh(new_comment)
    
    return new_comment


@router.get("/{idea_id}/comments", response_model=List[CommentResponse])
async def get_comments(
    idea_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение комментариев к идее с пагинацией.
    """
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found"
        )
    
    comments = db.query(Comment).filter(
        Comment.idea_id == idea_id
    ).order_by(
        Comment.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    return comments


@router.put("/comments/{comment_id}", response_model=CommentResponse)
async def update_comment(
    comment_id: int,
    comment_data: CommentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Обновление комментария.
    
    Только автор комментария может его обновить.
    """
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # Проверяем права доступа
    if comment.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this comment"
        )
    
    comment.text = comment_data.text
    comment.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(comment)
    
    return comment


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> None:
    """
    Удаление комментария.
    
    Только автор комментария или администратор могут удалить комментарий.
    """
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # Проверяем права доступа
    if comment.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this comment"
        )
    
    # Обновляем счётчик комментариев
    idea = db.query(Idea).filter(Idea.id == comment.idea_id).first()
    if idea:
        idea.comments_count -= 1
    
    db.delete(comment)
    db.commit()


# ==================== User Ideas ====================

@router.get("/user/my-ideas", response_model=List[IdeaResponse])
async def get_my_ideas(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """
    Получение всех идей текущего пользователя.
    """
    query = db.query(Idea).filter(Idea.author_id == current_user.id)
    
    if status:
        query = query.filter(Idea.status == status)
    
    ideas = query.order_by(
        Idea.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    return ideas


@router.get("/user/{user_id}/ideas", response_model=List[IdeaResponse])
async def get_user_ideas(
    user_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Получение публичных идей конкретного пользователя.
    """
    # Показываем только опубликованные идеи
    ideas = db.query(Idea).filter(
        Idea.author_id == user_id,
        Idea.status.in_(["submitted", "under_review", "approved"])
    ).order_by(
        Idea.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    return ideas