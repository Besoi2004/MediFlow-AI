// @vitest-environment jsdom
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// BookingCard dùng useRouter (đăng nhập lại khi hết phiên); render tĩnh không có router của app
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {} }) }));

// InlineLogin cần AuthProvider và AssistantProvider; ở đây chỉ cần biết nó có hiện
vi.mock("@/components/assistant/InlineLogin", () => ({ InlineLogin: ({ title }: { title: string }) => <form data-testid="login">{title}</form> }));

import type { PackageSummary } from "@/lib/api";

import { BlockView } from "./BlockView";
import { MessageList } from "./MessageList";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PKG: PackageSummary = {
  code: "ALP-CB01", name: "Khám tổng quát cơ bản", hospital_code: "ALP", hospital_name: "Bệnh viện Alpha (mô phỏng)", city: "Hà Nội",
  price_vnd: 1200000, gender_scope: "any", age_min: 18, age_max: 59, tags: ["tong-quat"],
};
const SEARCH = { action: "search", for_whom: "self", age_group: "30-39", gender: "male", purpose: null, city: "Hà Nội" } as const;

let root: Root;
let host: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const render = async (el: ReactElement) => {
  act(() => root.render(el));
  await flush();
};
const queryButton = (text: string) => [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === text) ?? null;
const button = (text: string) => queryButton(text)!;
const click = async (el: HTMLElement) => {
  act(() => el.click());
  await flush();
};
beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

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
    expect(renderToStaticMarkup(<BlockView block={slots} onQuick={() => {}} />)).not.toMatch(disabled);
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
    expect(renderToStaticMarkup(<BlockView block={booked} onQuick={() => {}} />)).toContain("Xem chuẩn bị");
    expect(renderToStaticMarkup(<BlockView block={booked} />)).not.toContain("Xem chuẩn bị");
  });
  it("says there are no free times instead of an empty box", () => {
    const html = renderToStaticMarkup(<BlockView block={{ ...slots, slots: [] }} onQuick={() => {}} />);
    expect(html).toContain("Không còn khung giờ trống");
    expect(html).not.toContain("<fieldset");
  });
  it("shows sources and errors as plain text", () => {
    expect(renderToStaticMarkup(<BlockView block={{ type: "sources", items: [{ source: "a.md", title: "Nhịn ăn" }] }} />)).toContain("Nhịn ăn");
    expect(renderToStaticMarkup(<BlockView block={{ type: "error", message: "Khung giờ đã hết chỗ" }} />)).toContain("Khung giờ đã hết chỗ");
  });
});

