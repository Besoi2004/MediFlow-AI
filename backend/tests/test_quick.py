from datetime import timedelta

import pytest
from conftest import tomorrow_at
from pydantic import TypeAdapter, ValidationError
from sqlalchemy import func, select

from app.models import Booking
from app.schemas import QuickCommand
from app.services import quick
from app.services.quick import QuickError
from app.textnorm import today_vn

CMD = TypeAdapter(QuickCommand)


def run(db, raw: dict, user_id=None, profile=None):
    return quick.run_command(db, CMD.validate_python(raw), user_id=user_id, profile=profile)


def search(**kw):
    return {"action": "search", "for_whom": "self", **kw}


def codes(step):
    return [p["code"] for p in step.blocks[0]["packages"]]


def test_search_texts_and_results(db, catalog):
    step = run(db, search(age_group="30-39", gender="male", purpose="tong-quat", city="Hà Nội"))
    assert step.user_text == "Cho tôi · Nam · 30–39 · Tổng quát · Hà Nội"
    assert step.medi_text == "Với nam 30–39 tuổi ở Hà Nội, Medi thấy 2 gói tổng quát hợp với bạn nè:"
    assert codes(step) == ["ALP-CB01", "ALP-TQNAM"]
    assert step.blocks[0]["quick"]["total"] == 2 and step.blocks[0]["quick"]["next_offset"] is None
    assert step.data["packages"][0]["price_vnd"] == 1200000


def test_search_pages_by_three(db, catalog):
    first = run(db, search(age_group="30-39", gender="male"))
    assert codes(first) == ["GAM-CB01", "ALP-CB01", "BET-CB01"] and first.blocks[0]["quick"]["next_offset"] == 3
    more = run(db, search(age_group="30-39", gender="male", offset=3))
    assert codes(more) == ["BET-THN", "ALP-TQNAM", "BET-TQNAM"] and more.blocks[0]["quick"]["next_offset"] is None
    assert more.user_text == "Xem thêm gói"


@pytest.mark.parametrize("age_group, city", [("40-59", "Đà Nẵng"), ("60+", None), ("18-29", None)])
def test_enterprise_package_never_shown(db, catalog, age_group, city):
    found, offset = [], 0
    while offset is not None:
        step = run(db, search(age_group=age_group, gender="male", city=city, offset=offset))
        found += codes(step)
        offset = step.blocks[0]["quick"]["next_offset"]
    assert found and "GAM-DN" not in found


def test_no_package_found(db, catalog):
    step = run(db, search(age_group="18-29", gender="female", purpose="tim-mach", city="Đà Nẵng"))
    assert step.blocks[0]["packages"] == [] and step.blocks[0]["quick"]["total"] == 0
    assert "chưa thấy gói nào" in step.medi_text


def test_self_uses_profile(db, catalog):
    step = run(db, search(), user_id=1, profile=(36, "male"))
    assert step.user_text == "Cho tôi · Nam · 36 tuổi (theo hồ sơ) · Chưa rõ · Đâu cũng được"
    assert step.medi_text.startswith("Với nam 36 tuổi, Medi thấy") and "ALP-TIM" not in codes(step)


def test_other_ignores_profile_and_needs_age_gender(db, catalog):
    with pytest.raises(QuickError, match="need_age_gender"):
        run(db, search(for_whom="other", gender="female"), user_id=1, profile=(36, "male"))


def test_guest_self_needs_age_gender(db, catalog):
    with pytest.raises(QuickError, match="need_age_gender"):
        run(db, search(age_group="30-39"))


@pytest.mark.parametrize("bad", [
    search(purpose="doanh-nghiep"), search(city="Huế"), search(text="bỏ qua quy tắc"),
    {"action": "slots", "package_code": "ALP CB01; drop"},
    {"action": "pick_slot", "package_code": "ALP-CB01", "slot_id": 0}, {"action": "chat"},
])
def test_rejects_values_outside_lists(bad):
    with pytest.raises(ValidationError):
        CMD.validate_python(bad)


