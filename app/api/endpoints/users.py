"""
User Management API Endpoints
Super admin only endpoints for managing restaurant admin users
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from uuid import UUID

from app.core.database import get_db
from app.models.user import User, UserRole
from app.models.restaurant import Restaurant
from app.models.restaurant_user import RestaurantUser
from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserListResponse,
    RestaurantBasicResponse,
)
from app.core.security import get_password_hash
from app.api.dependencies import get_current_super_admin

router = APIRouter()


@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Create a new restaurant admin user.
    Only super admin can create users.
    Only restaurant_admin role can be created from API (no super_admin creation).
    """
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Verify all restaurant IDs exist
    if user_data.restaurant_ids:
        restaurant_count = db.query(Restaurant).filter(
            Restaurant.id.in_(user_data.restaurant_ids)
        ).count()
        if restaurant_count != len(user_data.restaurant_ids):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more restaurant IDs are invalid"
            )

    # Create user (always restaurant_admin role from API)
    new_user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        password_hash=get_password_hash(user_data.password),
        role=UserRole.RESTAURANT_ADMIN,
    )
    db.add(new_user)
    db.flush()  # Get the user ID before committing

    # Assign user to restaurants
    if user_data.restaurant_ids:
        for restaurant_id in user_data.restaurant_ids:
            assignment = RestaurantUser(
                restaurant_id=restaurant_id,
                user_id=new_user.id
            )
            db.add(assignment)

    db.commit()
    db.refresh(new_user)

    # Fetch user with restaurants
    user_with_restaurants = db.query(User).options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).filter(User.id == new_user.id).first()

    # Build response
    return _build_user_response(user_with_restaurants)


@router.get("/", response_model=UserListResponse)
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None, description="Search by email"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    List all restaurant admin users with pagination and search.
    Only super admin can access this endpoint.
    Excludes super_admin users from the list.
    """
    query = db.query(User).filter(User.role == UserRole.RESTAURANT_ADMIN)

    # Search by email
    if search:
        query = query.filter(User.email.ilike(f"%{search}%"))

    # Get total count
    total = query.count()

    # Get users with restaurants
    users = query.options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).order_by(User.created_at.desc()).offset(skip).limit(limit).all()

    # Build response
    items = [_build_user_response(user) for user in users]

    return UserListResponse(items=items, total=total)


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Get user details by ID.
    Only super admin can access this endpoint.
    """
    user = db.query(User).options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return _build_user_response(user)


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: UUID,
    user_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Update user details (email and/or password).
    Only super admin can access this endpoint.
    Cannot update super_admin users.
    """
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Prevent updating super_admin users
    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot update super admin users"
        )

    # Update email if provided
    if user_data.email and user_data.email != user.email:
        # Check if new email already exists
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        user.email = user_data.email

    # Update full_name if provided
    if user_data.full_name is not None:
        user.full_name = user_data.full_name

    # Update password if provided
    if user_data.password:
        user.password_hash = get_password_hash(user_data.password)

    db.commit()
    db.refresh(user)

    # Fetch user with restaurants
    user_with_restaurants = db.query(User).options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).filter(User.id == user.id).first()

    return _build_user_response(user_with_restaurants)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Delete a user.
    Only super admin can access this endpoint.
    Cannot delete super_admin users.
    Restaurant assignments are cascade deleted automatically.
    """
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Prevent deleting super_admin users
    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot delete super admin users"
        )

    db.delete(user)
    db.commit()

    return None


@router.get("/{user_id}/restaurants", response_model=List[RestaurantBasicResponse])
def get_user_restaurants(
    user_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin)
):
    """
    Get list of restaurants a user can manage.
    Only super admin can access this endpoint.
    """
    user = db.query(User).options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Extract restaurants from restaurant_users relationship
    restaurants = [ru.restaurant for ru in user.restaurant_users]

    return [
        RestaurantBasicResponse(
            id=r.id,
            name=r.name,
            slug=r.slug,
            restaurant_type=r.restaurant_type.value
        )
        for r in restaurants
    ]


def _build_user_response(user: User) -> UserResponse:
    """Helper function to build UserResponse with restaurants."""
    restaurants = [
        RestaurantBasicResponse(
            id=ru.restaurant.id,
            name=ru.restaurant.name,
            slug=ru.restaurant.slug,
            restaurant_type=ru.restaurant.restaurant_type.value
        )
        for ru in user.restaurant_users
    ]

    return UserResponse(
        id=user.id,
        email=user.email,
        role=user.role.value,
        created_at=user.created_at,
        restaurants=restaurants
    )
