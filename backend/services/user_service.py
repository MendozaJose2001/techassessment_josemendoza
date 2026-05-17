import numpy as np
from math import ceil
from uuid import UUID
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ml.pipeline_manager import IrisClassifier
from models.schemas import CreateRecord, CreateRecordResponse, RecordsResponse
from repositories.user_repository import UserRepository

_PAGE_SIZE: int = 4

class UserService:

    def __init__(self, session: AsyncSession) -> None:
        self._repo = UserRepository(session)

    async def create_record(
        self,
        data: CreateRecord,
        user_name: str,
        classifier: IrisClassifier,
    ) -> CreateRecordResponse:

        # P3 — Clasificar flor
        try:
            X = np.array([[
                data.sepal_length,
                data.sepal_width,
                data.petal_length,
                data.petal_width,
            ]])
            iris_type: str = classifier.predict(X)[0]

        except RuntimeError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Classification error: {e}",
            )

        # P4 — Crear registro
        flower = await self._repo.insert_flower(
            user_name=user_name,
            sepal_length=data.sepal_length,
            sepal_width=data.sepal_width,
            petal_length=data.petal_length,
            petal_width=data.petal_width,
            iris_type=iris_type,
        )

        if flower is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found.",
            )

        if flower.public_id is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Flower record creation failed unexpectedly.",
            )

        return CreateRecordResponse(
            public_id=flower.public_id,
            sepal_length=flower.sepal_length,
            sepal_width=flower.sepal_width,
            petal_length=flower.petal_length,
            petal_width=flower.petal_width,
            iris_type=flower.iris_type,
        )
        
    async def get_records(
        self,
        user_name: str,
        page: int,
        iris_type: Optional[str] = None,
    ) -> RecordsResponse:

        if iris_type is not None:
            valid_types = IrisClassifier.get_types()
            if iris_type not in valid_types:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Invalid iris_type. Valid values are: {valid_types}",
                )

        result = await self._repo.get_records(
            user_name=user_name,
            page=page,
            page_size=_PAGE_SIZE,
            iris_type=iris_type,
        )
        
        if result is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found.",
            )
        
        records, total = result

        total_pages = ceil(total / _PAGE_SIZE) if total > 0 else 0

        return RecordsResponse(
            filter_applied=iris_type,
            records=[
                CreateRecordResponse(
                    public_id=f.public_id,
                    sepal_length=f.sepal_length,
                    sepal_width=f.sepal_width,
                    petal_length=f.petal_length,
                    petal_width=f.petal_width,
                    iris_type=f.iris_type,
                )
                for f in records
            ],
            page=page,
            total_pages=total_pages,
        )
        
    async def update_record(
        self,
        data: CreateRecord,
        user_name: str,
        public_id: UUID,
        classifier: IrisClassifier,
    ) -> CreateRecordResponse:

        try:
            X = np.array([[
                data.sepal_length,
                data.sepal_width,
                data.petal_length,
                data.petal_width,
            ]])
            iris_type: str = classifier.predict(X)[0]

        except RuntimeError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Classification error: {e}",
            )

        flower = await self._repo.update_record(
            user_name=user_name,
            public_id=public_id,
            sepal_length=data.sepal_length,
            sepal_width=data.sepal_width,
            petal_length=data.petal_length,
            petal_width=data.petal_width,
            iris_type=iris_type,
        )

        if flower is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Record not found.",
            )

        return CreateRecordResponse(
            public_id=flower.public_id,
            sepal_length=flower.sepal_length,
            sepal_width=flower.sepal_width,
            petal_length=flower.petal_length,
            petal_width=flower.petal_width,
            iris_type=flower.iris_type,
        )
    
    async def delete_record(
        self,
        user_name: str,
        public_id: UUID,
    ) -> None:

        deleted = await self._repo.delete_record(
            user_name=user_name,
            public_id=public_id,
        )

        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Record not found.",
            )