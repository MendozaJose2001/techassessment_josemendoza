from typing import Annotated, AsyncGenerator
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import ExpiredSignatureError, InvalidTokenError

from config.session import get_session
from ml.pipeline_manager import IrisClassifier
from services.auth_service import AuthService
from services.user_service import UserService
from services.health_service import HealthService
from utils.jwt_handler import JWTHandler

# ── ML Model ───────────────────────────────────────────────────────────────


def get_classifier(request: Request) -> IrisClassifier:
    return request.app.state.classifier


ClassifierDep = Annotated[IrisClassifier, Depends(get_classifier)]

# ── Services ───────────────────────────────────────────────────────────────


async def get_auth_service() -> AsyncGenerator[AuthService, None]:
    async with get_session() as session:
        yield AuthService(session)


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]


async def get_user_service() -> AsyncGenerator[UserService, None]:
    async with get_session() as session:
        yield UserService(session)


UserServiceDep = Annotated[UserService, Depends(get_user_service)]

# ── Auth middleware ────────────────────────────────────────────────────────

_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


async def get_current_user(token: Annotated[str, Depends(_oauth2_scheme)]) -> str:

    try:
        payload = JWTHandler.decode_access_token(token)
        user_name: str | None = payload.get("sub")

        if user_name is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload.",
            )
        return user_name

    except ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired.",
        )
    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token.",
        )


CurrentUserDep = Annotated[str, Depends(get_current_user)]

# ── Health ─────────────────────────────────────────────────────────


async def get_health_service(
    classifier: ClassifierDep,
) -> AsyncGenerator[HealthService, None]:
    async with get_session() as session:
        yield HealthService(session, classifier)


HealthServiceDep = Annotated[HealthService, Depends(get_health_service)]
