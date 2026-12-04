"""
Pydantic Schemas

Request/Response models for API validation and serialization.

Schemas for:
- User authentication and profiles
- Teams and team membership
- Ideas (independent entities)
- Projects (created from ideas)
- Votes, Comments, Notifications
- Attachments and Templates
- Analytics and metrics
"""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field, validator


class UserBase(BaseModel):
    """Base user schema with common fields."""
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=255)


class UserCreate(UserBase):
    """Schema for user registration."""
    password: str = Field(..., min_length=8, max_length=100)
    
    @validator('password')
    def validate_password(cls, v):
        """Validate password strength."""
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    bio: Optional[str] = Field(None, max_length=500)
    avatar_url: Optional[str] = Field(None, max_length=500)


class UserResponse(UserBase):
    """Schema for user response."""
    id: int
    role: str
    is_active: bool
    email_verified: bool
    avatar_url: Optional[str]
    bio: Optional[str]
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True


class UserPublicResponse(BaseModel):
    """Public user info (without sensitive data)."""
    id: int
    name: str
    avatar_url: Optional[str]
    bio: Optional[str]
    role: str
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Authentication token response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenRefresh(BaseModel):
    """Token refresh request."""
    refresh_token: str


class TeamBase(BaseModel):
    """Base team schema."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None


class TeamCreate(TeamBase):
    """Schema for creating a team."""
    is_public: bool = False


class TeamUpdate(BaseModel):
    """Schema for updating a team."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    is_public: Optional[bool] = None


class TeamResponse(TeamBase):
    """Schema for team response."""
    id: int
    is_public: bool
    created_at: datetime
    updated_at: datetime
    member_count: Optional[int] = None
    
    class Config:
        from_attributes = True


class TeamMemberAdd(BaseModel):
    """Schema for adding a team member."""
    user_id: Optional[int] = None
    email: Optional[EmailStr] = None
    role: str = Field(default="member", pattern="^(owner|admin|member)$")


class TeamMemberUpdate(BaseModel):
    """Schema for updating team member role."""
    role: str = Field(..., pattern="^(owner|admin|member)$")


class TeamMemberResponse(BaseModel):
    """Schema for team member response."""
    id: int
    team_id: int
    user_id: int
    role: str
    joined_at: datetime
    user: Optional[UserPublicResponse] = None
    
    class Config:
        from_attributes = True


class TeamDetailResponse(TeamResponse):
    """Detailed team response with members."""
    members: List[TeamMemberResponse] = []


class IdeaBase(BaseModel):
    """Base idea schema."""
    title: str = Field(..., min_length=1, max_length=500)
    description: str = Field(..., min_length=1)


class IdeaCreate(IdeaBase):
    """
    Schema for creating an idea.
    
    Note: Ideas are independent entities (NOT tied to projects).
    """
    category: Optional[str] = Field(None, pattern="^(innovation|improvement|feature|product)$")
    tags: List[str] = Field(default_factory=list, max_items=10)
    
    @validator('tags')
    def validate_tags(cls, v):
        """Validate tags."""
        return [tag.lower().strip() for tag in v if tag.strip()]


class IdeaUpdate(BaseModel):
    """Schema for updating an idea."""
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = Field(None, pattern="^(innovation|improvement|feature|product)$")
    tags: Optional[List[str]] = Field(None, max_items=10)
    status: Optional[str] = Field(
        None,
        pattern="^(draft|submitted|under_review|approved|rejected|implemented)$"
    )


class IdeaResponse(IdeaBase):
    """Schema for idea response."""
    id: int
    author_id: int
    category: Optional[str]
    tags: List[str]
    status: str
    
    # Engagement metrics
    votes_count: int
    comments_count: int
    views_count: int
    
    # Additional data
    # ORM attribute is `idea_metadata` (column name is `metadata`), while the
    # public API field is called `metadata`. Use separate aliases so Pydantic
    # reads `idea_metadata` from the ORM but serializes the field as `metadata`.
    metadata: Optional[Dict[str, Any]] = Field(
        None,
        validation_alias="idea_metadata",
        serialization_alias="metadata",
    )
    ai_analysis: Optional[Dict[str, Any]]
    
    # Timestamps
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime]
    
    # Related data (optional, loaded with join)
    author: Optional[UserPublicResponse] = None
    # NOTE: no `project` back-reference here — ProjectResponse already embeds
    # IdeaResponse, and a mutual reference makes Pydantic recursion-loop.
    
    class Config:
        from_attributes = True


