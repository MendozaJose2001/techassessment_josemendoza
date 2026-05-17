from typing import Annotated, AsyncGenerator
from fastapi import APIRouter, status

from models.schemas import RegisterRequest, TokenResponse, LoginRequest
from utils.dependencies import AuthServiceDep

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    responses={
        409: {"description": "user_name already registered."},
        422: {"description": "Validation error — invalid user_name or password format."},
        500: {"description": "Unexpected error during user creation."},
    },
)
async def register(
    data: RegisterRequest,
    service: AuthServiceDep,
) -> TokenResponse:
    return await service.register(data)

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate user and issue access token",
    responses={
        401: {"description": "Invalid credentials."},
    },
)
async def login(
    data: LoginRequest,
    service: AuthServiceDep,
) -> TokenResponse:
    return await service.login(data)