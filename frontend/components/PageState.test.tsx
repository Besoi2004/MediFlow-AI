// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PageSkeleton } from "./PageState";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const HINT = "Máy chủ đang khởi động, có thể mất tới 1 phút…";
let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.useFakeTimers();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("PageSkeleton", () => {
  it("tells the visitor the server is waking up once loading takes 5 seconds", () => {
    act(() => root.render(<PageSkeleton />));
    act(() => void vi.advanceTimersByTime(4999));
    expect(host.textContent).not.toContain(HINT);
    act(() => void vi.advanceTimersByTime(1));
    expect(host.textContent).toContain(HINT);
  });

  it("uses the delay it is given", () => {
    act(() => root.render(<PageSkeleton slowHintAfterMs={1000} />));
    act(() => void vi.advanceTimersByTime(1000));
    expect(host.textContent).toContain(HINT);
  });
});
