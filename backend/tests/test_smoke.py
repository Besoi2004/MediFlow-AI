"""scripts/smoke.py chạy với API trong test (TestClient), trợ lý dùng model giả: không gọi Gemini."""
from conftest import tomorrow_at
from langchain_core.messages import AIMessage
from sqlalchemy import select

from app.models import Booking
from scripts import smoke
from scripts.smoke import run_checks


def test_all_steps_pass_and_booking_is_cancelled(client, db, catalog, make_slot, agent_with):
    agent_with()  # lệnh đặt nhanh không được gọi model
    make_slot("ALP", tomorrow_at(9))
    results = run_checks(client)
    assert [r.ok for r in results] == [True] * 6, [r for r in results if not r.ok]
    assert db.scalars(select(Booking.status)).all() == ["cancelled", "cancelled"]
    assert db.scalar(select(Booking.channel).order_by(Booking.id.desc()).limit(1)) == "assistant"


def test_stops_at_first_failed_step(client):
    # Không seed danh mục: bước "gói khám" sai, các bước sau không chạy.
    results = run_checks(client)
    assert [r.ok for r in results] == [True, False]
    assert "15" in results[-1].reason


def test_no_free_slot_is_a_failure(client, catalog):
    results = run_checks(client)
    assert not results[-1].ok and "khung giờ" in results[-1].reason


def test_with_chat_requires_packages_block(client, catalog, make_slot, agent_with):
    make_slot("ALP", tomorrow_at(9))
    call = AIMessage(content="", tool_calls=[
        {"name": "search_packages", "args": {"city": "Hà Nội", "purpose": "tong-quat"}, "id": "c1"}])
    agent_with(call, AIMessage(content="Có vài gói phù hợp [ALP-CB01]"))
    results = run_checks(client, with_chat=True)
    assert [r.ok for r in results] == [True] * 7, [r for r in results if not r.ok]

    agent_with(AIMessage(content="Chào bạn"))  # trả lời không kèm danh sách gói
    assert not run_checks(client, with_chat=True)[-1].ok


def test_quick_booking_is_cancelled_even_when_book_turn_fails_check(client, db, catalog, make_slot, agent_with, monkeypatch):
    agent_with()
    make_slot("ALP", tomorrow_at(9))
    real = smoke._blocks

    def wrong_on_book(turn, remaining):
        if any(b.get("type") == "booked" for m in turn["messages"] for b in m["blocks"]):
            raise smoke.StepFailed("giả lập lỗi sau khi đặt")
        return real(turn, remaining)

    monkeypatch.setattr(smoke, "_blocks", wrong_on_book)
    results = run_checks(client)
    assert not results[-1].ok and "giả lập" in results[-1].reason
    assert db.scalars(select(Booking.status)).all() == ["cancelled", "cancelled"]
