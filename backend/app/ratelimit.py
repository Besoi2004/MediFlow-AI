"""Đếm số lần đăng nhập sai theo email để chặn dò mật khẩu.

Đếm theo email, không theo IP: sau proxy của Vercel/Render, IP của client chỉ có trong header tự khai,
giả được dễ dàng. Cái giá: kẻ xấu có thể khóa tạm thời tài khoản của người khác bằng cách cố ý nhập sai.
shortcut: lưu trong bộ nhớ của một process; chạy nhiều worker hoặc khởi động lại thì bộ đếm riêng/mất.
"""
import threading
import time


class LoginLimiter:
    def __init__(self):
        self._failures: dict[str, list[float]] = {}
        self._lock = threading.Lock()  # endpoint đồng bộ chạy trong threadpool

    def _recent(self, key: str, window_seconds: float, now: float) -> list[float]:
        recent = [t for t in self._failures.get(key, []) if now - t < window_seconds]
        if recent:
            self._failures[key] = recent
        else:
            self._failures.pop(key, None)
        return recent

    def blocked(self, key: str, *, max_failures: int, window_seconds: float, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        with self._lock:
            return len(self._recent(key, window_seconds, now)) >= max_failures

    def fail(self, key: str, *, max_failures: int, window_seconds: float, now: float | None = None) -> None:
        now = time.monotonic() if now is None else now
        with self._lock:
            # Giữ tối đa max_failures mốc: đủ để biết đang khóa, không để bộ nhớ phình theo số lần thử.
            self._failures[key] = (self._recent(key, window_seconds, now) + [now])[-max_failures:]

    def reset(self, key: str) -> None:
        with self._lock:
            self._failures.pop(key, None)

    def clear(self) -> None:
        with self._lock:
            self._failures.clear()


login_limiter = LoginLimiter()
