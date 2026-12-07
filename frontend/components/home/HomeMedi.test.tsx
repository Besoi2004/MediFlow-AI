// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// HomeMedi với widget và ngữ cảnh trang giả: chỉ kiểm tra Shadow DOM và việc hiện host theo CSS
const widget = vi.hoisted(() => ({ fallbackFocus: undefined as (() => HTMLElement | null) | undefined }));
vi.mock("@/components/assistant/AssistantWidget", () => ({
  AssistantWidget: ({ askBarHidden, askBarFallbackFocus }: { askBarHidden?: boolean; askBarFallbackFocus?(): HTMLElement | null }) => {
    widget.fallbackFocus = askBarFallbackFocus;
    return <p>widget {askBarHidden ? "bar-hidden" : "bar-shown"}</p>;
  },
}));
vi.mock("@/components/assistant/usePageContext", () => ({ usePageContext: () => {} }));

import { HERO_ASK_ID } from "./HomeAssistant";
import { HomeMedi } from "./HomeMedi";

// IntersectionObserver giả: giữ callback để test báo ô "Hỏi trợ lý" vào/ra khỏi màn hình
let seen: ((entries: { isIntersecting: boolean }[]) => void) | null = null;
const observed: Element[] = [];
class FakeIO {
  constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
    seen = cb;
  }
  observe(el: Element) {
    observed.push(el);
  }
  disconnect() {}
}
const heroAsk = (inView: boolean) => act(() => seen!([{ isIntersecting: inView }]));
const shadowText = () => host().shadowRoot!.textContent;

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const host = () => container.firstElementChild as HTMLDivElement;
const cssLink = () => host().shadowRoot!.querySelector<HTMLLinkElement>('link[href="/medi/medi.css"]')!;

beforeEach(() => {
  seen = null;
  observed.length = 0;
  vi.stubGlobal("IntersectionObserver", FakeIO);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  document.getElementById(HERO_ASK_ID)?.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("gắn Medi vào Shadow DOM, ẩn host tới khi medi.css tải xong", async () => {
  act(() => root.render(<HomeMedi />));
  await flush();
  expect(host().shadowRoot!.textContent).toContain("widget");
  expect(container.textContent).toBe(""); // không có gì của Medi nằm ngoài Shadow DOM
  expect(host().style.visibility).toBe("hidden");
  act(() => void cssLink().dispatchEvent(new Event("load")));
  expect(host().style.visibility).toBe("");
});

it("medi.css tải lỗi thì vẫn hiện Medi (kèm cảnh báo), không ẩn mãi", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  act(() => root.render(<HomeMedi />));
  await flush();
  act(() => void cssLink().dispatchEvent(new Event("error")));
  expect(host().style.visibility).toBe("");
  expect(warn).toHaveBeenCalled();
});

it("ô Hỏi Medi ẩn khi ô \"Hỏi trợ lý\" ở đầu trang đang trên màn hình, hiện khi đã cuộn qua", async () => {
  const form = document.createElement("form");
  form.id = HERO_ASK_ID;
  document.body.append(form);
  act(() => root.render(<HomeMedi />));
  await flush();
  expect(observed).toEqual([form]);
  expect(shadowText()).toContain("bar-hidden"); // chưa biết thì coi như đang thấy: không lúc nào có hai ô hỏi
  heroAsk(false);
  expect(shadowText()).toContain("bar-shown");
  heroAsk(true);
  expect(shadowText()).toContain("bar-hidden");
});

it("không có ô \"Hỏi trợ lý\" hoặc trình duyệt không có IntersectionObserver thì luôn hiện ô Hỏi Medi", async () => {
  act(() => root.render(<HomeMedi />));
  await flush();
  expect(shadowText()).toContain("bar-shown");
  act(() => root.unmount());
  vi.stubGlobal("IntersectionObserver", undefined);
  const form = document.createElement("form");
  form.id = HERO_ASK_ID;
  document.body.append(form);
  root = createRoot(container);
  act(() => root.render(<HomeMedi />));
  await flush();
  expect(shadowText()).toContain("bar-shown");
});

it("ô Hỏi Medi đang ẩn: đóng khung chat thì con trỏ về ô \"Hỏi trợ lý\" ở đầu trang", async () => {
  const form = document.createElement("form");
  form.id = HERO_ASK_ID;
  const input = document.createElement("input");
  input.name = "hoi";
  form.append(input);
  document.body.append(form);
  act(() => root.render(<HomeMedi />));
  await flush();
  expect(widget.fallbackFocus?.()).toBe(input);
});
