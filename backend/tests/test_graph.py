"""Đồ thị agent với LLM giả: định tuyến cờ đỏ, interrupt trước khi ghi booking, guard chặn giá bịa."""
import uuid

from conftest import tomorrow_at
from fakes import FakeToolModel, ai_tool
from langchain_core.messages import AIMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command
from sqlalchemy import func, select

from app.agent.checkpoint import make_checkpointer, psycopg_url
from app.agent.graph import build_graph, pending_reply, turn_input
from app.agent.llm import message_text
from app.models import Booking
from app.safety.output_guard import SAFE_FALLBACK
from app.services.booking import create_booking
from app.textnorm import today_vn


def run(model, ctx, text, thread="t1", page=None, saver=None):
    g = build_graph(model, saver or InMemorySaver())
    cfg = {"configurable": {"thread_id": thread}}
    out = g.invoke(turn_input(text, {"age": ctx.user_age, "gender": ctx.user_gender}, page), cfg, context=ctx)
    return g, cfg, out


def test_emergency_skips_llm(ctx):
    model = FakeToolModel(messages=iter([]))
    _, _, out = run(model, ctx, "tự nhiên đau thắt ngực, khó thở")
    assert out["red_flag"] == "emergency" and out["blocks"][0]["type"] == "urgent"
    assert {a["rule_id"] for a in out["alerts"]} >= {"dau_nguc", "kho_tho"} and model.calls == []


def test_search_then_answer_with_disclaimer(ctx):
    model = FakeToolModel(messages=iter([ai_tool("search_packages", purpose="tong-quat", city="Hà Nội"),
                                         AIMessage(content="Gợi ý [ALP-CB01] giá 1.200.000đ")]))
    _, _, out = run(model, ctx, "khám tổng quát ở Hà Nội")
    assert [b["type"] for b in out["blocks"]] == ["packages", "disclaimer"]
    assert message_text(out["messages"][-1]) == "Gợi ý [ALP-CB01] giá 1.200.000đ"


def test_prompt_has_today_and_page(ctx):
    model = FakeToolModel(messages=iter([AIMessage(content="Chào bạn")]))
    run(model, ctx, "gói này hợp với tôi không", page={"page": "package", "code": "ALP-TQNAM"})
    system = model.calls[0]["messages"][0].content
    assert today_vn().strftime("%d/%m/%Y") in system and "[ALP-TQNAM]" in system


def test_prompt_asks_age_for_guest_without_profile(ctx):
    ctx.user_age, ctx.user_gender = None, None
    model = FakeToolModel(messages=iter([AIMessage(content="Bạn bao nhiêu tuổi?")]))
    run(model, ctx, "tư vấn gói")
    assert "Chưa biết tuổi và giới tính" in model.calls[0]["messages"][0].content


def test_guard_rewrites_once_then_falls_back(ctx):
    good = FakeToolModel(messages=iter([AIMessage(content="Gói [ALP-VIP] 999.000đ"),
                                        AIMessage(content="Gói [ALP-CB01] 1.200.000đ")]))
    assert message_text(run(good, ctx, "gói rẻ nhất")[2]["messages"][-1]) == "Gói [ALP-CB01] 1.200.000đ"
    bad = FakeToolModel(messages=iter([AIMessage(content="[ALP-VIP] 999.000đ"), AIMessage(content="[ALP-VIP] vẫn 999.000đ")]))
    assert message_text(run(bad, ctx, "gói rẻ nhất", thread="t2")[2]["messages"][-1]) == SAFE_FALLBACK


def test_guard_keeps_message_id_and_hides_system_note(ctx):
    model = FakeToolModel(messages=iter([AIMessage(content="Gói [ALP-VIP] 999.000đ"),
                                         AIMessage(content="Gói [ALP-CB01] 1.200.000đ")]))
    _, _, out = run(model, ctx, "gói rẻ nhất")
    assert [m.type for m in out["messages"]] == ["human", "ai"]  # câu nhắc "[Hệ thống]" không lưu vào state
    assert "[Hệ thống]" in model.calls[1]["messages"][-1].content


