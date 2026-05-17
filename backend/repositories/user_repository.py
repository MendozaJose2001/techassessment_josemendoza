from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from models.tables import Users, Flowers


class UserRepository:

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def insert_flower(
        self,
        user_name: str,
        sepal_length: float,
        sepal_width: float,
        petal_length: float,
        petal_width: float,
        iris_type: str,
    ) -> Optional[Flowers]:

        result = await self._session.execute(
            select(Users.id).where(Users.user_name == user_name)
        )
        user_id = result.scalar_one_or_none()

        if user_id is None:
            return None

        flower = Flowers(
            user_id=user_id,
            sepal_length=sepal_length,
            sepal_width=sepal_width,
            petal_length=petal_length,
            petal_width=petal_width,
            iris_type=iris_type,
        )
        self._session.add(flower)
        await self._session.flush()
        return flower