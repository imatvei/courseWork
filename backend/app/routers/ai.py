"""
AI Router

Exposes cloud.ru Foundation Models (GigaChat) powered idea generation.

The service automatically falls back to the offline mock provider when the
cloud.ru API key is not configured, so the platform works out of the box.
"""

import secrets
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_active_user
from app.database import get_db, settings
from app.llm_service import (
    generate_ideas,
    generate_validation_landing,
    llm_service,
    review_idea,
)
from app.models import Idea, IdeaReview, User, ValidationPage, ValidationResponse
from app.schemas import (
    AIGenerateRequest,
    AIGenerateResponse,
    BoardReviewResponse,
    ValidationPageCreate,
    ValidationPageResponse,
    ValidationStatsResponse,
)

router = APIRouter()


def _get_idea_or_404(db: Session, idea_id: int) -> Idea:
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Idea not found",
        )
    return idea


def _ensure_can_manage(idea: Idea, user: User) -> None:
    if idea.author_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the idea author or an admin can do this",
        )


def _idea_payload(idea: Idea) -> dict:
    return {
        "title": idea.title,
        "description": idea.description,
        "category": idea.category,
        "tags": idea.tags or [],
        "status": idea.status,
        "author_name": idea.author.name if idea.author else "",
    }


def _review_to_dict(review: IdeaReview) -> dict:
    payload = review.payload or {}
    return {
        "id": review.id,
        "idea_id": review.idea_id,
        "provider": review.provider,
        "model": review.model,
        "verdict": review.verdict,
        "score": review.score,
        "created_at": review.created_at,
        "summary": payload.get("summary"),
        "personas": payload.get("personas", []),
        "kill_criteria": payload.get("kill_criteria", []),
        "next_step": payload.get("next_step"),
        "roadmap": payload.get("roadmap", []),
    }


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


# ==================== AI Board Review ====================


