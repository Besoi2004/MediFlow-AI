"""Luồng đặt khám nhanh: lệnh có cấu trúc, chỉ đọc/ghi DB, không gọi LLM và không ghi chat_messages."""
import json
from dataclasses import dataclass
from typing import Literal

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage
from sqlalchemy.orm import Session

from app.schemas import PackageSummary, QuickRetry, QuickSearch
from app.services import catalog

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
    raise NotImplementedError(cmd.action)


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


def run_command(db: Session, cmd: QuickRetry, *, user_id: int | None, profile: Profile | None) -> QuickStep:
    if isinstance(cmd, QuickSearch):
        return _run_search(db, cmd, profile)
    raise NotImplementedError(cmd.action)  # Task 4: slots, pick_slot, book


def checkpoint_messages(step: QuickStep) -> list[BaseMessage]:
    data = json.dumps(step.data, ensure_ascii=False, separators=(",", ":"))
    return [HumanMessage(step.user_text), AIMessage(f"{step.medi_text}\n{DATA_TAG} {data}")]
