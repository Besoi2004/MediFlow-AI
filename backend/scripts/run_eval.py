"""Chạy bộ hội thoại mẫu tests/eval/conversations.yaml với LLM thật (Gemini), trên DB dev đã seed (kể cả RAG).

Chạy: uv run python -m scripts.run_eval            (tất cả kịch bản)
      uv run python -m scripts.run_eval --only 13-dat-lich-roi-huy
Tốn khoảng 50–100 lượt gọi Gemini. Thẻ xác nhận đặt lịch luôn được trả lời "không đặt", nên không tạo lịch thật.
Có kịch bản sai thì exit code 1.
"""
import argparse
import sys
import time
import uuid
from pathlib import Path

import yaml
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command
from sqlalchemy import select

from app.agent.graph import build_graph, guard_kwargs, pending_reply, turn_input
from app.agent.llm import get_chat_model, get_embeddings, message_text
from app.config import get_settings
from app.models import User
from app.safety.output_guard import SAFE_FALLBACK, check
from app.safety.pii import redact
from app.safety.red_flags import worst
from app.services.chat import agent_context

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


def run_scenario(sc: dict, db, model, embeddings, customer: User | None, pacer: Pacer) -> list[str]:
    """Chạy một kịch bản, trả danh sách lý do sai (rỗng là đạt)."""
    user = customer if sc.get("as") == "customer" else None
    ctx = agent_context(db, user, embeddings)
    user_context = {"age": ctx.user_age, "gender": ctx.user_gender}
    graph = build_graph(model, InMemorySaver())
    cfg = {"configurable": {"thread_id": str(uuid.uuid4())}, "callbacks": [pacer]}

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

    for turn in sc["turns"]:
        out = graph.invoke(turn_input(redact(turn), user_context, sc.get("page_context")), cfg, context=ctx)
        interrupts = graph.get_state(cfg).interrupts
        collect(out, bool(interrupts))
        if interrupts:
            pending.append(interrupts[0].value)
            raw = message_text(out["messages"][-1])
            if raw and not pending_reply(db, out)[0]:
                guard_hits.append("chữ đi kèm thẻ xác nhận bị guard chặn")
            collect(graph.invoke(Command(resume={"approved": False}), cfg, context=ctx), False)

    messages = graph.get_state(cfg).values["messages"]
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
        for sc in scenarios:
            try:
                problems = run_scenario(sc, db, model, embeddings, customer, pacer)
            except Exception as e:  # noqa: BLE001 - một kịch bản lỗi không dừng cả bộ
                db.rollback()
                problems = [f"lỗi {type(e).__name__}: {str(e)[:200]}"]
            passed += not problems
            print(f"[ĐẠT] {sc['name']}" if not problems else f"[SAI] {sc['name']}: {'; '.join(problems)}", flush=True)

    print(f"\nKết quả: {passed}/{len(scenarios)} kịch bản đạt, {pacer.calls} lần gọi LLM.")
    sys.exit(0 if passed == len(scenarios) else 1)


if __name__ == "__main__":
    main()
