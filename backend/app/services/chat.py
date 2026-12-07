"""Hội thoại với trợ lý: quyền sở hữu, quota, gửi tin, xác nhận đặt lịch, chuyển hội thoại khách sang tài khoản.

Không bao giờ ghi nội dung chat vào log; tin nhắn lưu DB và gửi LLM đều là bản đã che PII.
"""
import logging
import uuid
from datetime import date, datetime, time

from langchain_core.embeddings import Embeddings
from langchain_core.messages import AIMessage, ToolMessage
from langgraph.graph.state import CompiledStateGraph
from langgraph.types import Command
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.agent.graph import finish_blocks, pending_reply, turn_input
from app.agent.llm import message_text
from app.agent.state import AgentContext
from app.config import get_settings
from app.models import Alert, ChatMessage, Conversation, User
from app.safety.pii import redact
from app.schemas import ConversationOut, MessageOut, QuickClearEmergency, QuickCommand, TurnOut
from app.services import quick
from app.services.quick import CLEARED_TEXT, QuickError, QuickStep
from app.textnorm import VN_TZ, today_vn

log = logging.getLogger(__name__)

QUICK_DAILY_LIMIT = 200  # lệnh mỗi ngày của một tài khoản hoặc một guest_id (lệnh không trừ lượt chat)

BUSY = "Xin lỗi, trợ lý đang bận. Bạn thử lại sau ít phút nhé."
CONFIRM_HINT = "Bạn kiểm tra thông tin bên dưới rồi bấm Xác nhận để đặt lịch nhé."
_FAILED_TOOL = "Lỗi hệ thống, công cụ không chạy được."
_LEFT_PENDING = "Khách không bấm xác nhận mà gửi tin nhắn khác, lịch chưa được đặt."
_NOT_RUN = "Không chạy vì khách đã gửi tin nhắn khác."


