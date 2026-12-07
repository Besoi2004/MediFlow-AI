"""Luồng đặt khám nhanh: lệnh có cấu trúc, chỉ đọc/ghi DB, không gọi LLM và không ghi chat_messages."""
import json
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Literal

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage
from sqlalchemy.orm import Session

from app.models import TimeSlot
from app.schemas import (
    BookingOut,
    PackageSummary,
    QuickBook,
    QuickPickSlot,
    QuickRetry,
    QuickSearch,
    QuickSlots,
    SlotOut,
)
from app.services import booking, catalog
from app.services.booking import ERROR_MESSAGES, BookingError
from app.textnorm import VN_TZ, today_vn, vn_label, within_a_year

AGE_GROUPS: dict[str, tuple[int, int | None]] = {
    "18-29": (18, 29), "30-39": (30, 39), "40-59": (40, 59), "60+": (60, None),
}
EXCLUDED_TAGS = ("doanh-nghiep",)
QUICK_PAGE = 3
QUICK_SLOTS = 6
CLEARED_TEXT = "Tôi đã được bác sĩ khám và ổn rồi"
DATA_TAG = "[Dữ liệu đặt khám nhanh]"

Profile = tuple[int, Literal["male", "female"]]  # (tuổi, giới) của tài khoản; chỉ có khi hồ sơ đủ cả hai

_AGE_LABEL = {"18-29": "18–29", "30-39": "30–39", "40-59": "40–59", "60+": "60+"}
_AGE_PHRASE = {"18-29": "18–29 tuổi", "30-39": "30–39 tuổi", "40-59": "40–59 tuổi", "60+": "từ 60 tuổi"}
_PURPOSE_LABEL = {
    "tong-quat": "Tổng quát", "tim-mach": "Tim mạch", "ung-thu": "Tầm soát ung thư",
    "cao-tuoi": "Người cao tuổi", "tien-hon-nhan": "Tiền hôn nhân",
}
_GENDER_LABEL = {"male": "Nam", "female": "Nữ"}


