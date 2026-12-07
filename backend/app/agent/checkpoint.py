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


# Neon tắt compute sau 5 phút không dùng và đóng mọi kết nối. Pool tự đóng kết nối rảnh trước đó
# (min_size=0; mỗi POOL_MAX_IDLE giây đóng 1 kết nối rảnh), vì mỗi kết nối chết bị check loại ra
# thì psycopg_pool chờ lâu dần 1, 2, 4 giây trước khi thử cái tiếp theo.
POOL_MAX_SIZE = 4  # nhỏ: gói miễn phí của Neon giới hạn số kết nối
POOL_MAX_IDLE = 30.0


def make_checkpointer(url: str, max_idle: float = POOL_MAX_IDLE) -> PostgresSaver:
    # check: vẫn thử kết nối trước khi đưa ra (giống pool_pre_ping của SQLAlchemy), phòng khi Neon đóng sớm hơn.
    pool = ConnectionPool(
        psycopg_url(url), min_size=0, max_size=POOL_MAX_SIZE, max_idle=max_idle, open=True,
        check=ConnectionPool.check_connection,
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