class ChatError(Exception):
    """code: conversation_not_found | quota_user | quota_guest | quota_all_guests | no_pending | login_required | not_customer | need_age_gender | quota_quick."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def _cfg(conv: Conversation) -> dict:
    return {"configurable": {"thread_id": str(conv.id)}}


def create_conversation(db: Session, *, user: User | None, guest_id: uuid.UUID | None) -> Conversation:
    conv = Conversation(user_id=user.id if user else None, guest_id=None if user else guest_id)
    db.add(conv)
    db.commit()
    return conv


def get_conversation(db: Session, conv_id: uuid.UUID, *, user: User | None, guest_id: uuid.UUID | None) -> Conversation:
    conv = db.get(Conversation, conv_id)
    owned = conv is not None and (
        (user is not None and conv.user_id == user.id)
        or (conv.user_id is None and guest_id is not None and conv.guest_id == guest_id)
    )
    if not owned:
        raise ChatError("conversation_not_found")  # không cho biết hội thoại của người khác có tồn tại
    return conv


def _count_today(db: Session, *conditions, source: str = "chat") -> int:
    start = datetime.combine(today_vn(), time(0), VN_TZ)
    q = (select(func.count(ChatMessage.id)).join(Conversation, ChatMessage.conversation_id == Conversation.id)
         .where(ChatMessage.role == "user", ChatMessage.source == source, ChatMessage.created_at >= start,
                      *conditions))
    return db.scalar(q)


def _quota(db: Session, *, user: User | None, guest_id: uuid.UUID | None) -> tuple[int, str]:
    """(số lượt còn lại hôm nay, mã lỗi khi hết)."""
    s = get_settings()
    if user is not None:
        return s.chat_daily_limit_per_user - _count_today(db, Conversation.user_id == user.id), "quota_user"
    # shortcut: khách xóa cookie thì có lại lượt riêng, nhưng giới hạn tổng của mọi khách vẫn giữ quota Gemini.
    all_left = s.chat_daily_limit_all_guests - _count_today(db, Conversation.user_id.is_(None))
    if all_left <= 0:
        return 0, "quota_all_guests"
    mine = _count_today(db, Conversation.user_id.is_(None), Conversation.guest_id == guest_id) if guest_id else 0
    return min(s.chat_daily_limit_per_guest - mine, all_left), "quota_guest"


def remaining_today(db: Session, *, user: User | None, guest_id: uuid.UUID | None) -> int:
    return max(0, _quota(db, user=user, guest_id=guest_id)[0])


def age_of(birth: date | None) -> int | None:
    if birth is None:
        return None
    today = today_vn()
    return today.year - birth.year - ((today.month, today.day) < (birth.month, birth.day))


def agent_context(db: Session, user: User | None, embeddings: Embeddings) -> AgentContext:
    return AgentContext(db=db, user_id=user.id if user else None, user_age=age_of(user.birth_date) if user else None,
                        user_gender=user.gender if user else None, embeddings=embeddings)


def _pending(agent: CompiledStateGraph, conv: Conversation) -> dict | None:
    interrupts = agent.get_state(_cfg(conv)).interrupts
    return interrupts[0].value if interrupts else None


def _close_turn(agent: CompiledStateGraph, conv: Conversation, *, tool_note: str, booking_note: str | None = None,
                reply: AIMessage | None) -> tuple[list[dict], list[dict]]:
    """Đóng lượt đang dở trong checkpoint: mọi tool call chưa có kết quả được trả lời (Gemini từ chối lịch sử có tool
    call treo), create_booking bằng booking_note nếu có, các tool khác bằng tool_note; thêm reply nếu có, rồi kết thúc
    lượt. Trả về (blocks, alerts) đã có của lượt đó."""
    cfg = _cfg(conv)
    snap = agent.get_state(cfg)
    messages = snap.values.get("messages", [])
    answered = {m.tool_call_id for m in messages if isinstance(m, ToolMessage)}
    calls = [c for m in messages[-1:] if isinstance(m, AIMessage) for c in m.tool_calls if c["id"] not in answered]
    patch = [ToolMessage(booking_note if booking_note and c["name"] == "create_booking" else tool_note,
                         tool_call_id=c["id"], name=c["name"], status="error") for c in calls]
    patch += [reply] if reply else []
    if patch or snap.next:
        agent.update_state(cfg, {"messages": patch}, as_node="output_guard")
    return list(snap.values.get("blocks", [])), list(snap.values.get("alerts", []))


def _error_summary(e: BaseException) -> str:
    """Tên lỗi, kèm mã và thông báo của API Google nếu lỗi gốc có (key sai, vị trí không hỗ trợ, quota...).
    Thông báo đó do Google viết, không chứa tin nhắn của khách."""
    cause = e.__cause__
    code = getattr(cause, "code", None)
    if not isinstance(code, int):
        return type(e).__name__
    message = str(getattr(cause, "message", "") or "")[:200]
    return f"{type(e).__name__} {code} {getattr(cause, 'status', '')}: {message}"


def _run(agent: CompiledStateGraph, conv: Conversation, db: Session, payload, ctx: AgentContext) -> tuple[str, list, dict, dict | None]:
    """Chạy đồ thị; lỗi bất kỳ (Gemini 429/500/timeout...) thành câu xin lỗi. Trả (chữ, blocks, alerts, pending)."""
    try:
        out = agent.invoke(payload, _cfg(conv), context=ctx)
        pending = _pending(agent, conv)  # đọc checkpoint cũng có thể lỗi (DB checkpoint mất kết nối)
    except Exception as e:  # noqa: BLE001
        log.warning("agent failed: %s", _error_summary(e))  # không log nội dung chat
        db.rollback()
        try:  # giữ khối và cảnh báo đã có (ví dụ thẻ "đã đặt", cờ đỏ của lớp 1) dù LLM lỗi
            blocks, alerts = _close_turn(agent, conv, tool_note=_FAILED_TOOL, reply=AIMessage(BUSY))
        except Exception as e2:  # noqa: BLE001
            log.warning("agent cleanup failed: %s", type(e2).__name__)
            blocks, alerts = [], []
        return BUSY, blocks, alerts, None
    if pending is None:
        return message_text(out["messages"][-1]), out.get("blocks", []), out.get("alerts", []), None
    # Lượt dừng ở thẻ xác nhận không đi qua output_guard: kiểm chữ của LLM ở đây, sai thì dùng câu mẫu.
    text, blocks = pending_reply(db, out)
    return text or CONFIRM_HINT, blocks, out.get("alerts", []), pending


def abandon_pending(agent: CompiledStateGraph, conv) -> None:
    """Khách gõ tin khác thay vì bấm xác nhận: hủy lịch đang chờ để lượt mới chạy trên lịch sử hợp lệ.
    conv chỉ cần thuộc tính id (= thread_id)."""
    if _pending(agent, conv) is not None:
        _close_turn(agent, conv, tool_note=_NOT_RUN, booking_note=_LEFT_PENDING, reply=None)


_ALWAYS_SHOWN = {"disclaimer", "see_doctor", "urgent"}  # khối code tự gắn cuối lượt: lượt nào cũng hiện lại


def _new_blocks(db: Session, conv: Conversation, blocks: list[dict]) -> list[dict]:
    """Lượt xác nhận: blocks trong state gồm cả khối của lượt đang chờ (vd. khung giờ) đã hiện ở tin trước; chỉ giữ
    khối mới (thẻ "đã đặt") và các khối code tự gắn."""
    last = db.scalar(select(ChatMessage.blocks).where(ChatMessage.conversation_id == conv.id,
                                                      ChatMessage.role == "assistant").order_by(ChatMessage.id.desc()).limit(1))
    shown = last or []
    return [b for b in blocks if b.get("type") in _ALWAYS_SHOWN or b not in shown]


def _save_alerts(db: Session, conv: Conversation, alerts: list[dict], user_id: int | None,
                 skip: set[str] = frozenset()) -> None:
    for a in alerts:
        if a["rule_id"] not in skip:
            db.add(Alert(conversation_id=conv.id, user_id=user_id, rule_id=a["rule_id"], severity=a["severity"],
                         matched_text=redact(a["matched"])))


def _alerts_this_turn(db: Session, conv: Conversation) -> set[str]:
    """rule_id đã lưu từ tin nhắn cuối của khách (lượt đang chờ xác nhận)."""
    asked_at = db.scalar(select(func.max(ChatMessage.created_at))
                         .where(ChatMessage.conversation_id == conv.id, ChatMessage.role == "user"))
    if asked_at is None:
        return set()
    return set(db.scalars(select(Alert.rule_id).where(Alert.conversation_id == conv.id, Alert.created_at >= asked_at)))


def _save(db: Session, conv: Conversation, role: str, text: str, **fields) -> ChatMessage:
    msg = ChatMessage(conversation_id=conv.id, role=role, text=text, **fields)
    db.add(msg)
    db.commit()
    return msg


def send_message(db: Session, agent: CompiledStateGraph, conv: Conversation, *, text: str, page_context: dict | None,
                 user: User | None, guest_id: uuid.UUID | None, embeddings: Embeddings) -> TurnOut:
    left, code = _quota(db, user=user, guest_id=guest_id)
    if left <= 0:
        raise ChatError(code)
    clean = redact(text.strip())
    asked = _save(db, conv, "user", clean, page_context=page_context)

    try:
        abandon_pending(agent, conv)
    except Exception as e:  # noqa: BLE001 - checkpoint lỗi: tin của khách đã lưu, lượt dưới sẽ trả câu xin lỗi
        log.warning("abandon pending failed: %s", type(e).__name__)
    ctx = agent_context(db, user, embeddings)
    user_context = {"age": ctx.user_age, "gender": ctx.user_gender}
    answer, blocks, alerts, pending = _run(agent, conv, db, turn_input(clean, user_context, page_context), ctx)

    _save_alerts(db, conv, alerts, ctx.user_id)
    replied = _save(db, conv, "assistant", answer, blocks=blocks)
    return TurnOut(messages=[MessageOut.model_validate(asked), MessageOut.model_validate(replied)],
                   pending_confirmation=pending, remaining_today=remaining_today(db, user=user, guest_id=guest_id))


_NO_RETRY_TEXT = "Cảm ơn bạn đã cho Medi biết nhé. Khi cần tìm gói khám, bạn bấm \"Đặt khám nhanh\" để mình giúp liền nè."
_GATE_TEXT = ("Bạn đang có dấu hiệu cần chăm sóc y tế gấp. Nếu dấu hiệu còn hoặc bạn chưa được bác sĩ khám, "
              "hãy gọi 115 hoặc đến khoa cấp cứu gần nhất ngay nhé. Nếu bạn đã được bác sĩ khám và ổn rồi, "
              "bấm nút bên dưới để Medi tiếp tục giúp bạn.")


def run_quick(db: Session, agent: CompiledStateGraph, conv: Conversation, cmd: QuickCommand, *, user: User | None,
              guest_id: uuid.UUID | None) -> TurnOut:
    """Lệnh đặt khám nhanh: không gọi Gemini, không trừ lượt chat. Lưu tin (source="quick") rồi ghi cặp tin vào
    checkpoint để chat tự do về sau thấy các lựa chọn."""
    clearing = isinstance(cmd, QuickClearEmergency)
    target = cmd.retry if clearing else cmd
    if target is not None and target.action == "book":
        if user is None:
            raise ChatError("login_required")
        if user.role != "customer":
            raise ChatError("not_customer")

    owner = ((Conversation.user_id == user.id,) if user
             else (Conversation.user_id.is_(None), Conversation.guest_id == guest_id))
    if _count_today(db, *owner, source="quick") >= QUICK_DAILY_LIMIT:
        raise ChatError("quota_quick")

    profile = None
    if user is not None and user.birth_date is not None and user.gender is not None:
        profile = (age_of(user.birth_date), user.gender)
    try:  # lỗi nhập (thiếu nhóm tuổi, giới) báo trước khi chạm checkpoint: không tác dụng phụ
        user_text = quick.describe(db, target, profile=profile) if target is not None else CLEARED_TEXT
    except QuickError as e:
        raise ChatError(e.code) from e
    if clearing:
        user_text = CLEARED_TEXT

    try:  # không đọc được checkpoint thì không biết cờ cấp cứu: đóng an toàn, không chạy lệnh nào
        abandon_pending(agent, conv)
        values = agent.get_state(_cfg(conv)).values
    except Exception as e:  # noqa: BLE001
        log.warning("quick checkpoint read failed: %s", type(e).__name__)
        asked = _save(db, conv, "user", user_text, source="quick")
        replied = _save(db, conv, "assistant", BUSY, source="quick", blocks=[])
        return TurnOut(messages=[MessageOut.model_validate(asked), MessageOut.model_validate(replied)],
                       pending_confirmation=None, remaining_today=remaining_today(db, user=user, guest_id=guest_id))

    flag = values.get("conversation_flag")
    cleared = True if clearing else values.get("emergency_cleared", False)
    try:
        if target is None:
            step = QuickStep(user_text=CLEARED_TEXT, medi_text=_NO_RETRY_TEXT, blocks=[],
                             data={"action": "clear_emergency"})
        elif flag == "emergency" and not cleared:
            step = QuickStep(user_text=user_text, medi_text=_GATE_TEXT,
                             blocks=[{"type": "quick_gate", "retry": target.model_dump(mode="json")}],
                             data={"action": target.action, "blocked": "emergency"})
        else:
            step = quick.run_command(db, target, user_id=user.id if user else None, profile=profile)
            step.user_text = user_text
    except QuickError as e:
        raise ChatError(e.code) from e

    asked = _save(db, conv, "user", step.user_text, source="quick")
    replied = _save(db, conv, "assistant", step.medi_text, source="quick", blocks=finish_blocks(step.blocks, flag))
    try:
        agent.update_state(_cfg(conv), {"messages": quick.checkpoint_messages(step), "emergency_cleared": cleared},
                           as_node="output_guard")
    except Exception as e:  # noqa: BLE001 - tin đã lưu: vẫn trả kết quả, chat tự do sau đó có thể thiếu ngữ cảnh
        log.warning("quick checkpoint failed: %s", type(e).__name__)
    return TurnOut(messages=[MessageOut.model_validate(asked), MessageOut.model_validate(replied)],
                   pending_confirmation=None, remaining_today=remaining_today(db, user=user, guest_id=guest_id))


def confirm(db: Session, agent: CompiledStateGraph, conv: Conversation, *, approved: bool, user: User,
            embeddings: Embeddings) -> TurnOut:
    """Tiếp tục đồ thị đang chờ xác nhận đặt lịch. Không trừ lượt. Chỉ lưu cảnh báo mới: check_symptoms chạy trong
    node bị dừng nên kết quả của nó chỉ có sau khi resume; cảnh báo của lớp 1 đã lưu lúc gửi tin."""
    if _pending(agent, conv) is None:
        raise ChatError("no_pending")
    ctx = agent_context(db, user, embeddings)
    answer, blocks, alerts, pending = _run(agent, conv, db, Command(resume={"approved": approved}), ctx)
    blocks = _new_blocks(db, conv, blocks)
    _save_alerts(db, conv, alerts, user.id, skip=_alerts_this_turn(db, conv))
    replied = _save(db, conv, "assistant", answer, blocks=blocks)
    return TurnOut(messages=[MessageOut.model_validate(replied)], pending_confirmation=pending,
                   remaining_today=remaining_today(db, user=user, guest_id=None))


def claim_guest_conversations(db: Session, guest_id: uuid.UUID | None, user_id: int) -> int:
    """Khách đăng nhập/đăng ký: hội thoại (và cảnh báo) của guest_id chuyển sang tài khoản."""
    if guest_id is None:
        return 0
    claimed = list(db.scalars(
        update(Conversation).where(Conversation.guest_id == guest_id, Conversation.user_id.is_(None))
        .values(user_id=user_id, guest_id=None).returning(Conversation.id)
    ))
    if claimed:
        db.execute(update(Alert).where(Alert.conversation_id.in_(claimed), Alert.user_id.is_(None))
                   .values(user_id=user_id))
    db.commit()
    return len(claimed)


def history(db: Session, conv: Conversation) -> list[MessageOut]:
    q = select(ChatMessage).where(ChatMessage.conversation_id == conv.id).order_by(ChatMessage.id)
    return [MessageOut.model_validate(m) for m in db.scalars(q)]


def conversation_out(db: Session, agent: CompiledStateGraph, conv: Conversation, *, user: User | None,
                     guest_id: uuid.UUID | None) -> ConversationOut:
    return ConversationOut(id=conv.id, messages=history(db, conv), pending_confirmation=_pending(agent, conv),
                           remaining_today=remaining_today(db, user=user, guest_id=guest_id))