@router.post(
    "/ideas/{idea_id}/review",
    response_model=BoardReviewResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_board_review(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """Run the multi-persona AI board and store the verdict."""
    idea = _get_idea_or_404(db, idea_id)
    payload = await review_idea(_idea_payload(idea))

    review = IdeaReview(
        idea_id=idea.id,
        reviewer_id=current_user.id,
        provider=payload.get("provider", "mock"),
        model=payload.get("model"),
        verdict=payload.get("verdict", "pivot"),
        score=int(payload.get("score", 0) or 0),
        payload={
            "summary": payload.get("summary"),
            "personas": payload.get("personas", []),
            "kill_criteria": payload.get("kill_criteria", []),
            "next_step": payload.get("next_step"),
            "roadmap": payload.get("roadmap", []),
            "tokens_used": payload.get("tokens_used", 0),
        },
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return _review_to_dict(review)


@router.get("/ideas/{idea_id}/review", response_model=BoardReviewResponse)
async def get_board_review(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """Return the latest AI board review for an idea."""
    _get_idea_or_404(db, idea_id)
    review = (
        db.query(IdeaReview)
        .filter(IdeaReview.idea_id == idea_id)
        .order_by(IdeaReview.created_at.desc(), IdeaReview.id.desc())
        .first()
    )
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No board review yet",
        )
    return _review_to_dict(review)


# ==================== Validation Landing ====================


def _slugify(value: str) -> str:
    """Create a URL-safe slug from an idea title."""
    table = {
        "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e",
        "ё": "e", "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k",
        "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r",
        "с": "s", "т": "t", "у": "u", "ф": "f", "х": "h", "ц": "ts",
        "ч": "ch", "ш": "sh", "щ": "sch", "ъ": "", "ы": "y", "ь": "",
        "э": "e", "ю": "yu", "я": "ya",
    }
    lowered = (value or "").lower()
    transliterated = "".join(table.get(char, char) for char in lowered)
    cleaned = "".join(
        char if char.isalnum() else "-" for char in transliterated
    )
    slug = "-".join(part for part in cleaned.split("-") if part)
    return slug[:60] or "idea"


def _unique_slug(db: Session, title: str) -> str:
    base = _slugify(title)
    for _ in range(10):
        candidate = f"{base}-{secrets.token_hex(3)}"
        exists = (
            db.query(ValidationPage)
            .filter(ValidationPage.slug == candidate)
            .first()
        )
        if not exists:
            return candidate
    return f"idea-{secrets.token_hex(6)}"


def _page_to_dict(page: ValidationPage) -> dict:
    return {
        "id": page.id,
        "idea_id": page.idea_id,
        "slug": page.slug,
        "headline": page.headline,
        "subheadline": page.subheadline,
        "description": page.description,
        "benefits": page.benefits or [],
        "cta_label": page.cta_label,
        "survey_question": page.survey_question,
        "survey_options": page.survey_options or [],
        "is_active": page.is_active,
        "views_count": page.views_count,
        "responses_count": page.responses_count,
        "created_at": page.created_at,
        "updated_at": page.updated_at,
    }


@router.post(
    "/ideas/{idea_id}/landing",
    response_model=ValidationPageResponse,
    status_code=status.HTTP_200_OK,
)
async def create_validation_landing(
    idea_id: int,
    request: ValidationPageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """Generate (or regenerate) a public validation landing for an idea."""
    idea = _get_idea_or_404(db, idea_id)
    _ensure_can_manage(idea, current_user)

    page = (
        db.query(ValidationPage)
        .filter(ValidationPage.idea_id == idea.id)
        .first()
    )

    if page and not request.regenerate:
        return _page_to_dict(page)

    content = await generate_validation_landing(
        _idea_payload(idea),
        provider=request.provider,
        model=request.model,
    )

    if page:
        page.headline = content["headline"][:500]
        page.subheadline = (content.get("subheadline") or "")[:500]
        page.description = content.get("description") or ""
        page.benefits = content.get("benefits") or []
        page.cta_label = (content.get("cta_label") or "Оставить заявку")[:100]
        page.survey_question = (content.get("survey_question") or "")[:500]
        page.survey_options = content.get("survey_options") or []
    else:
        page = ValidationPage(
            idea_id=idea.id,
            created_by=current_user.id,
            slug=_unique_slug(db, idea.title),
            headline=content["headline"][:500],
            subheadline=(content.get("subheadline") or "")[:500],
            description=content.get("description") or "",
            benefits=content.get("benefits") or [],
            cta_label=(content.get("cta_label") or "Оставить заявку")[:100],
            survey_question=(content.get("survey_question") or "")[:500],
            survey_options=content.get("survey_options") or [],
        )
        db.add(page)

    db.commit()
    db.refresh(page)
    return _page_to_dict(page)


@router.get(
    "/ideas/{idea_id}/landing",
    response_model=ValidationPageResponse,
)
async def get_validation_landing(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """Return the validation landing for an idea (owner/admin only)."""
    idea = _get_idea_or_404(db, idea_id)
    _ensure_can_manage(idea, current_user)
    page = (
        db.query(ValidationPage)
        .filter(ValidationPage.idea_id == idea_id)
        .first()
    )
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Validation page not found",
        )
    return _page_to_dict(page)


@router.get(
    "/ideas/{idea_id}/landing/stats",
    response_model=ValidationStatsResponse,
)
async def get_validation_stats(
    idea_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """Return conversion statistics and responses for a validation page."""
    idea = _get_idea_or_404(db, idea_id)
    _ensure_can_manage(idea, current_user)
    page = (
        db.query(ValidationPage)
        .filter(ValidationPage.idea_id == idea_id)
        .first()
    )
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Validation page not found",
        )

    breakdown = {"yes": 0, "maybe": 0, "no": 0}
    responses = (
        db.query(ValidationResponse)
        .filter(ValidationResponse.page_id == page.id)
        .order_by(ValidationResponse.created_at.desc())
        .limit(100)
        .all()
    )
    for response in responses:
        if response.interest in breakdown:
            breakdown[response.interest] += 1

    return {
        "page": _page_to_dict(page),
        "interest_breakdown": breakdown,
        "responses": [
            {
                "id": item.id,
                "name": item.name,
                "email": item.email,
                "interest": item.interest,
                "comment": item.comment,
                "created_at": item.created_at,
            }
            for item in responses
        ],
    }
