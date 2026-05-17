# src/config/init_db.py
from sqlmodel import SQLModel
from config.session import engine
from models.tables import Users, Flowers  # noqa F401


async def setup_database():

    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
