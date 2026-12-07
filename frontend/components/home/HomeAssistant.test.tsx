// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Ô "Hỏi trợ lý" ở đầu trang chủ với useAssistant giả: chỉ kiểm tra ô gọi đúng hàm của AssistantProvider
const a = vi.hoisted(() => ({ open: false, setOpen: vi.fn(), send: vi.fn(async () => true) }));
vi.mock("@/components/assistant/AssistantProvider", () => ({ useAssistant: () => a }));
const auth = vi.hoisted(() => ({ user: null as { role: string } | null }));
vi.mock("@/components/auth/AuthProvider", () => ({ useAuth: () => auth }));

import { HomeAskAssistant } from "./HomeAssistant";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const renderWithMockedAssistant = async (ui: React.ReactNode) => {
  act(() => root.render(ui));
  await flush();
  return a;
};
const input = (label: string) => {
  const l = [...host.querySelectorAll("label")].find((el) => el.textContent?.trim() === label)!;
  return host.querySelector<HTMLInputElement>(`#${l.htmlFor}`)!;
};
const type = async (el: HTMLInputElement, text: string) => {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await flush();
};
const submit = async () => {
  act(() => host.querySelector("form")!.requestSubmit());
  await flush();
};

beforeEach(() => {
  a.open = false;
  a.setOpen.mockReset();
  a.send.mockReset();
  a.send.mockResolvedValue(true);
  auth.user = null;
  window.history.replaceState(null, "", "/");
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

it("gửi câu hỏi ở đầu trang chủ thì mở khung chat tại chỗ", async () => {
  const a = await renderWithMockedAssistant(<HomeAskAssistant />);
  await type(input("Hỏi trợ lý MediFlow"), "gói nào hợp với nam 35 tuổi?");
  await submit();
  expect(a.setOpen).toHaveBeenCalledWith(true);
  expect(a.send).toHaveBeenCalledWith("gói nào hợp với nam 35 tuổi?");
  expect(window.location.pathname).toBe("/");
  expect(input("Hỏi trợ lý MediFlow").value).toBe("");
});

it("không có JavaScript thì form vẫn mở khung chat ở trang gói khám (GET /packages?tro-ly=1&hoi=…)", async () => {
  await renderWithMockedAssistant(<HomeAskAssistant />);
  const form = host.querySelector("form")!;
  expect(form.getAttribute("action")).toBe("/packages");
  expect(form.getAttribute("method")).toBe("get");
  expect(host.querySelector<HTMLInputElement>('input[type="hidden"][name="tro-ly"]')!.value).toBe("1");
  expect(input("Hỏi trợ lý MediFlow").name).toBe("hoi");
});

it("tư vấn viên không có Medi: không mở khung chat, không gửi tin ngầm", async () => {
  auth.user = { role: "consultant" };
  await renderWithMockedAssistant(<HomeAskAssistant />);
  await type(input("Hỏi trợ lý MediFlow"), "xin chào");
  const form = host.querySelector("form")!;
  const ev = new Event("submit", { bubbles: true, cancelable: true });
  act(() => void form.dispatchEvent(ev));
  expect(ev.defaultPrevented).toBe(false); // trình duyệt gửi form GET như khi không có JavaScript
  expect(a.setOpen).not.toHaveBeenCalled();
  expect(a.send).not.toHaveBeenCalled();
});

it("Medi đang bận (send không nhận câu hỏi) thì giữ chữ trong ô, không mất câu khách vừa gõ", async () => {
  a.send.mockResolvedValueOnce(false);
  await renderWithMockedAssistant(<HomeAskAssistant />);
  await type(input("Hỏi trợ lý MediFlow"), "gói tim mạch");
  await submit();
  expect(a.send).toHaveBeenCalledWith("gói tim mạch");
  expect(input("Hỏi trợ lý MediFlow").value).toBe("gói tim mạch");
});

it("đóng khung chat đã mở từ ô này thì con trỏ về lại ô (ô Hỏi Medi đang ẩn ở đầu trang)", async () => {
  await renderWithMockedAssistant(<HomeAskAssistant />);
  await type(input("Hỏi trợ lý MediFlow"), "xin chào");
  await submit();
  a.open = true;
  await renderWithMockedAssistant(<HomeAskAssistant />);
  input("Hỏi trợ lý MediFlow").blur();
  a.open = false;
  await renderWithMockedAssistant(<HomeAskAssistant />);
  expect(document.activeElement).toBe(input("Hỏi trợ lý MediFlow"));
});

it("khung chat mở từ chỗ khác thì đóng xong không kéo con trỏ về ô này", async () => {
  await renderWithMockedAssistant(<HomeAskAssistant />);
  a.open = true;
  await renderWithMockedAssistant(<HomeAskAssistant />);
  a.open = false;
  await renderWithMockedAssistant(<HomeAskAssistant />);
  expect(document.activeElement).not.toBe(input("Hỏi trợ lý MediFlow"));
});
