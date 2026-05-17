from pydantic import field_validator
from sqlmodel import SQLModel

from utils.validator import Validator


class RegisterRequest(SQLModel):
    user_name: str
    password: str

    @field_validator("user_name")
    @classmethod
    def validate_user_name(cls, value: str) -> str:
        return Validator.validate_user_name(value)

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        return Validator.validate_password(value)


class TokenResponse(SQLModel):
    access_token: str
    token_type: str = "bearer"
    
class LoginRequest(SQLModel):
    user_name: str
    password: str