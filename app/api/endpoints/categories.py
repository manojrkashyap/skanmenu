from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.models.category import Category
from app.models.restaurant import Restaurant
from app.models.user import User, UserRole
from app.schemas.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    CategoryReorder,
)
from app.api.dependencies import (
    get_current_user,
    verify_restaurant_access,
)

router = APIRouter()


@router.post("/restaurants/{restaurant_id}/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    restaurant_id: UUID,
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new category for a restaurant.
    Super admin can create for any restaurant.
    Restaurant admin can only create for their own restaurant.

    Args:
        restaurant_id: Restaurant ID
        category_data: Category creation data
        db: Database session
        current_user: Current authenticated user

    Returns:
        Created category details

    Raises:
        HTTPException: If restaurant not found or access denied
    """
    # Verify access
    verify_restaurant_access(restaurant_id, current_user, db)

    # Verify restaurant exists
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Create category
    new_category = Category(
        restaurant_id=restaurant_id,
        name=category_data.name,
        description=category_data.description,
        display_order=category_data.display_order,
    )

    db.add(new_category)
    db.commit()
    db.refresh(new_category)

    return new_category


@router.get("/restaurants/{restaurant_id}/categories", response_model=List[CategoryResponse])
def list_categories(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all categories for a restaurant, ordered by display_order.

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        List of categories

    Raises:
        HTTPException: If access denied
    """
    # Verify access
    verify_restaurant_access(restaurant_id, current_user, db)

    # Get categories ordered by display_order
    categories = db.query(Category).filter(
        Category.restaurant_id == restaurant_id
    ).order_by(Category.display_order).all()

    return categories


@router.get("/restaurants/{restaurant_id}/categories/{category_id}", response_model=CategoryResponse)
def get_category_by_restaurant(
    restaurant_id: UUID,
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get category details by restaurant ID and category ID.

    Args:
        restaurant_id: Restaurant ID
        category_id: Category ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        Category details

    Raises:
        HTTPException: If category not found or access denied
    """
    # Verify access to restaurant
    verify_restaurant_access(restaurant_id, current_user, db)

    category = db.query(Category).filter(
        Category.id == category_id,
        Category.restaurant_id == restaurant_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    return category


@router.get("/categories/{category_id}", response_model=CategoryResponse)
def get_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get category details by ID.

    Args:
        category_id: Category ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        Category details

    Raises:
        HTTPException: If category not found or access denied
    """
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Verify access to restaurant
    verify_restaurant_access(category.restaurant_id, current_user, db)

    return category


@router.put("/restaurants/{restaurant_id}/categories/{category_id}", response_model=CategoryResponse)
def update_category_by_restaurant(
    restaurant_id: UUID,
    category_id: str,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update category details by restaurant ID and category ID.

    Args:
        restaurant_id: Restaurant ID
        category_id: Category ID
        category_data: Updated category data
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated category details

    Raises:
        HTTPException: If category not found or access denied
    """
    # Verify access
    verify_restaurant_access(restaurant_id, current_user, db)

    category = db.query(Category).filter(
        Category.id == category_id,
        Category.restaurant_id == restaurant_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Update fields
    update_data = category_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)

    return category


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: str,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update category details.

    Args:
        category_id: Category ID
        category_data: Updated category data
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated category details

    Raises:
        HTTPException: If category not found or access denied
    """
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Verify access
    verify_restaurant_access(category.restaurant_id, current_user, db)

    # Update fields
    update_data = category_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)

    return category


@router.delete("/restaurants/{restaurant_id}/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category_by_restaurant(
    restaurant_id: UUID,
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete category by restaurant ID and category ID.
    This will cascade delete all menu items in the category.

    Args:
        restaurant_id: Restaurant ID
        category_id: Category ID
        db: Database session
        current_user: Current authenticated user

    Raises:
        HTTPException: If category not found or access denied
    """
    # Verify access
    verify_restaurant_access(restaurant_id, current_user, db)

    category = db.query(Category).filter(
        Category.id == category_id,
        Category.restaurant_id == restaurant_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    db.delete(category)
    db.commit()

    return None


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete category.
    This will cascade delete all menu items in the category.

    Args:
        category_id: Category ID
        db: Database session
        current_user: Current authenticated user

    Raises:
        HTTPException: If category not found or access denied
    """
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Verify access
    verify_restaurant_access(category.restaurant_id, current_user, db)

    db.delete(category)
    db.commit()

    return None


@router.put("/restaurants/{restaurant_id}/categories/reorder", response_model=List[CategoryResponse])
def reorder_categories(
    restaurant_id: UUID,
    reorder_data: CategoryReorder,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Bulk reorder categories by updating display_order.
    Used for drag-and-drop reordering in the admin UI.

    Args:
        restaurant_id: Restaurant ID
        reorder_data: List of category_id and new display_order
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated list of categories

    Raises:
        HTTPException: If access denied or category not found
    """
    # Verify access
    verify_restaurant_access(restaurant_id, current_user, db)

    # Update display_order for each category
    for item in reorder_data.category_orders:
        category_id = item.get("id")
        display_order = item.get("display_order")

        if category_id is None or display_order is None:
            continue

        category = db.query(Category).filter(
            Category.id == category_id,
            Category.restaurant_id == restaurant_id
        ).first()

        if category:
            category.display_order = display_order

    db.commit()

    # Return updated categories list
    categories = db.query(Category).filter(
        Category.restaurant_id == restaurant_id
    ).order_by(Category.display_order).all()

    return categories
