import numpy as np
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ml.pipeline_manager import IrisClassifier
from models.schemas import CreateRecord, CreateRecordResponse
from repositories.user_repository import UserRepository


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