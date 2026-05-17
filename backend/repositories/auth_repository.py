from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
from models.tables import Users


class AuthRepository:

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_username(
        self, 
        user_name: str
        ) -> Optional[Users]:
        
        result = await self._session.execute(
            select(Users).where(Users.user_name == user_name)
        )
        return result.scalars().first()

    async def insert(
        self, 
        user_name: str, 
        password_hash: str
        ) -> Users:
        
        user = Users(user_name=user_name, password=password_hash)
        self._session.add(user)
        await self._session.flush()
        return user