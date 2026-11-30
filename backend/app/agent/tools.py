"""Tools của trợ lý. Mỗi tool gọi vào app.services (giống API của giao diện) và trả về:
- content: chuỗi JSON ngắn cho LLM đọc;
- artifact: khối giao diện (dict thuần) để app hiển thị bằng dữ liệu từ DB, không qua LLM.

Tham số ẩn ctx (InjectedToolArg) mang DB session và người dùng: LLM không thấy và không truyền được nó.
"""
import json
from datetime import UTC, date, datetime
from typing import Annotated, Any, Literal

from langchain_core.messages import ToolCall, ToolMessage
from langchain_core.tools import BaseTool, InjectedToolArg, tool
from langgraph.types import interrupt
from pydantic import Field, ValidationError
from sqlalchemy.orm import Session

from app.agent import rag
from app.agent.state import AgentContext
from app.models import TimeSlot
from app.safety import red_flags
from app.schemas import BookingOut, HospitalOut, PackageDetailOut, PackageSummary, SlotOut
from app.services import booking, catalog
from app.services.booking import ERROR_MESSAGES, BookingError
from app.services.prep import prep_checklist
from app.textnorm import VN_TZ, today_vn, within_a_year

Tag = Literal["tong-quat", "tim-mach", "ung-thu", "cao-tuoi", "tien-hon-nhan", "doanh-nghiep"]
SymptomCode = Literal[red_flags.SYMPTOM_CODES]
Ctx = Annotated[AgentContext, InjectedToolArg]

MAX_PACKAGES = 6
MAX_SLOTS = 12

_WEEKDAYS = ("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật")


def _json(data: Any) -> str:
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"), default=str)


def _error(message: str) -> tuple[str, dict]:
    return f"Lỗi: {message}", {"type": "error", "message": message}


def _local(dt: datetime) -> str:
    """'Thứ Hai 07/12/2026 07:00' theo giờ Việt Nam, để LLM không phải tự đổi múi giờ."""
    t = dt.astimezone(VN_TZ)
    return f"{_WEEKDAYS[t.weekday()]} {t:%d/%m/%Y %H:%M}"


def _brief(p: PackageSummary) -> dict:
    return {"code": p.code, "name": p.name, "hospital": p.hospital_name, "city": p.city, "price_vnd": p.price_vnd,
            "gender": p.gender_scope, "age_min": p.age_min, "age_max": p.age_max, "tags": p.tags}


@tool(response_format="content_and_artifact")
def search_packages(
    ctx: Ctx,
    gender: Literal["male", "female"] | None = None,
    age: Annotated[int | None, Field(ge=0, le=130)] = None,
    purpose: Tag | None = None,
    budget_max: Annotated[int | None, Field(ge=0)] = None,
    city: str | None = None,
    hospital_code: str | None = None,
) -> tuple[str, dict]:
    """Tìm gói khám phù hợp trong danh mục.

    gender, age: của người đi khám. Bỏ trống thì dùng hồ sơ của khách; chỉ điền khi khách đặt cho người khác
    hoặc khách chưa đăng nhập đã cho biết tuổi/giới. purpose: loại gói. budget_max: ngân sách tối đa (VND).
    city: tỉnh/thành, ví dụ "Hà Nội". hospital_code: mã bệnh viện, ví dụ "ALP".
    """
    found = catalog.search_packages(
        ctx.db, hospital_code=hospital_code, city=city, tag=purpose,
        gender=gender or ctx.user_gender, age=age if age is not None else ctx.user_age, price_max=budget_max,
    )
    packages = [PackageSummary.of(p) for p in found[:MAX_PACKAGES]]
    content = _json({"total": len(found), "packages": [_brief(p) for p in packages]}) if packages else \
        "Không có gói nào phù hợp với điều kiện này."
    return content, {"type": "packages", "packages": [p.model_dump(mode="json") for p in packages]}


@tool(response_format="content_and_artifact")
def list_hospitals(ctx: Ctx, city: str | None = None) -> tuple[str, dict]:
    """Danh sách bệnh viện trên nền tảng, lọc theo tỉnh/thành nếu có."""
    hospitals = [HospitalOut.model_validate(h) for h in catalog.list_hospitals(ctx.db, city)]
    content = _json([{"code": h.code, "name": h.name, "city": h.city} for h in hospitals]) if hospitals else \
        "Không có bệnh viện nào ở tỉnh/thành này."
    return content, {"type": "hospitals", "hospitals": [h.model_dump(mode="json") for h in hospitals]}