class IdeaListResponse(BaseModel):
    """Schema for paginated idea list."""
    items: List[IdeaResponse]
    total: int
    page: int
    per_page: int
    pages: int



class ProjectBase(BaseModel):
    """Base project schema."""
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = None


class MilestoneCreate(BaseModel):
    """Schema for creating a project milestone."""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    due_date: Optional[datetime] = None


class MilestoneUpdate(BaseModel):
    """Schema for updating a project milestone."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    completed: Optional[bool] = None


class MilestoneResponse(BaseModel):
    """Schema for a project milestone (stored inside projects.milestones JSON)."""
    id: int
    title: str
    description: Optional[str] = None
    due_date: Optional[str] = None
    completed: bool = False
    completed_at: Optional[str] = None
    created_at: Optional[str] = None


class ProjectCreate(ProjectBase):
    """
    Schema for creating a project.
    
    Note: Projects are created FROM an idea.
    """
    idea_id: int
    team_id: Optional[int] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    resources: Optional[Dict[str, Any]] = None
    milestones: Optional[List[Dict[str, Any]]] = None


class ProjectUpdate(BaseModel):
    """Schema for updating a project."""
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = None
    status: Optional[str] = Field(
        None,
        pattern="^(planning|active|on_hold|completed|cancelled)$"
    )
    progress: Optional[int] = Field(None, ge=0, le=100)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    milestones: Optional[List[Dict[str, Any]]] = None
    resources: Optional[Dict[str, Any]] = None


class ProjectResponse(ProjectBase):
    """Schema for project response."""
    id: int
    idea_id: Optional[int]
    team_id: Optional[int]
    owner_id: int
    status: str
    progress: int
    
    # Timeline
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    
    # Project data
    milestones: Optional[List[Dict[str, Any]]]
    resources: Optional[Dict[str, Any]]
    
    # Timestamps
    created_at: datetime
    updated_at: datetime
    
    # Related data (optional)
    idea: Optional[IdeaResponse] = None
    team: Optional[TeamResponse] = None
    owner: Optional[UserPublicResponse] = None
    
    class Config:
        from_attributes = True


class ProjectListResponse(BaseModel):
    """Schema for paginated project list."""
    items: List[ProjectResponse]
    total: int
    page: int
    per_page: int
    pages: int


class VoteCreate(BaseModel):
    """Schema for creating a vote.

    `idea_id` comes from the path, so it is optional in the body.
    """
    idea_id: Optional[int] = None
    vote_type: str = Field(..., pattern="^(upvote|downvote)$")


class VoteUpdate(BaseModel):
    """Schema for updating a vote."""
    vote_type: str = Field(..., pattern="^(upvote|downvote)$")


class VoteResponse(BaseModel):
    """Schema for vote response."""
    id: int
    idea_id: int
    user_id: int
    vote_type: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class CommentCreate(BaseModel):
    """Schema for creating a comment.

    `idea_id` is optional because the idea is also taken from the URL path.
    """
    idea_id: Optional[int] = None
    text: str = Field(..., min_length=1, max_length=2000)
    parent_id: Optional[int] = None


class CommentUpdate(BaseModel):
    """Schema for updating a comment."""
    text: str = Field(..., min_length=1, max_length=2000)


class CommentResponse(BaseModel):
    """Schema for comment response."""
    id: int
    idea_id: int
    user_id: int
    parent_id: Optional[int]
    text: str
    created_at: datetime
    updated_at: datetime
    
    # Related data
    user: Optional[UserPublicResponse] = None
    replies: Optional[List['CommentResponse']] = []
    
    class Config:
        from_attributes = True



class NotificationCreate(BaseModel):
    """Schema for creating a notification."""
    user_id: int
    type: str = Field(..., pattern="^(comment|vote|mention|project_update)$")
    title: str = Field(..., max_length=255)
    message: str
    link: Optional[str] = None


class NotificationUpdate(BaseModel):
    """Schema for updating notification status."""
    is_read: bool


class NotificationResponse(BaseModel):
    """Schema for notification response."""
    id: int
    user_id: int
    type: str
    title: str
    message: str
    link: Optional[str]
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    """Schema for notification list with unread count."""
    items: List[NotificationResponse]
    unread_count: int
    total: int



class AttachmentCreate(BaseModel):
    """Schema for creating an attachment."""
    idea_id: int
    filename: str
    file_url: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None


class AttachmentResponse(BaseModel):
    """Schema for attachment response."""
    id: int
    idea_id: int
    filename: str
    file_url: str
    file_type: Optional[str]
    file_size: Optional[int]
    uploaded_at: datetime
    
    class Config:
        from_attributes = True



class TemplateBase(BaseModel):
    """Base template schema."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    prompt_template: str = Field(..., min_length=1)


