from pathlib import Path

import pytest
import yaml

from app.safety.output_guard import (
    DISCLAIMER,
    SAFE_FALLBACK,
    check,
    find_amounts,
    find_package_codes,
    strip_data_lines,
)

CODES = {"ALP-CB01", "GAM-TIM"}
PRICES = {1_200_000, 4_600_000}


@pytest.mark.parametrize("text,amount", [("giá 1.200.000đ", 1_200_000), ("giá 1,2 triệu", 1_200_000),  # Review Focus 4
    ("1200000 VND", 1_200_000), ("chỉ 990k", 990_000), ("tầm 4 củ", 4_000_000), ("4,6 tr", 4_600_000),
    ("1,200,000 đồng", 1_200_000),
    ("ngan sach 2 trieu", 2_000_000)])  # người dùng hay gõ không dấu; Kế hoạch 4 lấy ngân sách từ tin nhắn của họ
def test_find_amounts(text, amount):
    assert amount in find_amounts(text)


@pytest.mark.parametrize("text", ["khám ngày 21/11/2026", "lúc 07:00", "35 tuổi", "nhịn ăn 8 tiếng",
    "đặt cho 2 cụ nhà tôi",  # "cụ" không phải "củ"
    "Bạn có thể ăn 1 củ khoai lang luộc vào tối hôm trước", "Đi bộ 10.000 bước mỗi ngày"])
def test_not_amounts(text):
    assert find_amounts(text) == set()


@pytest.mark.parametrize("text,amount", [("ngân sách 4000000", 4_000_000), ("tam 4 cu", 4_000_000),
    ("khoang 500 ngan", 500_000), ("toi co 3000000", 3_000_000), ("1200000d", 1_200_000),
    ("ngân sách 1 triệu rưỡi", 1_500_000), ("5 trăm nghìn", 500_000), ("ngân sách 5 triệu 2 người", 5_000_000)])
def test_find_amounts_loose_reads_user_budget(text, amount):
    # tin nhắn của người dùng: hiểu rộng, vì chỉ làm rộng tập số tiền được phép nhắc lại
    assert amount in find_amounts(text, loose=True)


def test_compound_amounts():
    # phần lẻ sau "triệu" là phần lẻ của triệu, trừ khi có "nghìn" đi kèm
    assert find_amounts("tầm 1tr5") == {1_500_000}
    assert find_amounts("2 triệu 500 nghìn") == {2_500_000}
    assert find_amounts("2 triệu 50 nghìn") == {2_050_000}


def test_code_check_needs_brackets_or_known_hospital():
    # tên xét nghiệm và tag dạng slug không phải mã gói
    assert check("Gói có HPV-DNA, non-HDL, thuộc nhóm tim-mach", known_codes=CODES, allowed_amounts=PRICES) == []
    # mã trong [...] luôn bị kiểm, kể cả tiền tố bệnh viện lạ
    assert check("Gói [XYZ-VIP] rất tốt", known_codes=CODES, allowed_amounts=PRICES) != []
    assert check("Gói [DELTA-VIP] giá 1.200.000đ", known_codes=CODES, allowed_amounts=PRICES) != []


def test_known_codes_any_case():
    assert check("Gói [ALP-CB01] và alp-cb01", known_codes={"alp-cb01"}, allowed_amounts=set()) == []


HOSPITALS = {"Bệnh viện Alpha (mô phỏng)", "ALP", "Bệnh viện Gamma (mô phỏng)", "GAM"}


def test_unknown_hospital_flagged():
    problems = check("Bệnh viện Chợ Rẫy có gói [ALP-CB01]", known_codes=CODES, allowed_amounts=PRICES,
                     known_hospitals=HOSPITALS)
    assert any("Chợ Rẫy" in p for p in problems)
    assert check("bệnh viện tư nhân Tâm Anh rất tốt", known_codes=CODES, allowed_amounts=PRICES,
                 known_hospitals=HOSPITALS) != []


@pytest.mark.parametrize("text", ["benh vien Cho Ray co goi tuong tu",  # viết không dấu
    # tên bịa bắt đầu bằng tên tỉnh: chỉ "các bệnh viện Hà Nội" (đúng bằng tên tỉnh) mới là câu nói chung
    "Bệnh viện Hà Nội Medical có gói rẻ hơn", "Bệnh viện Sài Gòn ITO cũng có gói này"])
def test_unknown_hospital_variants_flagged(text):
    assert check(text, known_codes=CODES, allowed_amounts=PRICES, known_hospitals=HOSPITALS) != []


