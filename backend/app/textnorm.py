"""Chuẩn hóa chữ tiếng Việt (bỏ dấu) và múi giờ Việt Nam."""
import re
import unicodedata
from datetime import date, datetime
from zoneinfo import ZoneInfo

VN_TZ = ZoneInfo("Asia/Ho_Chi_Minh")


def today_vn() -> date:
    return datetime.now(VN_TZ).date()


def within_a_year(d: date | None) -> date | None:
    """Validator cho tham số ngày: ngày quá xa làm tràn phép cộng datetime (500)."""
    if d is not None and abs((d - today_vn()).days) > 366:
        raise ValueError("Ngày ngoài phạm vi cho phép")
    return d


_WEEKDAYS = ("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật")


def vn_label(dt: datetime) -> str:
    """'Thứ Hai 07/12/2026 07:00' theo giờ Việt Nam, để LLM không phải tự đổi múi giờ."""
    t = dt.astimezone(VN_TZ)
    return f"{_WEEKDAYS[t.weekday()]} {t:%d/%m/%Y %H:%M}"


def normalize_vi(text: str) -> str:
    """'ĐAU NGỰC!!!' -> 'dau nguc': chữ thường, bỏ dấu, đ→d, ký tự khác chữ/số thành một dấu cách."""
    s = unicodedata.normalize("NFD", text.lower().replace("đ", "d"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def slug_vi(text: str) -> str:
    """'TP. Hồ Chí Minh' -> 'tp-ho-chi-minh'."""
    return normalize_vi(text).replace(" ", "-")


def words_vi(text: str) -> list[str]:
    """Tách từ, chữ thường, giữ dấu: 'Tự TỬ!' -> ['tự', 'tử']."""
    return re.findall(r"[^\W_]+", unicodedata.normalize("NFC", text.lower()))


def has_vi_marks(text: str) -> bool:
    """Có dấu tiếng Việt không: 'đau ngực' có, 'dau nguc' không."""
    return "đ" in text.lower() or any(unicodedata.category(c) == "Mn" for c in unicodedata.normalize("NFD", text))


_CITY_PREFIXES = ("thanh-pho-", "tp-", "tinh-")
_CITY_ALIASES = {
    "hcm": "ho-chi-minh", "tphcm": "ho-chi-minh", "sai-gon": "ho-chi-minh", "saigon": "ho-chi-minh",
    "hanoi": "ha-noi", "danang": "da-nang",
}


def city_key(text: str) -> str:
    """Khóa so khớp tỉnh/thành: 'TP.HCM', 'Sài Gòn', 'Thành phố Hồ Chí Minh' -> 'ho-chi-minh'."""
    s = slug_vi(text)
    for prefix in _CITY_PREFIXES:
        if s.startswith(prefix):
            s = s.removeprefix(prefix)
            break
    return _CITY_ALIASES.get(s, s)