class TemplateCreate(TemplateBase):
    """Schema for creating a template."""
    category: Optional[str] = None
    is_public: bool = True


class TemplateUpdate(BaseModel):
    """Schema for updating a template."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    prompt_template: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = None
    is_public: Optional[bool] = None


class TemplateResponse(TemplateBase):
    """Schema for template response."""
    id: int
    category: Optional[str]
    is_public: bool
    usage_count: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True



class AIGenerateRequest(BaseModel):
    """Schema for AI idea generation request."""
    prompt: str = Field(..., min_length=10, max_length=2000)
    context: Optional[Dict[str, Any]] = None
    num_ideas: int = Field(default=5, ge=1, le=10)
    provider: str = Field(
        default="cloudru",
        pattern="^(cloudru|openai|anthropic|cohere|gigachat|mock)$"
    )
    model: Optional[str] = None
    save_to_db: bool = False


class AIGenerateResponse(BaseModel):
    """Schema for AI generation response."""
    ideas: List[Dict[str, Any]]
    tokens_used: int
    cost: float
    model: str
    provider: str



class IdeaMetrics(BaseModel):
    """Schema for idea metrics."""
    total_ideas: int
    draft_ideas: int
    submitted_ideas: int
    approved_ideas: int
    rejected_ideas: int
    implemented_ideas: int
    avg_votes: float
    avg_comments: float
    top_categories: Dict[str, int]
    recent_ideas: List[IdeaResponse]


class ProjectMetrics(BaseModel):
    """Schema for project metrics."""
    total_projects: int
    active_projects: int
    completed_projects: int
    cancelled_projects: int
    avg_progress: float
    projects_by_status: Dict[str, int]
    recent_projects: List[ProjectResponse]


class UserMetrics(BaseModel):
    """Schema for user metrics."""
    total_users: int
    active_users: int
    verified_users: int
    new_users_this_month: int
    users_by_role: Dict[str, int]
    top_contributors: List[Dict[str, Any]]


class TeamMetrics(BaseModel):
    """Schema for team metrics."""
    total_teams: int
    public_teams: int
    private_teams: int
    avg_members_per_team: float
    teams_by_size: Dict[str, int]


class PlatformMetrics(BaseModel):
    """Schema for overall platform metrics."""
    ideas: IdeaMetrics
    projects: ProjectMetrics
    users: UserMetrics
    teams: TeamMetrics
    generated_at: datetime


class EngagementMetrics(BaseModel):
    """Schema for engagement metrics."""
    idea_id: int
    votes_count: int
    upvotes: int
    downvotes: int
    comments_count: int
    views_count: int
    engagement_score: float
    trending_score: float


class RankingResponse(BaseModel):
    """Schema for ranked ideas."""
    ranked_ideas: List[Dict[str, Any]]
    ranking_criteria: str
    generated_at: datetime



class UserOverview(BaseModel):
    """Aggregated analytics for a single user."""
    user_id: int
    name: str = ""
    email: str = ""
    total_ideas: int = 0
    total_projects: int = 0
    total_votes: int = 0
    total_comments: int = 0
    avg_votes_per_idea: float = 0
    avg_comments_per_idea: float = 0
    top_ideas: List[Dict[str, Any]] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=datetime.utcnow)


class ProjectAnalytics(BaseModel):
    """Aggregated analytics for a single project."""
    project_id: int
    title: str = ""
    status: str = "planning"
    progress: int = 0
    total_ideas: int = 0
    avg_score: float = 0
    status_distribution: Dict[str, int] = Field(default_factory=dict)
    top_ideas: List[Dict[str, Any]] = Field(default_factory=list)
    team_size: int = 0
    total_votes: int = 0
    total_comments: int = 0
    generated_at: datetime = Field(default_factory=datetime.utcnow)


class IdeaAnalytics(BaseModel):
    """Aggregated analytics for a single idea."""
    idea_id: int
    title: str = ""
    status: str = "submitted"
    votes_count: int = 0
    comments_count: int = 0
    views_count: int = 0
    upvotes: int = 0
    downvotes: int = 0
    engagement_score: float = 0
    trending_score: float = 0
    author_name: str = ""
    generated_at: datetime = Field(default_factory=datetime.utcnow)


class TeamAnalytics(BaseModel):
    """Aggregated analytics for a single team."""
    team_id: int
    name: str = ""
    total_members: int = 0
    members_by_role: Dict[str, int] = Field(default_factory=dict)
    total_projects: int = 0
    active_projects: int = 0
    total_ideas: int = 0
    top_contributors: List[Dict[str, Any]] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=datetime.utcnow)


class PaginationParams(BaseModel):
    """Schema for pagination parameters."""
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=20, ge=1, le=100)
    sort_by: Optional[str] = None
    sort_order: str = Field(default="desc", pattern="^(asc|desc)$")


class IdeaFilterParams(PaginationParams):
    """Schema for idea filtering."""
    status: Optional[str] = None
    category: Optional[str] = None
    author_id: Optional[int] = None
    tags: Optional[List[str]] = None
    search: Optional[str] = None


class ProjectFilterParams(PaginationParams):
    """Schema for project filtering."""
    status: Optional[str] = None
    team_id: Optional[int] = None
    owner_id: Optional[int] = None
    search: Optional[str] = None



class ErrorResponse(BaseModel):
    """Schema for error responses."""
    detail: str
    error_code: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ValidationErrorResponse(BaseModel):
    """Schema for validation error responses."""
    detail: str
    errors: List[Dict[str, Any]]


# ==================== AI Board Review & Validation ====================

class BoardReviewResponse(BaseModel):
    """AI board review of an idea."""
    id: Optional[int] = None
    idea_id: int
    provider: str
    model: Optional[str] = None
    verdict: str = "pivot"
    score: int = 0
    summary: Optional[str] = None
    personas: List[Dict[str, Any]] = Field(default_factory=list)
    kill_criteria: List[str] = Field(default_factory=list)
    next_step: Optional[str] = None
    roadmap: List[Dict[str, Any]] = Field(default_factory=list)
    created_at: Optional[datetime] = None


class ValidationPageCreate(BaseModel):
    """Request to generate a validation landing page."""
    provider: Optional[str] = Field(
        None, pattern="^(cloudru|openai|anthropic|cohere|gigachat|mock)$"
    )
    model: Optional[str] = None
    regenerate: bool = False


class ValidationPageResponse(BaseModel):
    """Owner-facing validation page with counters."""
    id: int
    idea_id: int
    slug: str
    headline: str
    subheadline: Optional[str] = None
    description: Optional[str] = None
    benefits: List[str] = Field(default_factory=list)
    cta_label: str = "Оставить заявку"
    survey_question: Optional[str] = None
    survey_options: List[str] = Field(default_factory=list)
    is_active: bool = True
    views_count: int = 0
    responses_count: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ValidationPublicResponse(BaseModel):
    """Public validation page content."""
    slug: str
    headline: str
    subheadline: Optional[str] = None
    description: Optional[str] = None
    benefits: List[str] = Field(default_factory=list)
    cta_label: str = "Оставить заявку"
    survey_question: Optional[str] = None
    survey_options: List[str] = Field(default_factory=list)
    idea_title: str
    author_name: Optional[str] = None


class ValidationResponseCreate(BaseModel):
    """Visitor response for a validation page."""
    name: Optional[str] = Field(None, max_length=255)
    email: Optional[str] = Field(None, max_length=255)
    interest: Optional[str] = Field(None, pattern="^(yes|maybe|no)$")
    comment: Optional[str] = Field(None, max_length=2000)


class ValidationSubmitResponse(BaseModel):
    """Result of submitting a validation response."""
    ok: bool = True
    message: str = "Спасибо! Ваш ответ сохранён."


class ValidationStatsResponse(BaseModel):
    """Owner-facing statistics for a validation page."""
    page: ValidationPageResponse
    interest_breakdown: Dict[str, int] = Field(default_factory=dict)
    responses: List[Dict[str, Any]] = Field(default_factory=list)



IdeaResponse.model_rebuild()
CommentResponse.model_rebuild()