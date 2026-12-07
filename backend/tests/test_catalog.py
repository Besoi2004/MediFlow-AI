import pytest
from sqlalchemy import update

from app.models import Package
from app.services.catalog import search_packages


def test_filter_male_35(client, catalog):
    codes = {p["code"] for p in client.get("/api/packages", params={"gender": "male", "age": 35}).json()}
    assert {"ALP-TQNAM", "BET-TQNAM", "ALP-CB01"} <= codes
    assert not codes & {"ALP-TQNU", "BET-UTNU", "ALP-CAOTUOI", "ALP-TIM"}


@pytest.mark.parametrize("city", ["Hà Nội", "ha noi", "HÀ NỘI"])
def test_city_filter_ignores_accents_and_case(client, catalog, city):  # Review Focus 1
    res = client.get("/api/packages", params={"city": city}).json()
    assert res and all(p["code"].startswith("ALP-") for p in res)


@pytest.mark.parametrize("city,prefix", [
    ("Hồ Chí Minh", "BET-"), ("TP.HCM", "BET-"), ("tp hcm", "BET-"), ("Thành phố Hồ Chí Minh", "BET-"),
    ("Sài Gòn", "BET-"), ("TP. Hồ Chí Minh", "BET-"), ("Hanoi", "ALP-"), ("Thành phố Đà Nẵng", "GAM-"),
])
def test_city_filter_common_spellings(client, catalog, city, prefix):
    res = client.get("/api/packages", params={"city": city}).json()
    assert res and all(p["code"].startswith(prefix) for p in res)


def test_hospital_list_city_filter(client, catalog):
    res = client.get("/api/hospitals", params={"city": "da nang"}).json()
    assert [h["code"] for h in res] == ["GAM"]


def test_tag_and_price(client, catalog):
    res = client.get("/api/packages", params={"tag": "tim-mach", "price_max": 5_000_000}).json()
    assert [p["code"] for p in res] == ["GAM-TIM"]


def test_sorted_by_price(client, catalog):
    prices = [p["price_vnd"] for p in client.get("/api/packages").json()]
    assert len(prices) == 15 and prices == sorted(prices)


def test_inactive_package_hidden(client, catalog, db):
    db.execute(update(Package).where(Package.code == "ALP-CB01").values(active=False))
    db.commit()
    assert "ALP-CB01" not in {p["code"] for p in client.get("/api/packages").json()}
    assert client.get("/api/packages/ALP-CB01").status_code == 404


def test_compare_union_and_order(client, catalog):
    out = client.get("/api/packages/compare", params={"codes": "GAM-CB01,ALP-CB01"}).json()
    assert [p["code"] for p in out["packages"]] == ["GAM-CB01", "ALP-CB01"]
    assert any(r["included"] == [False, True] for r in out["rows"])
    assert all(len(r["included"]) == 2 for r in out["rows"])


@pytest.mark.parametrize("codes,status", [
    ("ALP-CB01", 400),
    ("ALP-CB01,BET-CB01,GAM-CB01,ALP-TIM", 400),
    ("ALP-CB01,KHONG-CO", 404),
])
def test_compare_errors(client, catalog, codes, status):
    assert client.get("/api/packages/compare", params={"codes": codes}).status_code == status


def test_hospital_detail(client, catalog):
    h = client.get("/api/hospitals/GAM").json()
    assert h["name"].endswith("(mô phỏng)") and h["packages"]
    assert all(p["code"].startswith("GAM-") for p in h["packages"])
    assert client.get("/api/hospitals/XYZ").status_code == 404


def test_package_detail_has_items_with_prep(client, catalog):
    d = client.get("/api/packages/ALP-CB01").json()
    assert d["hospital_name"] == "Bệnh viện Alpha (mô phỏng)"
    assert any(i["code"] == "XN-DUONG" and i["fasting_hours"] == 8 for i in d["items"])


def test_negative_age_rejected(client, catalog):
    assert client.get("/api/packages", params={"age": -1}).status_code == 422


def test_age_range_keeps_packages_overlapping_the_group(db, catalog):
    codes = [p.code for p in search_packages(db, gender="male", age_range=(30, 39))]
    assert codes == ["GAM-DN", "GAM-CB01", "ALP-CB01", "BET-CB01", "BET-THN", "ALP-TQNAM", "BET-TQNAM"]


def test_age_range_open_ended_group(db, catalog):
    codes = {p.code for p in search_packages(db, age_range=(60, None))}
    assert {"ALP-CAOTUOI", "GAM-CAOTUOI", "GAM-DN", "ALP-CB01"} <= codes
    assert "BET-THN" not in codes  # 18–45 không giao 60+


def test_exclude_tags(db, catalog):
    codes = [p.code for p in search_packages(db, gender="male", age_range=(30, 39), exclude_tags=("doanh-nghiep",))]
    assert "GAM-DN" not in codes and codes[0] == "GAM-CB01"
