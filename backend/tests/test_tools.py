"""Tools của trợ lý: gọi service, trả content cho LLM và artifact cho giao diện."""
from datetime import timedelta

from conftest import tomorrow_at
from langchain_core.embeddings import DeterministicFakeEmbedding

from app.agent.rag import seed_prep_docs
from app.agent.tools import TOOLS, execute_tool_call
from app.textnorm import today_vn
from scripts.seed import seed_slots


def call(name, **args):
    return {"name": name, "args": args, "id": "t1", "type": "tool_call"}


def test_search_defaults_to_profile(ctx):
    msg = execute_tool_call(call("search_packages", purpose="tong-quat", city="Hà Nội"), ctx)
    codes = {p["code"] for p in msg.artifact["packages"]}
    assert msg.artifact["type"] == "packages" and "ALP-TQNAM" in codes and "ALP-TQNU" not in codes


def test_search_overrides_profile_for_someone_else(ctx):
    msg = execute_tool_call(call("search_packages", gender="female", age=62, purpose="cao-tuoi"), ctx)
    codes = {p["code"] for p in msg.artifact["packages"]}
    assert codes == {"ALP-CAOTUOI", "GAM-CAOTUOI"}


def test_invalid_purpose_is_a_tool_error(ctx):
    msg = execute_tool_call(call("search_packages", purpose="tầm soát ung thư"), ctx)
    assert msg.status == "error" and "Lỗi tham số" in msg.content


def test_unknown_tool(ctx):
    assert execute_tool_call(call("xoa_db"), ctx).status == "error"


def test_list_hospitals(ctx):
    msg = execute_tool_call(call("list_hospitals", city="Đà Nẵng"), ctx)
    assert msg.artifact["type"] == "hospitals" and [h["code"] for h in msg.artifact["hospitals"]] == ["GAM"]


def test_package_details(ctx):
    msg = execute_tool_call(call("get_package_details", codes=["alp-cb01"]), ctx)
    assert msg.artifact["type"] == "package_details" and msg.artifact["packages"][0]["code"] == "ALP-CB01"
    assert msg.artifact["packages"][0]["items"]
    bad = execute_tool_call(call("get_package_details", codes=["KHONG-CO"]), ctx)
    assert bad.artifact["type"] == "error"


def test_compare_and_errors(ctx):
    ok = execute_tool_call(call("compare_packages", codes=["GAM-CB01", "ALP-CB01"]), ctx)
    assert ok.artifact["type"] == "compare" and len(ok.artifact["data"]["packages"]) == 2
    bad = execute_tool_call(call("compare_packages", codes=["ALP-CB01", "KHONG-CO"]), ctx)
    assert bad.artifact["type"] == "error"


def test_slots_default_today(ctx, db):
    seed_slots(db, today_vn() + timedelta(days=1), days=3)
    msg = execute_tool_call(call("get_available_slots", package_code="ALP-CB01"), ctx)
    assert msg.artifact["type"] == "slots" and msg.artifact["slots"] and msg.artifact["package_code"] == "ALP-CB01"
    assert len(msg.artifact["slots"]) <= 12


def test_check_symptoms(ctx):
    msg = execute_tool_call(call("check_symptoms", symptom_codes=["kho_tho"]), ctx)
    assert msg.artifact == {"type": "red_flag", "severity": "emergency",
                            "hits": [{"rule_id": "kho_tho", "severity": "emergency", "matched": "kho_tho"}]}


def test_prep_checklist_tool(ctx):
    msg = execute_tool_call(call("get_prep_checklist", package_code="ALP-CB01"), ctx)
    assert msg.artifact["items"][0]["text"].startswith("Nhịn ăn ít nhất 8 tiếng")


def test_search_prep_docs_tool(ctx, db):
    seed_prep_docs(db, DeterministicFakeEmbedding(size=768))
    msg = execute_tool_call(call("search_prep_docs", query="uống cà phê trước khi lấy máu"), ctx)
    assert msg.artifact["type"] == "sources" and len(msg.artifact["items"]) == 3
    assert set(msg.artifact["items"][0]) == {"source", "title"}


def test_create_booking_rejects_bad_slot_without_interrupt(ctx, make_slot):
    slot = make_slot("GAM", tomorrow_at(7))
    msg = execute_tool_call(call("create_booking", package_code="ALP-CB01", slot_id=slot.id), ctx)
    assert msg.artifact["type"] == "error"


def test_create_booking_full_slot_without_interrupt(ctx, make_slot):
    slot = make_slot("ALP", tomorrow_at(7), capacity=1, booked_count=1)
    msg = execute_tool_call(call("create_booking", package_code="ALP-CB01", slot_id=slot.id), ctx)
    assert msg.artifact == {"type": "error", "message": "Khung giờ đã hết chỗ"}


def test_tools_hide_ctx_from_llm():
    for t in TOOLS:
        assert "ctx" not in t.tool_call_schema.model_json_schema()["properties"]
