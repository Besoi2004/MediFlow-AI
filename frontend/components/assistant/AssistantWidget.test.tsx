// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, type ChatMessage, type Conversation, type PackageSummary } from "@/lib/api";
import { CONV_KEY, INTRO_DELAY_MS, INTRO_KEY, QUICK_FIRST_QUESTION } from "@/lib/assistant";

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

import { AssistantProvider, useAssistant } from "./AssistantProvider";
import { AssistantWidget } from "./AssistantWidget";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// jsdom không có matchMedia: luôn là màn hình rộng
window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
Element.prototype.scrollIntoView = () => {};

const PENDING = {
  type: "confirm_booking" as const, package_code: "ALP-CB01", package_name: "Khám tổng quát cơ bản", hospital_name: "Bệnh viện Alpha (mô phỏng)",
  slot_id: 12, start_at: "2026-12-07T00:00:00Z", price_vnd: 1200000, login_required: false,
};
const PKG: PackageSummary = {
  code: "ALP-CB01", name: "Khám tổng quát cơ bản", hospital_code: "ALP", hospital_name: "Bệnh viện Alpha (mô phỏng)", city: "Hà Nội",
  price_vnd: 1200000, gender_scope: "any", age_min: 18, age_max: 59, tags: ["tong-quat"],
};
const conv = (id: string, extra: Partial<Conversation> = {}): Conversation =>
  ({ id, messages: [], pending_confirmation: null, remaining_today: 9, ...extra });

// Đọc trạng thái của AssistantProvider để mở khung chat như khi khách bấm ô "Hỏi Medi"
let A: ReturnType<typeof useAssistant>;
function Probe() {
  const a = useAssistant();
  useEffect(() => {
    A = a;
  });
  return null;
}

let root: Root;
let host: HTMLDivElement;
// Khung chat và bảng giới thiệu nằm trong portal (gắn vào body), không nằm trong host
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
const queryButton = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text) ?? null;
const button = (text: string) => queryButton(text)!;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const render = () => act(() => root.render(<AssistantProvider><Probe /><AssistantWidget /></AssistantProvider>));
const mount = async () => {
  render();
  await flush();
};
const openChat = async () => {
  act(() => A.setOpen(true));
  await flush();
};
const INTRO_TITLE = "Chào bạn, mình là Medi đây!";
// Hẹn giờ giả cho bảng giới thiệu: chạy hết thời gian chờ rồi quay lại giờ thật cho các bước bấm (Base UI dùng hẹn giờ)
const waitIntroDelay = async () => {
  vi.useFakeTimers();
  try {
    render();
    act(() => void vi.advanceTimersByTime(INTRO_DELAY_MS - 1));
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
    act(() => void vi.advanceTimersByTime(1));
    act(() => void vi.runOnlyPendingTimers());
  } finally {
    vi.useRealTimers();
  }
  await flush();
};

// Gõ vào ô "Hỏi Medi" (ô nằm trong host, không trong portal)
const barInput = () => host.querySelector<HTMLInputElement>('input[aria-label="Hỏi Medi"]')!;
const typeInBar = (text: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(barInput(), text);
    barInput().dispatchEvent(new Event("input", { bubbles: true }));
  });
