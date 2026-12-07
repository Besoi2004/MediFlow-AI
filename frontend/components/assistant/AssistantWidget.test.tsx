// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, type Conversation } from "@/lib/api";
import { CONV_KEY, SEEN_KEY } from "@/lib/assistant";

// Khung chat trên màn hình rộng, chạy với api và useAuth giả (không gọi máy chủ)
const { apiMock, auth } = vi.hoisted(() => ({
  apiMock: vi.fn(),
  auth: { user: null as { id: number; role: string } | null, loading: false, error: null, refresh: vi.fn(), logout: vi.fn() },
}));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  api: (...args: unknown[]) => apiMock(...args),
}));
vi.mock("@/components/auth/AuthProvider", () => ({ useAuth: () => auth }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {} }) }));

import { AssistantProvider } from "./AssistantProvider";
import { AssistantWidget } from "./AssistantWidget";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// jsdom không có matchMedia: luôn là màn hình rộng
window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
Element.prototype.scrollIntoView = () => {};

const PENDING = {
  type: "confirm_booking" as const, package_code: "ALP-CB01", package_name: "Khám tổng quát cơ bản", hospital_name: "Bệnh viện Alpha (mô phỏng)",
  slot_id: 12, start_at: "2026-12-07T00:00:00Z", price_vnd: 1200000, login_required: false,
};
const conv = (id: string, extra: Partial<Conversation> = {}): Conversation =>
  ({ id, messages: [], pending_confirmation: null, remaining_today: 9, ...extra });

let root: Root;
let host: HTMLDivElement;
const $ = (sel: string) => host.querySelector<HTMLElement>(sel);
const button = (text: string) => [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === text)!;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem(SEEN_KEY, "1"); // không tự mở
  apiMock.mockReset();
  auth.user = null;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<AssistantProvider><AssistantWidget /></AssistantProvider>));
  await flush();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("AssistantWidget", () => {
  it("puts the cursor in the message box when the customer opens the panel", async () => {
    act(() => $('[aria-label="Mở trợ lý MediFlow"]')!.click());
    await flush();
    expect(document.activeElement?.id).toBe("assistant-input");
  });

  it("closes with Escape and gives focus back to the open button", async () => {
    act(() => $('[aria-label="Mở trợ lý MediFlow"]')!.click());
    await flush();
    act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    await flush();
    expect($('section[aria-label="Trợ lý MediFlow"]')).toBeNull();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Mở trợ lý MediFlow");
  });

  it("shows a 409 on confirm as a soft notice, not an error", async () => {
    auth.user = { id: 5, role: "customer" };
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1", { pending_confirmation: PENDING });
      if (path === "/conversations/c1/confirm") throw new ApiError(409, "Không có lịch nào đang chờ xác nhận");
      throw new Error(`lạ: ${path}`);
    });
    act(() => $('[aria-label="Mở trợ lý MediFlow"]')!.click());
    await flush();
    await act(async () => button("Xác nhận đặt lịch").click());
    await flush();
    expect($('[role="status"]')?.textContent).toContain("Không có lịch nào đang chờ xác nhận");
    expect($('[role="alert"]')).toBeNull();
  });

  it("tells the customer the server is waking up when an answer takes 5 seconds", async () => {
    const HINT = "Máy chủ đang khởi động, có thể mất tới 1 phút…";
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations") return conv("c1");
      if (path === "/conversations/c1/messages") return new Promise(() => {}); // máy chủ chưa trả lời
      throw new Error(`lạ: ${path}`);
    });
    act(() => $('[aria-label="Mở trợ lý MediFlow"]')!.click());
    await flush();
    vi.useFakeTimers();
    try {
      await act(async () => button("Gói nào hợp với tôi?").click());
      act(() => void vi.advanceTimersByTime(4999));
      expect(host.textContent).not.toContain(HINT);
      act(() => void vi.advanceTimersByTime(1));
      expect(host.textContent).toContain(HINT);
    } finally {
      vi.useRealTimers();
    }
  });

  it("offers login as soon as a guest has used every turn", async () => {
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations") return conv("c1");
      if (path === "/conversations/c1/messages") {
        return { messages: [{ role: "user", text: "a", blocks: [], created_at: "x" }], pending_confirmation: null, remaining_today: 0 };
      }
      throw new Error(`lạ: ${path}`);
    });
    act(() => $('[aria-label="Mở trợ lý MediFlow"]')!.click());
    await flush();
    await act(async () => button("Gói nào hợp với tôi?").click());
    await flush();
    expect(button("Đăng ký")).toBeTruthy(); // tab của form đăng nhập/đăng ký trong khung
    expect(($("#assistant-input") as HTMLTextAreaElement).disabled).toBe(true);
  });
});
