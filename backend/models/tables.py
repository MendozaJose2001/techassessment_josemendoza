from sqlmodel import SQLModel, Field, Relationship
from uuid import UUID, uuid4
from typing import Optional


class Users(SQLModel, table=True):
    
    __tablename__: str = "users" # type: ignore
    
    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )
    
    user_name: str = Field(
        unique=True,
        nullable=False
    )
    
    password: str = Field(
        nullable=False
    )
    
    flowers: list["Flowers"] = Relationship(
        back_populates="user",
        cascade_delete=True
    )
    
    
class Flowers(SQLModel, table=True):
    
    __tablename__: str = "flowers" # type: ignore
    
    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )
    
    public_id: UUID = Field(
        default_factory=uuid4,
        unique=True,
        nullable=False,
        index=True
    )        
    
    user_id: int = Field(
        foreign_key="users.id",
        ondelete="CASCADE",
        nullable=False
    )
    
    sepal_length: float = Field(
        nullable=False
    )
    
    sepal_width: float = Field(
        nullable=False
    )
    
    petal_length: float = Field(
        nullable=False
    )
    
    petal_width: float = Field(
        nullable=False
    )
    
    iris_type: str = Field(
        nullable=False
    )
    
    user: Users = Relationship(
        back_populates="flowers"
    )
