"""
POST /webhook/news — entry point for RSS feed / external triggers.

When called:
  1. Validates the payload
  2. Creates a workflow in PENDING state
  3. Enqueues execute_workflow as a BackgroundTask
  4. Returns immediately with workflow_id so the caller can poll status
"""

import logging

from fastapi import APIRouter, BackgroundTasks, HTTPException, status

from models.schemas import (
    NewsWebhookPayload,
    TraceEventType,
    WebhookResponse,
    WorkflowCreate,
)
from services.background_tasks import execute_workflow
from services.trace_service import add_trace
from services.workflow_service import create_workflow

logger = logging.getLogger("pulsewire.routes.webhook")
router = APIRouter()


@router.post(
    "/news",
    response_model=WebhookResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Trigger a new news workflow",
    description=(
        "Accepts a news topic / headline and immediately starts the "
        "autonomous AI journalism pipeline in the background."
    ),
)
async def news_webhook(
    payload: NewsWebhookPayload,
    background_tasks: BackgroundTasks,
) -> WebhookResponse:
    """
    Trigger a new PulseWire AI workflow from a news event.

    - **topic**: Headline or topic string (required)
    - **source_url**: Original RSS/source URL (optional)
    - **metadata**: Any additional key-value pairs (optional)
    """
    logger.info("Webhook received | topic=%s", payload.topic)

    # Create workflow document
    try:
        wf = await create_workflow(
            WorkflowCreate(
                topic=payload.topic,
                source_url=payload.source_url,
                metadata=payload.metadata,
            )
        )
    except Exception as exc:
        logger.exception("Failed to create workflow: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create workflow: {exc}",
        ) from exc

    # Record webhook trace
    await add_trace(
        workflow_id=wf.workflow_id,
        event_type=TraceEventType.webhook_received,
        message=f"Webhook received for topic: {payload.topic}",
        data={
            "topic": payload.topic,
            "source_url": payload.source_url,
            "metadata": payload.metadata,
        },
    )

    # Enqueue the AI pipeline as a background task (non-blocking)
    background_tasks.add_task(
        execute_workflow,
        workflow_id=wf.workflow_id,
        topic=wf.topic,
        source_url=wf.source_url,
    )

    logger.info(
        "Workflow enqueued | workflow_id=%s | topic=%s",
        wf.workflow_id, payload.topic,
    )

    return WebhookResponse(
        message="Workflow started successfully",
        workflow_id=wf.workflow_id,
        status=wf.status,
    )
