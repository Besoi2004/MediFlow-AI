"""Tư vấn viên: xem, xử lý cảnh báo cờ đỏ và đọc hội thoại đã che PII."""
import uuid

from langchain_core.messages import AIMessage


def test_consultant_sees_and_resolves_alerts(customer_client, consultant_client, catalog, agent_with, customer):
    agent_with()
    cid = customer_client.post("/api/conversations").json()["id"]
    customer_client.post(f"/api/conversations/{cid}/messages", json={"text": "tôi đau ngực dữ dội"})
    alerts = consultant_client.get("/api/consultant/alerts", params={"status": "open"}).json()
    assert alerts[0]["rule_id"] == "dau_nguc" and alerts[0]["customer_name"] == customer.full_name
    assert alerts[0]["customer_phone"] == customer.phone and alerts[0]["conversation_id"] == cid
    assert consultant_client.post(f"/api/consultant/alerts/{alerts[0]['id']}/resolve").json()["status"] == "resolved"
    assert consultant_client.get("/api/consultant/alerts", params={"status": "open"}).json() == []
    assert len(consultant_client.get("/api/consultant/alerts", params={"status": "resolved"}).json()) == 1


def test_guest_alert_has_no_customer(client, consultant_client, catalog, agent_with):
    agent_with()
    cid = client.post("/api/conversations").json()["id"]
    client.post(f"/api/conversations/{cid}/messages", json={"text": "khó thở quá"})
    a = consultant_client.get("/api/consultant/alerts").json()[0]
    assert a["customer_name"] is None and a["customer_phone"] is None and a["severity"] == "emergency"


def test_alerts_newest_first(customer_client, consultant_client, catalog, agent_with):
    agent_with()
    cid = customer_client.post("/api/conversations").json()["id"]
    customer_client.post(f"/api/conversations/{cid}/messages", json={"text": "tôi đau ngực"})
    customer_client.post(f"/api/conversations/{cid}/messages", json={"text": "giờ còn bị ngất"})
    assert [a["rule_id"] for a in consultant_client.get("/api/consultant/alerts").json()] == ["ngat", "dau_nguc"]


def test_resolve_unknown_alert_404(consultant_client):
    r = consultant_client.post("/api/consultant/alerts/999999/resolve")
    assert r.status_code == 404 and r.json()["detail"] == "Không tìm thấy cảnh báo"


def test_consultant_reads_redacted_conversation(customer_client, consultant_client, catalog, agent_with):
    agent_with(AIMessage(content="Bạn muốn khám gì?"))
    cid = customer_client.post("/api/conversations").json()["id"]
    customer_client.post(f"/api/conversations/{cid}/messages", json={"text": "gọi tôi 0901234567"})
    body = consultant_client.get(f"/api/consultant/conversations/{cid}").json()
    assert body["messages"][0]["text"] == "gọi tôi [SĐT]" and body["messages"][1]["text"] == "Bạn muốn khám gì?"
    assert body["pending_confirmation"] is None and body["remaining_today"] == 0


def test_unknown_conversation_404(consultant_client):
    assert consultant_client.get(f"/api/consultant/conversations/{uuid.uuid4()}").status_code == 404


def test_customer_cannot_use_consultant_endpoints(customer_client, catalog, agent_with):
    agent_with()
    cid = customer_client.post("/api/conversations").json()["id"]
    assert customer_client.get("/api/consultant/alerts").status_code == 403
    assert customer_client.get(f"/api/consultant/conversations/{cid}").status_code == 403
    assert customer_client.post("/api/consultant/alerts/1/resolve").status_code == 403
