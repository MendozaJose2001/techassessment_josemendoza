from fastapi import APIRouter, status

from models.schemas import HealthResponse
from utils.dependencies import HealthServiceDep

router = APIRouter(prefix="/health", tags=["health"])


@router.get(
    "",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Check application health status",
)
async def health_check(service: HealthServiceDep) -> HealthResponse:
    return await service.check()
