from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime, ForeignKey, Numeric, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base
from app.utils.short_uuid import generate_short_uuid


class FoodType(str, enum.Enum):
    """Food type enum."""
    VEG = "veg"
    NON_VEG = "non-veg"
    EGG = "egg"


class MenuItem(Base):
    """Menu item model."""

    __tablename__ = "menu_items"

    id = Column(String(22), primary_key=True, index=True, default=generate_short_uuid)
    category_id = Column(String(22), ForeignKey("categories.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Numeric(10, 2), nullable=False)
    image_url = Column(String(500), nullable=True)
    food_type = Column(SQLEnum(FoodType), nullable=False, default=FoodType.VEG)
    allergens = Column(Text, nullable=True)  # JSON string or comma-separated
    is_available = Column(Boolean, default=True, nullable=False)

    # Special flags/badges
    is_chefs_special = Column(Boolean, default=False, nullable=False)  # Shows badge in category
    is_jain_food = Column(Boolean, default=False, nullable=False)  # Shows badge in category
    is_recommended = Column(Boolean, default=False, nullable=False)  # Shows in "Recommended" section at top (random order)

    display_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    category = relationship("Category", back_populates="menu_items")

    def __repr__(self):
        return f"<MenuItem(id={self.id}, name={self.name}, category_id={self.category_id})>"
