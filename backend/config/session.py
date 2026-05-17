import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager
from typing import AsyncIterator

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession


load_dotenv()

url = os.environ["DB_URL_SERVICE"]

engine = create_async_engine(
        url,
        pool_size=5,
        max_overflow=5,
        pool_timeout=30,
        pool_recycle=1800,
        pool_pre_ping=True,
    )

@asynccontextmanager
async def get_session() -> AsyncIterator[AsyncSession]:
   
    async with AsyncSession(engine, expire_on_commit=False) as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise