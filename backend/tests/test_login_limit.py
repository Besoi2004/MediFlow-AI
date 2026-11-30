"""Giới hạn số lần đăng nhập sai theo email: chặn dò mật khẩu."""
from app.config import get_settings
from app.ratelimit import LoginLimiter

NEW = {"email": "khoa@mail.test", "password": "matkhau123", "full_name": "Khoa",
       "birth_date": "1990-01-01", "gender": "male", "phone": "0900000002"}


def login(client, password, email=NEW["email"]):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_limiter_blocks_after_max_failures_then_expires():
    lim = LoginLimiter()
    for _ in range(3):
        lim.fail("a@b.test", max_failures=3, window_seconds=60, now=100)
    assert lim.blocked("a@b.test", max_failures=3, window_seconds=60, now=150)
    assert not lim.blocked("a@b.test", max_failures=3, window_seconds=60, now=161)  # hết cửa sổ
    assert not lim.blocked("khac@b.test", max_failures=3, window_seconds=60, now=150)


def test_limiter_reset_clears_failures():
    lim = LoginLimiter()
    for _ in range(3):
        lim.fail("a@b.test", max_failures=3, window_seconds=60, now=100)
    lim.reset("a@b.test")
    assert not lim.blocked("a@b.test", max_failures=3, window_seconds=60, now=101)


def test_too_many_wrong_passwords_returns_429(client):
    client.post("/api/auth/register", json=NEW)
    client.post("/api/auth/logout")
    limit = get_settings().login_max_failures
    assert all(login(client, "sai12345").status_code == 401 for _ in range(limit))
    r = login(client, NEW["password"])  # đúng mật khẩu cũng bị chặn khi đang khóa
    assert r.status_code == 429 and "thử lại sau" in r.json()["detail"]


def test_lock_ignores_email_case(client):
    client.post("/api/auth/register", json=NEW)
    client.post("/api/auth/logout")
    for _ in range(get_settings().login_max_failures):
        login(client, "sai12345", email="KHOA@MAIL.TEST")
    assert login(client, NEW["password"]).status_code == 429


def test_success_resets_failures(client):
    client.post("/api/auth/register", json=NEW)
    client.post("/api/auth/logout")
    limit = get_settings().login_max_failures
    for _ in range(limit - 1):
        login(client, "sai12345")
    assert login(client, NEW["password"]).status_code == 200
    client.post("/api/auth/logout")
    for _ in range(limit - 1):
        login(client, "sai12345")
    assert login(client, NEW["password"]).status_code == 200


def test_unknown_email_also_counted(client):
    for _ in range(get_settings().login_max_failures):
        assert login(client, "x", email="khongco@mail.test").status_code == 401
    assert login(client, "x", email="khongco@mail.test").status_code == 429
