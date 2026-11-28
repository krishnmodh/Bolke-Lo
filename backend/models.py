from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(String, unique=True, index=True)
    shop_name = Column(String, default="Krishna General Store")
    status = Column(String, default="Pending")
    created_at = Column(String)

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String)
    quantity = Column(Float)
    unit = Column(String)

    order_db_id = Column(Integer, ForeignKey("orders.id"))

    order = relationship("Order", back_populates="items")