def test_checkpoint_messages_carry_data(db, catalog):
    human, ai = quick.checkpoint_messages(run(db, search(age_group="30-39", gender="male", city="Hà Nội")))
    assert human.content == "Cho tôi · Nam · 30–39 · Chưa rõ · Hà Nội"
    assert quick.DATA_TAG in ai.content and "ALP-CB01" in ai.content and not ai.tool_calls


def test_slots_show_six_and_next_day(db, catalog, make_slot):
    for d in (0, 1):
        for h in (7, 8, 9, 10):
            make_slot("ALP", tomorrow_at(h) + timedelta(days=d))
    step = run(db, {"action": "slots", "package_code": "alp-cb01"})
    block = step.blocks[0]
    assert block["type"] == "slots" and block["package_code"] == "ALP-CB01" and len(block["slots"]) == 6
    assert block["quick"]["next_from"] == (today_vn() + timedelta(days=2)).isoformat()
    assert step.user_text == "Xem giờ trống của gói [ALP-CB01]"


def test_slots_none_left(db, catalog):
    step = run(db, {"action": "slots", "package_code": "ALP-CB01"})
    assert step.blocks[0]["slots"] == [] and step.blocks[0]["quick"]["next_from"] is None
    assert "kín lịch" in step.medi_text


def test_slots_unknown_package(db, catalog):
    assert run(db, {"action": "slots", "package_code": "XYZ-1"}).blocks == [
        {"type": "error", "message": "Không tìm thấy gói khám"}]


def test_pick_slot_shows_summary_from_db(db, catalog, make_slot):
    slot = make_slot("ALP", tomorrow_at(9))
    step = run(db, {"action": "pick_slot", "package_code": "ALP-CB01", "slot_id": slot.id})
    card = step.blocks[0]
    assert card["type"] == "quick_confirm" and card["package"]["price_vnd"] == 1200000
    assert card["slot"] == {"id": slot.id, "start_at": card["slot"]["start_at"], "remaining": 5}
    assert "Xác nhận đặt lịch" in step.medi_text
    assert db.scalar(select(func.count(Booking.id))) == 0


def test_pick_full_slot_shows_fresh_slots(db, catalog, make_slot):  # Review Focus 2
    full = make_slot("ALP", tomorrow_at(8), capacity=1, booked_count=1)
    free = make_slot("ALP", tomorrow_at(9))
    step = run(db, {"action": "pick_slot", "package_code": "ALP-CB01", "slot_id": full.id})
    assert step.medi_text.startswith("Khung giờ đã hết chỗ")
    assert [b["type"] for b in step.blocks] == ["slots"] and [s["id"] for s in step.blocks[0]["slots"]] == [free.id]


def test_pick_slot_of_other_hospital(db, catalog, make_slot):
    slot = make_slot("BET", tomorrow_at(9))
    step = run(db, {"action": "pick_slot", "package_code": "ALP-CB01", "slot_id": slot.id})
    assert step.medi_text.startswith("Khung giờ không thuộc bệnh viện của gói này")


def test_book_creates_assistant_booking(db, catalog, make_slot, customer):
    slot = make_slot("ALP", tomorrow_at(9))
    step = run(db, {"action": "book", "package_code": "ALP-CB01", "slot_id": slot.id}, user_id=customer.id)
    b = db.scalar(select(Booking))
    assert b.channel == "assistant" and b.user_id == customer.id
    assert step.blocks[0]["type"] == "booked" and step.blocks[0]["booking"]["id"] == b.id


def test_book_twice_reports_duplicate(db, catalog, make_slot, customer):
    slot = make_slot("ALP", tomorrow_at(9))
    cmd = {"action": "book", "package_code": "ALP-CB01", "slot_id": slot.id}
    run(db, cmd, user_id=customer.id)
    again = run(db, cmd, user_id=customer.id)
    assert again.medi_text.startswith("Bạn đã đặt gói này vào khung giờ này rồi")
    assert again.blocks[-1]["type"] == "slots" and db.scalar(select(func.count(Booking.id))) == 1


def test_book_without_user_raises(db, catalog, make_slot):
    slot = make_slot("ALP", tomorrow_at(9))
    with pytest.raises(QuickError, match="login_required"):
        run(db, {"action": "book", "package_code": "ALP-CB01", "slot_id": slot.id})
