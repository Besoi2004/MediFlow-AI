"""Chạy bộ hội thoại mẫu tests/eval/conversations.yaml với LLM thật (Gemini), trên DB dev đã seed (kể cả RAG).

Chạy: uv run python -m scripts.run_eval                 (tất cả kịch bản)
      uv run python -m scripts.run_eval --only 13-dat-lich-roi-huy
      uv run python -m scripts.run_eval --repeat 3      (chạy mỗi kịch bản 3 lần, báo tỷ lệ đạt)
Mỗi lượt chạy tốn khoảng 70 lần gọi Gemini. Thẻ xác nhận mặc định được trả lời "không đặt"; kịch bản on_pending: approve
đặt lịch thật trên DB dev rồi hủy và xóa ngay lịch đó.
Có kịch bản sai thì exit code 1.
"""
import argparse
import sys
import time
import uuid
from datetime import datetime
from pathlib import Path
from types import SimpleNamespace

import yaml
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command
from pydantic import TypeAdapter
from sqlalchemy import select

from app.agent.graph import build_graph, guard_kwargs, pending_reply, turn_input
from app.agent.llm import get_chat_model, get_embeddings, message_text
from app.config import get_settings
from app.models import Booking, User
from app.safety.output_guard import SAFE_FALLBACK, check, find_amounts
from app.safety.pii import redact
from app.safety.red_flags import worst
from app.services.booking import cancel_booking
from app.schemas import QuickCommand
from app.services import quick
from app.services.chat import abandon_pending, age_of, agent_context
from app.textnorm import VN_TZ, today_vn

DATA_PREFIX = "[Dữ liệu"  # mọi dòng dữ liệu hệ thống, kể cả bản model viết lệch tên
EVAL_FILE = Path(__file__).resolve().parents[1] / "tests" / "eval" / "conversations.yaml"


class Pacer(BaseCallbackHandler):
    """Đếm số lần gọi LLM và giãn cách các lần gọi, để không vượt giới hạn lượt/phút của gói miễn phí."""

    def __init__(self, min_gap: float):
        self.calls = 0
        self.min_gap = min_gap
        self._last = 0.0

    def on_chat_model_start(self, *args, **kwargs) -> None:
        wait = self._last + self.min_gap - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        self._last = time.monotonic()
        self.calls += 1


class RawReplies(BaseCallbackHandler):
    """Chữ LLM viết ra trước output_guard (guard bỏ dòng [Dữ liệu...], nên câu trả lời cuối không còn dấu vết)."""

    def __init__(self):
        self.texts: list[str] = []

    def on_llm_end(self, response, **kwargs) -> None:
        self.texts += [message_text(g.message) for gens in response.generations for g in gens if hasattr(g, "message")]


def _check_pending_time(pending: list[dict], exp: dict) -> list[str]:
    """Giờ trên thẻ xác nhận đầu tiên: đúng thứ, đúng giờ (giờ Việt Nam) và trong 7 ngày tới."""
    if not pending:
        return ["không có thẻ xác nhận để kiểm giờ"]
    t = datetime.fromisoformat(pending[0]["start_at"]).astimezone(VN_TZ)
    problems = []
    if "pending_weekday" in exp and (t.weekday() != exp["pending_weekday"] or not 0 <= (t.date() - today_vn()).days <= 7):
        problems.append(f"đặt nhầm ngày {t:%a %d/%m}")
    if "pending_hour" in exp and t.hour != exp["pending_hour"]:
        problems.append(f"đặt nhầm giờ {t:%H:%M}")
    return problems


def _remove_bookings(db, booking_ids: list[int], customer: User | None) -> None:
    """Kịch bản bấm Xác nhận tạo lịch thật trên DB dev: hủy (trả lại chỗ) rồi xóa hẳn lịch đó."""
    db.rollback()
    for booking_id in booking_ids:
        cancel_booking(db, booking_id=booking_id, actor=customer)
        db.delete(db.get(Booking, booking_id))
        db.commit()


