"""
Workflow service — CRUD + state management for the 'workflows' collection.
Member 3 (AI Agents) will call `create_workflow` and `update_workflow_status`
through a shared service import.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Optional

from database.connection import workflows_col
from models.schemas import (
    WorkflowCreate,
    WorkflowDocument,
    WorkflowStatus,
)

logger = logging.getLogger("pulsewire.services.workflow")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _serialize(doc: dict) -> dict:
    """Strip MongoDB internal _id before returning to caller."""
    doc.pop("_id", None)
    return doc


# ---------------------------------------------------------------------------
# CRUD
# ---------------------------------------------------------------------------
async def create_workflow(payload: WorkflowCreate) -> WorkflowDocument:
    """
    Persist a new workflow document in PENDING state.
    Returns the created WorkflowDocument.
    """
    doc = WorkflowDocument(
        topic=payload.topic,
        source_url=payload.source_url,
        metadata=payload.metadata,
    )
    await workflows_col().insert_one(doc.dict())
    logger.info("Workflow created: %s | topic=%s", doc.workflow_id, doc.topic)
    return doc


async def get_workflow(workflow_id: str) -> Optional[dict]:
    """Fetch a single workflow by workflow_id."""
    raw = await workflows_col().find_one({"workflow_id": workflow_id})
    if raw:
        return _serialize(raw)
    return None


async def list_workflows(
    page: int = 1,
    limit: int = 20,
    status: Optional[str] = None,
) -> tuple[list[dict], int]:
    """
    Return paginated list of workflows, optionally filtered by status.
    Returns (items, total_count).
    """
    query: dict[str, Any] = {}
    if status:
        query["status"] = status

    col = workflows_col()
    total = await col.count_documents(query)
    skip = (page - 1) * limit

    cursor = col.find(query).sort("created_at", -1).skip(skip).limit(limit)
    items = [_serialize(doc) async for doc in cursor]
    return items, total


async def update_workflow_status(
    workflow_id: str,
    status: WorkflowStatus,
    error: Optional[str] = None,
    extra: Optional[dict] = None,
) -> bool:
    """
    Update workflow status.  Sets started_at / completed_at timestamps
    automatically based on the new status.

    Called by:
    - This service (internally)
    - Member 3 AI agent orchestration (via import)
    """
    now = _utcnow()
    update: dict[str, Any] = {"status": status.value}

    if status == WorkflowStatus.running:
        update["started_at"] = now
    elif status in (WorkflowStatus.completed, WorkflowStatus.failed):
        update["completed_at"] = now

    if error:
        update["error"] = error

    if extra:
        # Merge extra metadata fields
        for k, v in extra.items():
            update[f"metadata.{k}"] = v

    result = await workflows_col().update_one(
        {"workflow_id": workflow_id},
        {"$set": update},
    )
    updated = result.modified_count > 0
    if updated:
        logger.info(
            "Workflow %s → status=%s", workflow_id, status.value
        )
    else:
        logger.warning("Workflow %s not found for status update.", workflow_id)
    return updated


async def delete_workflow(workflow_id: str) -> bool:
    """Hard-delete a workflow document (admin/test use)."""
    result = await workflows_col().delete_one({"workflow_id": workflow_id})
    return result.deleted_count > 0
