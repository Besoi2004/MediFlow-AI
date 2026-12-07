// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// HomeMedi với widget và ngữ cảnh trang giả: chỉ kiểm tra Shadow DOM và việc hiện host theo CSS
vi.mock("@/components/assistant/AssistantWidget", () => ({ AssistantWidget: () => <p>widget</p> }));
vi.mock("@/components/assistant/usePageContext", () => ({ usePageContext: () => {} }));

import { HomeMedi } from "./HomeMedi";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const host = () => container.firstElementChild as HTMLDivElement;
const cssLink = () => host().shadowRoot!.querySelector<HTMLLinkElement>('link[href="/medi/medi.css"]')!;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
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
