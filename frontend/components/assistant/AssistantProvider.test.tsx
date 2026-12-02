// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, type Conversation } from "@/lib/api";
import { CONV_KEY } from "@/lib/assistant";

// Trạng thái của AssistantProvider, chạy với api và useAuth giả (không gọi máy chủ)
const { apiMock, auth } = vi.hoisted(() => ({
  apiMock: vi.fn(),
  auth: { user: null as { id: number; role: string } | null, loading: false, error: null, refresh: vi.fn(), logout: vi.fn() },
}));
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  api: (...args: unknown[]) => apiMock(...args),
}));
vi.mock("@/components/auth/AuthProvider", () => ({ useAuth: () => auth }));

import { AssistantProvider, useAssistant } from "./AssistantProvider";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let A: ReturnType<typeof useAssistant>;
function Probe() {
  const a = useAssistant();
  useEffect(() => {
    A = a; // đọc trạng thái mới nhất sau mỗi lần render (act chờ effect chạy xong)
  });
  return null;
}
let root: Root;
const render = () => root.render(<AssistantProvider><Probe /></AssistantProvider>);

const PENDING = {
  type: "confirm_booking" as const, package_code: "ALP-CB01", package_name: "Khám tổng quát cơ bản", hospital_name: "Bệnh viện Alpha (mô phỏng)",
  slot_id: 12, start_at: "2026-12-07T00:00:00Z", price_vnd: 1200000, login_required: true,
};
const conv = (id: string, extra: Partial<Conversation> = {}): Conversation =>
  ({ id, messages: [], pending_confirmation: null, remaining_today: 9, ...extra });
const turn = { messages: [], pending_confirmation: null, remaining_today: 8 };
function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}
const called = (path: string) => apiMock.mock.calls.some(([p]) => p === path);

beforeEach(() => {
  localStorage.clear();
  apiMock.mockReset();
  auth.user = null;
  auth.refresh = vi.fn();
  root = createRoot(document.createElement("div"));
  act(render);
});
afterEach(() => act(() => root.unmount()));

describe("AssistantProvider", () => {
  it("still confirms while the conversation reloads after login", async () => { // nút Xác nhận không bị bỏ qua im lặng
    localStorage.setItem(CONV_KEY, "c1");
    const reload = deferred<Conversation>();
    let gets = 0;
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return ++gets === 1 ? conv("c1", { pending_confirmation: PENDING }) : reload.promise;
      if (path === "/conversations/c1/confirm") return turn;
      throw new Error(`lạ: ${path}`);
    });
    await act(async () => void (await A.ensureConversation()));
    auth.user = { id: 5, role: "customer" }; // đăng ký ngay trong thẻ xác nhận
    act(render); // bắt đầu tải lại hội thoại (đã chuyển sang tài khoản)
    await act(async () => A.confirm(true));
    expect(called("/conversations/c1/confirm")).toBe(true);
  });

  it("tells the customer when the session expired instead of moving them to a guest chat", async () => {
    auth.user = { id: 5, role: "customer" };
    act(render);
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1");
      if (path === "/conversations/c1/messages") throw new ApiError(404, "Không tìm thấy cuộc trò chuyện");
      if (path === "/auth/me") throw new ApiError(401, "Vui lòng đăng nhập");
      if (path === "/conversations") return conv("c2");
      throw new Error(`lạ: ${path}`);
    });
    auth.refresh = vi.fn(async () => {
      auth.user = null;
      render();
    });
    await act(async () => void (await A.ensureConversation()));
    let ok = true;
    await act(async () => void (ok = await A.send("xin chào")));
    expect(ok).toBe(false);
    expect(auth.refresh).toHaveBeenCalled();
    expect(called("/conversations")).toBe(false); // không âm thầm tạo hội thoại khách mới
    expect(A.error).toMatch(/hết hạn/);
    expect(A.needLogin).toBe(true);
  });

  it("still resends in a new conversation when the account is fine", async () => { // 404 thật: hội thoại đã mất
    auth.user = { id: 5, role: "customer" };
    act(render);
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1");
      if (path === "/conversations/c1/messages") throw new ApiError(404, "Không tìm thấy cuộc trò chuyện");
      if (path === "/auth/me") return auth.user;
      if (path === "/conversations") return conv("c2");
      if (path === "/conversations/c2/messages") return turn;
      throw new Error(`lạ: ${path}`);
    });
    await act(async () => void (await A.ensureConversation()));
    let ok = false;
    await act(async () => void (ok = await A.send("xin chào")));
    expect(ok).toBe(true);
    expect(A.conversation?.id).toBe("c2");
  });

  it("asks to log in again when confirming after the session expired", async () => {
    auth.user = { id: 5, role: "customer" };
    act(render);
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1", { pending_confirmation: PENDING });
      if (path === "/conversations/c1/confirm") throw new ApiError(401, "Vui lòng đăng nhập");
      throw new Error(`lạ: ${path}`);
    });
    auth.refresh = vi.fn(async () => {
      auth.user = null;
      render();
    });
    await act(async () => void (await A.ensureConversation()));
    await act(async () => A.confirm(true));
    expect(auth.refresh).toHaveBeenCalled();
    expect(A.needLogin).toBe(true);
    expect(A.error).toMatch(/hết hạn/);
  });

  it("starting a new conversation while history loads does not bring the old one back", async () => {
    localStorage.setItem(CONV_KEY, "c1");
    const history = deferred<Conversation>();
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return history.promise;
      throw new Error(`lạ: ${path}`);
    });
    act(() => A.setOpen(true)); // mở panel: tải lịch sử
    act(() => A.newConversation());
    await act(async () => history.resolve(conv("c1", { messages: [{ role: "user", text: "cũ", blocks: [], created_at: "x" }] })));
    expect(A.messages).toEqual([]);
    expect(A.conversation).toBeNull();
    expect(localStorage.getItem(CONV_KEY)).toBeNull();
  });

  it("shows a soft notice, not an error, when the booking was already confirmed (409)", async () => {
    auth.user = { id: 5, role: "customer" };
    act(render);
    localStorage.setItem(CONV_KEY, "c1");
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/conversations/c1") return conv("c1", { pending_confirmation: PENDING });
      if (path === "/conversations/c1/confirm") throw new ApiError(409, "Không có lịch nào đang chờ xác nhận");
      throw new Error(`lạ: ${path}`);
    });
    await act(async () => void (await A.ensureConversation()));
    await act(async () => A.confirm(true));
    expect(A.pending).toBeNull();
    expect(A.error).toBeNull();
    expect(A.notice).toBe("Không có lịch nào đang chờ xác nhận");
  });
});
