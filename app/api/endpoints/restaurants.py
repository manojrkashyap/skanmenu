from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID

from app.core.database import get_db
from app.models.restaurant import Restaurant
from app.models.user import User
from app.models.restaurant_user import RestaurantUser
from app.models.category import Category
from app.models.menu_item import MenuItem
from app.schemas.restaurant import (
    RestaurantCreate,
    RestaurantUpdate,
    RestaurantResponse,
    RestaurantListResponse,
)
from app.schemas.user import RestaurantUserAssign, UserResponse, RestaurantBasicResponse
from app.api.dependencies import (
    get_current_super_admin,
    verify_restaurant_access,
    get_current_user,
)
from app.utils.qr_generator import generate_menu_qr_code
from app.utils.file_upload import save_image, delete_image

router = APIRouter()


@router.get("/stats/super-admin")
def get_super_admin_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Get dashboard statistics for super admin.

    Args:
        db: Database session
        current_user: Current super admin user

    Returns:
        Statistics including total restaurants, active restaurants, and total admins
    """
    # Count total restaurants
    total_restaurants = db.query(Restaurant).count()

    # Count active restaurants
    active_restaurants = db.query(Restaurant).filter(
        Restaurant.is_active == True
    ).count()

    # Count total restaurant admins
    total_admins = db.query(User).filter(
        User.role == "restaurant_admin"
    ).count()

    return {
        "total_restaurants": total_restaurants,
        "active_restaurants": active_restaurants,
        "total_admins": total_admins
    }


@router.post("/", response_model=RestaurantResponse, status_code=status.HTTP_201_CREATED)
def create_restaurant(
    name: str = Form(...),
    restaurant_type: str = Form(...),
    logo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Create a new restaurant (Super Admin only).
    Automatically generates slug and QR code after creation.

    Args:
        name: Restaurant name
        restaurant_type: Restaurant type (veg/non-veg)
        logo: Optional logo image file
        db: Database session
        current_user: Current super admin user

    Returns:
        Created restaurant details

    Raises:
        HTTPException: If validation fails
    """
    # Auto-generate slug from name
    slug = name.lower().replace(" ", "-").replace("'", "")
    slug = ''.join(c for c in slug if c.isalnum() or c == '-')

    # Check if slug already exists
    existing_restaurant = db.query(Restaurant).filter(
        Restaurant.slug == slug
    ).first()

    if existing_restaurant:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Restaurant with name '{name}' already exists (slug conflict)"
        )

    # Handle logo upload
    logo_path = None
    if logo:
        logo_path = save_image(logo, subfolder="restaurant_logos")

    # Create restaurant
    new_restaurant = Restaurant(
        name=name,
        slug=slug,
        restaurant_type=restaurant_type,
        logo=logo_path,
    )

    db.add(new_restaurant)
    db.commit()
    db.refresh(new_restaurant)

    # QR code will be generated on-demand when downloaded
    # No need to generate it here

    return new_restaurant


