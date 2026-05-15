"""
MongoDB Atlas connection manager.
Uses Motor (async driver) so every DB call is non-blocking.
"""

import logging
import os

from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("pulsewire.database")

# ---------------------------------------------------------------------------
# Singleton state
# ---------------------------------------------------------------------------
_client: AsyncIOMotorClient | None = None
_db = None


async def connect_db() -> None:
    """Open the MongoDB Atlas connection and initialise indexes."""
    global _client, _db

    uri = os.getenv("MONGODB_URI")
    db_name = os.getenv("MONGODB_DB_NAME", "pulsewire")

    if not uri:
        raise RuntimeError(
            "MONGODB_URI is not set. Please add it to your .env file."
        )

    _client = AsyncIOMotorClient(uri)
    _db = _client[db_name]

    # Ensure indexes on startup for fast lookups
    await _ensure_indexes()
    logger.info("Database '%s' ready.", db_name)


async def close_db() -> None:
    """Close the MongoDB connection gracefully."""
    global _client
    if _client:
        _client.close()
        _client = None
        logger.info("MongoDB connection closed.")


def get_db():
    """
    Return the active database handle.
    Raises RuntimeError if called before connect_db().
    """
    if _db is None:
        raise RuntimeError("Database not initialised. Call connect_db() first.")
    return _db


# ---------------------------------------------------------------------------
# Collection helpers — import these in services/routes
# ---------------------------------------------------------------------------
def get_collection(name: str):
    return get_db()[name]


def workflows_col():
    return get_collection("workflows")


def articles_col():
    return get_collection("articles")


def posts_col():
    return get_collection("posts")


def traces_col():
    return get_collection("traces")


# ---------------------------------------------------------------------------
# Index setup
# ---------------------------------------------------------------------------
async def _ensure_indexes() -> None:
    db = get_db()

    # workflows
    await db["workflows"].create_index("workflow_id", unique=True)
    await db["workflows"].create_index("status")
    await db["workflows"].create_index("created_at")

    # articles
    await db["articles"].create_index("workflow_id")
    await db["articles"].create_index("created_at")

    # posts
    await db["posts"].create_index("workflow_id")
    await db["posts"].create_index("platform")
    await db["posts"].create_index("status")

    # traces
    await db["traces"].create_index("workflow_id")
    await db["traces"].create_index("event_type")
    await db["traces"].create_index("timestamp")

    logger.info("MongoDB indexes ensured.")
