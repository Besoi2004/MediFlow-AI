import pytest
from pydantic import TypeAdapter, ValidationError

from app.schemas import QuickCommand
from app.services import quick
from app.services.quick import QuickError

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
