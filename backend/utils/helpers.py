"""
General utility helpers shared across the backend.
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId

logger = logging.getLogger("pulsewire.utils")


# ---------------------------------------------------------------------------
# DateTime
# ---------------------------------------------------------------------------
def utcnow() -> datetime:
    """Return timezone-aware UTC now."""
    return datetime.now(timezone.utc)


def format_dt(dt: datetime | None) -> str | None:
    """Return ISO 8601 string or None."""
    if dt is None:
        return None
    return dt.isoformat()


# ---------------------------------------------------------------------------
# MongoDB document helpers
# ---------------------------------------------------------------------------
def serialize_doc(doc: dict) -> dict:
    """
    Recursively convert a raw MongoDB document to a JSON-serialisable dict.
    - Removes _id (ObjectId)
    - Converts nested ObjectIds to strings
    - Converts datetimes to ISO strings
    """
    if doc is None:
        return {}

    result: dict[str, Any] = {}
    for k, v in doc.items():
        if k == "_id":
            continue  # drop internal Mongo ID
        if isinstance(v, ObjectId):
            result[k] = str(v)
        elif isinstance(v, datetime):
            result[k] = v.isoformat()
        elif isinstance(v, dict):
            result[k] = serialize_doc(v)
        elif isinstance(v, list):
            result[k] = [
                serialize_doc(i) if isinstance(i, dict) else i for i in v
            ]
        else:
            result[k] = v
    return result


# ---------------------------------------------------------------------------
# Pagination helper
# ---------------------------------------------------------------------------
def paginate(items: list, page: int, limit: int) -> dict:
    """Return a standard pagination envelope."""
    return {
        "total": len(items),
        "page": page,
        "limit": limit,
        "data": items,
    }


# ---------------------------------------------------------------------------
# Safe string truncation (for log messages)
# ---------------------------------------------------------------------------
def truncate(text: str, max_len: int = 120) -> str:
    if len(text) <= max_len:
        return text
    return text[:max_len] + "…"
