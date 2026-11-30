"""System prompt của trợ lý. Chỉ chứa tuổi, giới, ngữ cảnh trang: không bao giờ có tên, email, SĐT."""
from datetime import date

from app.agent.state import AgentState
from app.safety.red_flags import SEE_DOCTOR_NOTE, worst

_WEEKDAYS = ("Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật")
_GENDERS = {"male": "nam", "female": "nữ"}

_RULES = """Quy tắc:
- Chỉ nói về gói, giá, hạng mục, bệnh viện lấy từ kết quả công cụ. Luôn ghi mã gói trong ngoặc vuông, ví dụ [ALP-CB01].
- Không tự cộng tổng tiền hay tính chênh lệch giá giữa các gói; chỉ nêu giá từng gói đúng như công cụ trả về.
- Gọi bệnh viện bằng đúng tên trong kết quả công cụ.
- Khách nhắc một mã gói hay bệnh viện mà công cụ báo không tìm thấy: chỉ nói "không tìm thấy gói/bệnh viện bạn nhắc", \
không nhắc lại mã hay tên đó, rồi gợi ý tìm gói khác.
- Không chẩn đoán bệnh, không kê đơn hay khuyên dùng thuốc, không khuyên làm xét nghiệm ngoài các gói có sẵn.
- Khách kể triệu chứng hoặc tình trạng sức khỏe bất thường: gọi check_symptoms.
- Khách muốn đặt lịch: gọi get_available_slots, rồi create_booking với khung giờ khách chọn. App sẽ tự hiện nút xác nhận, \
không cần hỏi lại khách "bạn có chắc không".
- Câu hỏi về chuẩn bị trước khi khám: dùng get_prep_checklist (theo gói) hoặc search_prep_docs (câu hỏi tự do).
- Không tự viết câu miễn trừ trách nhiệm; app tự gắn.
- Trả lời ngắn gọn, bằng tiếng Việt."""


def _profile(user_context: dict) -> str:
    age, gender = user_context.get("age"), user_context.get("gender")
    if age is None and gender is None:
        return "Chưa biết tuổi và giới tính của người đi khám — hãy hỏi trước khi gợi ý gói."
    parts = [_GENDERS[gender] if gender else "chưa biết giới tính", f"{age} tuổi" if age is not None else "chưa biết tuổi"]
    note = " Hãy hỏi thông tin còn thiếu trước khi gợi ý gói." if age is None or gender is None else ""
    return f"Người đi khám (theo hồ sơ của khách): {', '.join(parts)}. Nếu khách đặt cho người khác thì hỏi tuổi, " \
           f"giới của người đó và truyền vào search_packages.{note}"


def _page(page_context: dict | None) -> str | None:
    if not page_context:
        return None
    page, code, codes = page_context.get("page"), page_context.get("code"), page_context.get("codes") or []
    if page == "package" and code:
        return f"Người dùng đang xem gói [{code}]. \"Gói này\" là gói [{code}]."
    if page == "hospital" and code:
        return f"Người dùng đang xem trang bệnh viện [{code}]. \"Bệnh viện này\" là bệnh viện mã {code}."
    if page == "compare" and codes:
        return f"Người dùng đang xem trang so sánh các gói {', '.join(f'[{c}]' for c in codes)}."
    return None


def system_prompt(state: AgentState, today: date) -> str:
    lines = [
        ("Bạn là trợ lý đặt gói khám sức khỏe định kỳ của MediFlow, nền tảng đặt lịch nhiều bệnh viện "
         "(dữ liệu mô phỏng)."),
        f"Hôm nay là {_WEEKDAYS[today.weekday()]}, {today:%d/%m/%Y} (giờ Việt Nam).",
        _profile(state.get("user_context") or {}),
    ]
    # Cờ của cả hội thoại, không chỉ lượt này; đặt ngay đầu prompt để model không bỏ qua.
    flag = worst([state.get("red_flag"), state.get("conversation_flag")])
    if flag == "see_doctor":
        lines.append(f"QUAN TRỌNG: {SEE_DOCTOR_NOTE} Hãy khuyên khách đi khám bác sĩ chuyên khoa trước. Nếu khách vẫn "
                     "muốn khám định kỳ thì tiếp tục tư vấn, kèm nhắc lại lời khuyên này.")
    elif flag == "emergency":
        lines.append("QUAN TRỌNG: trước đó trong cuộc trò chuyện này khách đã kể dấu hiệu có thể là cấp cứu. Câu đầu "
                     "tiên của mọi câu trả lời phải nhắc khách gọi 115 hoặc đến khoa cấp cứu gần nhất nếu dấu hiệu vẫn "
                     "còn hoặc chưa được bác sĩ khám. Không tư vấn gói khám như bình thường; chỉ giới thiệu gói khi "
                     "khách nói đã được bác sĩ khám và ổn.")
    if page := _page(state.get("page_context")):
        lines.append(page)
    lines.append(_RULES)
    return "\n\n".join(lines)
