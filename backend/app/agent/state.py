"""State và ngữ cảnh chạy của đồ thị agent."""
from dataclasses import dataclass
from typing import Annotated, Literal, TypedDict

from langchain_core.embeddings import Embeddings
from langchain_core.messages import AnyMessage
from langgraph.graph.message import add_messages
from sqlalchemy.orm import Session


@dataclass
class AgentContext:
    """Truyền vào mỗi lượt qua context=..., không lưu vào checkpoint. Tools nhận qua tham số ẩn ctx."""
    db: Session
    user_id: int | None
    user_age: int | None
    user_gender: Literal["male", "female"] | None
    embeddings: Embeddings


class AgentState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    user_context: dict  # {"age", "gender"}: không có tên, email, SĐT
    page_context: dict | None
    red_flag: Literal["emergency", "see_doctor"] | None  # của lượt này
    # Mức nặng nhất của cả hội thoại: turn_input không reset, để các lượt sau vẫn nhắc lại lời khuyên.
    conversation_flag: Literal["emergency", "see_doctor"] | None
    emergency_cleared: bool  # khách đã bấm "đã được bác sĩ khám và ổn"; đọc bằng .get(..., False)
    # Không gắn reducer: mỗi lượt turn_input đặt lại về [], các node trả về cả danh sách mới.
    alerts: list[dict]
    blocks: list[dict]
    tool_rounds: int
