from fastapi import APIRouter, status

from models.schemas import CreateRecordResponse, CreateRecord
from utils.dependencies import UserServiceDep, CurrentUserDep, ClassifierDep

router = APIRouter(prefix="/user", tags=["user"])


@router.post(
    "/flower",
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