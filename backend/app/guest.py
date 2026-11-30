"""Cookie của khách chưa đăng nhập: guest_id (UUID) kèm chữ ký HMAC."""
import hashlib
import hmac
import uuid
from datetime import timedelta

from fastapi import Request, Response

from app.config import get_settings

GUEST_COOKIE = "guest_id"
_MAX_AGE = int(timedelta(days=30).total_seconds())


def _signature(value: str) -> str:
    key = get_settings().guest_cookie_secret.encode()
    return hmac.new(key, value.encode(), hashlib.sha256).hexdigest()[:32]


def sign_guest(guest_id: uuid.UUID) -> str:
    return f"{guest_id}.{_signature(str(guest_id))}"


def parse_guest(value: str | None) -> uuid.UUID | None:
    """Sai chữ ký hoặc sai định dạng thì None."""
    if not value or value.count(".") != 1:
        return None
    raw, sig = value.split(".")
    try:
        guest_id = uuid.UUID(raw)
    except ValueError:
        return None
    if not hmac.compare_digest(sig, _signature(str(guest_id))):
        return None
    return guest_id


def read_guest(request: Request) -> uuid.UUID | None:
    return parse_guest(request.cookies.get(GUEST_COOKIE))


def ensure_guest(request: Request, response: Response) -> uuid.UUID:
    """Đọc guest_id từ cookie; chưa có (hoặc chữ ký sai) thì cấp mới."""
    guest_id = read_guest(request)
    if guest_id is None:
        guest_id = uuid.uuid4()
        response.set_cookie(
            GUEST_COOKIE, sign_guest(guest_id), httponly=True, samesite="lax",
            secure=get_settings().cookie_secure, max_age=_MAX_AGE, path="/",
        )
    return guest_id
