"""
Public Validation Router

Serves AI-generated validation landing pages to anonymous visitors and
collects demand signals (interest + contact details) for the idea author.
"""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ValidationPage, ValidationResponse
from app.schemas import (
    ValidationPublicResponse,
    ValidationResponseCreate,
    ValidationSubmitResponse,
)

router = APIRouter()


def _get_page_or_404(db: Session, slug: str) -> ValidationPage:
    page = (
        db.query(ValidationPage)
        .filter(ValidationPage.slug == slug, ValidationPage.is_active.is_(True))
        .first()
    )
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Validation page not found",
        )
    return page


@router.get("/{slug}", response_model=ValidationPublicResponse)
async def get_public_validation_page(
    slug: str,
    db: Session = Depends(get_db),
) -> Any:
    """Return the public content of a validation landing page."""
    page = _get_page_or_404(db, slug)

    page.views_count += 1
    db.commit()

    idea = page.idea
    return {
        "slug": page.slug,
        "headline": page.headline,
        "subheadline": page.subheadline,
        "description": page.description,
        "benefits": page.benefits or [],
        "cta_label": page.cta_label,
        "survey_question": page.survey_question,
        "survey_options": page.survey_options or [],
        "idea_title": idea.title if idea else page.headline,
        "author_name": idea.author.name if idea and idea.author else None,
    }


@router.post("/{slug}/responses", response_model=ValidationSubmitResponse)
async def submit_validation_response(
    slug: str,
    payload: ValidationResponseCreate,
    db: Session = Depends(get_db),
) -> Any:
    """Store a visitor response and update the page counters."""
    page = _get_page_or_404(db, slug)

    if not any([payload.name, payload.email, payload.interest, payload.comment]):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Заполните хотя бы одно поле",
        )

    response = ValidationResponse(
        page_id=page.id,
        name=(payload.name or "").strip() or None,
        email=(payload.email or "").strip() or None,
        interest=payload.interest,
        comment=(payload.comment or "").strip() or None,
    )
    db.add(response)
    page.responses_count += 1
    db.commit()

    return {"ok": True, "message": "Спасибо! Ваш ответ сохранён."}
