from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from database import get_db
from models import Order, OrderItem
from schemas import OrderCreate, OrderResponse, StatusUpdate

router = APIRouter(prefix="/orders", tags=["Orders"])

VALID_STATUSES = {
    "Pending",
    "Accepted",
    "Preparing",
    "Ready for Pickup",
    "Completed"
}


@router.post("", response_model=OrderResponse)
def create_order(data: OrderCreate, db: Session = Depends(get_db)):

    if not data.items:
        raise HTTPException(400, "Order must contain at least one item")

    new_order = Order(
        order_id="BL" + uuid.uuid4().hex[:6].upper(),
        shop_name=data.shop_name,
        status="Pending",
        created_at=datetime.now().strftime("%I:%M %p")
    )

    for item in data.items:
        new_order.items.append(
            OrderItem(
                product_name=item.name,
                quantity=item.quantity,
                unit=item.unit
            )
        )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    return new_order


@router.get("", response_model=list[OrderResponse])
def get_orders(db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.id.desc()).all()


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: str, db: Session = Depends(get_db)):

    order = db.query(Order).filter(
        Order.order_id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    return order


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_status(
    order_id: str,
    data: StatusUpdate,
    db: Session = Depends(get_db)
):

    if data.status not in VALID_STATUSES:
        raise HTTPException(400, "Invalid order status")

    order = db.query(Order).filter(
        Order.order_id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    order.status = data.status

    db.commit()
    db.refresh(order)

    return order