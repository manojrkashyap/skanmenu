from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session, joinedload
from typing import Optional
from uuid import UUID

from app.core.database import get_db
from app.core.security import verify_token
from app.models.user import User, UserRole
from app.models.restaurant_user import RestaurantUser
from app.schemas.user import TokenData

# HTTP Bearer token scheme
security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    Get current authenticated user from JWT token.

    Args:
        credentials: HTTP Authorization Bearer token
        db: Database session

    Returns:
        User object

    Raises:
        HTTPException: If token is invalid or user not found
    """
    token = credentials.credentials

    # Verify and decode token
    payload = verify_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Extract user_id from token
    user_id: str = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Get user from database
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


def get_current_super_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Verify that current user is a super admin.

    Args:
        current_user: Current authenticated user

    Returns:
        User object if super admin

    Raises:
        HTTPException: If user is not super admin
    """
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions. Super admin access required.",
        )
    return current_user


def get_current_restaurant_admin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> User:
    """
    Verify that current user is a restaurant admin.

    Args:
        current_user: Current authenticated user
        db: Database session

    Returns:
        User object if restaurant admin

    Raises:
        HTTPException: If user is not restaurant admin or has no restaurant assigned
    """
    if current_user.role != UserRole.RESTAURANT_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions. Restaurant admin access required.",
        )

    # Check if user has any restaurant assignments
    has_restaurants = db.query(RestaurantUser).filter(
        RestaurantUser.user_id == current_user.id
    ).first()

    if not has_restaurants:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No restaurant assigned to this admin.",
        )

    return current_user


def verify_restaurant_access(
    restaurant_id: UUID,
    current_user: User,
    db: Session
) -> User:
    """
    Verify that current user has access to the specified restaurant.
    Super admin has access to all restaurants.
    Restaurant admin only has access to their assigned restaurants.

    This is a utility function, not a FastAPI dependency.
    Call it directly with: verify_restaurant_access(restaurant_id, current_user, db)

    Args:
        restaurant_id: Restaurant ID to check access for
        current_user: Current authenticated user
        db: Database session

    Returns:
        User object if access granted

    Raises:
        HTTPException: If user doesn't have access to restaurant
    """
    # Super admin has access to all restaurants
    if current_user.role == UserRole.SUPER_ADMIN:
        return current_user

    # Restaurant admin can only access their assigned restaurants
    if current_user.role == UserRole.RESTAURANT_ADMIN:
        # Check if user is assigned to this restaurant
        assignment = db.query(RestaurantUser).filter(
            RestaurantUser.user_id == current_user.id,
            RestaurantUser.restaurant_id == restaurant_id
        ).first()

        if not assignment:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this restaurant.",
            )
        return current_user

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Not enough permissions.",
    )
