from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.models.restaurant import Restaurant
from app.models.category import Category
from app.models.menu_item import MenuItem
from app.schemas.public import (
    PublicMenuResponse,
    PublicCategory,
    PublicMenuItem,
    MenuSearchResponse,
)

router = APIRouter()


@router.get("/{restaurant_id}", response_model=PublicMenuResponse)
def get_public_menu(
    restaurant_id: str,
    db: Session = Depends(get_db)
):
    """
    Get complete public menu for a restaurant by ID.
    No authentication required - this is what customers see.

    Returns:
    - Restaurant info
    - Recommended items (synthetic category at top)
    - All categories with their menu items

    Args:
        restaurant_id: Restaurant ID (UUID)
        db: Database session

    Returns:
        Complete menu structure

    Raises:
        HTTPException: If restaurant not found or inactive
    """
    # Get restaurant by ID
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Get all active categories for this restaurant, ordered by display_order
    categories = db.query(Category).filter(
        Category.restaurant_id == restaurant.id,
        Category.is_active == True
    ).order_by(Category.display_order).all()

    # Build response with categories and items
    public_categories = []
    recommended_items = []

    for category in categories:
        # Get available items for this category, ordered by display_order
        items = db.query(MenuItem).filter(
            MenuItem.category_id == category.id,
            MenuItem.is_available == True
        ).order_by(MenuItem.display_order).all()

        # Convert to public schema
        public_items = [PublicMenuItem.model_validate(item) for item in items]

        # Collect recommended items (will be shown at top)
        for item in items:
            if item.is_recommended:
                recommended_items.append(PublicMenuItem.model_validate(item))

        # Add category with items
        public_categories.append(
            PublicCategory(
                id=category.id,
                name=category.name,
                description=category.description,
                items=public_items
            )
        )

    # Build final response
    return PublicMenuResponse(
        restaurant_id=str(restaurant.id),
        restaurant_name=restaurant.name,
        restaurant_type=restaurant.restaurant_type.value,
        logo_url=restaurant.logo,  # logo is the file path
        recommended_items=recommended_items,
        categories=public_categories
    )


@router.get("/{restaurant_id}/search", response_model=MenuSearchResponse)
def search_menu(
    restaurant_id: str,
    q: str = Query(..., min_length=1, description="Search query"),
    food_type: Optional[str] = Query(None, description="Filter by food type: veg, non-veg, egg"),
    db: Session = Depends(get_db)
):
    """
    Search menu items by name or description.
    Optionally filter by food type.

    Args:
        restaurant_id: Restaurant ID (UUID)
        q: Search query (searches in name and description)
        food_type: Optional filter for food type
        db: Database session

    Returns:
        Matching menu items

    Raises:
        HTTPException: If restaurant not found
    """
    # Get restaurant
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Get all category IDs for this restaurant
    category_ids = db.query(Category.id).filter(
        Category.restaurant_id == restaurant.id,
        Category.is_active == True
    ).all()
    category_ids = [cat_id[0] for cat_id in category_ids]

    # Build search query
    query = db.query(MenuItem).filter(
        MenuItem.category_id.in_(category_ids),
        MenuItem.is_available == True
    )

    # Search in name and description (case-insensitive)
    search_term = f"%{q}%"
    query = query.filter(
        (MenuItem.name.ilike(search_term)) |
        (MenuItem.description.ilike(search_term))
    )

    # Filter by food type if specified
    if food_type:
        query = query.filter(MenuItem.food_type == food_type)

    # Execute query
    items = query.all()

    # Convert to public schema
    public_items = [PublicMenuItem.model_validate(item) for item in items]

    return MenuSearchResponse(
        restaurant_name=restaurant.name,
        items=public_items,
        total=len(public_items)
    )


@router.get("/{restaurant_id}/category/{category_id}", response_model=PublicCategory)
def get_category_items(
    restaurant_id: str,
    category_id: str,
    db: Session = Depends(get_db)
):
    """
    Get items for a specific category (for lazy loading/pagination).

    Args:
        restaurant_id: Restaurant ID (UUID)
        category_id: Category ID (short UUID)
        db: Database session

    Returns:
        Category with its items

    Raises:
        HTTPException: If restaurant or category not found
    """
    # Get restaurant
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Get category
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.restaurant_id == restaurant.id,
        Category.is_active == True
    ).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Get items
    items = db.query(MenuItem).filter(
        MenuItem.category_id == category_id,
        MenuItem.is_available == True
    ).order_by(MenuItem.display_order).all()

    # Convert to public schema
    public_items = [PublicMenuItem.model_validate(item) for item in items]

    return PublicCategory(
        id=category.id,
        name=category.name,
        description=category.description,
        items=public_items
    )
