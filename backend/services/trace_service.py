"""
Trace service — write and read Omium-style workflow traces.
Member 4 (Publishing + Omium) will call add_trace to record events.
Member 2 exposes the traces through the workflow detail API.
"""

from __future__ import annotations

import logging
from typing import Any, Optional

from database.connection import traces_col
from models.schemas import TraceDocument, TraceEventType

logger = logging.getLogger("pulsewire.services.trace")


def _serialize(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


async def add_trace(
    workflow_id: str,
    event_type: TraceEventType,
    message: str,
    agent: Optional[str] = None,
    data: Optional[dict] = None,
) -> TraceDocument:
    """
    Append a new trace event for a workflow.
    Can be called by any member/agent across the codebase.

    Example:
        await add_trace(
            workflow_id=wf_id,
            event_type=TraceEventType.agent_started,
            agent="ResearchAgent",
            message="Research agent started for topic: AI chip breakthrough",
        )
    """
    doc = TraceDocument(
        workflow_id=workflow_id,
        event_type=event_type,
        agent=agent,
        message=message,
        data=data or {},
    )
    await traces_col().insert_one(doc.dict())
    logger.debug(
        "Trace [%s] workflow=%s agent=%s — %s",
        event_type.value, workflow_id, agent, message,
    )
    return doc


async def list_traces(
    workflow_id: str,
    event_type: Optional[str] = None,
) -> list[dict]:
    """Return all trace entries for a given workflow, oldest first."""
    query: dict[str, Any] = {"workflow_id": workflow_id}
    if event_type:
        query["event_type"] = event_type

    cursor = traces_col().find(query).sort("timestamp", 1)
    return [_serialize(doc) async for doc in cursor]
