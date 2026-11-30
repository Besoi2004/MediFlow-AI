"""Nạp dữ liệu mô phỏng vào DB: bệnh viện, gói, khung giờ, tài khoản mẫu, RAG tài liệu chuẩn bị.

Chạy: uv run python -m scripts.seed  (chạy lại nhiều lần được)
"""
import sys
from datetime import date, datetime, time, timedelta
from pathlib import Path

import yaml
from langchain_core.embeddings import Embeddings
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.auth import hash_password, verify_password
from app.config import Settings
from app.models import Hospital, Package, ServiceItem, TimeSlot, User
from app.textnorm import VN_TZ, city_key, today_vn

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
SLOT_HOURS = (7, 8, 9, 10)
SLOT_CAPACITY = 5


def _load(data_dir: Path, name: str) -> list[dict]:
    return yaml.safe_load((data_dir / name).read_text(encoding="utf-8"))


def _upsert(db: Session, model, code: str):
    obj = db.scalar(select(model).where(model.code == code))
    if obj is None:
        obj = model(code=code)
        db.add(obj)
    return obj


def seed_catalog(db: Session, data_dir: Path = DATA_DIR) -> None:
    hospitals = {}
    for row in _load(data_dir, "hospitals.yaml"):
        h = _upsert(db, Hospital, row["code"])
        h.name, h.city, h.city_slug = row["name"], row["city"], city_key(row["city"])
        h.address, h.phone, h.description = row["address"], row["phone"], row["description"]
        h.active = True
        hospitals[h.code] = h

    items = {}
    for row in _load(data_dir, "service_items.yaml"):
        it = _upsert(db, ServiceItem, row["code"])
        it.name, it.category = row["name"], row["category"]
        it.prep_instruction, it.fasting_hours = row["prep_instruction"], row["fasting_hours"]
        items[it.code] = it

    for row in _load(data_dir, "packages.yaml"):
        p = _upsert(db, Package, row["code"])
        p.hospital = hospitals[row["hospital"]]
        p.name, p.description, p.price_vnd = row["name"], row["description"], row["price_vnd"]
        p.gender_scope, p.age_min, p.age_max = row["gender_scope"], row["age_min"], row["age_max"]
        p.tags, p.active = row["tags"], True
        p.items = [items[c] for c in row["items"]]

    db.commit()


def seed_slots(db: Session, start: date, days: int = 14) -> None:
    """Khung 07–10h giờ Việt Nam, Thứ 2–Thứ 7, cho mọi bệnh viện; bỏ qua khung đã có."""
    rows = [
        {"hospital_id": hid, "start_at": datetime.combine(day, time(h), VN_TZ),
         "capacity": SLOT_CAPACITY, "booked_count": 0}
        for hid in db.scalars(select(Hospital.id).where(Hospital.active))
        for day in (start + timedelta(days=i) for i in range(days))
        if day.weekday() < 6
        for h in SLOT_HOURS
    ]
    if rows:
        db.execute(insert(TimeSlot).values(rows).on_conflict_do_nothing(index_elements=["hospital_id", "start_at"]))
    db.commit()


def seed_users(db: Session, settings: Settings) -> None:
    """1 tư vấn viên + 1 khách hàng mẫu từ biến SEED_*; bỏ qua tài khoản có mật khẩu trống."""
    accounts = [
        (settings.seed_consultant_email, settings.seed_consultant_password,
         {"role": "consultant", "full_name": "Tư vấn viên mẫu"}),
        (settings.seed_customer_email, settings.seed_customer_password,
         {"role": "customer", "full_name": "Khách hàng mẫu", "birth_date": date(1990, 1, 1),
          "gender": "male", "phone": "0900000000"}),
    ]
    for email, password, fields in accounts:
        if not password:
            continue
        email = email.strip().lower()
        user = db.scalar(select(User).where(User.email == email))
        if user is not None and user.role != fields["role"]:
            # Không bao giờ đổi vai trò: ai đó có thể đã tự đăng ký trước bằng email của tư vấn viên.
            db.rollback()
            raise ValueError(f"Email {email} đã có tài khoản vai trò '{user.role}', seed không đổi sang '{fields['role']}'")
        if user is None:
            user = User(email=email, password_hash=hash_password(password))
            db.add(user)
        elif not verify_password(password, user.password_hash):
            user.password_hash = hash_password(password)
        for k, v in fields.items():
            setattr(user, k, v)
    db.commit()


def seed_rag(db: Session, settings: Settings, embeddings: Embeddings | None = None) -> str:
    """Nạp tài liệu chuẩn bị vào prep_chunks. Gọi API embedding thật nên cần GOOGLE_API_KEY."""
    if not (settings.google_api_key and settings.embedding_model):
        return "Bỏ qua RAG: chưa có GOOGLE_API_KEY"
    from app.agent.llm import get_embeddings
    from app.agent.rag import seed_prep_docs

    n = seed_prep_docs(db, embeddings or get_embeddings())
    return f"Đã seed RAG: {n} đoạn tài liệu chuẩn bị."


def main() -> None:
    from app.config import get_settings
    from app.db import SessionLocal

    sys.stdout.reconfigure(encoding="utf-8")  # Windows: pipe mặc định cp1252, in tiếng Việt bị lỗi
    with SessionLocal() as db:
        seed_catalog(db)
        seed_slots(db, today_vn())
        seed_users(db, get_settings())
        print("Đã seed danh mục, khung giờ 14 ngày tới và tài khoản mẫu (nếu có mật khẩu trong .env).")
        print(seed_rag(db, get_settings()))


if __name__ == "__main__":
    main()
