
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from database import Base


class FoodListing(Base):
    __tablename__ = "food_listings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    quantity = Column(String(100), nullable=False)
    food_type = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    safe_hours = Column(Integer, nullable=False)
    status = Column(String(30), default="available")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
