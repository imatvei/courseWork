"""
AI Router

Exposes cloud.ru Foundation Models (GigaChat) powered idea generation.

The service automatically falls back to the offline mock provider when the
cloud.ru API key is not configured, so the platform works out of the box.
"""

from typing import Any, List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_active_user
from app.database import get_db, settings
from app.llm_service import generate_ideas, llm_service
from app.models import Idea, User
from app.schemas import AIGenerateRequest, AIGenerateResponse

router = APIRouter()


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_ai_ideas(
    request: AIGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    Generate ideas with cloud.ru Foundation Models (or another configured
    provider).

    If `save_to_db` is true, every generated idea is stored as a draft idea
    owned by the current user.
    """
    result = await generate_ideas(
        prompt=request.prompt,
        context=request.context or {},
        num_ideas=request.num_ideas,
        provider=request.provider,
        model=request.model,
    )

    if request.save_to_db:
        created_ideas = []
        for item in result.get("ideas", []):
            idea = Idea(
                author_id=current_user.id,
                title=item.get("title", "Untitled Idea")[:500],
                description=item.get("description", ""),
                category=item.get("category")
                if item.get("category")
                in ("innovation", "improvement", "feature", "product")
                else "innovation",
                tags=[],
                status="draft",
                ai_analysis={
                    "provider": result.get("provider"),
                    "model": result.get("model"),
                    "advantages": item.get("advantages", []),
                    "risks": item.get("risks", []),
                    "implementation_steps": item.get(
                        "implementation_steps", []
                    ),
                },
            )
            db.add(idea)
            created_ideas.append((item, idea))

        # Flush so PostgreSQL assigns integer primary keys, then expose them
        # to the client so every generated idea can be opened immediately.
        db.flush()
        for item, idea in created_ideas:
            item["id"] = idea.id

        db.commit()

    return result


@router.get("/providers")
async def list_providers(current_user: User = Depends(get_current_active_user)):
    """Return the configured AI providers and the current default."""
    return {
        "default": settings.AI_PROVIDER,
        "fallback_to_mock": settings.AI_FALLBACK_TO_MOCK,
        "providers": {
            "cloudru": {
                "configured": bool(settings.CLOUDRU_API_KEY),
                "model": settings.CLOUDRU_MODEL,
            },
            "gigachat": {
                "configured": bool(
                    settings.GIGACHAT_CLIENT_ID
                    and settings.GIGACHAT_CLIENT_SECRET
                ),
                "model": settings.GIGACHAT_MODEL,
            },
            "openai": {
                "configured": bool(settings.OPENAI_API_KEY),
                "model": "gpt-4-turbo-preview",
            },
            "anthropic": {
                "configured": bool(settings.ANTHROPIC_API_KEY),
                "model": "claude-3-opus-20240229",
            },
            "cohere": {
                "configured": bool(settings.COHERE_API_KEY),
                "model": "command-r-plus",
            },
            "mock": {"configured": True, "model": "mock"},
        },
    }


@router.get("/stats")
async def get_ai_stats(current_user: User = Depends(get_current_active_user)):
    """Return in-process token usage statistics."""
    return llm_service.get_token_stats()
