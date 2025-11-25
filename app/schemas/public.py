from pydantic import BaseModel
from typing import Optional
from decimal import Decimal


class PublicMenuItem(BaseModel):
    """Schema for public menu item (customer view)."""
    id: str
    name: str
    description: Optional[str]
    price: Decimal
    image_url: Optional[str]
    food_type: str
    allergens: Optional[str]
    is_available: bool
    is_chefs_special: bool
    is_jain_food: bool
    is_recommended: bool

    class Config:
        from_attributes = True


class PublicCategory(BaseModel):
    """Schema for public category with items."""
    id: str
    name: str
    description: Optional[str]
    items: list[PublicMenuItem]

    class Config:
        from_attributes = True


class PublicMenuResponse(BaseModel):
    """Schema for complete public menu response."""
    restaurant_id: str
    restaurant_name: str
    restaurant_type: str
    logo_url: Optional[str]

    # Synthetic categories (at top)
    recommended_items: list[PublicMenuItem] = []

    # Regular categories with items
    categories: list[PublicCategory]

    class Config:
        from_attributes = True


class MenuSearchResponse(BaseModel):
    """Schema for menu search response."""
    restaurant_name: str
    items: list[PublicMenuItem]
    total: int
