from pydantic import BaseModel, ConfigDict
from typing import List


class OrderItemCreate(BaseModel):
    name: str
    quantity: float
    unit: str


class OrderCreate(BaseModel):
    shop_name: str = "Krishna General Store"
    items: List[OrderItemCreate]


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_name: str
    quantity: float
    unit: str


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    order_id: str
    shop_name: str
    status: str
    created_at: str
    items: List[OrderItemResponse]


class StatusUpdate(BaseModel):
    status: str