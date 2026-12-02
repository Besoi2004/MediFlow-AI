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
