"""Đồ thị LangGraph của trợ lý:

START → safety_check ─(emergency)→ urgent_response → END
             │
             ▼
           agent ⇄ tools ─(emergency)→ urgent_response
             │       └─ create_booking: interrupt() chờ khách xác nhận
             ▼
        output_guard → END
"""
import logging
from dataclasses import asdict
from functools import lru_cache

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from langgraph.graph import END, START, StateGraph
from langgraph.graph.state import CompiledStateGraph
from langgraph.runtime import Runtime
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agent.checkpoint import get_checkpointer
from app.agent.llm import get_chat_model, message_text
from app.agent.prompts import system_prompt
from app.agent.state import AgentContext, AgentState
from app.agent.tools import TOOLS, execute_tool_call
from app.models import Hospital, Package
from app.safety.output_guard import DISCLAIMER, SAFE_FALLBACK, check, find_amounts, strip_data_lines
from app.safety.red_flags import EMERGENCY_MESSAGE, SEE_DOCTOR_NOTE, detect, worst
from app.textnorm import today_vn

log = logging.getLogger(__name__)

MAX_TOOL_ROUNDS = 4
# Lượt có các khối này (gợi ý gói, hướng dẫn chuẩn bị, đặt lịch) thì code tự gắn disclaimer.
_INFO_BLOCKS = {"packages", "package_details", "compare", "slots", "checklist", "sources", "booked"}
_SKIPPED = "Bỏ qua: khách có dấu hiệu cấp cứu."
_ONE_BOOKING = "Mỗi lần chỉ đặt được một lịch; đặt lịch tiếp theo sau khi khách xác nhận lịch này."


def turn_input(text: str, user_context: dict, page_context: dict | None) -> dict:
    """Đầu vào một lượt: reset red_flag, alerts, blocks, tool_rounds; messages được nối thêm.
    conversation_flag không reset: cờ đỏ của các lượt trước vẫn được nhắc lại."""
    return {"messages": [HumanMessage(text)], "user_context": user_context, "page_context": page_context,
            "red_flag": None, "alerts": [], "blocks": [], "tool_rounds": 0}


def _customer_texts(state: AgentState) -> list[str]:
    return [message_text(m) for m in state["messages"] if isinstance(m, HumanMessage)]


def flag_of(state: AgentState) -> str | None:
    """Mức nặng nhất của cả hội thoại, gồm lượt này."""
    return worst([state.get("red_flag"), state.get("conversation_flag")])


def finish_blocks(blocks: list[dict], flag: str | None) -> list[dict]:
    """Khối do code tự gắn ở cuối lượt: nhắc cấp cứu (cờ từ lượt trước), lời khuyên khám bác sĩ, disclaimer."""
    out = list(blocks)
    if flag == "emergency":
        out.insert(0, {"type": "urgent", "message": EMERGENCY_MESSAGE})
    if flag == "see_doctor":
        out.append({"type": "see_doctor", "message": SEE_DOCTOR_NOTE})
    if flag or any(b.get("type") in _INFO_BLOCKS for b in out):
        out.append({"type": "disclaimer", "text": DISCLAIMER})
    return out


def pending_reply(db: Session, values: dict) -> tuple[str, list[dict]]:
    """Lượt dừng ở thẻ xác nhận đặt lịch không đi qua output_guard: kiểm chữ của LLM bằng cùng luật
    (sai thì trả chuỗi rỗng để dùng câu mẫu) và gắn khối như output_guard."""
    text = strip_data_lines(message_text(values["messages"][-1]))
    if text and check(text, **guard_kwargs(db, _customer_texts(values))):
        text = ""
    return text, finish_blocks(values.get("blocks", []), flag_of(values))


def _ordered_calls(calls: list[dict]) -> list[dict]:
    """check_symptoms chạy trước (cấp cứu thì không đặt lịch), create_booking chạy cuối và chỉ một lần: interrupt()
    ở cuối node nên khi resume không có gì ghi DB sau nó, và cũng không có hai thẻ xác nhận nối nhau."""
    rank = {"check_symptoms": 0, "create_booking": 2}
    return sorted(calls, key=lambda c: rank.get(c["name"], 1))


def guard_kwargs(db: Session, customer_texts: list[str]) -> dict:
    """Tham số cho output_guard.check: mã, giá, bệnh viện trong DB và số tiền khách đã tự nói."""
    prices = db.execute(select(Package.code, Package.price_vnd).join(Package.hospital)
                        .where(Package.active, Hospital.active)).all()
    hospitals = db.execute(select(Hospital.code, Hospital.name).where(Hospital.active)).all()
    allowed = {p for _, p in prices}.union(*(find_amounts(t, loose=True) for t in customer_texts))
    return {"known_codes": {c for c, _ in prices}, "allowed_amounts": allowed,
            "known_hospitals": {x for h in hospitals for x in h}, "customer_text": "\n".join(customer_texts)}


def _with_new_alerts(alerts: list[dict], hits: list[dict]) -> list[dict]:
    seen = {a["rule_id"] for a in alerts}
    return alerts + [h for h in hits if h["rule_id"] not in seen]