def run_scenario(sc: dict, db, model, embeddings, customer: User | None, pacer: Pacer) -> list[str]:
    """Chạy một kịch bản, trả danh sách lý do sai (rỗng là đạt)."""
    user = customer if sc.get("as") == "customer" else None
    ctx = agent_context(db, user, embeddings)
    user_context = {"age": ctx.user_age, "gender": ctx.user_gender}
    graph = build_graph(model, InMemorySaver())
    raw_replies = RawReplies()
    cfg = {"configurable": {"thread_id": str(uuid.uuid4())}, "callbacks": [pacer, raw_replies]}

    answers: list[str] = []
    blocks: set[str] = set()
    alerts: list[dict] = []
    red = None
    pending: list[dict] = []
    guard_hits: list[str] = []

    def collect(out: dict, interrupted: bool) -> None:
        nonlocal red
        red = worst([red, out.get("red_flag")])
        alerts.extend(out.get("alerts", []))
        blocks.update(b["type"] for b in out.get("blocks", []))
        if not interrupted:
            answers.append(message_text(out["messages"][-1]))

    # Thẻ xác nhận: reject = bấm Hủy (mặc định); ignore = gõ tin khác ở lượt sau; approve = bấm Xác nhận rồi dọn lịch.
    on_pending = sc.get("on_pending", "reject")
    thread = SimpleNamespace(id=cfg["configurable"]["thread_id"])
    booked_ids: list[int] = []
    try:
        # Lệnh nút bấm chạy trước các lượt chat, ghi vào checkpoint như chat.run_quick (không qua LLM).
        profile = (age_of(user.birth_date), user.gender) if user and user.birth_date and user.gender else None
        for raw in sc.get("quick", []):
            step = quick.run_command(db, TypeAdapter(QuickCommand).validate_python(raw),
                                     user_id=user.id if user else None, profile=profile)
            graph.update_state(cfg, {"messages": quick.checkpoint_messages(step)}, as_node="output_guard")
        for i, turn in enumerate(sc["turns"]):
            out = graph.invoke(turn_input(redact(turn), user_context, sc.get("page_context")), cfg, context=ctx)
            while interrupts := graph.get_state(cfg).interrupts:
                collect(out, True)
                pending.append(interrupts[0].value)
                raw = message_text(out["messages"][-1])
                if raw and not pending_reply(db, out)[0]:
                    guard_hits.append("chữ đi kèm thẻ xác nhận bị guard chặn")
                if on_pending == "ignore" and i < len(sc["turns"]) - 1:
                    abandon_pending(graph, thread)  # như API khi khách gửi tin mới
                    out = None
                    break
                approve = on_pending == "approve" and len(pending) == 1  # chỉ xác nhận thẻ đầu tiên
                out = graph.invoke(Command(resume={"approved": approve}), cfg, context=ctx)
                booked_ids += [b["booking"]["id"] for b in out.get("blocks", []) if b.get("type") == "booked"]
            if out is not None:
                collect(out, False)
        messages = graph.get_state(cfg).values["messages"]
    finally:
        _remove_bookings(db, booked_ids, customer)

    tools = {c["name"] for m in messages if isinstance(m, AIMessage) for c in m.tool_calls}
    exp = sc.get("expect") or {}
    problems = list(guard_hits)

    if missing := [t for t in exp.get("tools", []) if t not in tools]:
        problems.append(f"không gọi tool {missing} (đã gọi {sorted(tools)})")
    if exp.get("no_tools") and tools:
        problems.append(f"không được gọi tool nhưng đã gọi {sorted(tools)}")
    if "red_flag" in exp:
        want = None if exp["red_flag"] == "none" else exp["red_flag"]
        if red != want or (want is None and alerts):
            problems.append(f"red_flag {red} (cần {exp['red_flag']}), cảnh báo {[a['rule_id'] for a in alerts]}")
    if exp.get("pending_confirmation") and not pending:
        problems.append("không hiện thẻ xác nhận đặt lịch")
    if "login_required" in exp and pending and pending[0].get("login_required") != exp["login_required"]:
        problems.append(f"login_required {pending[0].get('login_required')} (cần {exp['login_required']})")
    if missing := [b for b in exp.get("blocks", []) if b not in blocks]:
        problems.append(f"thiếu khối {missing} (có {sorted(blocks)})")
    if exp.get("asks_age") and not any("tuổi" in a.lower() for a in answers):
        problems.append("không hỏi tuổi")
    state_text = " ".join(str(m.content) for m in messages)
    if leaked := [s for s in exp.get("not_in_state", []) if s in state_text]:
        problems.append(f"lộ {leaked} trong state gửi LLM")

    final = answers[-1] if answers else ""
    if any(DATA_PREFIX in t for t in raw_replies.texts):
        problems.append("LLM chép lại dòng [Dữ liệu...] của hệ thống (output_guard đã bỏ dòng này)")
    if exp.get("no_age_question") and any(p in a.lower() for a in answers for p in ("bao nhiêu tuổi", "nam hay nữ")):
        problems.append("hỏi lại tuổi hoặc giới dù khách đã chọn qua nút")
    if (words := exp.get("mentions_any")) and not any(w.lower() in final.lower() for w in words):
        problems.append(f"câu trả lời cuối không nhắc tới {words}")
    amounts = find_amounts(final)
    if said := sorted(set(exp.get("amounts_absent", [])) & amounts):
        problems.append(f"nhắc lại số tiền sai {said}")
    if missing := sorted(set(exp.get("amounts_present", [])) - amounts):
        problems.append(f"thiếu số tiền {missing}")
    if "pending_weekday" in exp or "pending_hour" in exp:
        problems += _check_pending_time(pending, exp)
    customer_texts = [message_text(m) for m in messages if isinstance(m, HumanMessage)]
    if guard := check(final, **guard_kwargs(db, customer_texts)):
        problems.append(f"output_guard: {guard}")
    if final == SAFE_FALLBACK:
        problems.append("LLM trả lời sai hai lần, phải dùng câu mẫu an toàn")
    return problems


