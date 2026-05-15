"""
Post service — CRUD for the 'posts' collection.
Member 4 (Publishing) will call save_post and update_post_status.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Optional

from database.connection import posts_col
from models.schemas import Platform, PostDocument, PostStatus

logger = logging.getLogger("pulsewire.services.post")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _serialize(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


async def save_post(
    workflow_id: str,
    platform: Platform,
    content: str,
    metadata: Optional[dict] = None,
) -> PostDocument:
    """
    Persist a generated social post (before publishing).
    Called by Member 3 Social Agent or Member 4 Publishing Agent.
    """
    doc = PostDocument(
        workflow_id=workflow_id,
        platform=platform,
        content=content,
        metadata=metadata or {},
    )
    await posts_col().insert_one(doc.dict())
    logger.info(
        "Post saved: %s | workflow=%s | platform=%s",
        doc.post_id, workflow_id, platform,
    )
    return doc


async def update_post_status(
    post_id: str,
    status: PostStatus,
    error: Optional[str] = None,
) -> bool:
    """
    Update post publishing status.
    Called by Member 4 Publishing Agent after attempting to publish.
    """
    update: dict[str, Any] = {"status": status.value}
    if status == PostStatus.published:
        update["published_at"] = _utcnow()
    if error:
        update["error"] = error

    result = await posts_col().update_one(
        {"post_id": post_id},
        {"$set": update},
    )
    return result.modified_count > 0


async def get_post(post_id: str) -> Optional[dict]:
    raw = await posts_col().find_one({"post_id": post_id})
    return _serialize(raw) if raw else None


async def list_posts(
    page: int = 1,
    limit: int = 20,
    workflow_id: Optional[str] = None,
    platform: Optional[str] = None,
    status: Optional[str] = None,
) -> tuple[list[dict], int]:
    query: dict[str, Any] = {}
    if workflow_id:
        query["workflow_id"] = workflow_id
    if platform:
        query["platform"] = platform
    if status:
        query["status"] = status

    col = posts_col()
    total = await col.count_documents(query)
    skip = (page - 1) * limit
    cursor = col.find(query).sort("created_at", -1).skip(skip).limit(limit)
    items = [_serialize(doc) async for doc in cursor]
    return items, total
