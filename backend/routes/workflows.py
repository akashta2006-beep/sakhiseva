"""
Workflow routes:
  GET /workflows              — paginated list
  GET /workflow/{id}          — single workflow + traces
"""

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from models.schemas import PaginatedResponse, WorkflowResponse
from services.trace_service import list_traces
from services.workflow_service import get_workflow, list_workflows

logger = logging.getLogger("pulsewire.routes.workflows")
router = APIRouter()


@router.get(
    "/workflows",
    response_model=PaginatedResponse,
    summary="List all workflows",
    description="Returns a paginated list of all AI journalism workflows, ordered newest first.",
)
async def get_workflows(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    status: Optional[str] = Query(
        None,
        description="Filter by status: pending | running | completed | failed",
    ),
) -> PaginatedResponse:
    items, total = await list_workflows(page=page, limit=limit, status=status)
    return PaginatedResponse(
        success=True,
        total=total,
        page=page,
        limit=limit,
        data=items,
    )


@router.get(
    "/workflow/{workflow_id}",
    summary="Get workflow details + traces",
    description=(
        "Returns the full workflow document along with all trace events "
        "for that workflow (agent calls, publishing events, etc.)."
    ),
)
async def get_workflow_detail(workflow_id: str):
    wf = await get_workflow(workflow_id)
    if not wf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workflow '{workflow_id}' not found.",
        )

    traces = await list_traces(workflow_id)

    return {
        "success": True,
        "workflow": wf,
        "traces": traces,
    }