describe("BlockView của luồng đặt khám nhanh", () => {
  it("thẻ gói của luồng nút: Chọn gói này và Xem thêm", async () => {
    const onQuick = vi.fn();
    await render(<BlockView onQuick={onQuick} block={{ type: "packages", packages: [PKG], quick: { search: SEARCH, total: 6, next_offset: 3 } }} />);
    expect(host.textContent).toContain("18–59 tuổi");
    await click(button("Chọn gói này"));
    expect(onQuick).toHaveBeenCalledWith({ action: "slots", package_code: PKG.code });
    await click(button("Xem thêm"));
    expect(onQuick).toHaveBeenCalledWith({ ...SEARCH, action: "search", offset: 3 });
  });

  it("hết trang thì không có Xem thêm", async () => {
    await render(<BlockView onQuick={vi.fn()} block={{ type: "packages", packages: [PKG], quick: { search: SEARCH, total: 1, next_offset: null } }} />);
    expect(queryButton("Xem thêm")).toBeNull();
  });

  it("không có gói: Đổi lựa chọn và Tìm ở mọi khu vực", async () => {
    const onQuick = vi.fn(), onRestart = vi.fn();
    await render(<BlockView onQuick={onQuick} onRestart={onRestart} block={{ type: "packages", packages: [], quick: { search: SEARCH, total: 0, next_offset: null } }} />);
    await click(button("Đổi lựa chọn"));
    await click(button("Tìm ở mọi khu vực"));
    expect(onRestart).toHaveBeenCalled();
    expect(onQuick).toHaveBeenCalledWith({ ...SEARCH, city: null, offset: 0 });
  });

  it("đã chọn mọi khu vực thì không có Tìm ở mọi khu vực", async () => {
    await render(<BlockView onQuick={vi.fn()} onRestart={vi.fn()} block={{ type: "packages", packages: [], quick: { search: { ...SEARCH, city: null }, total: 0, next_offset: null } }} />);
    expect(queryButton("Đổi lựa chọn")).not.toBeNull();
    expect(queryButton("Tìm ở mọi khu vực")).toBeNull();
  });

  it("thẻ gói của chat tự do có nút Đặt gói này", async () => {
    const onQuick = vi.fn();
    await render(<BlockView onQuick={onQuick} block={{ type: "packages", packages: [PKG] }} />);
    expect(queryButton("Chọn gói này")).toBeNull();
    await click(button("Đặt gói này"));
    expect(onQuick).toHaveBeenCalledWith({ action: "slots", package_code: PKG.code });
  });

  it("chọn giờ và Xem thêm ngày là lệnh", async () => {
    const onQuick = vi.fn();
    await render(<BlockView onQuick={onQuick} block={{ ...slots, quick: { next_from: "2026-12-10" } }} />);
    await click(host.querySelector<HTMLElement>("fieldset button")!);
    expect(onQuick).toHaveBeenCalledWith({ action: "pick_slot", package_code: "ALP-CB01", slot_id: 1 });
    await click(button("Xem thêm ngày"));
    expect(onQuick).toHaveBeenCalledWith({ action: "slots", package_code: "ALP-CB01", date_from: "2026-12-10" });
  });

  it("thẻ xác nhận: đã đăng nhập có nút, chưa đăng nhập hiện form đăng nhập", async () => {
    const onQuick = vi.fn();
    const block = { type: "quick_confirm" as const, package: PKG, slot: slots.slots[0] };
    await render(<BlockView onQuick={onQuick} loggedIn block={block} />);
    expect(host.textContent).toContain("Khám tổng quát cơ bản");
    expect(host.textContent).toContain("Hà Nội");
    await click(button("Xác nhận đặt lịch"));
    expect(onQuick).toHaveBeenCalledWith({ action: "book", package_code: "ALP-CB01", slot_id: 1 });
    await click(button("Đổi giờ"));
    expect(onQuick).toHaveBeenCalledWith({ action: "slots", package_code: "ALP-CB01" });

    await render(<BlockView onQuick={onQuick} loggedIn={false} block={block} />);
    expect(queryButton("Xác nhận đặt lịch")).toBeNull();
    expect(host.querySelector('[data-testid="login"]')).not.toBeNull();
  });

  it("nút qua cổng cấp cứu", async () => {
    const onQuick = vi.fn();
    await render(<BlockView onQuick={onQuick} block={{ type: "quick_gate", retry: SEARCH }} />);
    await click(button("Tôi đã được bác sĩ khám và ổn rồi"));
    expect(onQuick).toHaveBeenCalledWith({ action: "clear_emergency", retry: SEARCH });
  });

  it("màn hình tư vấn viên (không có onQuick) không có nút", async () => {
    await render(<BlockView block={{ type: "packages", packages: [PKG], quick: { search: SEARCH, total: 6, next_offset: 3 } }} />);
    expect(queryButton("Chọn gói này")).toBeNull();
    expect(queryButton("Xem thêm")).toBeNull();
    await render(<BlockView block={{ type: "quick_gate", retry: null }} />);
    expect(host.querySelector("button")).toBeNull();
    await render(<BlockView block={{ type: "quick_confirm", package: PKG, slot: slots.slots[0] }} />);
    for (const t of ["ALP-CB01", "Khám tổng quát cơ bản", "Bệnh viện Alpha (mô phỏng)", "Hà Nội", "18–59 tuổi"]) expect(host.textContent).toContain(t);
    expect(host.textContent).toContain("1.200.000");
    expect(host.querySelector("button")).toBeNull();
    expect(host.querySelector('[data-testid="login"]')).toBeNull();
  });

  it("không có onRestart thì không có nút Đổi lựa chọn", async () => {
    await render(<BlockView onQuick={vi.fn()} block={{ type: "packages", packages: [], quick: { search: SEARCH, total: 0, next_offset: null } }} />);
    expect(queryButton("Đổi lựa chọn")).toBeNull();
    expect(queryButton("Tìm ở mọi khu vực")).not.toBeNull();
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
  it("khách: chỉ thẻ xác nhận của tin Medi cuối có form đăng nhập", async () => {
    const card = (at: string) => ({
      role: "assistant" as const, text: "", created_at: at,
      blocks: [{ type: "quick_confirm" as const, package: PKG, slot: { id: 1, start_at: at, remaining: 3 } }],
    });
    await render(<MessageList onQuick={vi.fn()} loggedIn={false} messages={[card("2026-12-07T00:00:00Z"), card("2026-12-08T00:00:00Z")]} />);
    const logins = host.querySelectorAll('[data-testid="login"]');
    expect(logins).toHaveLength(1);
    expect(host.querySelectorAll('li[data-role="assistant"]')[1].contains(logins[0])).toBe(true);
    // khách gõ câu khác sau thẻ: thẻ không còn là tin cuối, không còn form
    await render(<MessageList onQuick={vi.fn()} loggedIn={false} messages={[card("2026-12-07T00:00:00Z"),
      { role: "assistant", text: "Chào bạn", blocks: [], created_at: "2026-12-08T00:00:00Z" }]} />);
    expect(host.querySelector('[data-testid="login"]')).toBeNull();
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
