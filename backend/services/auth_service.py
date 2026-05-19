from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from models.schemas import RegisterRequest, TokenResponse, LoginRequest
from repositories.auth_repository import AuthRepository
from utils.password_handler import Security
from utils.jwt_handler import JWTHandler


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = AuthRepository(session)

    async def register(self, data: RegisterRequest) -> TokenResponse:

        user = await self._repo.get_by_username(data.user_name)

        if user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"user_name '{data.user_name}' already registered.",
            )

        password_hash = Security.hash_password(data.password)
        user = await self._repo.insert(data.user_name, password_hash)

        if user.id is None:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="User creation failed unexpectedly.",
            )

        access_token = JWTHandler.create_access_token(user_name=user.user_name)

        return TokenResponse(access_token=access_token)

    async def login(self, data: LoginRequest) -> TokenResponse:

        user = await self._repo.get_by_username(data.user_name)

        # Always run verify_password to prevent timing attacks,
        # even when the user does not exist.
        if user is None:
            Security.verify_password(data.password, Security.dummy_hash())
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials."
            )

        if not Security.verify_password(data.password, user.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials."
            )

        access_token = JWTHandler.create_access_token(user_name=user.user_name)

        return TokenResponse(access_token=access_token)
