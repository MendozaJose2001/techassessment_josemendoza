from typing import Optional, cast
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select, func
from models.tables import Users, Flowers


class UserRepository:

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_user(self, user_name: str) -> Optional[Users]:

        result = await self._session.execute(
            select(Users).where(Users.user_name == user_name)
        )
        return result.scalars().first()

    async def insert_flower(
        self,
        user_name: str,
        sepal_length: float,
        sepal_width: float,
        petal_length: float,
        petal_width: float,
        iris_type: str,
    ) -> Optional[Flowers]:

        user = await self.get_user(user_name)

        if not user:
            return None

        flower = Flowers(
            user_id= cast(int, user.id),
            sepal_length=sepal_length,
            sepal_width=sepal_width,
            petal_length=petal_length,
            petal_width=petal_width,
            iris_type=iris_type,
        )
        self._session.add(flower)
        await self._session.flush()
        return flower

    async def get_records(
        self,
        user_name: str,
        page: int,
        page_size: int,
        iris_type: Optional[str] = None,
    ) -> Optional[tuple[list[Flowers], int]]:

        user = await self.get_user(user_name)

        if not user:
            return None

        base_query = (
            select(Flowers)
            .join(Users)
            .where(Users.id == user.id)
        )

        if iris_type is not None:
            base_query = base_query.where(Flowers.iris_type == iris_type)

        count_result = await self._session.execute(
            select(func.count()).select_from(base_query.subquery())
        )
        total = count_result.scalar_one()

        offset = (page - 1) * page_size
        records_result = await self._session.execute(
            base_query.offset(offset).limit(page_size)
        )
        records = list(records_result.scalars().all())

        return records, total
    
    async def update_record(
        self,
        user_name: str,
        public_id: UUID,
        sepal_length: float,
        sepal_width: float,
        petal_length: float,
        petal_width: float,
        iris_type: str,
    ) -> Optional[Flowers]:

        user = await self.get_user(user_name)

        if not user:
            return None

        result = await self._session.execute(
            select(Flowers)
            .join(Users)
            .where(Flowers.public_id == public_id)
            .where(Users.id == user.id)
        )
        flower = result.scalars().first()

        if not flower:
            return None

        flower.sepal_length = sepal_length
        flower.sepal_width = sepal_width
        flower.petal_length = petal_length
        flower.petal_width = petal_width
        flower.iris_type = iris_type

        self._session.add(flower)
        await self._session.flush()
        return flower
    
    async def delete_record(
        self,
        user_name: str,
        public_id: UUID,
    ) -> bool:

        user = await self.get_user(user_name)

        if not user:
            return False

        result = await self._session.execute(
            select(Flowers)
            .join(Users)
            .where(Flowers.public_id == public_id)
            .where(Users.id == user.id)
        )
        flower = result.scalars().first()

        if not flower:
            return False

        await self._session.delete(flower)
        await self._session.flush()
        return True