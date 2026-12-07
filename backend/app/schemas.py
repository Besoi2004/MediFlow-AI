"""Pydantic schema cho request/response."""
import re
import uuid
from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from app.models import Alert, Booking, Package
from app.textnorm import today_vn

Gender = Literal["male", "female"]

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _normalize_email(v: str) -> str:
    # Không dùng EmailStr: email-validator từ chối tên miền .test của tài khoản mẫu.
    v = v.strip().lower()
    if not _EMAIL_RE.match(v):
        raise ValueError("Email không hợp lệ")
    return v


Email = Annotated[str, AfterValidator(_normalize_email)]


class RegisterIn(BaseModel):
    email: Email
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=100)
    birth_date: date
    gender: Gender
    phone: str = Field(pattern=r"^\+?\d{8,15}$")

    @field_validator("phone", mode="before")
    @classmethod
    def _compact_phone(cls, v: object) -> object:
        return re.sub(r"[\s.\-]", "", v) if isinstance(v, str) else v

    @field_validator("full_name")
    @classmethod
    def _strip_name(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Họ tên không được để trống")
        return v.strip()

    @field_validator("birth_date")
    @classmethod
    def _past_birth_date(cls, v: date) -> date:
        if not date(1900, 1, 1) <= v < today_vn():
            raise ValueError("Ngày sinh không hợp lệ")
        return v


class LoginIn(BaseModel):
    email: Email
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: Literal["customer", "consultant"]
    birth_date: date | None
    gender: Gender | None
    phone: str | None


class HospitalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    name: str
    city: str
    address: str
    phone: str
    description: str


class PackageSummary(BaseModel):
    code: str
    name: str
    hospital_code: str
    hospital_name: str
    city: str
    price_vnd: int
    gender_scope: Literal["any", "male", "female"]
    age_min: int
    age_max: int | None
    tags: list[str]

    @classmethod
    def of(cls, p: Package) -> "PackageSummary":
        return cls(
            code=p.code, name=p.name, hospital_code=p.hospital.code, hospital_name=p.hospital.name,
            city=p.hospital.city, price_vnd=p.price_vnd, gender_scope=p.gender_scope,
            age_min=p.age_min, age_max=p.age_max, tags=list(p.tags),
        )


class HospitalDetailOut(HospitalOut):
    packages: list[PackageSummary]


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    name: str
    category: str
    prep_instruction: str
    fasting_hours: int


class PackageDetailOut(PackageSummary):
    description: str
    items: list[ItemOut]

    @classmethod
    def of(cls, p: Package) -> "PackageDetailOut":
        return cls(
            **PackageSummary.of(p).model_dump(),
            description=p.description,
            items=[ItemOut.model_validate(i) for i in p.items],
        )


class CompareRow(BaseModel):
    item_code: str
    item_name: str
    category: str
    included: list[bool]


class CompareOut(BaseModel):
    packages: list[PackageSummary]
    rows: list[CompareRow]


class SlotOut(BaseModel):
    id: int
    start_at: datetime
    remaining: int


class BookingIn(BaseModel):
    package_code: str
    slot_id: int


class BookingOut(BaseModel):
    id: int
    status: Literal["booked", "cancelled"]
    channel: Literal["web", "assistant"]
    package_code: str
    package_name: str
    hospital_code: str
    hospital_name: str
    start_at: datetime
    price_snapshot_vnd: int
    created_at: datetime

    @classmethod
    def of(cls, b: Booking) -> "BookingOut":
        return cls(
            id=b.id, status=b.status, channel=b.channel,
            package_code=b.package.code, package_name=b.package.name,
            hospital_code=b.package.hospital.code, hospital_name=b.package.hospital.name,
            start_at=b.slot.start_at, price_snapshot_vnd=b.price_snapshot_vnd, created_at=b.created_at,
        )


class ConsultantBookingOut(BookingOut):
    customer_name: str
    customer_phone: str | None
    customer_email: str

    @classmethod
    def of(cls, b: Booking) -> "ConsultantBookingOut":
        return cls(
            **BookingOut.of(b).model_dump(),
            customer_name=b.user.full_name, customer_phone=b.user.phone, customer_email=b.user.email,
        )


class ChecklistItem(BaseModel):
    text: str
    items: list[str]


# ---- Trợ lý AI ----

_CODE = r"^[A-Za-z0-9-]{1,20}$"  # chỉ ký tự của mã: page_context được chèn vào prompt nên không nhận chữ tự do
MAX_MESSAGE_LENGTH = 2000
_CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class PageContext(BaseModel):
    page: Literal["home", "hospitals", "hospital", "packages", "package", "compare", "bookings", "other"]
    code: Annotated[str, Field(pattern=_CODE)] | None = None
    codes: list[Annotated[str, Field(pattern=_CODE)]] | None = Field(default=None, max_length=3)


class MessageIn(BaseModel):
    text: str
    page_context: PageContext | None = None

    @field_validator("text")
    @classmethod
    def _text_length(cls, v: str) -> str:
        # Ký tự điều khiển (NUL...) Postgres không lưu được trong text; xuống dòng và tab thì giữ
        if _CONTROL.search(v):
            raise ValueError("Tin nhắn có ký tự không hợp lệ")
        v = v.strip()
        if not 1 <= len(v) <= MAX_MESSAGE_LENGTH:
            raise ValueError("Tin nhắn trống hoặc quá dài")
        return v


class ConfirmIn(BaseModel):
    approved: bool


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    role: Literal["user", "assistant"]
    text: str
    blocks: list[dict]
    created_at: datetime


class TurnOut(BaseModel):
    messages: list[MessageOut]  # chỉ các tin tạo ra trong lượt này
    pending_confirmation: dict | None
    remaining_today: int


class ConversationOut(BaseModel):
    id: uuid.UUID
    messages: list[MessageOut]
    pending_confirmation: dict | None
    remaining_today: int


class AlertOut(BaseModel):
    id: int
    created_at: datetime
    severity: Literal["emergency", "see_doctor"]
    rule_id: str
    matched_text: str  # đã che PII
    status: Literal["open", "resolved"]
    conversation_id: uuid.UUID
    # Tư vấn viên là nhân viên nền tảng nên được thấy tên và SĐT để liên hệ; khách chưa đăng nhập thì trống.
    customer_name: str | None
    customer_phone: str | None

    @classmethod
    def of(cls, a: Alert) -> "AlertOut":
        return cls(
            id=a.id, created_at=a.created_at, severity=a.severity, rule_id=a.rule_id, matched_text=a.matched_text,
            status=a.status, conversation_id=a.conversation_id,
            customer_name=a.user.full_name if a.user else None, customer_phone=a.user.phone if a.user else None,
        )


# ---- Đặt khám nhanh (lệnh có cấu trúc, không qua LLM) ----

Code = Annotated[str, Field(pattern=_CODE)]
AgeGroup = Literal["18-29", "30-39", "40-59", "60+"]
QuickPurpose = Literal["tong-quat", "tim-mach", "ung-thu", "cao-tuoi", "tien-hon-nhan"]
QuickCity = Literal["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng"]


class QuickSearch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["search"]
    for_whom: Literal["self", "other"]
    age_group: AgeGroup | None = None
    gender: Gender | None = None
    purpose: QuickPurpose | None = None
    city: QuickCity | None = None
    offset: int = Field(0, ge=0, le=30)


class QuickSlots(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["slots"]
    package_code: Code
    date_from: date | None = None


class QuickPickSlot(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["pick_slot"]
    package_code: Code
    slot_id: int = Field(ge=1)


class QuickBook(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["book"]
    package_code: Code
    slot_id: int = Field(ge=1)


QuickRetry = Annotated[QuickSearch | QuickSlots | QuickPickSlot | QuickBook, Field(discriminator="action")]


class QuickClearEmergency(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["clear_emergency"]
    retry: QuickRetry | None = None


QuickCommand = Annotated[
    QuickSearch | QuickSlots | QuickPickSlot | QuickBook | QuickClearEmergency,
    Field(discriminator="action"),
]
