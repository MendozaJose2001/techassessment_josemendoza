from pydantic import field_validator
from typing import Optional
from sqlmodel import SQLModel
from uuid import UUID
from utils.validator import Validator


# ── Auth schemas ───────────────────────────────────────────────────────────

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
    
# ── User schemas ─────────────────────────────────────────────────────────

class CreateRecord(SQLModel):
    sepal_length: float
    sepal_width: float
    petal_length: float
    petal_width: float

    @field_validator("sepal_length", "sepal_width", "petal_length", "petal_width")
    @classmethod
    def validate_characteristic(cls, value: float) -> float:
        return Validator.validate_characteristic(value)


class CreateRecordResponse(SQLModel):
    public_id: UUID
    sepal_length: float
    sepal_width: float
    petal_length: float
    petal_width: float
    iris_type: str
    
class RecordsResponse(SQLModel):
    filter_applied: Optional[str] = None
    records: list[CreateRecordResponse]
    page: int
    total_pages: int
    
# ── Health schemas ─────────────────────────────────────────────────────────

class HealthResponse(SQLModel):
    status: str
    database: str
    classifier: str