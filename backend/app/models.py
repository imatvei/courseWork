"""
Database Models

SQLAlchemy ORM models for the Idea Management Platform.

Models:
- User: Platform users with authentication
- Team: Collaboration teams
- TeamMember: Team membership with roles
- Idea: User-generated ideas (independent entities)
- Project: Projects created FROM ideas
- Vote: User votes on ideas (upvote/downvote)
- Comment: User comments on ideas
- Notification: User notifications
- Attachment: File attachments for ideas
- Template: Idea generation templates
- AuditLog: System audit trail
"""

from datetime import datetime
from typing import List, Optional

from sqlalchemy import (
    ARRAY,
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


# ==================== User Model ====================

class User(Base):
    """User model with authentication and profile information."""
    
    __tablename__ = "users"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Authentication
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    
    # Profile
    name = Column(String(255), nullable=False)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    
    # Status
    role = Column(String(50), default="user", nullable=False)  # user, moderator, admin
    is_active = Column(Boolean, default=True, nullable=False)
    email_verified = Column(Boolean, default=False, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_login = Column(DateTime, nullable=True)
    
    # Relationships
    ideas = relationship("Idea", back_populates="author", cascade="all, delete-orphan")
    votes = relationship("Vote", back_populates="user", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="user", cascade="all, delete-orphan")
    team_memberships = relationship("TeamMember", back_populates="user", cascade="all, delete-orphan")
    owned_projects = relationship("Project", back_populates="owner", foreign_keys="Project.owner_id")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    
    # Indexes
    __table_args__ = (
        Index('idx_user_email', 'email'),
        Index('idx_user_role', 'role'),
        Index('idx_user_active', 'is_active'),
    )
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"


# ==================== Team Model ====================

class Team(Base):
    """Team model for collaboration."""
    
    __tablename__ = "teams"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Basic info
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # Settings
    is_public = Column(Boolean, default=False, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    members = relationship("TeamMember", back_populates="team", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="team")
    
    def __repr__(self):
        return f"<Team(id={self.id}, name='{self.name}')>"


# ==================== TeamMember Model ====================

class TeamMember(Base):
    """Team membership with roles."""
    
    __tablename__ = "team_members"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign keys
    team_id = Column(Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Role
    role = Column(String(50), default="member", nullable=False)  # owner, admin, member
    
    # Timestamps
    joined_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    team = relationship("Team", back_populates="members")
    user = relationship("User", back_populates="team_memberships")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('team_id', 'user_id', name='uq_team_user'),
        Index('idx_team_member_team', 'team_id'),
        Index('idx_team_member_user', 'user_id'),
    )
    
    def __repr__(self):
        return f"<TeamMember(team_id={self.team_id}, user_id={self.user_id}, role='{self.role}')>"


# ==================== Idea Model ====================

class Idea(Base):
    """
    Idea model - independent entity (NOT tied to Project).
    
    Projects are created FROM ideas, not the other way around.
    """
    
    __tablename__ = "ideas"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign keys
    author_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Basic info
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=False)
    
    # Categorization
    category = Column(String(100), nullable=True)  # innovation, improvement, feature, product
    tags = Column(ARRAY(String), default=list, nullable=True)
    
    # Status
    status = Column(
        String(50),
        default="draft",
        nullable=False
    )  # draft, submitted, under_review, approved, rejected, implemented
    
    # Engagement metrics
    votes_count = Column(Integer, default=0, nullable=False)
    comments_count = Column(Integer, default=0, nullable=False)
    views_count = Column(Integer, default=0, nullable=False)
    
    # Additional data
    idea_metadata = Column("metadata", JSON, default=dict, nullable=True)  # Flexible additional data
    ai_analysis = Column(JSON, default=dict, nullable=True)  # AI-generated analysis
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    published_at = Column(DateTime, nullable=True)
    
    # Relationships
    author = relationship("User", back_populates="ideas")
    votes = relationship("Vote", back_populates="idea", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="idea", cascade="all, delete-orphan")
    project = relationship("Project", back_populates="idea", uselist=False)  # One-to-one
    attachments = relationship("Attachment", back_populates="idea", cascade="all, delete-orphan")
    reviews = relationship("IdeaReview", back_populates="idea", cascade="all, delete-orphan")
    validation_page = relationship(
        "ValidationPage",
        back_populates="idea",
        uselist=False,
        cascade="all, delete-orphan",
    )
    
    # Indexes
    __table_args__ = (
        Index('idx_idea_author', 'author_id'),
        Index('idx_idea_status', 'status'),
        Index('idx_idea_category', 'category'),
        Index('idx_idea_created', 'created_at'),
        Index('idx_idea_votes', 'votes_count'),
    )
    
    def __repr__(self):
        return f"<Idea(id={self.id}, title='{self.title[:30]}...', status='{self.status}')>"


# ==================== AI Board Review Model ====================

class IdeaReview(Base):
    """AI board review for an idea (multi-persona evaluation)."""

    __tablename__ = "idea_reviews"

    id = Column(Integer, primary_key=True, index=True)
    idea_id = Column(
        Integer, ForeignKey("ideas.id", ondelete="CASCADE"), nullable=False
    )
    reviewer_id = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    provider = Column(String(50), nullable=False)
    model = Column(String(255), nullable=True)
    verdict = Column(String(20), nullable=False, default="pivot")  # go, pivot, stop
    score = Column(Integer, nullable=False, default=0)
    payload = Column(JSON, default=dict, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    idea = relationship("Idea", back_populates="reviews")
    reviewer = relationship("User")

    __table_args__ = (
        Index("idx_idea_review_idea", "idea_id"),
        Index("idx_idea_review_created", "created_at"),
    )

    def __repr__(self):
        return (
            f"<IdeaReview(id={self.id}, idea_id={self.idea_id}, "
            f"verdict='{self.verdict}', score={self.score})>"
        )


# ==================== Validation Landing Models ====================

class ValidationPage(Base):
    """Public landing page used to validate demand for an idea."""

    __tablename__ = "validation_pages"

    id = Column(Integer, primary_key=True, index=True)
    idea_id = Column(
        Integer,
        ForeignKey("ideas.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )

    slug = Column(String(100), unique=True, nullable=False, index=True)
    headline = Column(String(500), nullable=False)
    subheadline = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    benefits = Column(JSON, default=list, nullable=True)
    cta_label = Column(String(100), default="Оставить заявку", nullable=False)
    survey_question = Column(String(500), nullable=True)
    survey_options = Column(JSON, default=list, nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)
    views_count = Column(Integer, default=0, nullable=False)
    responses_count = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    idea = relationship("Idea", back_populates="validation_page")
    creator = relationship("User")
    responses = relationship(
        "ValidationResponse", back_populates="page", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("idx_validation_page_idea", "idea_id"),
        Index("idx_validation_page_slug", "slug"),
    )

    def __repr__(self):
        return f"<ValidationPage(id={self.id}, slug='{self.slug}')>"


class ValidationResponse(Base):
    """A visitor response submitted on a validation landing page."""

    __tablename__ = "validation_responses"

    id = Column(Integer, primary_key=True, index=True)
    page_id = Column(
        Integer,
        ForeignKey("validation_pages.id", ondelete="CASCADE"),
        nullable=False,
    )

    name = Column(String(255), nullable=True)
    email = Column(String(255), nullable=True)
    interest = Column(String(20), nullable=True)  # yes, maybe, no
    comment = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    page = relationship("ValidationPage", back_populates="responses")

    __table_args__ = (
        Index("idx_validation_response_page", "page_id"),
        Index("idx_validation_response_created", "created_at"),
    )

    def __repr__(self):
        return (
            f"<ValidationResponse(id={self.id}, page_id={self.page_id}, "
            f"interest='{self.interest}')>"
        )


# ==================== Project Model ====================

class Project(Base):
    """
    Project model - created FROM an idea.
    
    A project implements an approved idea.
    """
    
    __tablename__ = "projects"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign keys
    idea_id = Column(Integer, ForeignKey("ideas.id", ondelete="SET NULL"), nullable=True, unique=True)
    team_id = Column(Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Basic info
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    
    # Status and progress
    status = Column(
        String(50),
        default="planning",
        nullable=False
    )  # planning, active, on_hold, completed, cancelled
    progress = Column(Integer, default=0, nullable=False)  # 0-100
    
    # Timeline
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    
    # Project data
    milestones = Column(JSON, default=list, nullable=True)
    resources = Column(JSON, default=dict, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    idea = relationship("Idea", back_populates="project")
    team = relationship("Team", back_populates="projects")
    owner = relationship("User", back_populates="owned_projects", foreign_keys=[owner_id])
    
    # Indexes
    __table_args__ = (
        Index('idx_project_idea', 'idea_id'),
        Index('idx_project_team', 'team_id'),
        Index('idx_project_owner', 'owner_id'),
        Index('idx_project_status', 'status'),
    )
    
    def __repr__(self):
        return f"<Project(id={self.id}, title='{self.title[:30]}...', status='{self.status}')>"


# ==================== Vote Model ====================

class Vote(Base):
    """Vote model - upvote or downvote on ideas."""
    
    __tablename__ = "votes"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign keys
    idea_id = Column(Integer, ForeignKey("ideas.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Vote type
    vote_type = Column(String(20), nullable=False)  # 'upvote' or 'downvote'
    
    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    idea = relationship("Idea", back_populates="votes")
    user = relationship("User", back_populates="votes")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint('idea_id', 'user_id', name='uq_idea_user_vote'),
        Index('idx_vote_idea', 'idea_id'),
        Index('idx_vote_user', 'user_id'),
    )
    
    def __repr__(self):
        return f"<Vote(idea_id={self.idea_id}, user_id={self.user_id}, type='{self.vote_type}')>"


# ==================== Comment Model ====================

class Comment(Base):
    """Comment model for idea discussions."""
    
    __tablename__ = "comments"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign keys
    idea_id = Column(Integer, ForeignKey("ideas.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    parent_id = Column(Integer, ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)
    
    # Content
    text = Column(Text, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    idea = relationship("Idea", back_populates="comments")
    user = relationship("User", back_populates="comments")
    replies = relationship("Comment", backref="parent", remote_side=[id])
    
    # Indexes
    __table_args__ = (
        Index('idx_comment_idea', 'idea_id'),
        Index('idx_comment_user', 'user_id'),
        Index('idx_comment_parent', 'parent_id'),
    )
    
    def __repr__(self):
        return f"<Comment(id={self.id}, idea_id={self.idea_id}, user_id={self.user_id})>"


# ==================== Notification Model ====================

class Notification(Base):
    """Notification model for user alerts."""
    
    __tablename__ = "notifications"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign key
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    # Content
    type = Column(String(50), nullable=False)  # comment, vote, mention, project_update
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    
    # Links
    link = Column(String(500), nullable=True)
    
    # Status
    is_read = Column(Boolean, default=False, nullable=False)
    
    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="notifications")
    
    # Indexes
    __table_args__ = (
        Index('idx_notification_user', 'user_id'),
        Index('idx_notification_read', 'is_read'),
        Index('idx_notification_created', 'created_at'),
    )
    
    def __repr__(self):
        return f"<Notification(id={self.id}, user_id={self.user_id}, type='{self.type}')>"


# ==================== Attachment Model ====================

class Attachment(Base):
    """Attachment model for idea files."""
    
    __tablename__ = "attachments"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign key
    idea_id = Column(Integer, ForeignKey("ideas.id", ondelete="CASCADE"), nullable=False)
    
    # File info
    filename = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_type = Column(String(100), nullable=True)
    file_size = Column(Integer, nullable=True)  # in bytes
    
    # Timestamp
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    idea = relationship("Idea", back_populates="attachments")
    
    # Indexes
    __table_args__ = (
        Index('idx_attachment_idea', 'idea_id'),
    )
    
    def __repr__(self):
        return f"<Attachment(id={self.id}, filename='{self.filename}')>"


# ==================== Template Model ====================

class Template(Base):
    """Template model for idea generation prompts."""
    
    __tablename__ = "templates"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Basic info
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # Template content
    prompt_template = Column(Text, nullable=False)
    
    # Settings
    category = Column(String(100), nullable=True)
    is_public = Column(Boolean, default=True, nullable=False)
    
    # Metadata
    usage_count = Column(Integer, default=0, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f"<Template(id={self.id}, name='{self.name}')>"


# ==================== AuditLog Model ====================

class AuditLog(Base):
    """Audit log for tracking system events."""
    
    __tablename__ = "audit_log"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign key
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    # Event info
    entity_type = Column(String(50), nullable=False)  # idea, project, user, team
    entity_id = Column(Integer, nullable=False)
    event_type = Column(String(50), nullable=False)  # created, updated, deleted
    
    # Details
    details = Column(JSON, default=dict, nullable=True)
    ip_address = Column(String(45), nullable=True)
    
    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Indexes
    __table_args__ = (
        Index('idx_audit_user', 'user_id'),
        Index('idx_audit_entity', 'entity_type', 'entity_id'),
        Index('idx_audit_created', 'created_at'),
    )
    
    def __repr__(self):
        return f"<AuditLog(id={self.id}, entity='{self.entity_type}:{self.entity_id}', event='{self.event_type}')>"