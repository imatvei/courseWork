"""
Analytics Service

Database-backed aggregations used by the analytics router and dashboard.

The scoring helpers (ICE / RICE / weighted) are kept as static methods so they
can be reused by future ranking endpoints.
"""

from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Comment, Idea, Project, Team, TeamMember, User, Vote

# Statuses considered "active" for project counters
ACTIVE_PROJECT_STATUSES = ("planning", "active")


class AnalyticsService:
    """Aggregates platform metrics from the database."""

    def __init__(self, db: Session):
        self.db = db

    # ==================== Scoring helpers ====================

    @staticmethod
    def calculate_ice_score(impact: float, confidence: float, ease: float) -> float:
        """Calculate the ICE score."""
        return (impact * confidence * ease) / 3

    @staticmethod
    def calculate_rice_score(
        reach: float, impact: float, confidence: float, effort: float
    ) -> float:
        """Calculate the RICE score."""
        if effort == 0:
            return 0
        return (reach * impact * confidence) / effort

    @staticmethod
    def calculate_weighted_score(metrics: Dict, weights: Dict) -> float:
        """Calculate a weighted score."""
        total_weight = sum(weights.values())
        if total_weight == 0:
            return 0

        weighted_sum = sum(
            metrics.get(key, 0) * weight for key, weight in weights.items()
        )
        return weighted_sum / total_weight

    @staticmethod
    def rank_ideas(ideas: List[Dict], method: str = "weighted") -> List[Dict]:
        """Rank ideas by the selected method."""
        for idea in ideas:
            if method == "ice":
                idea["final_score"] = AnalyticsService.calculate_ice_score(
                    idea.get("impact", 0),
                    idea.get("confidence", 5),
                    10 - idea.get("effort", 5),
                )
            elif method == "rice":
                idea["final_score"] = AnalyticsService.calculate_rice_score(
                    idea.get("reach", 5),
                    idea.get("impact", 0),
                    idea.get("confidence", 5),
                    idea.get("effort", 5),
                )
            else:
                weights = {
                    "impact": 0.3,
                    "novelty": 0.2,
                    "effort": 0.2,
                    "risk": 0.15,
                    "market_fit": 0.15,
                }
                idea["final_score"] = AnalyticsService.calculate_weighted_score(
                    idea, weights
                )

        return sorted(ideas, key=lambda x: x.get("final_score", 0), reverse=True)

    # ==================== Serialization helpers ====================

    @staticmethod
    def _idea_brief(idea: Idea) -> Dict[str, Any]:
        return {
            "idea_id": idea.id,
            "title": idea.title,
            "status": idea.status,
            "votes_count": idea.votes_count or 0,
            "comments_count": idea.comments_count or 0,
            "views_count": idea.views_count or 0,
            "created_at": idea.created_at.isoformat() if idea.created_at else None,
        }

    # ==================== Public aggregation methods ====================

    def get_user_overview(self, user_id: int) -> Optional[Dict[str, Any]]:
        """Return an activity summary for a user."""
        user = self.db.get(User, user_id)
        if not user:
            return None

        total_ideas = (
            self.db.query(func.count(Idea.id))
            .filter(Idea.author_id == user_id)
            .scalar()
            or 0
        )
        total_projects = (
            self.db.query(func.count(Project.id))
            .filter(Project.owner_id == user_id)
            .scalar()
            or 0
        )
        total_votes = (
            self.db.query(func.count(Vote.id))
            .filter(Vote.user_id == user_id)
            .scalar()
            or 0
        )
        total_comments = (
            self.db.query(func.count(Comment.id))
            .filter(Comment.user_id == user_id)
            .scalar()
            or 0
        )

        top_ideas = (
            self.db.query(Idea)
            .filter(Idea.author_id == user_id)
            .order_by(Idea.votes_count.desc(), Idea.created_at.desc())
            .limit(5)
            .all()
        )

        return {
            "user_id": user.id,
            "name": user.name,
            "email": user.email,
            "total_ideas": total_ideas,
            "total_projects": total_projects,
            "total_votes": total_votes,
            "total_comments": total_comments,
            "avg_votes_per_idea": round(total_votes / total_ideas, 2)
            if total_ideas
            else 0,
            "avg_comments_per_idea": round(total_comments / total_ideas, 2)
            if total_ideas
            else 0,
            "top_ideas": [self._idea_brief(idea) for idea in top_ideas],
            "generated_at": datetime.utcnow(),
        }

    def get_project_analytics(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Return analytics for a single project (including its source idea)."""
        project = self.db.get(Project, project_id)
        if not project:
            return None

        idea = project.idea
        idea_ids = [idea.id] if idea else []

        votes = 0
        comments = 0
        if idea_ids:
            votes = (
                self.db.query(func.count(Vote.id))
                .filter(Vote.idea_id.in_(idea_ids))
                .scalar()
                or 0
            )
            comments = (
                self.db.query(func.count(Comment.id))
                .filter(Comment.idea_id.in_(idea_ids))
                .scalar()
                or 0
            )

        team_size = 0
        if project.team_id:
            team_size = (
                self.db.query(func.count(TeamMember.id))
                .filter(TeamMember.team_id == project.team_id)
                .scalar()
                or 0
            )

        status_distribution: Dict[str, int] = {project.status: 1}
        top_ideas: List[Dict[str, Any]] = []
        avg_score = 0.0
        if idea:
            status_distribution[idea.status] = (
                status_distribution.get(idea.status, 0) + 1
            )
            top_ideas = [self._idea_brief(idea)]
            avg_score = float(idea.votes_count or 0)

        return {
            "project_id": project.id,
            "title": project.title,
            "status": project.status,
            "progress": project.progress,
            "total_ideas": len(idea_ids),
            "avg_score": round(avg_score, 2),
            "status_distribution": status_distribution,
            "top_ideas": top_ideas,
            "team_size": team_size,
            "total_votes": votes,
            "total_comments": comments,
            "generated_at": datetime.utcnow(),
        }

    def get_idea_analytics(self, idea_id: int) -> Optional[Dict[str, Any]]:
        """Return engagement analytics for a single idea."""
        idea = self.db.get(Idea, idea_id)
        if not idea:
            return None

        upvotes = (
            self.db.query(func.count(Vote.id))
            .filter(Vote.idea_id == idea_id, Vote.vote_type == "upvote")
            .scalar()
            or 0
        )
        downvotes = (
            self.db.query(func.count(Vote.id))
            .filter(Vote.idea_id == idea_id, Vote.vote_type == "downvote")
            .scalar()
            or 0
        )
        comments_count = (
            self.db.query(func.count(Comment.id))
            .filter(Comment.idea_id == idea_id)
            .scalar()
            or 0
        )

        engagement = (idea.votes_count or 0) + (idea.comments_count or 0) + (
            idea.views_count or 0
        )
        age_days = 1.0
        if idea.created_at:
            age_days = max(
                (datetime.utcnow() - idea.created_at).total_seconds() / 86400, 1.0
            )

        return {
            "idea_id": idea.id,
            "title": idea.title,
            "status": idea.status,
            "votes_count": idea.votes_count or 0,
            "comments_count": comments_count,
            "views_count": idea.views_count or 0,
            "upvotes": upvotes,
            "downvotes": downvotes,
            "engagement_score": round(float(engagement), 2),
            "trending_score": round(engagement / age_days, 2),
            "author_name": idea.author.name if idea.author else "",
            "generated_at": datetime.utcnow(),
        }

    def get_team_analytics(self, team_id: int) -> Optional[Dict[str, Any]]:
        """Return analytics for a team."""
        team = self.db.get(Team, team_id)
        if not team:
            return None

        members = (
            self.db.query(TeamMember)
            .filter(TeamMember.team_id == team_id)
            .all()
        )

        projects = (
            self.db.query(Project).filter(Project.team_id == team_id).all()
        )
        active_projects = sum(
            1 for project in projects if project.status in ACTIVE_PROJECT_STATUSES
        )

        idea_ids = [project.idea_id for project in projects if project.idea_id]
        total_ideas = 0
        if idea_ids:
            total_ideas = (
                self.db.query(func.count(Idea.id))
                .filter(Idea.id.in_(idea_ids))
                .scalar()
                or 0
            )

        members_by_role: Dict[str, int] = {}
        for member in members:
            members_by_role[member.role] = members_by_role.get(member.role, 0) + 1

        top_contributors = (
            self.db.query(
                User.id,
                User.name,
                func.count(Idea.id).label("ideas_count"),
            )
            .join(Idea, Idea.author_id == User.id)
            .join(TeamMember, TeamMember.user_id == User.id)
            .filter(TeamMember.team_id == team_id)
            .group_by(User.id, User.name)
            .order_by(func.count(Idea.id).desc())
            .limit(5)
            .all()
        )

        return {
            "team_id": team.id,
            "name": team.name,
            "total_members": len(members),
            "members_by_role": members_by_role,
            "total_projects": len(projects),
            "active_projects": active_projects,
            "total_ideas": total_ideas,
            "top_contributors": [
                {"user_id": user_id, "name": name, "ideas_count": ideas_count}
                for user_id, name, ideas_count in top_contributors
            ],
            "generated_at": datetime.utcnow(),
        }

    def get_trending_ideas(
        self, limit: int = 10, time_window_days: int = 7
    ) -> List[Dict[str, Any]]:
        """Return ideas ordered by recent engagement."""
        since = datetime.utcnow() - timedelta(days=time_window_days)
        ideas = (
            self.db.query(Idea)
            .filter(Idea.created_at >= since)
            .all()
        )
        ideas.sort(
            key=lambda idea: (
                (idea.votes_count or 0) * 2
                + (idea.comments_count or 0) * 3
                + (idea.views_count or 0)
            ),
            reverse=True,
        )
        return [self._idea_brief(idea) for idea in ideas[:limit]]

    def get_ai_usage_stats(
        self, project_id: Optional[int] = None, days: int = 30
    ) -> Dict[str, Any]:
        """
        Summarize AI analysis usage.

        Each idea stores its last AI analysis in ideas.ai_analysis (JSON), so we
        count ideas that have a non-empty analysis within the requested window.
        """
        since = datetime.utcnow() - timedelta(days=days)

        query = self.db.query(Idea).filter(Idea.created_at >= since)
        if project_id:
            query = query.join(Project, Project.idea_id == Idea.id).filter(
                Project.id == project_id
            )

        ideas = query.all()
        generated = [idea for idea in ideas if idea.ai_analysis]

        provider_breakdown: Dict[str, int] = {}
        for idea in generated:
            provider = "unknown"
            if isinstance(idea.ai_analysis, dict):
                provider = idea.ai_analysis.get("provider", "unknown")
            provider_breakdown[provider] = provider_breakdown.get(provider, 0) + 1

        return {
            "total_generations": len(generated),
            "ideas_analyzed": len(generated),
            "provider_breakdown": provider_breakdown,
            "time_window_days": days,
            "project_id": project_id,
        }
