from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# Restaurant Basic Response (to avoid circular imports)
class RestaurantBasicResponse(BaseModel):
    """Basic restaurant schema for user response."""
    id: UUID
    name: str
    slug: str
    restaurant_type: str

    class Config:
        from_attributes = True


class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    """Schema for creating a user."""
    password: str = Field(..., min_length=8, max_length=100)
    restaurant_ids: Optional[List[UUID]] = Field(default_factory=list, description="List of restaurant IDs to assign user to")


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Schema for updating a user."""
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8, max_length=100)


class UserResponse(UserBase):
    """Schema for user response."""
    id: UUID
    role: str
    created_at: datetime
    restaurants: List[RestaurantBasicResponse] = Field(default_factory=list, description="List of restaurants user can manage")

    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    """Schema for user list response."""
    items: List[UserResponse]
    total: int


class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Schema for token data."""
    user_id: str
    email: str
    role: str
    full_name: Optional[str] = None


class RestaurantUserAssign(BaseModel):
    """Schema for assigning user to restaurant."""
    user_id: UUID
