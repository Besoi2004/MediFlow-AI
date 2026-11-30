"""API cho tư vấn viên: lịch hẹn, cảnh báo cờ đỏ, đọc hội thoại (đã che PII)."""
import uuid
from datetime import date
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import AfterValidator
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.api.bookings import raise_http
from app.auth import require_role
from app.db import DbSession
from app.models import Alert, Conversation, User
from app.schemas import AlertOut, ConsultantBookingOut, ConversationOut
from app.services.booking import BookingError, cancel_booking, list_bookings
from app.services.chat import history
from app.textnorm import within_a_year

router = APIRouter(prefix="/consultant", tags=["consultant"])

Consultant = Annotated[User, Depends(require_role("consultant"))]


@router.get("/bookings", response_model=list[ConsultantBookingOut])
def all_bookings(
    _: Consultant,
    db: DbSession,
    hospital: str | None = None,
    status: Literal["booked", "cancelled"] | None = None,
    on_date: Annotated[date | None, Query(alias="date"), AfterValidator(within_a_year)] = None,
):
    found = list_bookings(db, hospital_code=hospital, status=status, on_date=on_date)
    return [ConsultantBookingOut.of(b) for b in found]


@router.post("/bookings/{booking_id}/cancel", response_model=ConsultantBookingOut)
def cancel(booking_id: int, user: Consultant, db: DbSession):
    try:
        b = cancel_booking(db, booking_id=booking_id, actor=user)
    except BookingError as e:
        raise_http(e)
    return ConsultantBookingOut.of(b)


@router.get("/alerts", response_model=list[AlertOut])
def alerts(_: Consultant, db: DbSession, status: Literal["open", "resolved"] | None = None):
    q = select(Alert).options(joinedload(Alert.user)).order_by(Alert.created_at.desc(), Alert.id.desc())
    if status:
        q = q.where(Alert.status == status)
    return [AlertOut.of(a) for a in db.scalars(q)]


@router.post("/alerts/{alert_id}/resolve", response_model=AlertOut)
def resolve_alert(alert_id: int, _: Consultant, db: DbSession):
    a = db.get(Alert, alert_id)
    if a is None:
        raise HTTPException(404, "Không tìm thấy cảnh báo")
    a.status = "resolved"
    db.commit()
    return AlertOut.of(a)


@router.get("/conversations/{conv_id}", response_model=ConversationOut)
def conversation(conv_id: uuid.UUID, _: Consultant, db: DbSession):
    conv = db.get(Conversation, conv_id)
    if conv is None:
        raise HTTPException(404, "Không tìm thấy cuộc trò chuyện")
    return ConversationOut(id=conv.id, messages=history(db, conv), pending_confirmation=None, remaining_today=0)
