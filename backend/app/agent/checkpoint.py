"""Checkpoint của LangGraph lưu trong Postgres: mỗi hội thoại là một thread_id."""
from functools import lru_cache

from langgraph.checkpoint.postgres import PostgresSaver
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.config import get_settings


def psycopg_url(url: str) -> str:
    """'postgresql+psycopg://...' (SQLAlchemy) -> 'postgresql://...' (psycopg), giữ nguyên query như ?sslmode=require."""
    scheme, sep, rest = url.partition("://")
    return f"{scheme.split('+')[0]}{sep}{rest}"


def make_checkpointer(url: str) -> PostgresSaver:
    # Pool nhỏ: gói miễn phí của Neon giới hạn số kết nối.
    pool = ConnectionPool(
        psycopg_url(url), min_size=1, max_size=4, open=True,
        kwargs={"autocommit": True, "prepare_threshold": 0, "row_factory": dict_row},
    )
    saver = PostgresSaver(pool)
    saver.setup()
    return saver


@lru_cache
def get_checkpointer() -> PostgresSaver:
    return make_checkpointer(get_settings().database_url)


def close_checkpointer() -> None:
    """Tắt app: đóng pool kết nối của checkpoint nếu đã tạo (không tạo mới chỉ để đóng)."""
    if get_checkpointer.cache_info().currsize:
        get_checkpointer().conn.close()
        get_checkpointer.cache_clear()
