from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
from uuid import UUID
from slugify import slugify


class RestaurantBase(BaseModel):
    """Base restaurant schema."""
    name: str = Field(..., min_length=1, max_length=255)
    restaurant_type: str = Field(..., pattern="^(veg|non-veg)$")
    logo: Optional[str] = Field(None, max_length=500)


class RestaurantCreate(RestaurantBase):
    """Schema for creating a restaurant."""
    slug: Optional[str] = Field(None, max_length=255)

    @field_validator("slug", mode="before")
    @classmethod
    def generate_slug(cls, v, info):
        """Auto-generate slug from name if not provided."""
        if v is None and "name" in info.data:
            return slugify(info.data["name"])
        return v


class RestaurantUpdate(BaseModel):
    """Schema for updating a restaurant."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    restaurant_type: Optional[str] = Field(None, pattern="^(veg|non-veg)$")
    logo: Optional[str] = Field(None, max_length=500)
    is_active: Optional[bool] = None


class RestaurantResponse(RestaurantBase):
    """Schema for restaurant response."""
    id: UUID
    slug: str
    qr_code_url: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RestaurantListResponse(BaseModel):
    """Schema for restaurant list response."""
    items: list[RestaurantResponse]
    total: int
