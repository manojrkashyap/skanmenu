"""
Script to create initial super admin user.
Run this once to create your first super admin account.

Usage:
    python -m app.utils.create_superadmin
"""

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.user import User, UserRole
import sys


def create_super_admin(email: str, password: str) -> User:
    """
    Create a super admin user.

    Args:
        email: Admin email
        password: Admin password

    Returns:
        Created User object

    Raises:
        ValueError: If user already exists
    """
    db: Session = SessionLocal()

    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            raise ValueError(f"User with email {email} already exists")

        # Hash password
        hashed_password = get_password_hash(password)

        # Create super admin
        super_admin = User(
            email=email,
            password_hash=hashed_password,
            role=UserRole.SUPER_ADMIN,
            restaurant_id=None  # Super admin is not tied to any restaurant
        )

        db.add(super_admin)
        db.commit()
        db.refresh(super_admin)

        print(f"✅ Super admin created successfully!")
        print(f"Email: {email}")
        print(f"ID: {super_admin.id}")
        print(f"Role: {super_admin.role.value}")
        print(f"\nYou can now login with these credentials.")

        return super_admin

    except Exception as e:
        db.rollback()
        print(f"❌ Error creating super admin: {e}")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    print("=" * 50)
    print("Create Super Admin User")
    print("=" * 50)
    print()

    # Get email and password from command line or prompt
    if len(sys.argv) >= 3:
        email = sys.argv[1]
        password = sys.argv[2]
    else:
        email = input("Enter super admin email: ").strip()
        password = input("Enter super admin password (min 8 chars): ").strip()

        if len(password) < 8:
            print("❌ Password must be at least 8 characters long")
            sys.exit(1)

    try:
        create_super_admin(email, password)
    except ValueError as e:
        print(f"❌ {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)