@tool(response_format="content_and_artifact")
def get_package_details(
    ctx: Ctx, codes: Annotated[list[str], Field(min_length=1, max_length=3)],
) -> tuple[str, dict]:
    """Chi tiết 1–3 gói: hạng mục, giá, bệnh viện, đối tượng. codes: mã gói, ví dụ ["ALP-CB01"]."""
    details = []
    for code in codes:
        p = catalog.get_package(ctx.db, code)
        if p is None:
            return _error(f"Không tìm thấy gói khám {code}")
        details.append(PackageDetailOut.of(p))
    content = _json([{**_brief(d), "items": [i.name for i in d.items]} for d in details])
    return content, {"type": "package_details", "packages": [d.model_dump(mode="json") for d in details]}


@tool(response_format="content_and_artifact")
def compare_packages(ctx: Ctx, codes: Annotated[list[str], Field(min_length=2, max_length=3)]) -> tuple[str, dict]:
    """So sánh 2–3 gói (có thể khác bệnh viện): hạng mục nào gói nào có, giá, bệnh viện."""
    try:
        data = catalog.compare_packages(ctx.db, codes)
    except catalog.CatalogError as e:
        return _error("Chỉ so sánh được 2–3 gói" if e.code == "compare_count" else f"Không tìm thấy gói khám {e.detail}")
    content = _json({
        "packages": [_brief(p) for p in data.packages],
        "items": [{"name": r.item_name, "included": r.included} for r in data.rows],
    })
    return content, {"type": "compare", "data": data.model_dump(mode="json")}


@tool(response_format="content_and_artifact")
def get_available_slots(ctx: Ctx, package_code: str, date_from: date | None = None) -> tuple[str, dict]:
    """Khung giờ còn chỗ của bệnh viện có gói này, trong 14 ngày kể từ date_from (YYYY-MM-DD).
    Bỏ trống date_from thì tính từ hôm nay."""
    start = date_from or today_vn()
    try:
        within_a_year(start)
        slots = booking.list_available_slots(ctx.db, package_code, start)
    except ValueError:
        return _error("Ngày ngoài phạm vi cho phép")
    except BookingError as e:
        return _error(ERROR_MESSAGES[e.code])
    shown = [SlotOut(id=s.id, start_at=s.start_at, remaining=s.capacity - s.booked_count) for s in slots[:MAX_SLOTS]]
    content = _json([{"slot_id": s.id, "time": _local(s.start_at), "remaining": s.remaining} for s in shown]) \
        if shown else "Không còn khung giờ trống trong 14 ngày này."
    return content, {"type": "slots", "package_code": package_code.upper(),
                     "slots": [s.model_dump(mode="json") for s in shown]}


def _check_slot(db: Session, package_code: str, slot_id: int):
    """Kiểm tra trước khi hỏi xác nhận. Chạy lại khi resume nên tự bắt được khung giờ vừa hết chỗ."""
    package = catalog.get_package(db, package_code)
    if package is None:
        raise BookingError("package_not_found")
    slot = db.get(TimeSlot, slot_id, populate_existing=True)  # đọc số chỗ mới nhất, không dùng bản cũ trong session
    if slot is None:
        raise BookingError("slot_not_found")
    if slot.hospital_id != package.hospital_id:
        raise BookingError("slot_wrong_hospital")
    if slot.start_at <= datetime.now(UTC):
        raise BookingError("slot_in_past")
    if slot.booked_count >= slot.capacity:
        raise BookingError("slot_full")
    return package, slot


@tool(response_format="content_and_artifact")
def create_booking(ctx: Ctx, package_code: str, slot_id: int) -> tuple[str, dict | None]:
    """Đặt lịch khám một gói vào một khung giờ (slot_id lấy từ get_available_slots).
    App sẽ hiện thẻ xác nhận; lịch chỉ được tạo khi khách bấm Xác nhận."""
    try:
        package, slot = _check_slot(ctx.db, package_code, slot_id)
    except BookingError as e:
        return _error(ERROR_MESSAGES[e.code])

    # Không ghi DB trước interrupt(): khi resume, LangGraph chạy lại node tools từ đầu.
    decision = interrupt({
        "type": "confirm_booking",
        "package_code": package.code,
        "package_name": package.name,
        "hospital_name": package.hospital.name,
        "slot_id": slot.id,
        "start_at": slot.start_at.isoformat(),
        "price_vnd": package.price_vnd,
        "login_required": ctx.user_id is None,
    })
    if not (isinstance(decision, dict) and decision.get("approved")):
        return "Khách chưa xác nhận đặt lịch.", None
    if ctx.user_id is None:
        return "Khách chưa đăng nhập nên chưa đặt được lịch.", None
    try:
        b = booking.create_booking(ctx.db, user_id=ctx.user_id, package_code=package.code, slot_id=slot.id,
                                   channel="assistant")
    except BookingError as e:
        return _error(ERROR_MESSAGES[e.code])
    out = BookingOut.of(b)
    content = _json({"booked": True, "booking_id": out.id, "package": out.package_code,
                     "hospital": out.hospital_name, "time": _local(out.start_at), "price_vnd": out.price_snapshot_vnd})
    return content, {"type": "booked", "booking": out.model_dump(mode="json")}