class QuickError(Exception):
    """code: need_age_gender | login_required."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


@dataclass
class QuickStep:
    user_text: str
    medi_text: str
    blocks: list[dict]
    data: dict


def _criteria(cmd: QuickSearch, profile: Profile | None) -> tuple[int | None, str | None, str | None]:
    """(tuổi chính xác theo hồ sơ, giới, nhóm tuổi). Hồ sơ chỉ áp dụng cho 'self'."""
    if cmd.for_whom == "self" and profile is not None:
        return profile[0], profile[1], None
    if cmd.age_group is None or cmd.gender is None:
        raise QuickError("need_age_gender")
    return None, cmd.gender, cmd.age_group


def describe(db: Session, cmd: QuickRetry, *, profile: Profile | None) -> str:
    """Chữ tin của khách cho một lệnh."""
    if isinstance(cmd, QuickSearch):
        if cmd.offset > 0:
            return "Xem thêm gói"
        age, gender, group = _criteria(cmd, profile)
        whom = "Cho tôi" if cmd.for_whom == "self" else "Cho người thân"
        age_text = f"{age} tuổi (theo hồ sơ)" if age is not None else _AGE_LABEL[group]
        purpose = _PURPOSE_LABEL.get(cmd.purpose, "Chưa rõ")
        return f"{whom} · {_GENDER_LABEL[gender]} · {age_text} · {purpose} · {cmd.city or 'Đâu cũng được'}"
    code = cmd.package_code.upper()
    if isinstance(cmd, QuickSlots):
        if cmd.date_from is not None:
            return f"Xem thêm ngày từ {cmd.date_from:%d/%m/%Y} · gói [{code}]"
        return f"Xem giờ trống của gói [{code}]"
    if isinstance(cmd, QuickPickSlot):
        slot = db.get(TimeSlot, cmd.slot_id)
        if slot is None:
            return f"Chọn khung giờ #{cmd.slot_id} · gói [{code}]"
        return f"Chọn giờ {vn_label(slot.start_at)} · gói [{code}]"
    return "Xác nhận đặt lịch"


def _search_medi_text(cmd: QuickSearch, age: int | None, gender: str, group: str | None, total: int) -> str:
    if cmd.offset > 0 and total > 0:
        return "Đây là thêm vài gói nữa nè:"
    who = "nam" if gender == "male" else "nữ"
    age_text = f"{age} tuổi" if age is not None else _AGE_PHRASE[group]
    where = f" ở {cmd.city}" if cmd.city else ""
    if total == 0:
        hint = "Bạn thử đổi lựa chọn nhé"
        if cmd.city:
            hint += " hoặc để Medi tìm ở mọi khu vực"
        return f"Với {who} {age_text}{where}, Medi chưa thấy gói nào hợp lựa chọn này. {hint}."
    purpose = f" {_PURPOSE_LABEL[cmd.purpose].lower()}" if cmd.purpose else ""
    whom = "bạn" if cmd.for_whom == "self" else "người thân của bạn"
    return f"Với {who} {age_text}{where}, Medi thấy {total} gói{purpose} hợp với {whom} nè:"


def _run_search(db: Session, cmd: QuickSearch, profile: Profile | None) -> QuickStep:
    age, gender, group = _criteria(cmd, profile)
    found = catalog.search_packages(
        db, tag=cmd.purpose, city=cmd.city, gender=gender, age=age,
        age_range=AGE_GROUPS[group] if group else None, exclude_tags=EXCLUDED_TAGS,
    )
    page = found[cmd.offset:cmd.offset + QUICK_PAGE]
    next_offset = cmd.offset + QUICK_PAGE if cmd.offset + QUICK_PAGE < len(found) else None
    block = {
        "type": "packages",
        "packages": [PackageSummary.of(p).model_dump() for p in page],
        "quick": {
            "search": cmd.model_dump(mode="json", exclude={"offset"}),
            "total": len(found),
            "next_offset": next_offset,
        },
    }
    data: dict = {"action": "search", "for_whom": cmd.for_whom, "gender": gender}
    if age is not None:
        data["age"] = age
    else:
        data["age_group"] = group
    data.update(
        purpose=cmd.purpose, city=cmd.city, total=len(found),
        packages=[
            {"code": p.code, "name": p.name, "hospital": p.hospital.name, "city": p.hospital.city,
             "price_vnd": p.price_vnd, "gender": p.gender_scope, "age_min": p.age_min, "age_max": p.age_max}
            for p in page
        ],
    )
    return QuickStep(
        user_text=describe(db, cmd, profile=profile),
        medi_text=_search_medi_text(cmd, age, gender, group, len(found)),
        blocks=[block],
        data=data,
    )


def _vn_date(dt) -> date:
    return dt.astimezone(VN_TZ).date()


def _run_slots(db: Session, cmd: QuickSlots, profile: Profile | None, *, lead: str | None = None) -> QuickStep:
    """Giờ trống của gói. lead: câu lỗi đặt trước chữ Medi khi đây là lần làm tươi sau một lệnh bị từ chối."""
    code = cmd.package_code.upper()
    user_text = describe(db, cmd, profile=profile)
    try:
        if cmd.date_from is not None:
            within_a_year(cmd.date_from)
        slots = booking.list_available_slots(db, code, cmd.date_from or today_vn())
    except ValueError:
        message = "Ngày ngoài phạm vi cho phép"
    except BookingError as e:
        message = ERROR_MESSAGES[e.code]
    else:
        message = None
    if message is not None:
        return QuickStep(user_text, message, [{"type": "error", "message": message}],
                         {"action": "slots", "error": message})

    shown = slots[:QUICK_SLOTS]
    next_from: str | None = None
    if len(slots) > QUICK_SLOTS:
        nxt = _vn_date(slots[QUICK_SLOTS].start_at)
        if nxt == _vn_date(shown[0].start_at):
            nxt += timedelta(days=1)  # cả trang nằm trong một ngày: nhảy sang ngày sau để không lặp vô hạn
        else:
            # Chỉ hiện các ngày trọn vẹn: trang sau bắt đầu từ ngày bị cắt dở nên không lặp giờ nào.
            shown = [s for s in shown if _vn_date(s.start_at) < nxt]
        next_from = nxt.isoformat()
    if shown:
        body = f"Đây là các giờ còn trống của gói {code} nè, bạn chọn giờ nhé:"
        if lead:
            body = f"{lead}. Bạn chọn giờ khác nhé:"
    else:
        body = f"Gói {code} đang kín lịch trong 14 ngày này, bạn thử xem ngày khác nhé."
        if lead:
            body = f"{lead}. {body}"
    outs = [SlotOut(id=s.id, start_at=s.start_at, remaining=s.capacity - s.booked_count) for s in shown]
    block = {
        "type": "slots", "package_code": code,
        "slots": [o.model_dump(mode="json") for o in outs],
        "quick": {"next_from": next_from},
    }
    data = {
        "action": "slots", "package_code": code,
        "slots": [{"slot_id": o.id, "time": vn_label(o.start_at), "remaining": o.remaining} for o in outs],
    }
    return QuickStep(user_text, body, [block], data)


def _refused(db: Session, cmd: QuickPickSlot | QuickBook, e: BookingError, profile: Profile | None) -> QuickStep:
    """Lệnh bị từ chối: nói rõ lý do và hiện giờ mới của gói (trừ khi khách đã có đúng lịch này), không đặt gì."""
    message = ERROR_MESSAGES[e.code]
    data = {"action": cmd.action, "error": message}
    if e.code == "duplicate_booking":
        # Bấm đúp hay nút của tin cũ: khách đã có lịch này, không mời chọn giờ khác.
        text = f"{message} nè. Bạn xem lịch hẹn trong mục Lịch của tôi nhé."
        return QuickStep(describe(db, cmd, profile=profile), text, [], data)
    fresh = _run_slots(db, QuickSlots(action="slots", package_code=cmd.package_code), profile, lead=message)
    return QuickStep(describe(db, cmd, profile=profile), fresh.medi_text, fresh.blocks, data)


def _run_pick_slot(db: Session, cmd: QuickPickSlot, profile: Profile | None) -> QuickStep:
    try:
        package, slot = booking.check_slot(db, cmd.package_code, cmd.slot_id)
    except BookingError as e:
        return _refused(db, cmd, e, profile)
    summary = PackageSummary.of(package)
    out = SlotOut(id=slot.id, start_at=slot.start_at, remaining=slot.capacity - slot.booked_count)
    when = vn_label(slot.start_at)
    return QuickStep(
        user_text=describe(db, cmd, profile=profile),
        medi_text="Bạn xem lại thông tin rồi bấm Xác nhận đặt lịch nhé. Medi chỉ đặt khi bạn bấm xác nhận thôi nè.",
        blocks=[{"type": "quick_confirm", "package": summary.model_dump(mode="json"),
                 "slot": out.model_dump(mode="json")}],
        data={"action": "pick_slot", "package_code": package.code, "slot_id": slot.id, "time": when,
              "price_vnd": package.price_vnd, "hospital": package.hospital.name},
    )


def _run_book(db: Session, cmd: QuickBook, user_id: int | None, profile: Profile | None) -> QuickStep:
    if user_id is None:
        raise QuickError("login_required")
    try:
        b = booking.create_booking(db, user_id=user_id, package_code=cmd.package_code, slot_id=cmd.slot_id,
                                   channel="assistant")
    except BookingError as e:
        return _refused(db, cmd, e, profile)
    out = BookingOut.of(b)
    return QuickStep(
        user_text=describe(db, cmd, profile=profile),
        medi_text="Đặt lịch xong rồi nè 🎉 Bạn nhớ xem hướng dẫn chuẩn bị trước ngày khám nhé!",
        blocks=[{"type": "booked", "booking": out.model_dump(mode="json")}],
        data={"action": "book", "booked": True, "booking_id": out.id, "package": out.package_code,
              "time": vn_label(out.start_at), "price_vnd": out.price_snapshot_vnd},
    )


def run_command(db: Session, cmd: QuickRetry, *, user_id: int | None, profile: Profile | None) -> QuickStep:
    if isinstance(cmd, QuickSearch):
        return _run_search(db, cmd, profile)
    if isinstance(cmd, QuickSlots):
        return _run_slots(db, cmd, profile)
    if isinstance(cmd, QuickPickSlot):
        return _run_pick_slot(db, cmd, profile)
    return _run_book(db, cmd, user_id, profile)


def checkpoint_messages(step: QuickStep) -> list[BaseMessage]:
    data = json.dumps(step.data, ensure_ascii=False, separators=(",", ":"))
    return [HumanMessage(step.user_text), AIMessage(f"{step.medi_text}\n{DATA_TAG} {data}")]
