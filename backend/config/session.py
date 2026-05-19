from contextlib import asynccontextmanager
from typing import AsyncIterator

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession

from config.settings import settings

_DB_URL = settings.DB_URL_SERVICE

# Single shared engine for the entire application lifetime.
# pool_pre_ping=True drops stale connections before reuse,
# which prevents errors after MySQL restarts or idle timeouts.
engine = create_async_engine(
    _DB_URL,
    pool_size=5,
    max_overflow=5,
    pool_timeout=30,
    pool_recycle=1800,
    pool_pre_ping=True,
)


@asynccontextmanager
async def get_session() -> AsyncIterator[AsyncSession]:
    """Yield a database session with automatic commit and rollback.

    Commits on clean exit, rolls back on any exception, and always
    closes the session. Intended for use as a FastAPI dependency.
    """
    async with AsyncSession(engine, expire_on_commit=False) as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