def test_user_budget_not_flagged(ctx):
    model = FakeToolModel(messages=iter([AIMessage(content="Trong ngân sách 2 triệu có [ALP-CB01] 1.200.000đ")]))
    assert "2 triệu" in message_text(run(model, ctx, "gói dưới 2 triệu")[2]["messages"][-1])


def test_booking_interrupt_and_resume(ctx, db, make_slot, customer):
    slot = make_slot("ALP", tomorrow_at(7))
    model = FakeToolModel(messages=iter([ai_tool("create_booking", package_code="ALP-CB01", slot_id=slot.id),
                                         AIMessage(content="Đã đặt [ALP-CB01] xong")]))
    g, cfg, _ = run(model, ctx, "đặt ALP-CB01 sáng mai 7h")
    pending = g.get_state(cfg).interrupts[0].value
    assert pending["type"] == "confirm_booking" and pending["price_vnd"] == 1_200_000
    assert pending["login_required"] is True
    assert db.scalar(select(func.count(Booking.id))) == 0  # chưa xác nhận thì chưa ghi DB
    ctx.user_id = customer.id
    out = g.invoke(Command(resume={"approved": True}), cfg, context=ctx)
    b = db.scalar(select(Booking))
    assert b.channel == "assistant" and "booked" in [x["type"] for x in out["blocks"]]


def test_resume_rejected_creates_nothing(ctx, db, make_slot, customer):
    slot = make_slot("ALP", tomorrow_at(7))
    model = FakeToolModel(messages=iter([ai_tool("create_booking", package_code="ALP-CB01", slot_id=slot.id),
                                         AIMessage(content="Bạn chưa đặt lịch, cần gì cứ hỏi nhé")]))
    g, cfg, _ = run(model, ctx, "đặt ALP-CB01 sáng mai 7h")
    ctx.user_id = customer.id
    out = g.invoke(Command(resume={"approved": False}), cfg, context=ctx)
    assert db.scalar(select(func.count(Booking.id))) == 0 and not g.get_state(cfg).interrupts
    assert "booked" not in [x["type"] for x in out["blocks"]]


def test_resume_when_slot_just_filled(ctx, db, make_slot, customer, two_customer_ids):  # Review Focus 2
    slot = make_slot("ALP", tomorrow_at(7), capacity=1)
    model = FakeToolModel(messages=iter([ai_tool("create_booking", package_code="ALP-CB01", slot_id=slot.id),
                                         AIMessage(content="Rất tiếc khung giờ đã hết chỗ")]))
    g, cfg, _ = run(model, ctx, "đặt sáng mai 7h")
    create_booking(db, user_id=two_customer_ids[0], package_code="ALP-CB01", slot_id=slot.id)  # người khác lấy mất
    ctx.user_id = customer.id
    out = g.invoke(Command(resume={"approved": True}), cfg, context=ctx)
    assert {"type": "error", "message": "Khung giờ đã hết chỗ"} in out["blocks"]
    assert db.scalar(select(func.count(Booking.id))) == 1


def test_symptom_tool_escalates(ctx):
    model = FakeToolModel(messages=iter([ai_tool("check_symptoms", symptom_codes=["kho_tho"])]))
    out = run(model, ctx, "dạo này thở không ra hơi")[2]
    assert out["red_flag"] == "emergency" and out["blocks"][-1]["type"] == "urgent"
    assert [a["rule_id"] for a in out["alerts"]] == ["kho_tho"]


def test_emergency_from_tool_skips_other_calls(ctx, make_slot):
    slot = make_slot("ALP", tomorrow_at(7))
    reply = AIMessage(content="", tool_calls=[
        {"name": "check_symptoms", "args": {"symptom_codes": ["kho_tho"]}, "id": "c1"},
        {"name": "create_booking", "args": {"package_code": "ALP-CB01", "slot_id": slot.id}, "id": "c2"},
    ])
    g, cfg, out = run(FakeToolModel(messages=iter([reply])), ctx, "dạo này thở không ra hơi, đặt lịch khám luôn")
    assert out["red_flag"] == "emergency" and not g.get_state(cfg).interrupts
    assert [b["type"] for b in out["blocks"]] == ["urgent"]


