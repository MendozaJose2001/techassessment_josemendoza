import numpy as np
from math import ceil
from uuid import UUID
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from ml.pipeline_manager import IrisClassifier
from models.schemas import CreateRecord, CreateRecordResponse, RecordsResponse
from repositories.user_repository import UserRepository
from utils.validator import Validator

# Number of flower records returned per page.
_PAGE_SIZE: int = 4


class UserService:
    """Handles all business logic for flower record operations.

    Coordinates classification (ML layer), persistence (repository layer),
    and input validation. HTTP exceptions are raised here — repositories
    return None or bool to signal missing/unauthorized resources.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._repo = UserRepository(session)

    async def create_record(
        self, data: CreateRecord, user_name: str, classifier: IrisClassifier
    ) -> CreateRecordResponse:
        """Classify a flower and persist the result.

        Args:
            data: Sepal and petal measurements from the request body.
            user_name: Authenticated user extracted from the JWT.
            classifier: The loaded IrisClassifier from app.state.

        Returns:
            The created flower record including the predicted iris_type.

        Raises:
            HTTPException 500: If classification or record creation fails.
            HTTPException 401: If the user does not exist in the database.
        """
        # Step 1 — Run classification
        try:
            X = np.array(
                [
                    [
                        data.sepal_length,
                        data.sepal_width,
                        data.petal_length,
                        data.petal_width,
                    ]
                ]
            )
            iris_type: str = classifier.predict(X)[0]
        except RuntimeError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Classification error: {e}",
            )

        # Step 2 — Persist record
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
                status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found."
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
        self, user_name: str, page: int, iris_type: Optional[str] = None
    ) -> RecordsResponse:
        """Return a paginated list of flower records for the authenticated user.

        Args:
            user_name: Authenticated user extracted from the JWT.
            page: 1-based page number.
            iris_type: Optional species filter. Validated against known types.

        Returns:
            Paginated response with records and total page count.

        Raises:
            HTTPException 422: If iris_type is not a valid species value.
            HTTPException 401: If the user does not exist in the database.
        """
        if iris_type is not None:
            try:
                Validator.validate_iris_type(iris_type)
            except ValueError as e:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e)
                )

        result = await self._repo.get_records(
            user_name=user_name, page=page, page_size=_PAGE_SIZE, iris_type=iris_type
        )

        if result is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found."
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
        """Reclassify and update an existing flower record.

        Only the owner of the record can update it — the repository JOIN
        enforces ownership by filtering on both public_id and user_id.

        Args:
            data: New sepal and petal measurements.
            user_name: Authenticated user extracted from the JWT.
            public_id: UUID of the record to update.
            classifier: The loaded IrisClassifier from app.state.

        Returns:
            The updated flower record with the new iris_type.

        Raises:
            HTTPException 500: If classification fails.
            HTTPException 404: If the record is not found or does not belong
                               to the authenticated user.
        """
        try:
            X = np.array(
                [
                    [
                        data.sepal_length,
                        data.sepal_width,
                        data.petal_length,
                        data.petal_width,
                    ]
                ]
            )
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
                status_code=status.HTTP_404_NOT_FOUND, detail="Record not found."
            )

        return CreateRecordResponse(
            public_id=flower.public_id,
            sepal_length=flower.sepal_length,
            sepal_width=flower.sepal_width,
            petal_length=flower.petal_length,
            petal_width=flower.petal_width,
            iris_type=flower.iris_type,
        )

    async def delete_record(self, user_name: str, public_id: UUID) -> None:
        """Delete a flower record owned by the authenticated user.

        Args:
            user_name: Authenticated user extracted from the JWT.
            public_id: UUID of the record to delete.

        Raises:
            HTTPException 404: If the record is not found or does not belong
                               to the authenticated user.
        """
        deleted = await self._repo.delete_record(
            user_name=user_name, public_id=public_id
        )

        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Record not found."
            )
