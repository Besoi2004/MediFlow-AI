// @vitest-environment jsdom
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { User } from "@/lib/api";

import { QuickProgress } from "./QuickProgress";
import { QuickStart } from "./QuickStart";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const USER = { id: 1, email: "a@b.vn", full_name: "An", role: "customer", phone: null, birth_date: null, gender: null } as unknown as User;

let root: Root;
let host: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const render = async (el: ReactElement) => {
  act(() => root.render(el));
  await flush();
};
const queryButton = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text) ?? null;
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

describe("QuickStart", () => {
  it("khách chưa đăng nhập phải chọn tuổi và giới", async () => {
    const onSubmit = vi.fn();
    await render(<QuickStart user={null} onSubmit={onSubmit} />);
    expect(document.body.textContent).toContain("Tuyệt quá! Trước tiên, bạn đặt khám cho mình hay cho người thân nè?");
    expect(button("Tìm gói cho mình").disabled).toBe(true);
    for (const l of ["Cho tôi", "30–39", "Nam", "Tổng quát", "Hà Nội"]) await click(button(l));
    expect(button("30–39").getAttribute("aria-pressed")).toBe("true");
    await click(button("Tìm gói cho mình"));
    expect(onSubmit).toHaveBeenCalledWith({
      action: "search", for_whom: "self", age_group: "30-39", gender: "male", purpose: "tong-quat", city: "Hà Nội", offset: 0,
    });
  });

  it("đã đăng nhập, cho tôi: lấy theo hồ sơ", async () => {
    const onSubmit = vi.fn();
    await render(<QuickStart user={{ ...USER, birth_date: "1990-05-01", gender: "male" }} onSubmit={onSubmit} />);
    await click(button("Cho tôi"));
    expect(document.body.textContent).toMatch(/Theo hồ sơ: nam, \d+ tuổi/);
    expect(queryButton("30–39")).toBeNull();
    await click(button("Tìm gói cho mình"));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ for_whom: "self", age_group: null, gender: null, purpose: null, city: null }));
  });

  it("cho người thân thì vẫn hỏi tuổi và giới", async () => {
    await render(<QuickStart user={{ ...USER, birth_date: "1990-05-01", gender: "male" }} onSubmit={vi.fn()} />);
    await click(button("Cho người thân"));
    expect(queryButton("30–39")).not.toBeNull();
    expect(queryButton("Nữ")).not.toBeNull();
    expect(document.body.textContent).not.toContain("Theo hồ sơ");
    expect(button("Tìm gói cho mình").disabled).toBe(true);
  });
});

describe("QuickProgress", () => {
  it("đánh dấu ô hiện tại", async () => {
    await render(<QuickProgress stage={2} />);
    const cur = document.querySelectorAll('[aria-current="step"]');
    expect(cur).toHaveLength(1);
    expect(cur[0].textContent).toBe("2. Gói và giờ");
    expect(document.body.textContent).toContain("1. Nhu cầu");
    expect(document.body.textContent).toContain("3. Xác nhận");
  });
});
