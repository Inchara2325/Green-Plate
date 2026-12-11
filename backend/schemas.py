
from pydantic import BaseModel, Field


class FoodListingCreate(BaseModel):
    title: str
    quantity: str
    food_type: str
    latitude: float
    longitude: float
    safe_hours: int = Field(gt=0)


class FoodListingResponse(BaseModel):
    id: int
    title: str
    quantity: str
    food_type: str
    latitude: float
    longitude: float
    safe_hours: int
    status: str

    class Config:
        from_attributes = True
