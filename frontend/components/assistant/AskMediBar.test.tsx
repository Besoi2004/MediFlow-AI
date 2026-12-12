// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ASK_COLLAPSE_IDLE_MS, ASK_HINT_MS, ASK_HINTS, MOBILE_QUERY, REDUCED_MOTION_QUERY } from "@/lib/assistant";

// Ô "Hỏi Medi" với useAssistant giả: chỉ kiểm tra ô gọi đúng hàm của AssistantProvider
const a = vi.hoisted(() => ({ open: false, setOpen: vi.fn(), send: vi.fn(async () => true), startQuick: vi.fn() }));
vi.mock("@/components/assistant/AssistantProvider", () => ({ useAssistant: () => a }));

import { AskMediBar } from "./AskMediBar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// matchMedia giả: truy vấn nào có trong media thì khớp
const media: Record<string, boolean> = {};
window.matchMedia = ((q: string) => ({ matches: !!media[q], media: q, addEventListener() {}, removeEventListener() {} })) as never;

let root: Root;
let host: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const input = (label: string) => host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
const queryButton = (text: string) => [...host.querySelectorAll("button")].find((b) => b.textContent?.trim() === text) ?? null;
// Đặt chữ vào ô (không chờ hẹn giờ: dùng được cả khi đang giả giờ)
const setValue = (el: HTMLInputElement, text: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
const type = async (el: HTMLInputElement, text: string) => {
  setValue(el, text);
  await flush();
};
const submit = async () => {
  act(() => host.querySelector("form")!.requestSubmit());
  await flush();
};
const scrollTo = (y: number) => {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => void window.dispatchEvent(new Event("scroll")));
};
const renderBar = async ({ fakeTimers = false } = {}) => {
  act(() => root.render(<AskMediBar />));
  if (!fakeTimers) await flush();
  return a;
};

