from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from datetime import timedelta

from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.core.config import settings
from app.models.user import User, UserRole
from app.models.restaurant_user import RestaurantUser
from app.schemas.user import UserLogin, Token, UserResponse, UserCreate
from app.api.dependencies import get_current_user, get_current_super_admin

router = APIRouter()


@router.post("/login", response_model=Token)
def login(
    user_credentials: UserLogin,
    db: Session = Depends(get_db)
):
    """
    Login endpoint - authenticate user and return JWT token.

    Args:
        user_credentials: Email and password
        db: Database session

    Returns:
        JWT access token

    Raises:
        HTTPException: If credentials are invalid
    """
    # Find user by email
    user = db.query(User).filter(User.email == user_credentials.email).first()

    # Check if user exists and password is correct
    if not user or not verify_password(user_credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role.value, "full_name": user.full_name},
        expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
def get_current_user_info(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get current logged-in user information with assigned restaurants.

    Args:
        current_user: Current authenticated user from token
        db: Database session

    Returns:
        User details with list of assigned restaurants
    """
    # Fetch user with restaurants relationship loaded
    user_with_restaurants = db.query(User).options(
        joinedload(User.restaurant_users).joinedload(RestaurantUser.restaurant)
    ).filter(User.id == current_user.id).first()

    # Build response using helper function
    from app.api.endpoints.users import _build_user_response
    return _build_user_response(user_with_restaurants)


# NOTE: User creation is now handled by /api/users endpoint
# This endpoint is deprecated but kept for backwards compatibility
# New code should use POST /api/users instead
