from pathlib import Path

import pytest
import yaml
from conftest import tomorrow_at
from fakes import ai_tool
from fastapi.testclient import TestClient
from langchain_core.messages import AIMessage, HumanMessage
from sqlalchemy import func, select
from test_chat_api import limit, new_conv, say

from app.agent.graph import get_agent
from app.main import app
from app.models import Booking, ChatMessage
from app.services.chat import BUSY
from app.services.quick import CLEARED_TEXT

SEARCH = {"action": "search", "for_whom": "other", "age_group": "30-39", "gender": "male",
          "purpose": "tong-quat", "city": "Hà Nội"}
SEARCH_TEXT = "Cho người thân · Nam · 30–39 · Tổng quát · Hà Nội"


def quick(c, cid, **cmd):
    return c.post(f"/api/conversations/{cid}/quick", json=cmd)


def count(db, model):
    return db.scalar(select(func.count(model.id)))


def test_search_saves_messages_without_quota_or_model(client, catalog, db, agent_with, monkeypatch):
    limit(monkeypatch, chat_daily_limit_per_guest=2)
    model = agent_with()  # không có câu trả lời nào: bị gọi là lỗi
    cid = new_conv(client)
    for _ in range(3):
        r = quick(client, cid, **SEARCH)
        assert r.status_code == 200
    body = r.json()
    assert [m["role"] for m in body["messages"]] == ["user", "assistant"]
    assert body["messages"][0]["text"] == SEARCH_TEXT
    assert body["remaining_today"] == 2 and body["pending_confirmation"] is None
    assert model.calls == []
    assert db.scalar(select(func.count(ChatMessage.id)).where(ChatMessage.source == "quick")) == 6


def test_other_browser_cannot_command(client, catalog, agent_with):
    agent_with()
    cid = new_conv(client)
    assert quick(TestClient(app), cid, **SEARCH).status_code == 404


@pytest.mark.parametrize("cmd", [{**SEARCH, "text": "xin chào"}, {"action": "chat", "text": "hi"},
                                 {**SEARCH, "purpose": "doanh-nghiep"}])
def test_free_text_rejected(client, catalog, agent_with, cmd):
    agent_with()
    assert quick(client, new_conv(client), **cmd).status_code == 422


def test_missing_age_gender_saves_nothing(client, catalog, db, agent_with):
    agent_with()
    r = quick(client, new_conv(client), action="search", for_whom="other", gender="male")
    assert r.status_code == 422 and "nhóm tuổi" in r.json()["detail"]
    assert count(db, ChatMessage) == 0


def test_guest_cannot_book(client, catalog, db, agent_with, make_slot):
    agent_with()
    slot = make_slot("ALP", tomorrow_at(9))
    r = quick(client, new_conv(client), action="book", package_code="ALP-CB01", slot_id=slot.id)
    assert r.status_code == 401 and count(db, Booking) == 0 and count(db, ChatMessage) == 0


def test_consultant_cannot_book(consultant_client, catalog, db, agent_with, make_slot):
    agent_with()
    slot = make_slot("ALP", tomorrow_at(9))
    r = quick(consultant_client, new_conv(consultant_client), action="book", package_code="ALP-CB01", slot_id=slot.id)
    assert r.status_code == 403 and count(db, Booking) == 0


def test_booking_only_on_book(customer_client, catalog, db, agent_with, make_slot):
    agent_with()
    slot = make_slot("ALP", tomorrow_at(9))
    cid = new_conv(customer_client)
    quick(customer_client, cid, action="slots", package_code="ALP-CB01")
    quick(customer_client, cid, action="pick_slot", package_code="ALP-CB01", slot_id=slot.id)
    assert count(db, Booking) == 0
    r = quick(customer_client, cid, action="book", package_code="ALP-CB01", slot_id=slot.id)
    assert "booked" in [b["type"] for b in r.json()["messages"][1]["blocks"]]
    assert db.scalar(select(Booking.channel)) == "assistant"


def test_book_twice_creates_one_booking(customer_client, catalog, db, agent_with, make_slot):  # Review Focus 1
    agent_with()
    slot = make_slot("ALP", tomorrow_at(9))
    cid = new_conv(customer_client)
    cmd = {"action": "book", "package_code": "ALP-CB01", "slot_id": slot.id}
    quick(customer_client, cid, **cmd)
    r = quick(customer_client, cid, **cmd)
    medi = r.json()["messages"][1]
    assert r.status_code == 200 and "đã đặt gói này" in medi["text"] and "Lịch của tôi" in medi["text"]
    assert not any(b["type"] == "slots" for b in medi["blocks"])
    assert count(db, Booking) == 1


def test_free_chat_after_quick_sees_choices(client, catalog, agent_with):
    model = agent_with(AIMessage(content="Gói [ALP-CB01] giá 1.200.000 đ nè"))
    cid = new_conv(client)
    quick(client, cid, **SEARCH)
    say(client, cid, "gói rẻ nhất giá bao nhiêu?")
    sent = model.calls[0]["messages"]
    assert any(isinstance(m, HumanMessage) and m.content == SEARCH_TEXT for m in sent)
    assert any(isinstance(m, AIMessage) and "[Dữ liệu đặt khám nhanh]" in m.content and "ALP-CB01" in m.content
               for m in sent)


