"""
Article service — CRUD for the 'articles' collection.
Member 3 (AI Agents) will call save_article after generation.
"""

from __future__ import annotations

import logging
from typing import Any, Optional

from database.connection import articles_col
from models.schemas import ArticleDocument

logger = logging.getLogger("pulsewire.services.article")


def _serialize(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


async def save_article(
    workflow_id: str,
    title: str,
    summary: str,
    article: str,
    sources: Optional[list[str]] = None,
    metadata: Optional[dict] = None,
) -> ArticleDocument:
    """
    Persist a generated article to MongoDB.
    Intended to be called by Member 3's Article Agent.
    """
    doc = ArticleDocument(
        workflow_id=workflow_id,
        title=title,
        summary=summary,
        article=article,
        sources=sources or [],
        metadata=metadata or {},
    )
    await articles_col().insert_one(doc.dict())
    logger.info(
        "Article saved: %s | workflow=%s | title=%s",
        doc.article_id, workflow_id, title,
    )
    return doc


async def get_article(article_id: str) -> Optional[dict]:
    raw = await articles_col().find_one({"article_id": article_id})
    return _serialize(raw) if raw else None


async def get_article_by_workflow(workflow_id: str) -> Optional[dict]:
    raw = await articles_col().find_one({"workflow_id": workflow_id})
    return _serialize(raw) if raw else None


async def list_articles(
    page: int = 1,
    limit: int = 20,
    workflow_id: Optional[str] = None,
) -> tuple[list[dict], int]:
    query: dict[str, Any] = {}
    if workflow_id:
        query["workflow_id"] = workflow_id

    col = articles_col()
    total = await col.count_documents(query)
    skip = (page - 1) * limit
    cursor = col.find(query).sort("created_at", -1).skip(skip).limit(limit)
    items = [_serialize(doc) async for doc in cursor]
    return items, total
