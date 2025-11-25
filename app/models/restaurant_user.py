from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


class RestaurantUser(Base):
    """Restaurant-User association model (many-to-many relationship)."""

    __tablename__ = "restaurant_users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    restaurant_id = Column(UUID(as_uuid=True), ForeignKey("restaurants.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    restaurant = relationship("Restaurant", back_populates="restaurant_users")
    user = relationship("User", back_populates="restaurant_users")

    # Unique constraint on combination of restaurant_id and user_id
    __table_args__ = (
        UniqueConstraint('restaurant_id', 'user_id', name='uq_restaurant_user'),
    )

    def __repr__(self):
        return f"<RestaurantUser(id={self.id}, restaurant_id={self.restaurant_id}, user_id={self.user_id})>"
