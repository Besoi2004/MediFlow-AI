"use client";

import { useEffect, useState } from "react";

import {
  ASK_KEY,
  ASK_PAGE,
  AUTO_OPEN_DELAY_MS,
  markSeen,
  MAX_MESSAGE_LENGTH,
  safeStorage,
  shouldAutoOpen,
  SUGGESTIONS,
  WELCOME,
} from "@/lib/assistant";

// Trang chủ nạp bộ kit riêng, không có Tailwind nên không đặt khung chat ở đây: các nút và ô dưới đây mở khung chat
// ở trang gói khám (/packages?tro-ly=1). Câu gợi ý viết sẵn đi theo URL (?hoi=), câu khách tự gõ cất ở
// sessionStorage để không lộ trên URL. Style ở public/home.css (.mf-ask, .mf-fab, .mf-hello).

const suggestionHref = (s: string) => `/packages?tro-ly=1&hoi=${encodeURIComponent(s)}`;

// Ô "Hỏi trợ lý" trong phần đầu trang. Không có JavaScript hoặc sessionStorage bị chặn thì form gửi GET bình thường:
// khung chat mở với câu hỏi điền sẵn.
export function HomeAskAssistant() {
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const text = String(new FormData(e.currentTarget).get("hoi") ?? "").trim();
    const s = safeStorage("session");
    if (!text || !s) return;
    try {
      s.setItem(ASK_KEY, text);
    } catch {
      return;
    }
    e.preventDefault();
    window.location.assign(ASK_PAGE);
  }
  return (
    <form className="mf-ask" action="/packages" method="get" onSubmit={onSubmit}>
      <input type="hidden" name="tro-ly" value="1" />
      <label className="sr-only" htmlFor="mf-ask-input">
        Hỏi trợ lý MediFlow
      </label>
      <input
        id="mf-ask-input"
        name="hoi"
        type="text"
        required
        maxLength={MAX_MESSAGE_LENGTH}
        autoComplete="off"
        placeholder="Hỏi trợ lý: gói nào hợp với nam 35 tuổi?"
      />
      <button className="btn btn--secondary" type="submit">
        Hỏi trợ lý
      </button>
    </form>
  );
}

// Nút trợ lý nổi ở góc phải dưới; lần đầu vào web hiện bong bóng lời chào với 3 câu gợi ý.
export function HomeAssistantLauncher() {
  const [hello, setHello] = useState(false);

  useEffect(() => {
    if (!shouldAutoOpen(safeStorage())) return; // localStorage bị chặn: coi như đã thấy, không tự mở
    const t = setTimeout(() => setHello(true), AUTO_OPEN_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  function dismiss() {
    markSeen(safeStorage());
    setHello(false);
  }

  return (
    <div className="mf-fab-wrap">
      {hello && (
        <div className="mf-hello" role="dialog" aria-label="Lời chào của trợ lý MediFlow">
          <button className="mf-hello__close" type="button" aria-label="Đóng lời chào" onClick={dismiss}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <p>{WELCOME}</p>
          <div className="mf-hello__chips">
            {SUGGESTIONS.map((s) => (
              <a key={s} href={suggestionHref(s)}>
                {s}
              </a>
            ))}
          </div>
        </div>
      )}
      <a className="mf-fab" href={ASK_PAGE} aria-label="Mở trợ lý MediFlow">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </div>
  );
}
