from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.core.database import get_db
from app.models.menu_item import MenuItem
from app.models.category import Category
from app.models.user import User
from app.schemas.menu_item import (
    MenuItemCreate,
    MenuItemUpdate,
    MenuItemResponse,
    MenuItemReorder,
    MenuItemAvailabilityToggle,
)
from app.api.dependencies import get_current_user, verify_restaurant_access
from app.utils.file_upload import save_image, delete_image

router = APIRouter()


@router.post("/categories/{category_id}/items", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    category_id: str,
    item_data: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new menu item in a category.

    Args:
        category_id: Category ID
        item_data: Menu item creation data
        db: Database session
        current_user: Current authenticated user

    Returns:
        Created menu item details

    Raises:
        HTTPException: If category not found or access denied
    """
    # Get category and verify it exists
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Verify access to restaurant
    verify_restaurant_access(category.restaurant_id, current_user, db)

    # Get the next display_order (max + 1) if not provided or is 0
    display_order = item_data.display_order
    if display_order == 0:
        max_order = db.query(func.max(MenuItem.display_order)).filter(
            MenuItem.category_id == category_id
        ).scalar() or 0
        display_order = max_order + 1

    # Create menu item
    new_item = MenuItem(
        category_id=category_id,
        name=item_data.name,
        description=item_data.description,
        price=item_data.price,
        food_type=item_data.food_type,
        allergens=item_data.allergens,
        is_chefs_special=item_data.is_chefs_special,
        is_jain_food=item_data.is_jain_food,
        is_recommended=item_data.is_recommended,
        display_order=display_order,
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


@router.get("/categories/{category_id}/items", response_model=List[MenuItemResponse])
def list_menu_items(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all menu items in a category, ordered by display_order.

    Args:
        category_id: Category ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        List of menu items

    Raises:
        HTTPException: If category not found or access denied
    """
    # Get category and verify it exists
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Verify access
    verify_restaurant_access(category.restaurant_id, current_user, db)

    # Get items ordered by display_order
    items = db.query(MenuItem).filter(
        MenuItem.category_id == category_id
    ).order_by(MenuItem.display_order).all()

    return items


@router.get("/items/{item_id}", response_model=MenuItemResponse)
def get_menu_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get menu item details by ID.

    Args:
        item_id: Menu item ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        Menu item details

    Raises:
        HTTPException: If item not found or access denied
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )

    # Verify access through category -> restaurant
    category = db.query(Category).filter(Category.id == item.category_id).first()
    if category:
        verify_restaurant_access(category.restaurant_id, current_user, db)

    return item


@router.put("/items/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    item_id: str,
    item_data: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update menu item details.

    Args:
        item_id: Menu item ID
        item_data: Updated menu item data
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated menu item details

    Raises:
        HTTPException: If item not found or access denied
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )

    # Verify access
    category = db.query(Category).filter(Category.id == item.category_id).first()
    if category:
        verify_restaurant_access(category.restaurant_id, current_user, db)

    # Update fields
    update_data = item_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)

    return item


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete menu item.
    Also deletes associated image file.

    Args:
        item_id: Menu item ID
        db: Database session
        current_user: Current authenticated user

    Raises:
        HTTPException: If item not found or access denied
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )

    # Verify access
    category = db.query(Category).filter(Category.id == item.category_id).first()
    if category:
        verify_restaurant_access(category.restaurant_id, current_user, db)

    # Delete image if exists
    if item.image_url:
        delete_image(item.image_url)

    db.delete(item)
    db.commit()

    return None


@router.post("/items/{item_id}/upload-image", response_model=MenuItemResponse)
async def upload_item_image(
    item_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Upload image for menu item.
    Replaces existing image if present.

    Args:
        item_id: Menu item ID
        file: Image file to upload
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated menu item with new image URL

    Raises:
        HTTPException: If item not found, access denied, or upload fails
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )

    # Verify access
    category = db.query(Category).filter(Category.id == item.category_id).first()
    if category:
        verify_restaurant_access(category.restaurant_id, current_user, db)

    # Delete old image if exists
    if item.image_url:
        delete_image(item.image_url)

    # Save new image
    image_url = save_image(file, subfolder="menu_items")

    # Update item with new image URL
    item.image_url = image_url
    db.commit()
    db.refresh(item)

    return item


@router.patch("/items/{item_id}/availability", response_model=MenuItemResponse)
def toggle_item_availability(
    item_id: str,
    availability_data: MenuItemAvailabilityToggle,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Quick toggle for menu item availability.
    Useful for marking items as out of stock.

    Args:
        item_id: Menu item ID
        availability_data: Availability status
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated menu item

    Raises:
        HTTPException: If item not found or access denied
    """
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found"
        )

    # Verify access
    category = db.query(Category).filter(Category.id == item.category_id).first()
    if category:
        verify_restaurant_access(category.restaurant_id, current_user, db)

    item.is_available = availability_data.is_available
    db.commit()
    db.refresh(item)

    return item


@router.put("/categories/{category_id}/items/reorder", response_model=List[MenuItemResponse])
def reorder_menu_items(
    category_id: str,
    reorder_data: MenuItemReorder,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Bulk reorder menu items by updating display_order.
    Used for drag-and-drop reordering in the admin UI.

    Args:
        category_id: Category ID
        reorder_data: List of item_id and new display_order
        db: Database session
        current_user: Current authenticated user

    Returns:
        Updated list of menu items

    Raises:
        HTTPException: If category not found or access denied
    """
    # Get category and verify access
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    verify_restaurant_access(category.restaurant_id, current_user, db)

    # Update display_order for each item
    for item_order in reorder_data.item_orders:
        item = db.query(MenuItem).filter(
            MenuItem.id == item_order.id,
            MenuItem.category_id == category_id
        ).first()

        if item:
            item.display_order = item_order.display_order

    db.commit()

    # Return updated items list
    items = db.query(MenuItem).filter(
        MenuItem.category_id == category_id
    ).order_by(MenuItem.display_order).all()

    return items