beforeEach(() => {
  a.open = false;
  a.setOpen.mockReset();
  a.send.mockReset();
  a.startQuick.mockReset();
  for (const k of Object.keys(media)) delete media[k];
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("AskMediBar", () => {
  it("gõ rồi Enter: mở khung chat và gửi câu", async () => {
    const a = await renderBar();
    await type(input("Hỏi Medi"), "gói nào rẻ nhất?");
    await submit();
    expect(a.setOpen).toHaveBeenCalledWith(true);
    expect(a.send).toHaveBeenCalledWith("gói nào rẻ nhất?");
    expect(input("Hỏi Medi").value).toBe("");
  });

  it("gửi không được (hết lượt, Medi bận, mất mạng) thì giữ câu hỏi trong ô", async () => {
    const a = await renderBar();
    a.send.mockResolvedValueOnce(false);
    await type(input("Hỏi Medi"), "gói nào rẻ nhất?");
    await submit();
    expect(a.send).toHaveBeenCalledWith("gói nào rẻ nhất?");
    expect(input("Hỏi Medi").value).toBe("gói nào rẻ nhất?");
  });

  it("Enter khi ô trống thì không gửi", async () => {
    const a = await renderBar();
    await type(input("Hỏi Medi"), "   ");
    await submit();
    expect(a.send).not.toHaveBeenCalled();
    expect(a.setOpen).not.toHaveBeenCalled();
  });

  it("nút Đặt khám nhanh mở bước 1", async () => {
    const a = await renderBar();
    act(() => queryButton("Đặt khám nhanh")!.click());
    expect(a.startQuick).toHaveBeenCalledTimes(1);
  });

  it("hidden: ẩn hẳn (không nhận focus), giữ chữ đang gõ; hiện lại thì còn nguyên", async () => {
    await renderBar();
    await type(input("Hỏi Medi"), "gói tim");
    act(() => root.render(<AskMediBar hidden />));
    await flush();
    expect(input("Hỏi Medi").closest("[hidden]")).not.toBeNull(); // display: none, cả ô lẫn nút đều không Tab tới
    act(() => root.render(<AskMediBar />));
    await flush();
    expect(host.querySelector("[hidden]")).toBeNull();
    expect(input("Hỏi Medi").value).toBe("gói tim");
  });

  it("ẩn khi khung chat đang mở", async () => {
    a.open = true;
    await renderBar();
    expect(host.innerHTML).toBe("");
  });

  it("chữ gợi ý đổi theo thời gian, đứng yên khi giảm chuyển động", async () => {
    vi.useFakeTimers();
    await renderBar({ fakeTimers: true });
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[0]);
    act(() => void vi.advanceTimersByTime(ASK_HINT_MS));
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[1]);

    act(() => root.unmount());
    root = createRoot(host);
    media[REDUCED_MOTION_QUERY] = true;
    await renderBar({ fakeTimers: true });
    act(() => void vi.advanceTimersByTime(2 * ASK_HINT_MS));
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[0]);
  });

  it("đứng yên khi ô đang có chữ hoặc đang có con trỏ, rời ô trống thì xoay tiếp", async () => {
    vi.useFakeTimers(); // trước khi render: hẹn giờ xoay chữ là hẹn giờ giả
    await renderBar({ fakeTimers: true });
    setValue(input("Hỏi Medi"), "gói tim");
    act(() => void vi.advanceTimersByTime(2 * ASK_HINT_MS));
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[0]);

    setValue(input("Hỏi Medi"), "");
    act(() => input("Hỏi Medi").focus());
    act(() => void vi.advanceTimersByTime(2 * ASK_HINT_MS));
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[0]);

    act(() => input("Hỏi Medi").blur());
    act(() => void vi.advanceTimersByTime(ASK_HINT_MS));
    expect(input("Hỏi Medi").placeholder).toBe(ASK_HINTS[1]);
  });

  it("cuộn thì mở rộng, đứng yên vài giây thì thu thành nút tròn, cuộn tiếp thì mở rộng lại", async () => {
    vi.useFakeTimers();
    const a = await renderBar({ fakeTimers: true });
    scrollTo(400);
    expect(input("Hỏi Medi")).not.toBeNull();
    act(() => void vi.advanceTimersByTime(ASK_COLLAPSE_IDLE_MS - 100));
    scrollTo(500); // còn cuộn thì đếm lại từ đầu
    act(() => void vi.advanceTimersByTime(ASK_COLLAPSE_IDLE_MS - 100));
    expect(host.querySelector('[aria-label="Mở Medi"]')).toBeNull();
    act(() => void vi.advanceTimersByTime(100));
    expect(host.querySelector('[aria-label="Mở Medi"]')).not.toBeNull();
    expect(host.querySelector("input")).toBeNull();
    act(() => host.querySelector<HTMLElement>('[aria-label="Mở Medi"]')!.click());
    expect(a.setOpen).toHaveBeenCalledWith(true);
    scrollTo(450);
    expect(host.querySelector('[aria-label="Mở Medi"]')).toBeNull();
    expect(input("Hỏi Medi")).not.toBeNull();
  });

  it("gần đầu trang (chưa quá 120px) thì không thu", async () => {
    vi.useFakeTimers();
    await renderBar({ fakeTimers: true });
    scrollTo(120);
    act(() => void vi.advanceTimersByTime(3 * ASK_COLLAPSE_IDLE_MS));
    expect(host.querySelector('[aria-label="Mở Medi"]')).toBeNull();
  });

  it("đang gõ hoặc đang rê chuột trên ô thì không thu", async () => {
    vi.useFakeTimers();
    await renderBar({ fakeTimers: true });
    scrollTo(400);
    setValue(input("Hỏi Medi"), "gói tim");
    act(() => void vi.advanceTimersByTime(3 * ASK_COLLAPSE_IDLE_MS));
    expect(input("Hỏi Medi")).not.toBeNull();

    setValue(input("Hỏi Medi"), "");
    const pill = host.querySelector<HTMLElement>(".medi-ask")!;
    act(() => void pill.dispatchEvent(new MouseEvent("pointerover", { bubbles: true })));
    act(() => void vi.advanceTimersByTime(3 * ASK_COLLAPSE_IDLE_MS));
    expect(input("Hỏi Medi")).not.toBeNull();

    act(() => void pill.dispatchEvent(new MouseEvent("pointerout", { bubbles: true })));
    act(() => void vi.advanceTimersByTime(ASK_COLLAPSE_IDLE_MS));
    expect(host.querySelector('[aria-label="Mở Medi"]')).not.toBeNull();
  });

  it("điện thoại: không có nút Đặt khám nhanh, bấm ô thì mở chat", async () => {
    media[MOBILE_QUERY] = true;
    const a = await renderBar();
    expect(queryButton("Đặt khám nhanh")).toBeNull();
    expect(host.querySelector("input")).toBeNull();
    act(() => queryButton("Hỏi Medi…")!.click());
    expect(a.setOpen).toHaveBeenCalledWith(true);
  });

  it("đóng khung chat thì trả con trỏ về ô", async () => {
    a.open = true;
    await renderBar();
    a.open = false;
    await renderBar();
    expect(document.activeElement).toBe(input("Hỏi Medi"));
  });
});