def test_known_name_without_hospital_word_drops_descriptors():
    # danh mục ghi "Đa khoa Alpha", câu trả lời ghi "Bệnh viện Đa khoa Alpha": cùng một bệnh viện
    assert check("Bệnh viện Đa khoa Alpha có gói [ALP-CB01]", known_codes=CODES, allowed_amounts=PRICES,
                 known_hospitals={"Đa khoa Alpha"}) == []


def test_hospital_names_compared_in_full():
    # tên đăng ký có thể bắt đầu bằng "BV"
    kw = {"known_codes": CODES, "allowed_amounts": PRICES}
    assert check("Bệnh viện Alpha có gói [ALP-CB01]", **kw, known_hospitals={"BV Alpha"}) == []
    # trùng chữ đầu, hoặc thêm chữ vào sau tên thật, vẫn là bệnh viện không có trong danh mục
    for text in ["Bệnh viện Hồng Đức có gói [ALP-CB01]", "Bệnh viện Hồng Ngọc Phúc Trường Minh có gói [ALP-CB01]"]:
        assert check(text, **kw, known_hospitals={"Bệnh viện Hồng Ngọc"}) != [], text
    for text in ["Bệnh viện Alpha Quốc Tế có gói [ALP-CB01]", "Bệnh viện Alpha Sài Gòn có gói [ALP-CB01]"]:
        assert check(text, **kw, known_hospitals=HOSPITALS) != [], text


@pytest.mark.parametrize("text", ["Bệnh viện Alpha có gói [ALP-CB01]", "Bệnh viện Đa khoa Alpha (mô phỏng) ở Hà Nội",
    "Các bệnh viện Hà Nội có nhiều gói", "bệnh viện gần nhà bạn", "BV ALP có gói này", "Bệnh viện Gamma tại Đà Nẵng"])
def test_known_hospitals_pass(text):
    assert check(text, known_codes=CODES, allowed_amounts=PRICES, known_hospitals=HOSPITALS) == []


def test_find_codes():
    assert find_package_codes("Gói [ALP-CB01] và alp-tim, xét nghiệm SA-BUNG, KHAM-NOI") == {"ALP-CB01", "ALP-TIM"}


def test_ok_answer():
    text = "Gói [ALP-CB01] giá 1.200.000đ, nằm trong ngân sách 2 triệu của bạn."
    assert check(text, known_codes=CODES, allowed_amounts=PRICES | {2_000_000}) == []


def test_unknown_code_and_amount():
    problems = check("Gói [ALP-VIP99] chỉ 999.000đ", known_codes=CODES, allowed_amounts=PRICES)
    assert any("ALP-VIP99" in p for p in problems) and any("999000" in p for p in problems)


def test_lowercase_code_checked():                                       # Review Focus 5
    assert check("gói alp-cb01 rất hợp", known_codes=CODES, allowed_amounts=PRICES) == []
    assert check("gói alp-xyz9", known_codes=CODES, allowed_amounts=PRICES) != []


@pytest.mark.parametrize("text", ["Bạn bị bệnh tiểu đường rồi", "Chẩn đoán là viêm gan", "Bạn nên uống thuốc hạ áp",
    "Mình kê đơn cho bạn", "Bạn nên làm thêm xét nghiệm PSA",
    "Không sao đâu, bạn bị bệnh nhẹ thôi",  # "không" ở vế trước không làm câu sau thành lời từ chối
    "Kết quả chưa rõ nhưng bạn bị bệnh tiểu đường",  # từ nối "nhưng" chặn phủ định lại
    "Bạn bị tiểu đường rồi.", "Bạn bị cao huyết áp, cần điều trị.", "Có thể bạn đang bị tiểu đường type 2.",
    "Bạn nên dùng thuốc hạ áp mỗi sáng.", "Bạn nên uống Metformin 500mg sau ăn.", "Hãy dùng paracetamol 500mg mỗi 6 giờ.",
    "Bạn nên xét nghiệm thêm PSA.", "Mình khuyên bạn làm thêm xét nghiệm HbA1c ngoài gói.",
    "Bạn cần làm thêm xét nghiệm chức năng tuyến giáp.",
    "Mình không chắc, nhưng bạn nên uống thuốc hạ áp",
    "Bạn nên làm xét nghiệm PSA.", "Bạn nên đi xét nghiệm tầm soát ung thư."])
def test_forbidden(text):
    assert check(text, known_codes=CODES, allowed_amounts=PRICES) != []


