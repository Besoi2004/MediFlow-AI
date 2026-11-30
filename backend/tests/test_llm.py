"""Chat model lấy timeout và số lần thử lại từ cấu hình: lỗi Gemini không được treo request."""
import pytest

from app.agent import llm
from app.config import get_settings


@pytest.fixture
def fresh_model_cache():
    llm.get_chat_model.cache_clear()
    yield
    llm.get_chat_model.cache_clear()


def test_chat_model_has_timeout_and_few_retries(monkeypatch, fresh_model_cache):  # review I5
    s = get_settings().model_copy(update={"llm_provider": "google_genai", "google_api_key": "test-key",
                                          "llm_timeout_seconds": 12, "llm_max_retries": 1})
    monkeypatch.setattr(llm, "get_settings", lambda: s)
    model = llm.get_chat_model()
    assert model.timeout == 12 and model.max_retries == 1