@tool(response_format="content_and_artifact")
def get_prep_checklist(ctx: Ctx, package_code: str) -> tuple[str, dict]:
    """Checklist chuẩn bị trước khi khám của một gói (nhịn ăn, nhịn tiểu, giấy tờ...)."""
    package = catalog.get_package(ctx.db, package_code)
    if package is None:
        return _error(f"Không tìm thấy gói khám {package_code}")
    items = prep_checklist(package)
    return _json([i.text for i in items]), {"type": "checklist", "package_code": package.code,
                                            "items": [i.model_dump(mode="json") for i in items]}


@tool(response_format="content_and_artifact")
def search_prep_docs(ctx: Ctx, query: str) -> tuple[str, dict]:
    """Tra tài liệu hướng dẫn chuẩn bị cho câu hỏi tự do, ví dụ "uống cà phê trước khi lấy máu được không"."""
    try:
        chunks = rag.search_prep_docs(ctx.db, ctx.embeddings, query, k=3)
    except Exception:  # noqa: BLE001 - lỗi API embedding không được làm hỏng cả lượt chat
        return _error("Chưa tra được tài liệu hướng dẫn, bạn thử lại sau")
    if not chunks:
        return "Chưa có tài liệu hướng dẫn nào.", {"type": "sources", "items": []}
    content = "\n\n".join(f"[{c.source} - {c.title}]\n{c.content}" for c in chunks)
    return content, {"type": "sources", "items": [{"source": c.source, "title": c.title} for c in chunks]}


@tool(response_format="content_and_artifact")
def check_symptoms(ctx: Ctx, symptom_codes: list[SymptomCode]) -> tuple[str, dict]:
    """Khi khách kể triệu chứng hay tình trạng sức khỏe: chuyển lời kể thành các mã triệu chứng trong danh sách.
    Luật cố định quyết định mức độ; không tự đánh giá."""
    hits = red_flags.evaluate_codes(symptom_codes)
    severity = red_flags.worst(hits)
    content = {
        "emergency": "Mức cấp cứu: hệ thống sẽ hướng khách gọi 115 hoặc đến cấp cứu.",
        "see_doctor": "Nên khám bác sĩ chuyên khoa sớm: khuyên khách đi khám trước, vẫn có thể tư vấn gói định kỳ.",
        None: "Không có dấu hiệu cần cảnh báo.",
    }[severity]
    return content, {"type": "red_flag", "severity": severity,
                     "hits": [{"rule_id": h.rule_id, "severity": h.severity, "matched": h.matched} for h in hits]}


TOOLS: list[BaseTool] = [search_packages, list_hospitals, get_package_details, compare_packages, get_available_slots,
                         create_booking, get_prep_checklist, search_prep_docs, check_symptoms]
TOOLS_BY_NAME: dict[str, BaseTool] = {t.name: t for t in TOOLS}


def execute_tool_call(call: ToolCall, ctx: AgentContext) -> ToolMessage:
    """Chạy một tool call của LLM. Không bắt GraphInterrupt: create_booking cần nó để dừng chờ xác nhận."""
    name = call["name"]
    t = TOOLS_BY_NAME.get(name)
    if t is None:
        return ToolMessage(content=f"Lỗi tham số: không có công cụ {name}", status="error",
                           tool_call_id=call["id"], name=name)
    try:
        return t.invoke({**call, "type": "tool_call", "args": {**call["args"], "ctx": ctx}})
    except ValidationError as e:
        problems = "; ".join(f"{'.'.join(map(str, err['loc']))}: {err['msg']}" for err in e.errors())
        return ToolMessage(content=f"Lỗi tham số: {problems}", status="error", tool_call_id=call["id"], name=name)
