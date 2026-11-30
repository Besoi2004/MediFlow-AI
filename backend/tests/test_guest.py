"""Cookie khách chưa đăng nhập, ký HMAC."""
import uuid

import pytest

from app.guest import parse_guest, sign_guest


def test_sign_and_parse_roundtrip():
    g = uuid.uuid4()
    assert parse_guest(sign_guest(g)) == g


@pytest.mark.parametrize("bad", [None, "", "khong-phai", f"{uuid.uuid4()}.sai-chu-ky", "x.y.z"])
def test_rejects_bad_cookie(bad):
    assert parse_guest(bad) is None


def test_cannot_reuse_signature_for_other_id():
    sig = sign_guest(uuid.uuid4()).split(".")[1]
    assert parse_guest(f"{uuid.uuid4()}.{sig}") is None
