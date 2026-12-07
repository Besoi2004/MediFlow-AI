"""Kiểm tra nhanh một bản backend đang chạy (local, container, Render hoặc qua domain Vercel).

Chạy: uv run python -m scripts.smoke --base-url http://127.0.0.1:8000
      uv run python -m scripts.smoke --base-url https://<project>.vercel.app --with-chat   (tốn vài lượt Gemini)
In [ĐẠT] / [SAI] từng bước, dừng ở bước sai đầu tiên; có bước sai thì exit code 1.

shortcut: mỗi lần chạy để lại một tài khoản smoke-<uuid8>@mediflow.test (lịch đặt thử đã hủy), vì chưa có API xóa
tài khoản.
"""
import argparse
import secrets
import sys
import uuid
from collections.abc import Callable
from dataclasses import dataclass

import httpx

MIN_PACKAGES = 15
SMOKE_PACKAGE = "ALP-CB01"
CHAT_QUESTION = "Gói tổng quát ở Hà Nội cho nam 35 tuổi"
# Render gói miễn phí ngủ khi không dùng, lần gọi đầu mất 30–60 giây; một lượt trợ lý cũng có thể gọi Gemini vài lần.
TIMEOUT = 90


class StepFailed(Exception):
    pass


@dataclass
class Result:
    name: str
    ok: bool
    reason: str = ""


def _json(r: httpx.Response, expected: int = 200):
    if r.status_code != expected:
        raise StepFailed(f"{r.request.method} {r.request.url.path} trả {r.status_code}: {r.text[:200]}")
    return r.json()


def check_health(c: httpx.Client) -> None:
    body = _json(c.get("/api/health"))
    if body != {"status": "ok"}:
        raise StepFailed(f"health trả {body}")


def check_packages(c: httpx.Client) -> None:
    packages = _json(c.get("/api/packages"))
    if len(packages) < MIN_PACKAGES:
        raise StepFailed(f"chỉ có {len(packages)} gói, cần ít nhất {MIN_PACKAGES}")


def check_register(c: httpx.Client) -> None:
    email = f"smoke-{uuid.uuid4().hex[:8]}@mediflow.test"
    body = {"email": email, "password": secrets.token_urlsafe(16), "full_name": "Kiểm tra smoke",
            "birth_date": "1990-01-01", "gender": "male", "phone": "0900000000"}
    _json(c.post("/api/auth/register", json=body), 201)


def check_me(c: httpx.Client) -> None:
    me = _json(c.get("/api/auth/me"))
    if not me["email"].startswith("smoke-"):
        raise StepFailed(f"cookie đăng nhập không đúng tài khoản: {me['email']}")


def check_booking(c: httpx.Client) -> None:
    slots = _json(c.get(f"/api/packages/{SMOKE_PACKAGE}/slots"))
    free = [s for s in slots if s["remaining"] > 0]
    if not free:
        raise StepFailed(f"{SMOKE_PACKAGE} không có khung giờ trống")
    booking = _json(c.post("/api/bookings", json={"package_code": SMOKE_PACKAGE, "slot_id": free[0]["id"]}), 201)
    try:
        if not _json(c.get(f"/api/bookings/{booking['id']}/checklist")):
            raise StepFailed("checklist chuẩn bị trống")
    finally:  # luôn trả lại chỗ, kể cả khi checklist sai
        cancelled = _json(c.post(f"/api/bookings/{booking['id']}/cancel"))
    if cancelled["status"] != "cancelled":
        raise StepFailed(f"hủy lịch xong trạng thái là {cancelled['status']}")


def _blocks(turn: dict, remaining: int) -> list[dict]:
    """Kiểm lệnh không trừ lượt chat, trả về các khối của lượt đó."""
    if turn["remaining_today"] != remaining:
        raise StepFailed("lệnh đặt khám nhanh bị trừ lượt chat")
    return [b for m in turn["messages"] for b in m["blocks"]]


def _quick(c: httpx.Client, conv_id, command: dict, remaining: int) -> list[dict]:
    return _blocks(_json(c.post(f"/api/conversations/{conv_id}/quick", json=command)), remaining)


def _block(blocks: list[dict], kind: str, step: str) -> dict:
    found = next((b for b in blocks if b.get("type") == kind), None)
    if found is None:
        raise StepFailed(f"lệnh {step} không trả khối {kind}")
    return found


