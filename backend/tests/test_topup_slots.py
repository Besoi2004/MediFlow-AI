"""Thêm khung giờ khi backend khởi động: production chỉ seed một lần, khung giờ phải tự kéo dài theo ngày."""
from datetime import timedelta

from sqlalchemy import func, select

from app.models import TimeSlot
from app.textnorm import VN_TZ, today_vn
from scripts.seed import seed_slots
from scripts.topup_slots import topup


def _slot_days(db) -> tuple:
    first, last = db.execute(select(func.min(TimeSlot.start_at), func.max(TimeSlot.start_at))).one()
    return first.astimezone(VN_TZ).date(), last.astimezone(VN_TZ).date()


def test_topup_adds_the_next_14_days_once(db, catalog):
    assert topup(db) > 0
    first, last = _slot_days(db)
    assert today_vn() <= first and last < today_vn() + timedelta(days=14)
    assert topup(db) == 0  # chạy lại mỗi lần khởi động: không thêm trùng


def test_topup_rolls_forward_after_old_seed(db, catalog):
    seed_slots(db, today_vn() - timedelta(days=30))  # seed từ lâu: mọi khung đã qua
    assert topup(db) > 0
    assert _slot_days(db)[1] >= today_vn() + timedelta(days=7)