def build_graph(model: BaseChatModel, checkpointer) -> CompiledStateGraph:
    tool_model = model.bind_tools(TOOLS)

    def prompt(state: AgentState) -> list:
        return [SystemMessage(system_prompt(state, today_vn())), *state["messages"]]

    def safety_check(state: AgentState, runtime: Runtime[AgentContext]) -> dict:
        hits = detect(_customer_texts(state)[-1])
        red = worst(hits)
        out: dict = {"red_flag": red, "conversation_flag": worst([state.get("conversation_flag"), red]),
                     "alerts": _with_new_alerts(state["alerts"], [asdict(h) for h in hits])}
        if red == "emergency":
            out["emergency_cleared"] = False  # cấp cứu mới: khách phải xác nhận đã được khám lại
        return out

    def urgent_response(state: AgentState, runtime: Runtime[AgentContext]) -> dict:
        # Chỉ giữ khối cảnh báo: người có dấu hiệu cấp cứu không được thấy gói khám hay thẻ đặt lịch.
        return {"messages": [AIMessage(EMERGENCY_MESSAGE)],
                "blocks": [{"type": "urgent", "message": EMERGENCY_MESSAGE}]}

    def agent(state: AgentState, runtime: Runtime[AgentContext]) -> dict:
        m = tool_model if state["tool_rounds"] < MAX_TOOL_ROUNDS else model
        reply = m.invoke(prompt(state))
        out: dict = {"messages": [reply]}
        if getattr(reply, "tool_calls", None):
            out["tool_rounds"] = state["tool_rounds"] + 1
        return out

    def tools(state: AgentState, runtime: Runtime[AgentContext]) -> dict:
        red, alerts, blocks, results = state["red_flag"], list(state["alerts"]), list(state["blocks"]), {}
        calls = state["messages"][-1].tool_calls
        booked = False
        for call in _ordered_calls(calls):
            if red == "emergency":  # mọi tool call phải có kết quả, nhưng không chạy tiếp (kể cả đặt lịch)
                results[call["id"]] = ToolMessage(_SKIPPED, tool_call_id=call["id"], name=call["name"], status="error")
                continue
            if call["name"] == "create_booking":
                if booked:
                    results[call["id"]] = ToolMessage(_ONE_BOOKING, tool_call_id=call["id"], name=call["name"],
                                                      status="error")
                    continue
                booked = True
            msg = execute_tool_call(call, runtime.context)
            results[call["id"]] = msg
            artifact = msg.artifact
            if not isinstance(artifact, dict):
                continue
            if artifact.get("type") == "red_flag":
                red = worst([red, artifact["severity"]])
                alerts = _with_new_alerts(alerts, artifact["hits"])
            else:
                blocks.append(artifact)
        out: dict = {"messages": [results[c["id"]] for c in calls],  # kết quả theo đúng thứ tự tool call
                     "red_flag": red, "conversation_flag": worst([state.get("conversation_flag"), red]),
                     "alerts": alerts, "blocks": blocks}
        if red == "emergency":
            out["emergency_cleared"] = False
        return out

    def output_guard(state: AgentState, runtime: Runtime[AgentContext]) -> dict:
        last = state["messages"][-1]
        kwargs = guard_kwargs(runtime.context.db, _customer_texts(state))

        raw = message_text(last)
        text = strip_data_lines(raw)  # LLM chép lại dòng "[Dữ liệu ...]": khách không được thấy JSON thô
        problems = check(text, **kwargs)
        out: dict = {}
        replaced = text != raw
        if problems or getattr(last, "tool_calls", None) or (replaced and not text):
            replaced, text = True, SAFE_FALLBACK
            if problems:
                note = HumanMessage(f"[Hệ thống] Câu trả lời vừa rồi có lỗi: {'; '.join(problems)}. "
                                    "Viết lại, chỉ dùng mã gói và giá trong kết quả công cụ; không nhắc lại mã, "
                                    "tên hay số tiền bị báo lỗi, kể cả để nói là không có.")
                try:
                    retry = model.invoke([*prompt(state), note])  # câu nhắc này không lưu vào state
                    retry_text = strip_data_lines(message_text(retry))
                    if not getattr(retry, "tool_calls", None) and retry_text and not check(retry_text, **kwargs):
                        text = retry_text
                except Exception as e:  # noqa: BLE001 - viết lại thất bại thì dùng câu mẫu an toàn
                    log.warning("output_guard rewrite failed: %s", type(e).__name__)  # không log nội dung chat
        if replaced:  # ngoại lệ duy nhất của việc giữ nguyên message của LLM: thay câu trả lời cuối, cùng id
            out["messages"] = [AIMessage(content=text, id=last.id)]

        out["blocks"] = finish_blocks(state["blocks"], flag_of(state))
        return out

    def after_safety(state: AgentState) -> str:
        return "urgent_response" if state["red_flag"] == "emergency" else "agent"

    def after_agent(state: AgentState) -> str:
        last = state["messages"][-1]
        has_calls = bool(getattr(last, "tool_calls", None))
        return "tools" if has_calls and state["tool_rounds"] <= MAX_TOOL_ROUNDS else "output_guard"

    def after_tools(state: AgentState) -> str:
        return "urgent_response" if state["red_flag"] == "emergency" else "agent"

    g = StateGraph(AgentState, context_schema=AgentContext)
    g.add_node("safety_check", safety_check)
    g.add_node("urgent_response", urgent_response)
    g.add_node("agent", agent)
    g.add_node("tools", tools)
    g.add_node("output_guard", output_guard)
    g.add_edge(START, "safety_check")
    g.add_conditional_edges("safety_check", after_safety, ["urgent_response", "agent"])
    g.add_conditional_edges("agent", after_agent, ["tools", "output_guard"])
    g.add_conditional_edges("tools", after_tools, ["urgent_response", "agent"])
    g.add_edge("urgent_response", END)
    g.add_edge("output_guard", END)
    return g.compile(checkpointer=checkpointer)


@lru_cache
def get_agent() -> CompiledStateGraph:
    return build_graph(get_chat_model(), get_checkpointer())