def _cancel_active(c: httpx.Client) -> list[dict]:
    """Hủy mọi lịch chưa hủy của tài khoản smoke (tài khoản mới mỗi lần chạy, nên chỉ có lịch của bước này)."""
    active = [b for b in _json(c.get("/api/bookings")) if b["status"] != "cancelled"]
    return [_json(c.post(f"/api/bookings/{b['id']}/cancel")) for b in active]


def check_quick_booking(c: httpx.Client) -> None:
    conv = _json(c.post("/api/conversations"))
    remaining = conv["remaining_today"]
    cid = conv["id"]
    blocks = _quick(c, cid, {"action": "search", "for_whom": "self", "purpose": "tong-quat", "city": "Hà Nội"}, remaining)
    found = _block(blocks, "packages", "tìm gói")
    if SMOKE_PACKAGE not in [p["code"] for p in found["packages"]]:
        raise StepFailed(f"lệnh tìm gói không có {SMOKE_PACKAGE}")
    blocks = _quick(c, cid, {"action": "slots", "package_code": SMOKE_PACKAGE}, remaining)
    free = [s for s in _block(blocks, "slots", "xem giờ")["slots"] if s["remaining"] > 0]
    if not free:
        raise StepFailed(f"{SMOKE_PACKAGE} không có khung giờ trống")
    pick = {"package_code": SMOKE_PACKAGE, "slot_id": free[0]["id"]}
    _block(_quick(c, cid, {"action": "pick_slot", **pick}, remaining), "quick_confirm", "chọn giờ")
    try:
        turn = _json(c.post(f"/api/conversations/{cid}/quick", json={"action": "book", **pick}))
        booked = _block(_blocks(turn, remaining), "booked", "đặt lịch")
        if not isinstance(booked.get("booking"), dict) or "id" not in booked["booking"]:
            raise StepFailed("khối booked không có id lịch")
    except BaseException:
        # Lịch có thể đã được tạo dù phản hồi lỗi hay mất: trả lại chỗ rồi báo đúng lỗi gốc.
        try:
            _cancel_active(c)
        except Exception:
            pass
        raise
    cancelled = _cancel_active(c)
    if not cancelled:
        raise StepFailed("không thấy lịch vừa đặt bằng nút để hủy")
    if any(x["status"] != "cancelled" for x in cancelled):
        raise StepFailed("hủy lịch xong trạng thái không phải cancelled")


def check_chat(c: httpx.Client) -> None:
    conv = _json(c.post("/api/conversations"))
    turn = _json(c.post(f"/api/conversations/{conv['id']}/messages", json={"text": CHAT_QUESTION}))
    blocks = [b for m in turn["messages"] for b in m["blocks"]]
    if not any(b.get("type") == "packages" and b.get("packages") for b in blocks):
        reply = turn["messages"][-1]["text"] if turn["messages"] else ""
        raise StepFailed(f"trợ lý không trả danh sách gói; trả lời: {reply[:200]}")


STEPS: list[tuple[str, Callable[[httpx.Client], None]]] = [
    ("health", check_health),
    ("danh mục gói khám", check_packages),
    ("đăng ký tài khoản", check_register),
    ("cookie đăng nhập (/auth/me)", check_me),
    ("đặt lịch, checklist, hủy lịch", check_booking),
    ("đặt khám nhanh bằng nút, hủy lịch", check_quick_booking),
]


def run_checks(client: httpx.Client, with_chat: bool = False) -> list[Result]:
    """Chạy lần lượt các bước bằng một client giữ cookie, dừng ở bước sai đầu tiên."""
    steps = STEPS + ([("trợ lý trả danh sách gói", check_chat)] if with_chat else [])
    results = []
    for name, step in steps:
        try:
            step(client)
            results.append(Result(name, True))
        except (StepFailed, httpx.HTTPError, ValueError, KeyError, TypeError) as e:
            results.append(Result(name, False, str(e) or type(e).__name__))
            break
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--base-url", required=True)
    parser.add_argument("--with-chat", action="store_true", help="gửi một câu cho trợ lý (tốn vài lượt Gemini)")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    with httpx.Client(base_url=args.base_url.rstrip("/"), timeout=TIMEOUT, follow_redirects=True) as client:
        results = run_checks(client, with_chat=args.with_chat)
    for r in results:
        print(f"[ĐẠT] {r.name}" if r.ok else f"[SAI] {r.name}: {r.reason}")
    return 0 if results and all(r.ok for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
