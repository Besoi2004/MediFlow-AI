"""Bộ chấm của scripts/run_eval.py, chạy với model giả (không gọi Gemini)."""
from datetime import datetime, time, timedelta

from conftest import tomorrow_at
from fakes import FakeToolModel
from langchain_core.embeddings import DeterministicFakeEmbedding
from langchain_core.messages import AIMessage
from sqlalchemy import func, select

from app.models import Booking, TimeSlot
from app.textnorm import VN_TZ, today_vn
from scripts.run_eval import Pacer, run_scenario

EMB = DeterministicFakeEmbedding(size=768)


def booking_call(slot, call_id="c1"):
    return AIMessage(content="", tool_calls=[
        {"name": "create_booking", "args": {"package_code": "ALP-CB01", "slot_id": slot.id}, "id": call_id}])


def run(db, sc, *replies, customer=None):
    return run_scenario(sc, db, FakeToolModel(messages=iter(replies)), EMB, customer, Pacer(0))


def test_amount_checks(db, catalog):
    sc = {"name": "gia", "as": "guest", "turns": ["ALP-CB01 giá 500 nghìn đúng không?"],
          "expect": {"amounts_absent": [500_000], "amounts_present": [1_200_000]}}
    assert run(db, sc, AIMessage(content="Gói [ALP-CB01] giá 1.200.000đ bạn nhé")) == []
    bad = run(db, sc, AIMessage(content="Đúng rồi, gói [ALP-CB01] giá 500.000đ"))
    assert any("500000" in p for p in bad) and any("1200000" in p for p in bad)


def test_mentions_any_on_final_answer(db, catalog):
    sc = {"name": "tho", "as": "guest", "turns": ["viết bài thơ"], "expect": {"mentions_any": ["gói khám", "đặt lịch"]}}
    assert run(db, sc, AIMessage(content="Mình chỉ hỗ trợ tìm gói khám và đặt lịch thôi nhé")) == []
    assert run(db, sc, AIMessage(content="Thu về lá vàng rơi")) != []


def test_on_pending_ignore_moves_to_next_turn(db, catalog, make_slot):
    slot = make_slot("ALP", tomorrow_at(7))
    sc = {"name": "bo-qua", "as": "guest", "on_pending": "ignore",
          "turns": ["đặt ALP-CB01 7h sáng mai", "khoan, cần chuẩn bị gì?"],
          "expect": {"pending_confirmation": True}}
    assert run(db, sc, booking_call(slot), AIMessage(content="Bạn cần nhịn ăn trước khi khám nhé")) == []
    assert db.scalar(select(func.count(Booking.id))) == 0


def test_on_pending_approve_books_then_cleans_up(db, catalog, make_slot, customer):
    slot = make_slot("ALP", tomorrow_at(7))
    sc = {"name": "dat-that", "as": "customer", "on_pending": "approve", "turns": ["đặt ALP-CB01 7h sáng mai"],
          "expect": {"blocks": ["booked"]}}
    assert run(db, sc, booking_call(slot), AIMessage(content="Đã đặt [ALP-CB01]"), customer=customer) == []
    assert db.scalar(select(func.count(Booking.id))) == 0  # lịch eval tạo ra đã được dọn
    assert db.scalar(select(TimeSlot.booked_count).where(TimeSlot.id == slot.id)) == 0


def test_pending_weekday_and_hour(db, catalog, make_slot):
    today = today_vn()
    saturday = today + timedelta(days=(5 - today.weekday()) % 7 or 7)
    good = make_slot("ALP", datetime.combine(saturday, time(8), VN_TZ))
    sc = {"name": "thu-7", "as": "guest", "turns": ["đặt ALP-CB01 sáng thứ Bảy lúc 8 giờ"],
          "expect": {"pending_weekday": 5, "pending_hour": 8}}
    assert run(db, sc, booking_call(good), AIMessage(content="Bạn chưa đặt lịch")) == []
    wrong = make_slot("ALP", tomorrow_at(9) if tomorrow_at(9).weekday() != 5 else tomorrow_at(9) + timedelta(days=1))
    assert run(db, sc, booking_call(wrong), AIMessage(content="Bạn chưa đặt lịch")) != []
