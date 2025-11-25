from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
from decimal import Decimal


class MenuItemBase(BaseModel):
    """Base menu item schema."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    price: Decimal = Field(..., gt=0, decimal_places=2)
    food_type: str = Field(..., pattern="^(veg|non-veg|egg)$")
    allergens: Optional[str] = Field(None, description="Comma-separated allergens or JSON")
    is_chefs_special: bool = Field(default=False)
    is_jain_food: bool = Field(default=False)
    is_recommended: bool = Field(default=False)
    display_order: int = Field(default=0, ge=0)


class MenuItemCreate(MenuItemBase):
    """Schema for creating a menu item."""
    pass


class MenuItemUpdate(BaseModel):
    """Schema for updating a menu item."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    price: Optional[Decimal] = Field(None, gt=0, decimal_places=2)
    food_type: Optional[str] = Field(None, pattern="^(veg|non-veg|egg)$")
    allergens: Optional[str] = None
    is_available: Optional[bool] = None
    is_chefs_special: Optional[bool] = None
    is_jain_food: Optional[bool] = None
    is_recommended: Optional[bool] = None
    display_order: Optional[int] = Field(None, ge=0)


class MenuItemResponse(MenuItemBase):
    """Schema for menu item response."""
    id: str
    category_id: str
    image_url: Optional[str]
    is_available: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ItemOrder(BaseModel):
    """Schema for individual item order."""
    id: str
    display_order: int


class MenuItemReorder(BaseModel):
    """Schema for reordering menu items."""
    item_orders: list[ItemOrder] = Field(
        ...,
        description="List of {item_id: display_order} mappings",
        examples=[[{"id": "abc123xyz", "display_order": 1}, {"id": "def456uvw", "display_order": 2}]]
    )


class MenuItemAvailabilityToggle(BaseModel):
    """Schema for toggling menu item availability."""
    is_available: bool