@router.get("/", response_model=RestaurantListResponse)
def list_restaurants(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    List all restaurants (Super Admin only).

    Args:
        skip: Number of records to skip
        limit: Maximum number of records to return
        db: Database session
        current_user: Current super admin user

    Returns:
        List of restaurants with total count
    """
    restaurants = db.query(Restaurant).offset(skip).limit(limit).all()
    total = db.query(Restaurant).count()

    return {"items": restaurants, "total": total}


@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get restaurant details by ID.
    Super admin can access any restaurant.
    Restaurant admin can only access their own restaurant.

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current user

    Returns:
        Restaurant details

    Raises:
        HTTPException: If restaurant not found or access denied
    """
    # Verify access to this restaurant
    verify_restaurant_access(restaurant_id, current_user, db)

    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    return restaurant


@router.put("/{restaurant_id}", response_model=RestaurantResponse)
def update_restaurant(
    restaurant_id: UUID,
    name: Optional[str] = Form(None),
    restaurant_type: Optional[str] = Form(None),
    is_active: Optional[bool] = Form(None),
    logo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Update restaurant details (Super Admin only).

    Args:
        restaurant_id: Restaurant ID
        name: Restaurant name
        restaurant_type: Restaurant type (veg/non-veg)
        is_active: Active status
        logo: Optional logo image file
        db: Database session
        current_user: Current super admin user

    Returns:
        Updated restaurant details

    Raises:
        HTTPException: If restaurant not found
    """
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Update name and regenerate slug if name changed
    if name and name != restaurant.name:
        slug = name.lower().replace(" ", "-").replace("'", "")
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')

        # Check if new slug conflicts with another restaurant
        existing = db.query(Restaurant).filter(
            Restaurant.slug == slug,
            Restaurant.id != restaurant_id
        ).first()

        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Another restaurant with name '{name}' already exists"
            )

        restaurant.name = name
        restaurant.slug = slug

    # Update restaurant type
    if restaurant_type:
        restaurant.restaurant_type = restaurant_type

    # Update active status
    if is_active is not None:
        restaurant.is_active = is_active

    # Handle logo upload
    if logo:
        # Delete old logo if exists
        if restaurant.logo:
            delete_image(restaurant.logo)
        # Upload new logo
        restaurant.logo = save_image(logo, subfolder="restaurant_logos")

    db.commit()
    db.refresh(restaurant)

    return restaurant


@router.delete("/{restaurant_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_restaurant(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Delete restaurant (Super Admin only).
    This will cascade delete all related data (users, categories, menu items).

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current super admin user

    Raises:
        HTTPException: If restaurant not found
    """
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    db.delete(restaurant)
    db.commit()

    return None


@router.post("/{restaurant_id}/regenerate-qr")
def regenerate_qr_code(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Regenerate QR code for restaurant (Super Admin only).

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current super admin user

    Returns:
        Success message

    Raises:
        HTTPException: If restaurant not found or QR generation fails
    """
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    try:
        generate_menu_qr_code(str(restaurant.id), restaurant.slug)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate QR code: {str(e)}"
        )

    return {"message": "QR code regenerated successfully"}


@router.get("/{restaurant_id}/qr-code")
def download_qr_code(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Download QR code for restaurant menu.
    Generates QR code on-demand and streams it directly (no file storage).
    Available to restaurant admins and super admins.

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        QR code image stream (1024x1024 PNG)

    Raises:
        HTTPException: If restaurant not found, access denied, or QR generation fails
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

    # Generate QR code in memory
    try:
        qr_buffer = generate_menu_qr_code(str(restaurant_id), restaurant.slug)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate QR code: {str(e)}"
        )

    # Stream the QR code directly
    return StreamingResponse(
        qr_buffer,
        media_type="image/png",
        headers={
            "Content-Disposition": f"attachment; filename={restaurant.slug}_menu_qr.png"
        }
    )


# ========== Restaurant-User Assignment Endpoints ==========

@router.get("/{restaurant_id}/users", response_model=List[UserResponse])
def get_restaurant_users(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Get all users assigned to a restaurant (Super Admin only).

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current super admin user

    Returns:
        List of users assigned to this restaurant

    Raises:
        HTTPException: If restaurant not found
    """
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Get all restaurant_users entries for this restaurant
    assignments = db.query(RestaurantUser).filter(
        RestaurantUser.restaurant_id == restaurant_id
    ).all()

    # Get user IDs
    user_ids = [assignment.user_id for assignment in assignments]

    if not user_ids:
        return []

    # Get full user details
    users = db.query(User).filter(User.id.in_(user_ids)).all()

    # Build UserResponse for each user
    from app.api.endpoints.users import _build_user_response
    return [_build_user_response(user) for user in users]


@router.post("/{restaurant_id}/users", status_code=status.HTTP_201_CREATED)
def assign_user_to_restaurant(
    restaurant_id: UUID,
    assignment_data: RestaurantUserAssign,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Assign a user to a restaurant (Super Admin only).

    Args:
        restaurant_id: Restaurant ID
        assignment_data: User assignment data (contains user_id)
        db: Database session
        current_user: Current super admin user

    Returns:
        Success message

    Raises:
        HTTPException: If restaurant or user not found, or assignment already exists
    """
    # Verify restaurant exists
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found"
        )

    # Verify user exists
    user = db.query(User).filter(User.id == assignment_data.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if assignment already exists
    existing_assignment = db.query(RestaurantUser).filter(
        RestaurantUser.restaurant_id == restaurant_id,
        RestaurantUser.user_id == assignment_data.user_id
    ).first()

    if existing_assignment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already assigned to this restaurant"
        )

    # Create assignment
    new_assignment = RestaurantUser(
        restaurant_id=restaurant_id,
        user_id=assignment_data.user_id
    )
    db.add(new_assignment)
    db.commit()

    return {
        "message": "User successfully assigned to restaurant",
        "restaurant_id": str(restaurant_id),
        "user_id": str(assignment_data.user_id)
    }


@router.delete("/{restaurant_id}/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_user_from_restaurant(
    restaurant_id: UUID,
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Remove a user from a restaurant (Super Admin only).

    Args:
        restaurant_id: Restaurant ID
        user_id: User ID
        db: Database session
        current_user: Current super admin user

    Raises:
        HTTPException: If assignment not found
    """
    assignment = db.query(RestaurantUser).filter(
        RestaurantUser.restaurant_id == restaurant_id,
        RestaurantUser.user_id == user_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User assignment not found"
        )

    db.delete(assignment)
    db.commit()

    return None


@router.get("/{restaurant_id}/stats")
def get_restaurant_stats(
    restaurant_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get restaurant statistics (category count and total menu items).
    Available to restaurant admins and super admins.

    Args:
        restaurant_id: Restaurant ID
        db: Database session
        current_user: Current authenticated user

    Returns:
        Statistics including category_count and total_items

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

    # Count categories
    category_count = db.query(Category).filter(
        Category.restaurant_id == restaurant_id
    ).count()

    # Count total menu items across all categories
    total_items = db.query(MenuItem).join(Category).filter(
        Category.restaurant_id == restaurant_id
    ).count()

    return {
        "restaurant_id": str(restaurant_id),
        "restaurant_name": restaurant.name,
        "category_count": category_count,
        "total_items": total_items
    }
