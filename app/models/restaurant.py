from sqlalchemy import Column, String, Boolean, DateTime, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum
from app.core.database import Base


class RestaurantType(str, enum.Enum):
    """Restaurant type enum."""
    VEG = "veg"
    NON_VEG = "non-veg"


class Restaurant(Base):
    """Restaurant model."""

    __tablename__ = "restaurants"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    logo = Column(String(500), nullable=True)  # Stores file path for uploaded logo
    restaurant_type = Column(SQLEnum(RestaurantType), nullable=False, default=RestaurantType.NON_VEG)
    qr_code_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    restaurant_users = relationship("RestaurantUser", back_populates="restaurant", cascade="all, delete-orphan")
    categories = relationship("Category", back_populates="restaurant", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Restaurant(id={self.id}, name={self.name}, slug={self.slug})>"
