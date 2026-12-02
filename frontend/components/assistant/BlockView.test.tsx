import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// BookingCard dùng useRouter (đăng nhập lại khi hết phiên); render tĩnh không có router của app
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {} }) }));

import { BlockView } from "./BlockView";
import { MessageList } from "./MessageList";

const slots = { type: "slots" as const, package_code: "ALP-CB01", slots: [{ id: 1, start_at: "2026-12-07T00:00:00Z", remaining: 4 }] };

describe("BlockView", () => {
  it("shows the emergency box with a call button", () => {
    const html = renderToStaticMarkup(<BlockView block={{ type: "urgent", message: "Hãy gọi 115 ngay" }} />);
    expect(html).toContain('href="tel:115"');
    expect(html).toContain("Hãy gọi 115 ngay");
  });
  it("skips unknown block types", () => {
    expect(renderToStaticMarkup(<BlockView block={{ type: "script", src: "x" } as never} />)).toBe("");
  });
  it("lets the customer pick a time only when not read-only", () => {
    const disabled = /<fieldset[^>]*\sdisabled=""/;
    expect(renderToStaticMarkup(<BlockView block={slots} onPickSlot={() => {}} />)).not.toMatch(disabled);
    expect(renderToStaticMarkup(<BlockView block={slots} />)).toMatch(disabled); // trang đọc hội thoại của tư vấn viên
  });
  it("hides the customer-only prep button on the consultant's read-only view", () => {
    const booked = {
      type: "booked" as const,
      booking: {
        id: 7, status: "booked" as const, channel: "assistant" as const, package_code: "ALP-CB01", package_name: "Khám tổng quát cơ bản",
        hospital_code: "ALP", hospital_name: "Bệnh viện Alpha (mô phỏng)", start_at: "2026-12-07T00:00:00Z",
        price_snapshot_vnd: 1200000, created_at: "2026-12-01T00:00:00Z",
      },
    };
    expect(renderToStaticMarkup(<BlockView block={booked} onPickSlot={() => {}} />)).toContain("Xem chuẩn bị");
    expect(renderToStaticMarkup(<BlockView block={booked} />)).not.toContain("Xem chuẩn bị");
  });
  it("says there are no free times instead of an empty box", () => {
    const html = renderToStaticMarkup(<BlockView block={{ ...slots, slots: [] }} onPickSlot={() => {}} />);
    expect(html).toContain("Không còn khung giờ trống");
    expect(html).not.toContain("<fieldset");
  });
  it("shows sources and errors as plain text", () => {
    expect(renderToStaticMarkup(<BlockView block={{ type: "sources", items: [{ source: "a.md", title: "Nhịn ăn" }] }} />)).toContain("Nhịn ăn");
    expect(renderToStaticMarkup(<BlockView block={{ type: "error", message: "Khung giờ đã hết chỗ" }} />)).toContain("Khung giờ đã hết chỗ");
  });
});

describe("MessageList", () => {
  it("never renders HTML from the assistant's text", () => {
    const html = renderToStaticMarkup(
      <MessageList messages={[{ role: "assistant", text: "<img src=x onerror=alert(1)>", blocks: [], created_at: "2026-12-01T00:00:00Z" }]} />,
    );
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });
  it("shows **bold** as bold text without raw asterisks", () => {
    const html = renderToStaticMarkup(
      <MessageList messages={[{ role: "assistant", text: "Bạn cho mình biết **độ tuổi** nhé", blocks: [], created_at: "2026-12-01T00:00:00Z" }]} />,
    );
    expect(html).toContain("<strong>độ tuổi</strong>");
    expect(html).not.toContain("**");
  });
  it("does not repeat the emergency text above the emergency box", () => {
    const msg = "Hãy gọi 115 hoặc đến khoa cấp cứu gần nhất ngay.";
    const html = renderToStaticMarkup(
      <MessageList messages={[{ role: "assistant", text: msg, blocks: [{ type: "urgent", message: msg }], created_at: "2026-12-01T00:00:00Z" }]} />,
    );
    expect(html.split(msg)).toHaveLength(2); // xuất hiện đúng một lần, trong hộp cấp cứu
  });
  it("puts the customer's messages and the assistant's on different sides", () => {
    const html = renderToStaticMarkup(
      <MessageList messages={[
        { role: "user", text: "xin chào", blocks: [], created_at: "2026-12-01T00:00:00Z" },
        { role: "assistant", text: "Chào bạn", blocks: [], created_at: "2026-12-01T00:00:01Z" },
      ]} />,
    );
    expect(html).toMatch(/data-role="user"[^>]*>[\s\S]*xin chào/);
    expect(html).toMatch(/data-role="assistant"[^>]*>[\s\S]*Chào bạn/);
  });
});