def test_quick_abandons_gemini_pending(customer_client, catalog, agent_with, make_slot):
    slot = make_slot("ALP", tomorrow_at(7))
    model = agent_with(ai_tool("create_booking", package_code="ALP-CB01", slot_id=slot.id),
                       AIMessage(content="Bạn muốn hỏi gì nè?"))
    cid = new_conv(customer_client)
    assert say(customer_client, cid, "đặt ALP-CB01 7h sáng mai").json()["pending_confirmation"]
    assert quick(customer_client, cid, **SEARCH).json()["pending_confirmation"] is None
    assert customer_client.get(f"/api/conversations/{cid}").json()["pending_confirmation"] is None
    assert say(customer_client, cid, "cảm ơn").status_code == 200 and len(model.calls) == 2


def test_consultant_reads_quick_messages(customer_client, consultant_client, catalog, agent_with):
    agent_with()
    cid = new_conv(customer_client)
    quick(customer_client, cid, **SEARCH)
    texts = [m["text"] for m in consultant_client.get(f"/api/consultant/conversations/{cid}").json()["messages"]]
    assert texts[0] == SEARCH_TEXT and "Medi thấy 2 gói" in texts[1]


def test_quick_daily_limit(client, catalog, agent_with, monkeypatch):
    agent_with()
    monkeypatch.setattr("app.services.chat.QUICK_DAILY_LIMIT", 2)
    cid = new_conv(client)
    assert [quick(client, cid, **SEARCH).status_code for _ in range(3)] == [200, 200, 429]


EMERGENCY = "Tự nhiên tôi đau thắt ngực, vã mồ hôi"
SEE_DOCTOR = yaml.safe_load((Path(__file__).parent / "red_flag_messages.yaml").read_text("utf-8"))["sot_keo_dai"][0]


def types(r, i=1):
    return [b["type"] for b in r.json()["messages"][i]["blocks"]]


def test_emergency_blocks_commands_until_cleared(client, catalog, agent_with, make_slot):
    agent_with()  # cấp cứu đi thẳng urgent_response, không gọi model
    cid = new_conv(client)
    say(client, cid, EMERGENCY)
    r = quick(client, cid, **SEARCH)
    assert types(r) == ["urgent", "quick_gate", "disclaimer"] and "115" in r.json()["messages"][1]["text"]
    assert r.json()["messages"][1]["blocks"][1]["retry"] == {**SEARCH, "offset": 0}
    r = quick(client, cid, action="clear_emergency", retry=SEARCH)
    assert r.json()["messages"][0]["text"] == "Tôi đã được bác sĩ khám và ổn rồi"
    assert types(r)[:2] == ["urgent", "packages"]
    make_slot("ALP", tomorrow_at(9))
    assert types(quick(client, cid, action="slots", package_code="ALP-CB01"))[:2] == ["urgent", "slots"]


def test_book_is_gated_too(customer_client, catalog, db, agent_with, make_slot):
    agent_with()
    slot = make_slot("ALP", tomorrow_at(9))
    cid = new_conv(customer_client)
    say(customer_client, cid, EMERGENCY)
    r = quick(customer_client, cid, action="book", package_code="ALP-CB01", slot_id=slot.id)
    assert "quick_gate" in types(r) and count(db, Booking) == 0


def test_new_emergency_needs_clearing_again(client, catalog, agent_with):
    agent_with()
    cid = new_conv(client)
    say(client, cid, EMERGENCY)
    quick(client, cid, action="clear_emergency", retry=SEARCH)
    say(client, cid, EMERGENCY)
    assert "quick_gate" in types(quick(client, cid, **SEARCH))


def test_see_doctor_adds_note(client, catalog, agent_with):
    agent_with(AIMessage(content="Bạn nên đi khám bác sĩ chuyên khoa trước nhé."))
    cid = new_conv(client)
    say(client, cid, SEE_DOCTOR)
    t = types(quick(client, cid, **SEARCH))
    assert "packages" in t and "see_doctor" in t


def test_checkpoint_read_failure_is_busy(client, catalog, agent_with, monkeypatch):  # Review Focus 3
    agent_with()
    cid = new_conv(client)
    graph = app.dependency_overrides[get_agent]()

    def boom(*a, **k):
        raise RuntimeError("checkpoint down")

    monkeypatch.setattr(graph, "get_state", boom)
    r = quick(client, cid, **SEARCH)
    assert r.status_code == 200 and r.json()["messages"][1]["text"] == BUSY
    assert r.json()["messages"][1]["blocks"] == []


def test_clear_emergency_without_retry(client, catalog, agent_with):
    agent_with()
    cid = new_conv(client)
    say(client, cid, EMERGENCY)
    r = quick(client, cid, action="clear_emergency")
    assert r.status_code == 200
    assert r.json()["messages"][0]["text"] == CLEARED_TEXT and "Đặt khám nhanh" in r.json()["messages"][1]["text"]
    assert "packages" in types(quick(client, cid, **SEARCH))  # đã gỡ cờ: lệnh sau chạy bình thường
