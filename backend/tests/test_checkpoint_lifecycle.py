"""Pool kết nối của checkpoint được đóng khi tắt app (trước đây: luồng của pool treo lúc thoát)."""
from fastapi.testclient import TestClient

from app.agent import checkpoint


class _Pool:
    closed = False

    def close(self):
        self.closed = True


class _Saver:
    def __init__(self):
        self.conn = _Pool()


def test_close_checkpointer_closes_pool_when_created(monkeypatch):
    saver = _Saver()
    monkeypatch.setattr(checkpoint, "make_checkpointer", lambda url: saver)
    checkpoint.get_checkpointer.cache_clear()
    assert checkpoint.get_checkpointer() is saver
    checkpoint.close_checkpointer()
    assert saver.conn.closed
    assert checkpoint.get_checkpointer.cache_info().currsize == 0


def test_close_checkpointer_does_not_open_a_pool(monkeypatch):
    def fail(url):
        raise AssertionError("không được tạo pool chỉ để đóng")

    monkeypatch.setattr(checkpoint, "make_checkpointer", fail)
    checkpoint.get_checkpointer.cache_clear()
    checkpoint.close_checkpointer()  # chưa ai dùng trợ lý: không làm gì


def test_app_shutdown_closes_checkpointer(monkeypatch):
    from app.main import app

    saver = _Saver()
    monkeypatch.setattr(checkpoint, "make_checkpointer", lambda url: saver)
    checkpoint.get_checkpointer.cache_clear()
    with TestClient(app):
        checkpoint.get_checkpointer()
    assert saver.conn.closed


def test_checkpointer_survives_connections_closed_by_server(engine):
    # Neon tắt compute sau 5 phút không dùng và đóng mọi kết nối; pool không được đưa kết nối chết cho checkpoint.
    from contextlib import ExitStack

    import psycopg

    url = engine.url.render_as_string(hide_password=False)
    saver = checkpoint.make_checkpointer(url)
    try:
        with ExitStack() as stack:  # mượn cùng lúc 2 kết nối: pool có 2 kết nối, cả 2 sẽ bị đóng
            conns = [stack.enter_context(saver.conn.connection()) for _ in range(2)]
            pids = [c.execute("select pg_backend_pid() as pid").fetchone()["pid"] for c in conns]
        with psycopg.connect(checkpoint.psycopg_url(url), autocommit=True) as admin:
            for pid in pids:
                admin.execute("select pg_terminate_backend(%s)", (pid,))
        cfg = {"configurable": {"thread_id": "khong-co", "checkpoint_ns": ""}}
        for _ in pids:
            assert saver.get_tuple(cfg) is None
    finally:
        saver.conn.close()


def test_idle_pool_closes_every_connection(engine):
    # Pool tự đóng kết nối rảnh trước khi Neon đóng chúng: không còn kết nối chết để check phải loại
    # (mỗi kết nối chết, psycopg_pool chờ lâu dần 1, 2, 4 giây trước khi thử cái tiếp theo).
    import time
    from contextlib import ExitStack

    saver = checkpoint.make_checkpointer(engine.url.render_as_string(hide_password=False), max_idle=0.2)
    try:
        with ExitStack() as stack:
            for _ in range(2):
                stack.enter_context(saver.conn.connection())
        deadline = time.monotonic() + 5
        while saver.conn.get_stats()["pool_size"] and time.monotonic() < deadline:
            time.sleep(0.1)
        assert saver.conn.get_stats()["pool_size"] == 0
    finally:
        saver.conn.close()


def test_production_idle_timeout_beats_neon_suspend():
    # ShrinkPool đóng 1 kết nối mỗi max_idle giây (vòng đầu chỉ đặt mốc): đóng hết trước 300 giây của Neon.
    NEON_SUSPEND_SECONDS = 300
    assert checkpoint.POOL_MAX_IDLE * (checkpoint.POOL_MAX_SIZE + 1) < NEON_SUSPEND_SECONDS
