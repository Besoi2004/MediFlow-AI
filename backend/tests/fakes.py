"""Model giả cho đồ thị agent: trả lời theo kịch bản, ghi lại mọi lần gọi, không gọi Gemini thật."""
from typing import Any

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, BaseMessage
from langchain_core.outputs import ChatGeneration, ChatResult
from pydantic import Field

NEW_USER = {
    "email": "moi@kh.test", "password": "matkhau123", "full_name": "Khách Mới",
    "birth_date": "1990-05-01", "gender": "female", "phone": "0933333333",
}


def ai_tool(name: str, **args: Any) -> AIMessage:
    return AIMessage(content="", tool_calls=[{"name": name, "args": args, "id": f"c-{name}"}])


class FakeToolModel(GenericFakeChatModel):
    """bind_tools trả bản sao có tools_bound=True; bản sao dùng chung iterator câu trả lời và danh sách calls."""

    calls: list[dict] = Field(default_factory=list)
    tools_bound: bool = False

    def bind_tools(self, tools, **kwargs):
        return self.model_copy(update={"tools_bound": True})

    def _generate(self, messages: list[BaseMessage], stop=None, run_manager=None, **kwargs) -> ChatResult:
        self.calls.append({"messages": list(messages), "tools_bound": self.tools_bound})
        reply = next(self.messages, None)
        if reply is None:
            raise RuntimeError("FakeToolModel: hết câu trả lời theo kịch bản")
        # Bản sao: LangChain gán id vào message trả về, không được sửa message gốc của kịch bản.
        return ChatResult(generations=[ChatGeneration(message=reply.model_copy(deep=True))])
