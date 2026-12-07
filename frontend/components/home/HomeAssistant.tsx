"use client";

import { useEffect, useRef } from "react";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { MAX_MESSAGE_LENGTH } from "@/lib/assistant";

// id của form: HomeMedi theo dõi form này để ô "Hỏi Medi" chỉ hiện khi form đã ra khỏi màn hình (không hai ô hỏi cùng lúc)
export const HERO_ASK_ID = "hoi-tro-ly";

// Ô "Hỏi trợ lý" trong phần đầu trang chủ (style ở public/home.css, .mf-ask): mở khung chat của Medi ngay tại trang
// (HomeMedi) và gửi câu hỏi. Không có JavaScript thì form gửi GET bình thường: khung chat ở trang gói khám mở với
// câu hỏi điền sẵn (/packages?tro-ly=1&hoi=…). Tư vấn viên không có Medi: form cũng gửi GET, trang kia không mở chat.
export function HomeAskAssistant() {
  const { open, setOpen, send } = useAssistant();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const openedHere = useRef(false);

  // Khung chat mở từ ô này thì đóng xong con trỏ về lại ô (ô "Hỏi Medi" đang ẩn khi ô này còn trên màn hình)
  useEffect(() => {
    if (open || !openedHere.current) return;
    openedHere.current = false;
    inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (user?.role === "consultant") return;
    e.preventDefault();
    const form = e.currentTarget;
    const text = String(new FormData(form).get("hoi") ?? "").trim();
    if (!text) return;
    openedHere.current = true;
    setOpen(true);
    // Medi đang bận trả lời câu trước thì không nhận câu này: giữ chữ trong ô để khách gửi lại
    if (await send(text)) form.reset();
  }

  return (
    <form id={HERO_ASK_ID} className="mf-ask" action="/packages" method="get" onSubmit={onSubmit}>
      <input type="hidden" name="tro-ly" value="1" />
      <label className="sr-only" htmlFor="mf-ask-input">
        Hỏi trợ lý MediFlow
      </label>
      <input
        ref={inputRef}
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
