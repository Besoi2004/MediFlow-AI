// @vitest-environment jsdom
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MediAvatar } from "./MediAvatar";
import { MediIntro } from "./MediIntro";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const render = async (el: ReactElement) => {
  act(() => root.render(el));
  await flush();
};
const button = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text)!;
const click = async (el: HTMLElement) => {
  act(() => el.click());
  await flush();
};
const press = async (key: string) => {
  act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })));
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

describe("MediIntro", () => {
  it("hiện đúng lời giới thiệu và ba bước", async () => {
    await render(<MediIntro open onSkip={vi.fn()} onContinue={vi.fn()} />);
    const text = document.body.textContent ?? "";
    expect(text).toContain("Chào bạn, mình là Medi đây! 👋");
    expect(text).toContain("chỉ cần 3 bước nhỏ thôi nè:");
    for (const s of ["Kể mình nghe bạn muốn khám cho ai, khám gì", "Chọn gói ưng ý và giờ bạn rảnh", "Bấm xác nhận là xong!"])
      expect(text).toContain(s);
    expect(document.querySelector('[role="dialog"]')?.getAttribute("aria-labelledby")).toBeTruthy();
  });

  it("Bỏ qua, Esc gọi onSkip; Tiếp tục gọi onContinue", async () => {
    const onSkip = vi.fn(), onContinue = vi.fn();
    await render(<MediIntro open onSkip={onSkip} onContinue={onContinue} />);
    await click(button("Tiếp tục"));
    expect(onContinue).toHaveBeenCalledTimes(1);
    await click(button("Bỏ qua"));
    await press("Escape");
    expect(onSkip).toHaveBeenCalledTimes(2);
  });

  it("MediAvatar tắt hiệu ứng khi animated=false", async () => {
    await render(<MediAvatar animated={false} />);
    expect(document.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(document.querySelector(".medi-bob")).toBeNull();
  });
});