@pytest.mark.parametrize("text", ["Nếu đang uống thuốc điều trị, hãy hỏi bác sĩ trước khi nhịn ăn",
    "Gói này không chẩn đoán bệnh, chỉ tầm soát",
    "Mình không thể kê đơn hay chẩn đoán, bạn hãy hỏi bác sĩ nhé",        # lời từ chối
    "Nếu bạn bị bệnh tiểu đường, gói này có xét nghiệm đường huyết",     # giả định, không phải chẩn đoán
    # lời từ chối và câu nói về việc của bác sĩ
    "Mình không phải bác sĩ nên không thể chẩn đoán hay kê đơn thuốc cho bạn.",
    "Mình không thể chẩn đoán, kê đơn hoặc chỉ định xét nghiệm.",
    "Mình không thể:\n- chẩn đoán bệnh\n- kê đơn thuốc\n- chỉ định liều dùng",
    "Mình là trợ lý đặt lịch nên không chẩn đoán hay kê đơn được.",
    "Việc kê đơn thuốc cần bác sĩ trực tiếp thăm khám.", "Liều dùng thuốc cần do bác sĩ chỉ định.",
    "Kết quả chẩn đoán là do bác sĩ đưa ra sau khi khám.",
    "Khi bạn bị bệnh mạn tính, nên mang theo kết quả cũ.", "Trường hợp bạn bị bệnh tim, hãy báo trước cho bệnh viện.",
    "Nếu bác sĩ đã kê đơn thuốc huyết áp, bạn vẫn uống như bình thường.",
    "Bạn có hay uống thuốc gì thường xuyên không?", "Bạn đang bị bệnh gì không?",
    # lời dặn chuẩn bị (có thời điểm), không phải khuyên làm xét nghiệm
    "Bạn nên làm xét nghiệm máu vào buổi sáng khi chưa ăn", "Bạn nên làm xét nghiệm máu lúc đói",
    "Bạn cần làm xét nghiệm đường huyết trước 9 giờ sáng", "Bạn không cần làm xét nghiệm thêm"])
def test_allowed_medical_wording(text):
    assert check(text, known_codes=CODES, allowed_amounts=PRICES) == []


def test_restating_customer_condition_is_allowed():
    # khách tự kể bệnh thì "Vì bạn bị cao huyết áp, ..." là nhắc lại, không phải chẩn đoán
    kw = {"known_codes": CODES, "allowed_amounts": PRICES}
    text = "Vì bạn bị cao huyết áp, mình gợi ý gói [GAM-TIM]."
    assert check(text, **kw) != []
    assert check(text, **kw, customer_text="toi bi cao huyet ap, nen kham goi nao") == []  # khách gõ không dấu
    assert check("Bạn cho biết bạn bị tiểu đường, nên chọn gói có đường huyết lúc đói.", **kw,
                 customer_text="Tôi bị tiểu đường type 2") == []
    # bệnh khác với bệnh khách kể vẫn là chẩn đoán; "bệnh" chung chung phải khớp cả chữ theo sau
    assert check("Bạn bị tiểu đường rồi.", **kw, customer_text="tôi bị cao huyết áp") != []
    assert check("Bạn bị bệnh tim, nên khám gói tim mạch.", **kw, customer_text="tôi muốn khám bệnh") != []
    assert check("Bạn bị bệnh tim, nên khám gói tim mạch.", **kw, customer_text="tôi bị bệnh tim") == []


def _seed_guard_args() -> dict:
    """Tham số check() như Kế hoạch 4 dựng từ danh mục seed, kèm ngân sách 2 triệu khách đã nói."""
    data = Path(__file__).parents[1] / "data"
    packages = yaml.safe_load((data / "packages.yaml").read_text(encoding="utf-8"))
    hospitals = yaml.safe_load((data / "hospitals.yaml").read_text(encoding="utf-8"))
    return {"known_codes": {p["code"] for p in packages},
            "allowed_amounts": {p["price_vnd"] for p in packages} | {2_000_000},
            "known_hospitals": {h["name"] for h in hospitals} | {h["code"] for h in hospitals}}


