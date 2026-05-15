"""
Pydantic models for PulseWire AI.
These define the shape of every document stored in MongoDB
and every request/response body on the API.
"""

from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any, Optional
from uuid import uuid4

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Shared helpers
# ---------------------------------------------------------------------------
def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return str(uuid4())


# ===========================================================================
# ENUMS
# ===========================================================================
class WorkflowStatus(str, Enum):
    pending = "pending"
    running = "running"
    completed = "completed"
    failed = "failed"


class PostStatus(str, Enum):
    pending = "pending"
    published = "published"
    failed = "failed"


class Platform(str, Enum):
    telegram = "telegram"
    discord = "discord"
    reddit = "reddit"
    dashboard = "dashboard"


class TraceEventType(str, Enum):
    webhook_received = "webhook_received"
    workflow_started = "workflow_started"
    agent_started = "agent_started"
    agent_completed = "agent_completed"
    article_generated = "article_generated"
    post_generated = "post_generated"
    publishing_started = "publishing_started"
    publishing_completed = "publishing_completed"
    publishing_failed = "publishing_failed"
    workflow_completed = "workflow_completed"
    workflow_failed = "workflow_failed"


# ===========================================================================
# WORKFLOW
# ===========================================================================
class WorkflowCreate(BaseModel):
    """Payload used internally when creating a new workflow."""
    topic: str = Field(..., min_length=3, max_length=500, description="News topic / headline")
    source_url: Optional[str] = Field(None, description="Original RSS / source URL")
    metadata: dict[str, Any] = Field(default_factory=dict)


class WorkflowDocument(BaseModel):
    """Full workflow document as stored in MongoDB."""
    workflow_id: str = Field(default_factory=new_id)
    topic: str
    source_url: Optional[str] = None
    status: WorkflowStatus = WorkflowStatus.pending
    created_at: datetime = Field(default_factory=utcnow)
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error: Optional[str] = None
    metadata: dict[str, Any] = Field(default_factory=dict)

    class Config:
        use_enum_values = True


class WorkflowResponse(BaseModel):
    """API response shape for a workflow."""
    workflow_id: str
    topic: str
    source_url: Optional[str]
    status: str
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    error: Optional[str]
    metadata: dict[str, Any]


# ===========================================================================
# ARTICLE
# ===========================================================================
class ArticleDocument(BaseModel):
    """Article document as stored in MongoDB."""
    article_id: str = Field(default_factory=new_id)
    workflow_id: str
    title: str
    summary: str
    article: str
    sources: list[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=utcnow)
    metadata: dict[str, Any] = Field(default_factory=dict)

    class Config:
        use_enum_values = True


class ArticleResponse(BaseModel):
    article_id: str
    workflow_id: str
    title: str
    summary: str
    article: str
    sources: list[str]
    created_at: datetime
    metadata: dict[str, Any]


# ===========================================================================
# POST
# ===========================================================================
class PostDocument(BaseModel):
    """Social post document as stored in MongoDB."""
    post_id: str = Field(default_factory=new_id)
    workflow_id: str
    platform: Platform
    content: str
    status: PostStatus = PostStatus.pending
    published_at: Optional[datetime] = None
    error: Optional[str] = None
    created_at: datetime = Field(default_factory=utcnow)
    metadata: dict[str, Any] = Field(default_factory=dict)

    class Config:
        use_enum_values = True


class PostResponse(BaseModel):
    post_id: str
    workflow_id: str
    platform: str
    content: str
    status: str
    published_at: Optional[datetime]
    error: Optional[str]
    created_at: datetime
    metadata: dict[str, Any]


# ===========================================================================
# TRACE
# ===========================================================================
class TraceDocument(BaseModel):
    """Trace / audit log entry as stored in MongoDB."""
    trace_id: str = Field(default_factory=new_id)
    workflow_id: str
    event_type: TraceEventType
    agent: Optional[str] = None
    message: str
    data: dict[str, Any] = Field(default_factory=dict)
    timestamp: datetime = Field(default_factory=utcnow)

    class Config:
        use_enum_values = True


class TraceResponse(BaseModel):
    trace_id: str
    workflow_id: str
    event_type: str
    agent: Optional[str]
    message: str
    data: dict[str, Any]
    timestamp: datetime


# ===========================================================================
# WEBHOOK
# ===========================================================================
class NewsWebhookPayload(BaseModel):
    """
    Payload sent to POST /webhook/news.
    Can come from an RSS poller, external trigger, or manual test.
    """
    topic: str = Field(..., min_length=3, max_length=500)
    source_url: Optional[str] = Field(None)
    metadata: dict[str, Any] = Field(default_factory=dict)


class WebhookResponse(BaseModel):
    message: str
    workflow_id: str
    status: str


# ===========================================================================
# GENERIC API ENVELOPE
# ===========================================================================
class APIResponse(BaseModel):
    success: bool = True
    message: str = "OK"
    data: Any = None


class PaginatedResponse(BaseModel):
    success: bool = True
    total: int
    page: int
    limit: int
    data: list[Any]