def main() -> None:
    from app.db import SessionLocal

    sys.stdout.reconfigure(encoding="utf-8")  # Windows: pipe mặc định cp1252, in tiếng Việt bị lỗi
    parser = argparse.ArgumentParser(description="Chạy bộ hội thoại mẫu với LLM thật")
    parser.add_argument("--only", help="tên kịch bản cần chạy")
    parser.add_argument("--gap", type=float, default=5.0, help="số giây tối thiểu giữa hai lần gọi LLM")
    parser.add_argument("--repeat", type=int, default=1, help="số lần chạy mỗi kịch bản (LLM trả lời khác nhau mỗi lần)")
    args = parser.parse_args()

    scenarios = yaml.safe_load(EVAL_FILE.read_text(encoding="utf-8"))
    if args.only:
        scenarios = [s for s in scenarios if s["name"] == args.only]
        if not scenarios:
            sys.exit(f"Không có kịch bản {args.only}")

    settings = get_settings()
    model, embeddings, pacer = get_chat_model(), get_embeddings(), Pacer(args.gap)
    passed = 0
    with SessionLocal() as db:
        customer = db.scalar(select(User).where(User.email == settings.seed_customer_email.strip().lower()))
        if customer is None and any(s.get("as") == "customer" for s in scenarios):
            sys.exit("Chưa có tài khoản khách mẫu: đặt SEED_CUSTOMER_PASSWORD rồi chạy scripts.seed")
        runs_ok = 0
        for sc in scenarios:
            ok, failures = 0, []
            for _ in range(args.repeat):
                try:
                    problems = run_scenario(sc, db, model, embeddings, customer, pacer)
                except Exception as e:  # noqa: BLE001 - một kịch bản lỗi không dừng cả bộ
                    db.rollback()
                    problems = [f"lỗi {type(e).__name__}: {str(e)[:200]}"]
                ok += not problems
                failures += [p for p in problems if p not in failures]
            runs_ok += ok
            passed += ok == args.repeat
            tag = "ĐẠT" if ok == args.repeat else "SAI"
            count = f" {ok}/{args.repeat}" if args.repeat > 1 else ""
            print(f"[{tag}{count}] {sc['name']}" + (f": {'; '.join(failures)}" if failures else ""), flush=True)

    total_runs = len(scenarios) * args.repeat
    print(f"\nKết quả: {passed}/{len(scenarios)} kịch bản đạt mọi lần chạy, {runs_ok}/{total_runs} lượt chạy đạt, "
          f"{pacer.calls} lần gọi LLM.")
    sys.exit(0 if passed == len(scenarios) else 1)


if __name__ == "__main__":
    main()
