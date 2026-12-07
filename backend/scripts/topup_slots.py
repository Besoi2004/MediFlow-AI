"""Thêm khung giờ cho 14 ngày tới (bỏ qua khung đã có). Chạy mỗi lần backend khởi động (CMD trong Dockerfile).

Production chỉ seed một lần từ máy local; không có bước này thì sau 14 ngày không còn giờ nào để đặt.
Render gói miễn phí khởi động lại sau mỗi lần ngủ, nên khung giờ luôn được kéo dài theo ngày.
Chạy tay: uv run python -m scripts.topup_slots
"""
import sys

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import TimeSlot
from app.textnorm import today_vn
from scripts.seed import seed_slots


def topup(db: Session) -> int:
    """Trả về số khung giờ vừa thêm."""
    before = db.scalar(select(func.count(TimeSlot.id)))
    seed_slots(db, today_vn())
    return db.scalar(select(func.count(TimeSlot.id))) - before


def main() -> None:
    from app.db import SessionLocal

    sys.stdout.reconfigure(encoding="utf-8")
    with SessionLocal() as db:
        print(f"Đã thêm {topup(db)} khung giờ cho 14 ngày tới.")


if __name__ == "__main__":
    main()