// Chạy hết thời gian chờ của bảng giới thiệu, trong lúc đó làm việc khác (gõ vào ô...) bằng during
const introDelayWith = async (during: () => void) => {
  vi.useFakeTimers();
  try {
    render();
    act(() => void vi.advanceTimersByTime(0));
    during();
    act(() => void vi.advanceTimersByTime(INTRO_DELAY_MS));
    act(() => void vi.runOnlyPendingTimers());
  } finally {
    vi.useRealTimers();
  }
  await flush();
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(INTRO_KEY, "1"); // đã thấy bảng giới thiệu
  apiMock.mockReset();
  auth.user = null;
  auth.loading = false;
  window.history.replaceState(null, "", "/packages");
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe("AssistantWidget", () => {
  it("puts the cursor in the message box when the customer opens the panel", async () => {
    await mount();
    await openChat();
    expect(document.activeElement?.id).toBe("assistant-input");
  });

  it("closes with Escape and gives focus back to the Hỏi Medi box", async () => {
    await mount();
    await openChat();
    act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    await flush();
    expect(A.open).toBe(false);
    expect($("#assistant-input")).toBeNull();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Hỏi Medi");
  });

  it("ô Hỏi Medi đang ẩn (trang chủ): đóng khung chat thì con trỏ về ô thay thế, không rơi xuống body", async () => {
    const hero = document.createElement("input");
    document.body.append(hero);
    try {
      act(() => root.render(
        <AssistantProvider><Probe /><AssistantWidget askBarHidden askBarFallbackFocus={() => hero} /></AssistantProvider>,
      ));
      await flush();
      await openChat(); // như mở từ "Tiếp tục" của bảng giới thiệu hay link ?tro-ly=1: không mở từ ô nào cả
      act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
      await flush();
      expect(A.open).toBe(false);
      expect(document.activeElement).toBe(hero);
    } finally {
      hero.remove();
    }
  });

  it("chat header shows Medi, the subtitle and a new-conversation button", async () => {
    await mount();
    await openChat();
    const dialog = $('[role="dialog"]')!;
    expect(dialog.textContent).toContain("Medi");
    expect(dialog.textContent).toContain("Trợ lý đặt khám · dữ liệu mô phỏng");
    expect(dialog.querySelector('[aria-label="Cuộc trò chuyện mới"]')).not.toBeNull();
    expect(host.querySelector('[aria-label="Mở trợ lý MediFlow"]')).toBeNull(); // nút tròn góc phải cũ đã bỏ
  });

  it("shows a 409 on confirm as a soft notice, not an error", async () => {
    auth.user = { id: 5, role: "customer" };
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1", { pending_confirmation: PENDING });
      if (path === "/conversations/c1/confirm") throw new ApiError(409, "Không có lịch nào đang chờ xác nhận");
      throw new Error(`lạ: ${path}`);
    });
    await mount();
    await openChat();
    await act(async () => button("Xác nhận đặt lịch").click());
    await flush();
    expect($('[role="dialog"] [role="status"]')?.textContent).toContain("Không có lịch nào đang chờ xác nhận");
    expect($('[role="dialog"] [role="alert"]')).toBeNull();
  });

  it("tells the customer the server is waking up when an answer takes 5 seconds", async () => {
    const HINT = "Máy chủ đang khởi động, có thể mất tới 1 phút…";
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations") return conv("c1");
      if (path === "/conversations/c1/messages") return new Promise(() => {}); // máy chủ chưa trả lời
      throw new Error(`lạ: ${path}`);
    });
    await mount();
    await openChat();
    vi.useFakeTimers();
    try {
      await act(async () => button("Gói nào hợp với tôi?").click());
      act(() => void vi.advanceTimersByTime(4999));
      expect(document.body.textContent).not.toContain(HINT);
      act(() => void vi.advanceTimersByTime(1));
      expect(document.body.textContent).toContain(HINT);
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
    await mount();
    await openChat();
    await act(async () => button("Gói nào hợp với tôi?").click());
    await flush();
    expect(button("Đăng ký")).toBeTruthy(); // tab của form đăng nhập/đăng ký trong khung
    expect(($("#assistant-input") as HTMLTextAreaElement).disabled).toBe(true);
  });

  it("khách: chỉ thẻ xác nhận mới nhất có form đăng nhập, không có form thứ hai ở dưới", async () => {
    const confirmMsg = (at: string): ChatMessage =>
      ({ role: "assistant", text: "Bạn xem lại nè", blocks: [{ type: "quick_confirm", package: PKG, slot: { id: 1, start_at: at, remaining: 3 } }], created_at: at });
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") {
        return conv("c1", { remaining_today: 0, messages: [confirmMsg("2026-12-07T00:00:00Z"), confirmMsg("2026-12-08T00:00:00Z")] });
      }
      throw new Error(`lạ: ${path}`);
    });
    await mount();
    await openChat();
    const logins = [...document.querySelectorAll("button")].filter((b) => b.textContent?.trim() === "Đăng ký");
    expect(logins).toHaveLength(1);
    expect(document.body.textContent).toContain("Đăng nhập để Medi giữ chỗ cho bạn nè");
    // form nằm dưới thẻ của tin cuối
    const last = [...document.querySelectorAll('li[data-role="assistant"]')].at(-1)!;
    expect(last.contains(logins[0])).toBe(true);
  });

  it("lần đầu: bảng giới thiệu hiện sau INTRO_DELAY_MS; Tiếp tục mở bước 1 và đặt cờ", async () => {
    localStorage.removeItem(INTRO_KEY);
    await waitIntroDelay();
    expect(document.body.textContent).toContain(INTRO_TITLE);
    expect(localStorage.getItem(INTRO_KEY)).toBeNull();
    await act(async () => button("Tiếp tục").click());
    await flush();
    expect(localStorage.getItem(INTRO_KEY)).not.toBeNull();
    expect(A.open).toBe(true);
    expect(A.quickOpen).toBe(true);
    expect(document.body.textContent).toContain(QUICK_FIRST_QUESTION);
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("Bỏ qua thì đóng, đặt cờ, lần sau không hiện", async () => {
    localStorage.removeItem(INTRO_KEY);
    await waitIntroDelay();
    await act(async () => button("Bỏ qua").click());
    await flush();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
    expect(localStorage.getItem(INTRO_KEY)).not.toBeNull();
    expect(A.open).toBe(false);

    act(() => root.unmount());
    root = createRoot(host);
    await waitIntroDelay();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("localStorage lỗi thì không hiện", async () => {
    localStorage.removeItem(INTRO_KEY);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bị chặn");
    });
    await waitIntroDelay();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("mở bằng link ?tro-ly=1 thì không hiện bảng giới thiệu", async () => {
    localStorage.removeItem(INTRO_KEY);
    window.history.replaceState(null, "", "/packages?tro-ly=1");
    await waitIntroDelay();
    expect(A.open).toBe(true);
    expect(window.location.search).toBe("");
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("tư vấn viên: không có ô Hỏi Medi; đang tải tài khoản rồi hóa ra tư vấn viên thì ẩn bảng, không đặt cờ", async () => {
    auth.user = { id: 9, role: "consultant" };
    await mount();
    expect($('input[aria-label="Hỏi Medi"]')).toBeNull();

    act(() => root.unmount());
    root = createRoot(host);
    localStorage.removeItem(INTRO_KEY);
    auth.user = null;
    auth.loading = true; // chưa biết là ai: không chờ /api/auth/me
    await waitIntroDelay();
    expect(document.body.textContent).toContain(INTRO_TITLE);
    auth.user = { id: 9, role: "consultant" };
    auth.loading = false;
    render();
    await flush();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
    expect($('input[aria-label="Hỏi Medi"]')).toBeNull();
    expect(localStorage.getItem(INTRO_KEY)).toBeNull();
  });

  it("khách đang gõ ở ô Hỏi Medi thì không bật bảng giới thiệu (không đặt cờ)", async () => {
    localStorage.removeItem(INTRO_KEY);
    await introDelayWith(() => typeInBar("gói tim mạch"));
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
    expect(barInput().value).toBe("gói tim mạch");
    expect(localStorage.getItem(INTRO_KEY)).toBeNull();
  });

  it("con trỏ đang ở ô Hỏi Medi thì không bật bảng giới thiệu", async () => {
    localStorage.removeItem(INTRO_KEY);
    await introDelayWith(() => act(() => barInput().focus()));
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
    expect(document.activeElement).toBe(barInput());
  });

  it("tư vấn viên rồi đăng xuất: bảng giới thiệu không hiện lại", async () => {
    localStorage.removeItem(INTRO_KEY);
    await waitIntroDelay();
    expect(document.body.textContent).toContain(INTRO_TITLE);
    auth.user = { id: 9, role: "consultant" };
    render();
    await flush();
    auth.user = null; // đăng xuất
    render();
    await flush();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("khung chat mở trong lúc bảng giới thiệu hiện: đóng khung thì bảng không hiện lại", async () => {
    localStorage.removeItem(INTRO_KEY);
    await waitIntroDelay();
    expect(document.body.textContent).toContain(INTRO_TITLE);
    act(() => A.setOpen(true));
    await flush();
    act(() => A.setOpen(false));
    await flush();
    expect(document.body.textContent).not.toContain(INTRO_TITLE);
  });

  it("tư vấn viên mở link ?tro-ly=1&hoi= thì không gửi tin ngầm", async () => {
    auth.user = { id: 9, role: "consultant" };
    window.history.replaceState(null, "", "/packages?tro-ly=1&hoi=" + encodeURIComponent("Gói nào hợp với tôi?"));
    await mount();
    await flush();
    expect(apiMock).not.toHaveBeenCalled();
    expect(A.open).toBe(false);
    expect(A.messages).toHaveLength(0);
  });

  it("nền sau khung chat mờ hơn hộp thoại thường (blur 4px)", async () => {
    await mount();
    await openChat();
    const overlay = $('[data-slot="dialog-overlay"]')!.className;
    expect(overlay).toContain("backdrop-blur-[4px]");
    expect(overlay).not.toContain("backdrop-blur-[2px]");
  });

  it("đang ở bước 1 thì có thanh tiến độ, ô 1. Nhu cầu là bước hiện tại", async () => {
    await mount();
    act(() => A.startQuick());
    await flush();
    expect($('[aria-current="step"]')?.textContent).toBe("1. Nhu cầu");
  });
});