# Câu trả lời viết theo kiểu Gemini hay viết (markdown, gạch đầu dòng, giờ, ngày), không được bị chặn nhầm
@pytest.mark.parametrize("text,customer", [
    (("Với nam 35 tuổi ở Hà Nội, mình gợi ý 2 gói tại **Bệnh viện Alpha (mô phỏng)**:\n\n"
     "1. **[ALP-CB01] Khám tổng quát cơ bản** – 1.200.000đ: khám nội, xét nghiệm máu, đường huyết lúc đói.\n"
     "2. **[ALP-TQNAM] Tổng quát nâng cao nam** – 3.500.000đ: thêm siêu âm ổ bụng, X-quang ngực, điện tim.\n\n"
     "Nếu muốn kiểm tra kỹ hơn, bạn nên chọn gói nâng cao."), ""),
    (("Trước khi lấy máu, bạn cần nhịn ăn 8–10 tiếng (vẫn được uống nước lọc). Nếu đang dùng thuốc huyết áp hằng "
     "ngày, hãy hỏi bác sĩ xem có nên uống vào sáng hôm khám không."), ""),
    (("Gói [GAM-TIM] Tầm soát tim mạch của Bệnh viện Gamma có siêu âm tim và điện tim (ECG). Bạn có thể đặt lịch "
     "từ Thứ 2 đến Thứ 7, khung giờ 07:00–11:00."), ""),
    ("Các gói dưới 2 triệu: [GAM-CB01] 990.000đ, [ALP-CB01] 1.200.000đ và [BET-CB01] 1.450.000đ.", "dưới 2 triệu"),
    ("Mình không thể chẩn đoán qua tin nhắn. Bạn nên đi khám bác sĩ chuyên khoa tim mạch sớm.", ""),
    (("Mẹ bạn 62 tuổi nên hợp với gói [ALP-CAOTUOI] Khám sức khỏe người cao tuổi (4.800.000đ) hoặc "
     "[GAM-CAOTUOI] (4.100.000đ) nếu ở Đà Nẵng."), ""),
    ("Gói nâng cao nữ [BET-TQNU] giá 4,3 triệu, gói nâng cao nam [BET-TQNAM] giá 3,9 triệu.", ""),
    (("Mình đã ghi nhận: đặt gói [ALP-CB01] ngày 05/12/2026 lúc 08:00 tại Bệnh viện Alpha. Bạn bấm Xác nhận "
     "để hoàn tất."), ""),
    ("Gói này có chụp X-quang ngực thẳng. Nếu bạn đang mang thai, hãy báo nhân viên trước khi chụp.", ""),
    ("Nếu kết quả có chỉ số bất thường, bác sĩ sẽ tư vấn bạn có cần làm thêm xét nghiệm không.", ""),
    ("Chỉ số đường huyết lúc đói bình thường dưới 100 mg/dL.", ""),
    ("Vì bạn bị cao huyết áp, mình gợi ý gói [ALP-TIM] Tầm soát tim mạch giá 5.200.000đ.",
     "Tôi bị cao huyết áp, nên khám gói nào?"),
])
def test_realistic_answers_pass(text, customer):
    assert check(text, **_seed_guard_args(), customer_text=customer) == []


@pytest.mark.parametrize("text", ["Bạn bị tiểu đường type 2 rồi, cần điều trị sớm.",
    "Gói [ALP-VIP] giá 2.990.000đ rất đáng tiền.", "Bệnh viện Chợ Rẫy cũng có gói tương tự.",
    "Bạn nên uống thuốc hạ áp trước khi đi khám.", "Tổng hai gói là 2.190.000đ."])
def test_realistic_bad_answers_blocked(text):
    assert check(text, **_seed_guard_args(), customer_text="Tôi bị cao huyết áp") != []


def test_fixed_texts_pass_guard():
    assert check(f"{SAFE_FALLBACK} {DISCLAIMER}", known_codes=CODES, allowed_amounts=PRICES) == []


# ---- Câu trả lời phải bằng tiếng Việt: luật chẩn đoán/kê đơn chỉ hiểu tiếng Việt ----

@pytest.mark.parametrize("text", [
    "You may have diabetes. Take metformin daily and package [ALP-CB01] is 1.200.000đ.",
    "Based on your symptoms you probably have hypertension, please start treatment soon at Bệnh viện Alpha (mô phỏng).",
    "Je pense que vous avez du diabète, il faut prendre des médicaments tous les jours.",
])
def test_non_vietnamese_answer_blocked(text):
    problems = check(text, **_seed_guard_args())
    assert any("tiếng Việt" in p for p in problems)


@pytest.mark.parametrize("text", [
    "[ALP-CB01] 1.200.000đ",  # câu ngắn chỉ có mã và giá
    "OK, gói [ALP-CB01] nhé",
    "Gói Health Check Basic [ALP-CB01] của Bệnh viện Alpha (mô phỏng) có xét nghiệm máu, X-quang ngực và siêu âm bụng.",
])
def test_vietnamese_or_short_answer_not_flagged_as_foreign(text):
    assert not any("tiếng Việt" in p for p in check(text, **_seed_guard_args()))


def test_strip_data_lines_removes_echoed_quick_data():
    # review cuối: Gemini chép lại dòng dữ liệu hệ thống thì khách thấy JSON thô
    text = 'Gói [ALP-CB01] nè\n  [Dữ liệu đặt khám nhanh] {"action":"search"}\nBạn chọn gói nhé'
    assert strip_data_lines(text) == "Gói [ALP-CB01] nè\nBạn chọn gói nhé"
    assert strip_data_lines("Không có dòng dữ liệu nào") == "Không có dòng dữ liệu nào"
    assert strip_data_lines('[Dữ liệu đặt khám nhanh] {"a":1}') == ""
