import jwt

from datetime import datetime, timedelta, timezone
from config.settings import settings


class JWTHandler:

    _SECRET_KEY: str = settings.JWT_SECRET_KEY
    _ALGORITHM: str = settings.JWT_ALGORITHM
    _ACCESS_TOKEN_EXPIRE_MINUTES: int = settings.JWT_EXPIRE_MINUTES

    @classmethod
    def create_access_token(cls, user_name: str) -> str:

        expire = datetime.now(timezone.utc) + timedelta(
            minutes=cls._ACCESS_TOKEN_EXPIRE_MINUTES
        )
        payload = {
            "sub": user_name,
            "exp": expire
        }
        return jwt.encode(payload=payload, key=cls._SECRET_KEY, algorithm=cls._ALGORITHM)


    @classmethod
    def decode_access_token(cls, token: str) -> dict:

        return jwt.decode(
            token,
            cls._SECRET_KEY,
            algorithms=[cls._ALGORITHM]
        )
