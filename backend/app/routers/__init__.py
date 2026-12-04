"""
API Routers Module

This module contains all API route handlers organized by domain.
Each router handles a specific area of the application (auth, ideas, projects, teams).

Available routers:
- auth: Authentication and user registration
- ideas: Idea CRUD operations, voting, AI analysis
- projects: Project management
- teams: Team management

Usage:
    from app.routers import auth, ideas, projects, teams
    
    app.include_router(auth.router)
    app.include_router(ideas.router)
    app.include_router(projects.router)
    app.include_router(teams.router)
"""

from app.routers import auth, ideas, projects, teams

# Export all routers for easy importing
__all__ = [
    "auth",
    "ideas", 
    "projects",
    "teams",
]

# API version
API_VERSION = "v1"

# Base API prefix
API_PREFIX = f"/api/{API_VERSION}"

# Router tags for OpenAPI documentation
TAGS_METADATA = [
    {
        "name": "auth",
        "description": "Authentication and authorization operations. Handles user registration, login, and token management.",
    },
    {
        "name": "ideas",
        "description": "Idea management operations. Create, read, update, delete ideas. Includes voting, commenting, and AI analysis.",
    },
    {
        "name": "projects",
        "description": "Project management operations. Convert ideas to projects, manage milestones and progress.",
    },
    {
        "name": "teams",
        "description": "Team management operations. Create teams, manage members, and assign roles.",
    },
]


def get_api_prefix(route: str = "") -> str:
    """
    Get full API path with version prefix.
    
    Args:
        route: Route path (e.g., "/ideas", "/auth/login")
        
    Returns:
        Full API path with version prefix
        
    Example:
        >>> get_api_prefix("/ideas")
        '/api/v1/ideas'
    """
    return f"{API_PREFIX}{route}"


def get_router_config(router_name: str) -> dict:
    """
    Get configuration for a specific router.
    
    Args:
        router_name: Name of the router ("auth", "ideas", "projects", "teams")
        
    Returns:
        Dictionary with router configuration (prefix, tags, etc.)
        
    Example:
        >>> config = get_router_config("ideas")
        >>> config["prefix"]
        '/api/v1/ideas'
    """
    configs = {
        "auth": {
            "prefix": get_api_prefix("/auth"),
            "tags": ["auth"],
        },
        "ideas": {
            "prefix": get_api_prefix("/ideas"),
            "tags": ["ideas"],
        },
        "projects": {
            "prefix": get_api_prefix("/projects"),
            "tags": ["projects"],
        },
        "teams": {
            "prefix": get_api_prefix("/teams"),
            "tags": ["teams"],
        },
    }
    
    return configs.get(router_name, {})


# Router descriptions for documentation
ROUTER_DESCRIPTIONS = {
    "auth": """
## Authentication & Authorization

Endpoints for user management and authentication:

- **POST /register** - Register a new user account
- **POST /login** - Login and receive JWT access token
- **POST /refresh** - Refresh expired access token
- **GET /me** - Get current user information
- **PUT /me** - Update current user profile

### Authentication Flow:
1. Register a new account or login with existing credentials
2. Receive `access_token` and `refresh_token`
3. Include `Authorization: Bearer <access_token>` header in subsequent requests
4. Refresh token when access token expires

### Token Lifetimes:
- Access Token: 30 minutes
- Refresh Token: 7 days
    """,
    
    "ideas": """
## Idea Management

Endpoints for creating, managing, and analyzing innovative ideas:

### Core Operations:
- **GET /ideas** - List all ideas with filtering and pagination
- **POST /ideas** - Create a new idea
- **GET /ideas/{id}** - Get detailed information about an idea
- **PUT /ideas/{id}** - Update an idea (author only)
- **DELETE /ideas/{id}** - Delete an idea (author only)


### AI Analysis:
- **POST /ideas/{id}/analyze** - Request AI analysis of the idea
- **GET /ideas/{id}/analysis** - Get AI analysis results

### Engagement:
- **POST /ideas/{id}/vote** - Vote on an idea (upvote/downvote)
- **DELETE /ideas/{id}/vote** - Remove your vote
- **GET /ideas/{id}/comments** - Get comments for an idea
- **POST /ideas/{id}/comments** - Add a comment to an idea

### Features:
- Full-text search
- Category filtering
- Status filtering
- Sorting by popularity, date, votes
- AI-powered feasibility analysis
    """,
    
    "projects": """
## Project Management

Endpoints for converting ideas into actionable projects:

### Project Operations:
- **GET /projects** - List all projects
- **POST /projects** - Create a new project from an idea
- **GET /projects/{id}** - Get project details
- **PUT /projects/{id}** - Update project information
- **DELETE /projects/{id}** - Delete a project

### Milestones:
- **GET /projects/{id}/milestones** - Get project milestones
- **POST /projects/{id}/milestones** - Add a new milestone
- **PUT /projects/{id}/milestones/{milestone_id}** - Update milestone
- **DELETE /projects/{id}/milestones/{milestone_id}** - Delete milestone

### Features:
- Convert approved ideas to projects
- Track progress with milestones
- Assign team members
- Monitor project status
- Budget and resource management
    """,
    
    "teams": """
## Team Management

Endpoints for creating and managing collaborative teams:

### Team Operations:
- **GET /teams** - List all teams
- **POST /teams** - Create a new team
- **GET /teams/{id}** - Get team details
- **PUT /teams/{id}** - Update team information
- **DELETE /teams/{id}** - Delete a team (owner only)

### Member Management:
- **GET /teams/{id}/members** - Get team members
- **POST /teams/{id}/members** - Add a member to the team
- **PUT /teams/{id}/members/{user_id}** - Update member role
- **DELETE /teams/{id}/members/{user_id}** - Remove a member

### Member Roles:
- **Owner** - Full control over team and can delete it
- **Admin** - Can manage members and update team settings
- **Member** - Can participate in team projects

### Features:
- Multi-member collaboration
- Role-based access control
- Team project assignment
- Activity tracking
    """,
}


def get_router_description(router_name: str) -> str:
    """
    Get detailed description for a router.
    
    Args:
        router_name: Name of the router
        
    Returns:
        Markdown-formatted description
    """
    return ROUTER_DESCRIPTIONS.get(router_name, "")
