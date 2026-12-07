"""scripts/smoke.py chạy với API trong test (TestClient), trợ lý dùng model giả: không gọi Gemini."""
import httpx
from conftest import tomorrow_at
from langchain_core.messages import AIMessage
from sqlalchemy import select

from app.models import Booking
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


def _break_book_turn(client, monkeypatch, mutate):
    """Sau khi lệnh book đã tạo lịch thật, đổi phản hồi mà smoke nhận được."""
    real = client.post

    def post(url, *args, **kwargs):
        r = real(url, *args, **kwargs)
        if str(url).endswith("/quick") and (kwargs.get("json") or {}).get("action") == "book":
            return mutate(r)
        return r

    monkeypatch.setattr(client, "post", post)


def _run_with_broken_book(client, db, make_slot, agent_with, monkeypatch, mutate):
    agent_with()
    make_slot("ALP", tomorrow_at(9))
    _break_book_turn(client, monkeypatch, mutate)
    results = run_checks(client)
    assert not results[-1].ok
    assert db.scalars(select(Booking.status)).all() == ["cancelled", "cancelled"]
    return results[-1]


def test_quick_booking_cancelled_when_book_turn_fails_check(client, db, catalog, make_slot, agent_with, monkeypatch):
    def wrong_quota(r):
        body = r.json()
        body["remaining_today"] += 1
        return httpx.Response(200, json=body, request=r.request)

    last = _run_with_broken_book(client, db, make_slot, agent_with, monkeypatch, wrong_quota)
    assert "lượt chat" in last.reason


def test_quick_booking_cancelled_when_book_response_is_500(client, db, catalog, make_slot, agent_with, monkeypatch):
    _run_with_broken_book(client, db, make_slot, agent_with, monkeypatch,
                          lambda r: httpx.Response(500, text="lỗi", request=r.request))


def test_quick_booking_cancelled_when_book_request_raises(client, db, catalog, make_slot, agent_with, monkeypatch):
    def boom(r):
        raise httpx.ReadTimeout("mất phản hồi", request=r.request)

    _run_with_broken_book(client, db, make_slot, agent_with, monkeypatch, boom)


def test_quick_booking_cancelled_when_booked_block_has_no_id(client, db, catalog, make_slot, agent_with, monkeypatch):
    def no_id(r):
        body = r.json()
        for m in body["messages"]:
            for b in m["blocks"]:
                if b.get("type") == "booked":
                    b["booking"] = {}
        return httpx.Response(200, json=body, request=r.request)

    _run_with_broken_book(client, db, make_slot, agent_with, monkeypatch, no_id)
