"""API trò chuyện với trợ lý AI. Khách chưa đăng nhập dùng được (cookie guest_id), xác nhận đặt lịch cần đăng nhập."""
import uuid
from typing import Annotated, NoReturn

from fastapi import APIRouter, Body, Depends, HTTPException, Request, Response
from langchain_core.embeddings import Embeddings
from langgraph.graph.state import CompiledStateGraph

from app.agent.graph import get_agent
from app.agent.llm import get_embeddings
from app.auth import optional_user, require_role
from app.db import DbSession
from app.guest import ensure_guest, read_guest
from app.models import User
from app.schemas import ConfirmIn, ConversationOut, MessageIn, QuickCommand, TurnOut
from app.services import chat
from app.services.chat import ChatError

router = APIRouter(prefix="/conversations", tags=["chat"])

Agent = Annotated[CompiledStateGraph, Depends(get_agent)]
Emb = Annotated[Embeddings, Depends(get_embeddings)]
MaybeUser = Annotated[User | None, Depends(optional_user)]
Customer = Annotated[User, Depends(require_role("customer"))]

_ERRORS = {
    "conversation_not_found": (404, "Không tìm thấy cuộc trò chuyện"),
    "quota_user": (429, "Bạn đã dùng hết lượt trò chuyện hôm nay, hãy quay lại vào ngày mai"),
    "quota_guest": (429, "Bạn đã dùng hết lượt cho khách, đăng nhập để trò chuyện tiếp"),
    "quota_all_guests": (429, "Trợ lý đang quá tải với khách chưa đăng nhập, đăng nhập để trò chuyện tiếp"),
    "no_pending": (409, "Không có lịch nào đang chờ xác nhận"),
    "login_required": (401, "Bạn đăng nhập để Medi đặt lịch giúp nhé"),
    "not_customer": (403, "Chỉ tài khoản khách hàng mới đặt được lịch"),
    "need_age_gender": (422, "Bạn chọn nhóm tuổi và giới tính giúp Medi nhé"),
    "quota_quick": (429, "Hôm nay bạn đã bấm quá nhiều lần, hãy thử lại vào ngày mai"),
}


def _guest(request: Request, user: User | None):
    """Đã đăng nhập thì chỉ dùng hội thoại của tài khoản: nếu vẫn ghi được vào hội thoại khách chưa gắn tài khoản,
    tin nhắn sẽ không bị tính vào lượt của người dùng (lách quota)."""
    return None if user else read_guest(request)


def _raise(e: ChatError) -> NoReturn:
    status, message = _ERRORS[e.code]
    raise HTTPException(status, message) from e


@router.post("", response_model=ConversationOut)
def create(request: Request, response: Response, db: DbSession, agent: Agent, user: MaybeUser):
    guest_id = None if user else ensure_guest(request, response)
    conv = chat.create_conversation(db, user=user, guest_id=guest_id)
    return chat.conversation_out(db, agent, conv, user=user, guest_id=guest_id)


@router.get("/{conv_id}", response_model=ConversationOut)
def get(conv_id: uuid.UUID, request: Request, db: DbSession, agent: Agent, user: MaybeUser):
    guest_id = _guest(request, user)
    try:
        conv = chat.get_conversation(db, conv_id, user=user, guest_id=guest_id)
    except ChatError as e:
        _raise(e)
    return chat.conversation_out(db, agent, conv, user=user, guest_id=guest_id)


@router.post("/{conv_id}/messages", response_model=TurnOut)
def send(conv_id: uuid.UUID, body: MessageIn, request: Request, db: DbSession, agent: Agent, embeddings: Emb,
         user: MaybeUser):
    guest_id = _guest(request, user)
    try:
        conv = chat.get_conversation(db, conv_id, user=user, guest_id=guest_id)
        page = body.page_context.model_dump(mode="json", exclude_none=True) if body.page_context else None
        return chat.send_message(db, agent, conv, text=body.text, page_context=page, user=user, guest_id=guest_id,
                                 embeddings=embeddings)
    except ChatError as e:
        _raise(e)


@router.post("/{conv_id}/confirm", response_model=TurnOut)
def confirm(conv_id: uuid.UUID, body: ConfirmIn, db: DbSession, agent: Agent, embeddings: Emb,
            user: Customer):
    try:
        conv = chat.get_conversation(db, conv_id, user=user, guest_id=None)
        return chat.confirm(db, agent, conv, approved=body.approved, user=user, embeddings=embeddings)
    except ChatError as e:
        _raise(e)


@router.post("/{conv_id}/quick", response_model=TurnOut)
def quick(conv_id: uuid.UUID, body: Annotated[QuickCommand, Body()], request: Request, db: DbSession, agent: Agent,
          user: MaybeUser):
    guest_id = _guest(request, user)
    try:
        conv = chat.get_conversation(db, conv_id, user=user, guest_id=guest_id)
        return chat.run_quick(db, agent, conv, body, user=user, guest_id=guest_id)
    except ChatError as e:
        _raise(e)
