"use client";

import { SendHorizontal } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { MediAvatar } from "@/components/assistant/MediAvatar";
import { useMediaQuery } from "@/components/assistant/useMediaQuery";
import { ASK_COLLAPSE_IDLE_MS, ASK_HINT_MS, ASK_HINTS, MAX_MESSAGE_LENGTH, MOBILE_QUERY, REDUCED_MOTION_QUERY } from "@/lib/assistant";
import { cn } from "@/lib/utils";

// Gần đầu trang (chưa quá chừng này) thì ô luôn mở rộng
const COLLAPSE_AFTER_PX = 120;

// Ô "Hỏi Medi" cố định giữa đáy mọi trang app (ẩn khi khung chat đang mở). Máy tính: gõ câu hỏi rồi Enter, hoặc bấm
// "Đặt khám nhanh". Điện thoại: cả ô là một nút mở khung chat toàn màn hình.
// onTypingChange: báo khi khách bắt đầu/thôi gõ (con trỏ trong ô hoặc ô có chữ), để bảng giới thiệu không chen ngang.
// hidden: ẩn hẳn (display: none, không Tab tới được) nhưng giữ chữ đang gõ; hiện lại thì trồi lên như lúc vào trang.
// Trang chủ ẩn ô khi ô "Hỏi trợ lý" ở đầu trang còn trên màn hình.
// fallbackFocus: phần tử nhận con trỏ khi đóng khung chat lúc ô đang ẩn (ô ẩn không nhận được con trỏ).
export function AskMediBar({ onTypingChange, hidden = false, fallbackFocus }: {
  onTypingChange?(typing: boolean): void;
  hidden?: boolean;
  fallbackFocus?(): HTMLElement | null;
} = {}) {
  const { open, setOpen, send, startQuick } = useAssistant();
  const mobile = useMediaQuery(MOBILE_QUERY);
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [hint, setHint] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const mainRef = useRef<HTMLInputElement & HTMLButtonElement>(null);
  const busyTyping = focused || draft !== "";

  useEffect(() => {
    onTypingChange?.(busyTyping);
  }, [busyTyping, onTypingChange]);

  // Chữ gợi ý xoay vòng; đứng yên khi khách chọn giảm chuyển động, đang gõ, hoặc con trỏ đang ở trong ô
  useEffect(() => {
    if (reduced || busyTyping) return;
    const t = setInterval(() => setHint((h) => (h + 1) % ASK_HINTS.length), ASK_HINT_MS);
    return () => clearInterval(t);
  }, [reduced, busyTyping]);

  // Cuộn (lên hay xuống) thì mở rộng; đứng yên ASK_COLLAPSE_IDLE_MS ở dưới đầu trang thì thu thành nút tròn, để khỏi
  // che nội dung đang đọc. Đang gõ hoặc đang rê chuột trên ô thì không thu.
  useEffect(() => {
    if (busyTyping || hovered) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      clearTimeout(timer);
      if (window.scrollY > COLLAPSE_AFTER_PX) timer = setTimeout(() => setCollapsed(true), ASK_COLLAPSE_IDLE_MS);
    };
    const onScroll = () => {
      setCollapsed(false);
      settle();
    };
    settle();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [busyTyping, hovered]);

  // Đóng khung chat thì trả con trỏ về ô (nút đã mở khung không còn trên trang lúc khung mở); ô đang ẩn thì về
  // fallbackFocus, để con trỏ không rơi xuống body. Effect event: đọc hidden mới nhất mà không chạy lại theo nó.
  const restoreFocus = useEffectEvent(() => {
    (hidden ? fallbackFocus?.() : mainRef.current)?.focus({ preventScroll: true });
  });
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) restoreFocus();
    wasOpen.current = open;
  }, [open]);

  if (open) return null;

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setOpen(true);
    // Gửi không được (hết lượt, Medi bận, mất mạng) thì giữ câu hỏi để khách gửi lại
    if (await send(text)) setDraft("");
  };

  return (
    <div hidden={hidden} className="medi-rise fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      {/* Một viên duy nhất co giãn chiều rộng (canh giữa: mở ra từ giữa sang hai bên). Nội dung bên trong rộng cố định nên
          được lộ dần chứ không bị bóp méo. overflow-clip chừa 4px để vòng sáng khi có con trỏ không bị cắt. */}
      <div
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={cn(
          "medi-ask flex justify-center overflow-clip rounded-full p-[2px] shadow-lift [overflow-clip-margin:4px] transition-[width] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none",
          collapsed ? "w-14" : "w-[min(560px,calc(100vw-32px))]",
        )}
      >
        {collapsed ? (
          <button
            ref={mainRef}
            type="button"
            aria-label="Mở Medi"
            onClick={() => setOpen(true)}
            className="medi-unfold grid size-13 shrink-0 place-items-center rounded-full bg-card focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <MediAvatar size={36} animated={false} className="medi-breath" />
          </button>
        ) : (
          <div className="medi-unfold w-[min(556px,calc(100vw-36px))] shrink-0">
            {mobile ? (
              <button
                ref={mainRef}
                type="button"
                onClick={() => setOpen(true)}
                className="flex w-full items-center gap-2.5 rounded-full bg-card p-1.5 pr-4 text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <MediAvatar size={32} animated={false} className="medi-breath" />
                <span className="text-[15px] text-muted-foreground">Hỏi Medi…</span>
              </button>
            ) : (
              <form
                onSubmit={ask}
                className="flex items-center gap-2 rounded-full bg-card p-1.5 focus-within:ring-3 focus-within:ring-ring/40"
              >
                <MediAvatar size={36} animated={false} className="medi-breath" />
                <input
                  ref={mainRef}
                  type="text"
                  aria-label="Hỏi Medi"
                  value={draft}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder={ASK_HINTS[hint]}
                  onChange={(e) => setDraft(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-ink outline-none placeholder:text-muted-foreground"
                />
                {draft.trim() && (
                  <button
                    type="submit"
                    aria-label="Gửi"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-action transition-colors hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <SendHorizontal aria-hidden="true" className="size-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={startQuick}
                  className="shrink-0 rounded-full bg-action px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-action-hover focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  Đặt khám nhanh
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
