"""
Analytics Router
Provides endpoints for analytics and statistics.
"""

from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.analytics import AnalyticsService
from app.auth import get_current_user, require_admin
from app.database import get_db
from app.models import Idea, Project, Team, TeamMember, User
from app.schemas import (
    IdeaAnalytics,
    ProjectAnalytics,
    TeamAnalytics,
    UserOverview,
)

router = APIRouter()


def _check_project_access(db: Session, project: Project, user: User) -> None:
    """Raise 403 unless user owns the project, is a team member, or is admin."""
    if user.role == "admin" or project.owner_id == user.id:
        return

    if project.team_id:
        is_member = (
            db.query(TeamMember)
            .filter(
                TeamMember.team_id == project.team_id,
                TeamMember.user_id == user.id,
            )
            .first()
        )
        if is_member:
            return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You don't have access to this project",
    )


def _check_team_access(db: Session, team_id: int, user: User) -> None:
    """Raise 403 unless user is a team member or admin."""
    if user.role == "admin":
        return

    is_member = (
        db.query(TeamMember)
        .filter(TeamMember.team_id == team_id, TeamMember.user_id == user.id)
        .first()
    )
    if not is_member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must be a team member to view analytics",
        )


# ==================== User analytics ====================

@router.get("/user/{user_id}", response_model=UserOverview)
async def get_user_analytics(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get comprehensive analytics for a user.

    Users can only view their own analytics unless they are admins.
    """
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own analytics",
        )

    data = AnalyticsService(db).get_user_overview(user_id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return data


@router.get("/user/me/overview", response_model=UserOverview)
async def get_my_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get analytics for the current authenticated user."""
    data = AnalyticsService(db).get_user_overview(current_user.id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return data


# ==================== Project analytics ====================

@router.get("/project/{project_id}", response_model=ProjectAnalytics)
async def get_project_analytics(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get detailed analytics for a project."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    _check_project_access(db, project, current_user)

    data = AnalyticsService(db).get_project_analytics(project_id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )
    return data


# ==================== Idea analytics ====================

@router.get("/idea/{idea_id}", response_model=IdeaAnalytics)
async def get_idea_analytics(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get detailed engagement analytics for an idea."""
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found",
        )

    data = AnalyticsService(db).get_idea_analytics(idea_id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found",
        )
    return data


# ==================== Team analytics ====================

@router.get("/team/{team_id}", response_model=TeamAnalytics)
async def get_team_analytics(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get analytics for a team."""
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    _check_team_access(db, team_id, current_user)

    data = AnalyticsService(db).get_team_analytics(team_id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )
    return data


# ==================== Aggregated views ====================

@router.get("/trending")
async def get_trending_ideas(
    limit: int = Query(10, ge=1, le=50),
    days: int = Query(7, ge=1, le=30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get trending ideas based on recent engagement."""
    trending = AnalyticsService(db).get_trending_ideas(
        limit=limit, time_window_days=days
    )
    return {"time_window_days": days, "ideas": trending}


@router.get("/ai-usage")
async def get_ai_usage_stats(
    project_id: Optional[int] = Query(None),
    days: int = Query(30, ge=1, le=90),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get AI generation usage statistics."""
    if project_id:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found",
            )
        _check_project_access(db, project, current_user)

    stats = AnalyticsService(db).get_ai_usage_stats(
        project_id=project_id, days=days
    )
    return {
        "time_window_days": days,
        "project_id": project_id,
        "statistics": stats,
    }


@router.get("/dashboard")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get dashboard statistics for the current user."""
    analytics = AnalyticsService(db)
    return {
        "user": analytics.get_user_overview(current_user.id),
        "trending_ideas": analytics.get_trending_ideas(
            limit=5, time_window_days=7
        ),
        "ai_usage": analytics.get_ai_usage_stats(days=30),
    }


@router.get("/admin/overview", dependencies=[Depends(require_admin)])
async def get_admin_overview(db: Session = Depends(get_db)):
    """Get system-wide analytics (admin only)."""
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_teams = db.query(func.count(Team.id)).scalar() or 0
    total_projects = db.query(func.count(Project.id)).scalar() or 0
    total_ideas = db.query(func.count(Idea.id)).scalar() or 0

    thirty_days_ago = datetime.utcnow() - timedelta(days=30)

    active_users = (
        db.query(func.count(func.distinct(Idea.author_id)))
        .filter(Idea.created_at >= thirty_days_ago)
        .scalar()
        or 0
    )
    new_ideas = (
        db.query(func.count(Idea.id))
        .filter(Idea.created_at >= thirty_days_ago)
        .scalar()
        or 0
    )

    ai_stats = AnalyticsService(db).get_ai_usage_stats(days=30)

    top_teams = (
        db.query(Team.id, Team.name, func.count(Idea.id).label("ideas_count"))
        .join(Project, Project.team_id == Team.id)
        .join(Idea, Idea.id == Project.idea_id)
        .group_by(Team.id, Team.name)
        .order_by(func.count(Idea.id).desc())
        .limit(5)
        .all()
    )

    return {
        "totals": {
            "users": total_users,
            "teams": total_teams,
            "projects": total_projects,
            "ideas": total_ideas,
        },
        "last_30_days": {
            "active_users": active_users,
            "new_ideas": new_ideas,
        },
        "ai_usage": ai_stats,
        "top_teams": [
            {"team_id": team_id, "name": name, "ideas_count": ideas_count}
            for team_id, name, ideas_count in top_teams
        ],
    }


@router.get("/export/project/{project_id}")
async def export_project_analytics(
    project_id: int,
    format: str = Query("json", pattern="^(json|csv)$"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Export project analytics as JSON or CSV."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    _check_project_access(db, project, current_user)

    data = AnalyticsService(db).get_project_analytics(project_id)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found",
        )

    if format == "csv":
        import csv
        from io import StringIO

        from fastapi.responses import StreamingResponse

        output = StringIO()
        writer = csv.writer(output)
        writer.writerow(["Metric", "Value"])
        writer.writerow(["Project Title", data["title"]])
        writer.writerow(["Total Ideas", data["total_ideas"]])
        writer.writerow(["Average Score", data["avg_score"]])

        for idea_status, count in data["status_distribution"].items():
            writer.writerow([f"Status: {idea_status}", count])

        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": (
                    f"attachment; filename=project_{project_id}_analytics.csv"
                )
            },
        )

    return data
