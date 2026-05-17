from fastapi import APIRouter, status
from uuid import UUID
from typing import Optional
from models.schemas import CreateRecordResponse, CreateRecord, RecordsResponse
from utils.dependencies import UserServiceDep, CurrentUserDep, ClassifierDep

router = APIRouter(prefix="/user", tags=["user"])


@router.post(
    "/record",
    response_model=CreateRecordResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Classify and register an iris flower",
    responses={
        401: {"description": "Invalid or expired token."},
        422: {"description": "Flower characteristics out of valid range."},
        500: {"description": "Classification or database error."},
    },
)
async def create_flower(
    data: CreateRecord,
    service: UserServiceDep,
    current_user: CurrentUserDep,
    classifier: ClassifierDep,
) -> CreateRecordResponse:
    return await service.create_record(data, current_user, classifier)

@router.get(
    "/record",
    response_model=RecordsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get paginated flower records for the authenticated user",
    responses={
        401: {"description": "Invalid or expired token."},
        422: {"description": "Invalid iris_type filter."},
        500: {"description": "Database error."},
    },
)
async def get_flowers(
    service: UserServiceDep,
    current_user: CurrentUserDep,
    page: int = 1,
    iris_type: Optional[str] = None,
) -> RecordsResponse:
    return await service.get_records(current_user, page, iris_type)

@router.put(
    "/record/{public_id}",
    response_model=CreateRecordResponse,
    status_code=status.HTTP_200_OK,
    summary="Update and reclassify an existing iris flower record",
    responses={
        401: {"description": "Invalid or expired token."},
        404: {"description": "Record not found."},
        422: {"description": "Flower characteristics out of valid range."},
        500: {"description": "Classification or database error."},
    },
)
async def update_flower(
    public_id: UUID,
    data: CreateRecord,
    service: UserServiceDep,
    current_user: CurrentUserDep,
    classifier: ClassifierDep,
) -> CreateRecordResponse:
    return await service.update_record(data, current_user, public_id, classifier)

@router.delete(
    "/record/{public_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an existing iris flower record",
    responses={
        401: {"description": "Invalid or expired token."},
        404: {"description": "Record not found."},
        500: {"description": "Database error."},
    },
)
async def delete_flower(
    public_id: UUID,
    service: UserServiceDep,
    current_user: CurrentUserDep,
) -> None:
    await service.delete_record(current_user, public_id)