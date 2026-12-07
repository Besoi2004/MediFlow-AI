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


QUICK = [{"action": "search", "for_whom": "self", "age_group": "30-39", "gender": "male",
          "purpose": "tong-quat", "city": "Hà Nội"}]


def test_quick_steps_run_before_turns(db, catalog):
    model = FakeToolModel(messages=iter([AIMessage(content="Gói [ALP-CB01] giá 1.200.000 đ nè")]))
    sc = {"name": "x", "as": "guest", "quick": QUICK, "turns": ["giá gói rẻ nhất?"],
          "expect": {"mentions_any": ["ALP-CB01"], "no_age_question": True}}
    assert run_scenario(sc, db, model, EMB, None, Pacer(0)) == []
    assert any("[Dữ liệu đặt khám nhanh]" in str(m.content) for m in model.calls[0]["messages"])


def test_data_line_in_answer_is_a_problem(db, catalog):
    sc = {"name": "x", "as": "guest", "turns": ["xin chào"]}
    problems = run(db, sc, AIMessage(content="Chào bạn\n[Dữ liệu đặt khám nhanh] {}"))
    assert any("[Dữ liệu" in p for p in problems)


def test_no_age_question(db, catalog):
    sc = {"name": "x", "as": "guest", "turns": ["tìm gói"], "expect": {"no_age_question": True}}
    assert run(db, sc, AIMessage(content="Bạn bao nhiêu tuổi nè?"))
    assert run(db, sc, AIMessage(content="Bạn NAM hay NỮ nhỉ?"))


def test_paraphrased_data_line_in_answer_is_a_problem(db, catalog):
    sc = {"name": "x", "as": "guest", "turns": ["xin chào"]}
    assert run(db, sc, AIMessage(content="Chào bạn\n[Dữ liệu hệ thống] {}"))
