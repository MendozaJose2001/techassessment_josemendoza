# Creates all database tables on startup if they do not already exist.
# Models must be imported before create_all() so SQLModel registers them.
from sqlmodel import SQLModel
from config.session import engine
from models.tables import Users, Flowers  # noqa F401


async def setup_database():

    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
