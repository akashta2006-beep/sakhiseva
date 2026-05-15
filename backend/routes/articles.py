"""
Article routes:
  GET /articles   — paginated list (optionally filtered by workflow_id)
  GET /articles/{article_id} — single article
"""

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from models.schemas import PaginatedResponse
from services.article_service import get_article, list_articles

logger = logging.getLogger("pulsewire.routes.articles")
router = APIRouter()


@router.get(
    "/articles",
    response_model=PaginatedResponse,
    summary="List generated articles",
    description="Returns paginated AI-generated news articles, newest first.",
)
async def get_articles(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    workflow_id: Optional[str] = Query(None, description="Filter by workflow ID"),
) -> PaginatedResponse:
    items, total = await list_articles(page=page, limit=limit, workflow_id=workflow_id)
    return PaginatedResponse(
        success=True,
        total=total,
        page=page,
        limit=limit,
        data=items,
    )


@router.get(
    "/articles/{article_id}",
    summary="Get a single article",
)
async def get_article_detail(article_id: str):
    article = await get_article(article_id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Article '{article_id}' not found.",
        )
    return {"success": True, "data": article}