def test_see_doctor_note_and_prompt(ctx):
    model = FakeToolModel(messages=iter([AIMessage(content="Bạn nên đi khám bác sĩ trước")]))
    out = run(model, ctx, "tôi sụt cân không rõ lý do, muốn khám tổng quát")[2]
    assert [b["type"] for b in out["blocks"]] == ["see_doctor", "disclaimer"]
    assert "bác sĩ chuyên khoa" in model.calls[0]["messages"][0].content


def test_tool_rounds_capped(ctx):
    model = FakeToolModel(messages=iter([ai_tool("list_hospitals")] * 4 + [AIMessage(content="Có 3 bệnh viện")]))
    run(model, ctx, "liệt kê bệnh viện")
    assert [c["tools_bound"] for c in model.calls] == [True, True, True, True, False]


def test_second_turn_resets_blocks(ctx):
    model = FakeToolModel(messages=iter([ai_tool("list_hospitals"), AIMessage(content="Có 3 bệnh viện"),
                                         AIMessage(content="Không có gì")]))
    g, cfg, _ = run(model, ctx, "liệt kê bệnh viện")
    out = g.invoke(turn_input("cảm ơn", {"age": 35, "gender": "male"}, None), cfg, context=ctx)
    assert out["blocks"] == [] and len(out["messages"]) == 6


def test_psycopg_url():
    assert psycopg_url("postgresql+psycopg://u:p@h:5432/db?sslmode=require") == "postgresql://u:p@h:5432/db?sslmode=require"
    assert psycopg_url("postgresql://u:p@h/db") == "postgresql://u:p@h/db"


def test_postgres_checkpointer_resumes_in_new_graph(engine, ctx, make_slot, customer):
    saver = make_checkpointer(engine.url.render_as_string(hide_password=False))
    slot = make_slot("ALP", tomorrow_at(8))
    msgs = [ai_tool("create_booking", package_code="ALP-CB01", slot_id=slot.id), AIMessage(content="Xong")]
    _, cfg, _ = run(FakeToolModel(messages=iter(msgs[:1])), ctx, "đặt", thread=str(uuid.uuid4()), saver=saver)
    ctx.user_id = customer.id
    g2 = build_graph(FakeToolModel(messages=iter(msgs[1:])), saver)  # graph mới, cùng checkpoint
    out = g2.invoke(Command(resume={"approved": True}), cfg, context=ctx)
    saver.conn.close()  # pool của checkpoint: không để luồng treo sau test
    assert "booked" in [b["type"] for b in out["blocks"]]


# ---- Sửa theo review toàn nhánh ----

def test_one_booking_per_message(ctx, db, make_slot, customer):  # review I1
    slot = make_slot("ALP", tomorrow_at(7))
    reply = AIMessage(content="", tool_calls=[
        {"name": "create_booking", "args": {"package_code": "ALP-TQNAM", "slot_id": slot.id}, "id": "c1"},
        {"name": "create_booking", "args": {"package_code": "ALP-TQNU", "slot_id": slot.id}, "id": "c2"},
    ])
    model = FakeToolModel(messages=iter([reply, AIMessage(content="Đã đặt [ALP-TQNAM]")]))
    g, cfg, _ = run(model, ctx, "đặt ALP-TQNAM cho tôi và ALP-TQNU cho vợ 7h sáng mai")
    assert g.get_state(cfg).interrupts[0].value["package_code"] == "ALP-TQNAM"
    ctx.user_id = customer.id
    out = g.invoke(Command(resume={"approved": True}), cfg, context=ctx)
    assert not g.get_state(cfg).interrupts and "booked" in [b["type"] for b in out["blocks"]]
    assert db.scalar(select(func.count(Booking.id))) == 1
    skipped = [m for m in out["messages"] if getattr(m, "tool_call_id", None) == "c2"]
    assert skipped and skipped[0].status == "error"


