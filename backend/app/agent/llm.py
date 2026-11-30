"""Khởi tạo chat model và embeddings từ .env: đổi nhà cung cấp chỉ cần sửa LLM_PROVIDER, LLM_MODEL."""
from functools import lru_cache

from langchain.chat_models import init_chat_model
from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.messages import BaseMessage

from app.config import get_settings


@lru_cache
def get_chat_model() -> BaseChatModel:
    s = get_settings()
    # Nhà cung cấp khác tự đọc key của nó từ biến môi trường (OPENAI_API_KEY, ANTHROPIC_API_KEY, ...).
    extra = {"google_api_key": s.google_api_key} if s.llm_provider == "google_genai" else {}
    return init_chat_model(s.llm_model, model_provider=s.llm_provider, timeout=s.llm_timeout_seconds,
                           max_retries=s.llm_max_retries, **extra)


@lru_cache
def get_embeddings() -> Embeddings:
    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    s = get_settings()
    return GoogleGenerativeAIEmbeddings(
        model=s.embedding_model, google_api_key=s.google_api_key, output_dimensionality=s.embedding_dim,
    )


def message_text(msg: BaseMessage) -> str:
    """Chữ của message. Gemini 3.x trả content là list các phần (kèm extras.signature), chỉ lấy phần text."""
    if isinstance(msg.content, str):
        return msg.content
    return "".join(p.get("text", "") for p in msg.content if isinstance(p, dict) and p.get("type") == "text")