def test_symptom_check_runs_before_booking(ctx, db, make_slot):  # review I1
    slot = make_slot("ALP", tomorrow_at(7))
    reply = AIMessage(content="", tool_calls=[
        {"name": "create_booking", "args": {"package_code": "ALP-CB01", "slot_id": slot.id}, "id": "c1"},
        {"name": "check_symptoms", "args": {"symptom_codes": ["kho_tho"]}, "id": "c2"},
    ])
    g, cfg, out = run(FakeToolModel(messages=iter([reply])), ctx, "đặt ALP-CB01 7h sáng mai giúp tôi")
    assert not g.get_state(cfg).interrupts and [b["type"] for b in out["blocks"]] == ["urgent"]
    assert [a["rule_id"] for a in out["alerts"]] == ["kho_tho"]


def test_see_doctor_carries_to_next_turn(ctx):  # review I4
    model = FakeToolModel(messages=iter([AIMessage(content="Bạn nên đi khám bác sĩ trước"),
                                         AIMessage(content="Gói [ALP-CB01] giá 1.200.000đ")]))
    g, cfg, _ = run(model, ctx, "tôi sụt cân không rõ lý do")
    out = g.invoke(turn_input("tôi vẫn muốn khám tổng quát", {"age": 35, "gender": "male"}, None), cfg, context=ctx)
    assert "bác sĩ chuyên khoa" in model.calls[1]["messages"][0].content
    assert [b["type"] for b in out["blocks"]] == ["see_doctor", "disclaimer"]


def test_emergency_carries_to_next_turn(ctx):  # review I4
    model = FakeToolModel(messages=iter([AIMessage(content="Bạn hãy gọi 115 trước nhé")]))
    g, cfg, _ = run(model, ctx, "tôi đau ngực dữ dội")
    out = g.invoke(turn_input("vậy tư vấn gói khám tổng quát cho tôi", {"age": 35, "gender": "male"}, None), cfg,
                   context=ctx)
    assert "115" in model.calls[0]["messages"][0].content
    assert out["blocks"][0]["type"] == "urgent"


def test_new_emergency_resets_clearance(ctx):
    graph = build_graph(FakeToolModel(messages=iter([])), InMemorySaver())
    cfg = {"configurable": {"thread_id": "t-clear"}}
    graph.update_state(cfg, {"messages": [], "emergency_cleared": True}, as_node="output_guard")
    out = graph.invoke(turn_input("Tự nhiên tôi đau thắt ngực, vã mồ hôi", {}, None), cfg, context=ctx)
    assert out["emergency_cleared"] is False


def test_emergency_from_tool_resets_clearance(ctx):
    model = FakeToolModel(messages=iter([ai_tool("check_symptoms", symptom_codes=["kho_tho"])]))
    graph = build_graph(model, InMemorySaver())
    cfg = {"configurable": {"thread_id": "t-clear-tool"}}
    graph.update_state(cfg, {"messages": [], "emergency_cleared": True}, as_node="output_guard")
    out = graph.invoke(turn_input("dạo này tôi hay mệt", {}, None), cfg, context=ctx)
    assert out["red_flag"] == "emergency" and out["emergency_cleared"] is False


def test_guard_strips_echoed_data_line(ctx):  # review cuối
    echoed = 'Gói [ALP-CB01] giá 1.200.000đ nè\n[Dữ liệu đặt khám nhanh] {"action":"search","total":1}'
    model = FakeToolModel(messages=iter([AIMessage(content=echoed)]))
    g, cfg, out = run(model, ctx, "gói rẻ nhất")
    assert message_text(out["messages"][-1]) == "Gói [ALP-CB01] giá 1.200.000đ nè" and len(model.calls) == 1
    assert "[Dữ liệu" not in message_text(g.get_state(cfg).values["messages"][-1])


def test_guard_falls_back_when_only_data_line(ctx):
    model = FakeToolModel(messages=iter([AIMessage(content='[Dữ liệu đặt khám nhanh] {"action":"search"}')]))
    assert message_text(run(model, ctx, "gói rẻ nhất")[2]["messages"][-1]) == SAFE_FALLBACK


def test_pending_reply_strips_echoed_data_line(db, catalog):
    last = AIMessage(content='Bạn xác nhận nhé\n[Dữ liệu đặt khám nhanh] {"action":"pick_slot"}')
    text, _ = pending_reply(db, {"messages": [last], "blocks": []})
    assert text == "Bạn xác nhận nhé"
