"use client";

import { Bot, MessageCircle, SendHorizontal, SquarePen, X } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { BookingConfirm } from "@/components/assistant/BookingConfirm";
import { InlineLogin } from "@/components/assistant/InlineLogin";
import { MessageList } from "@/components/assistant/MessageList";
import { QuickStart } from "@/components/assistant/QuickStart";
import { WelcomeMessage } from "@/components/assistant/WelcomeMessage";
import { useAuth } from "@/components/auth/AuthProvider";
import { SlowServerHint } from "@/components/SlowServerHint";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  AUTO_OPEN_DELAY_MS,
  isLinkClick,
  markSeen,
  MAX_MESSAGE_LENGTH,
  MOBILE_QUERY,
  needsLogin,
  safeStorage,
  shouldAutoOpen,
  takeAsk,
  urlRequest,
  WELCOME,
} from "@/lib/assistant";
import { cn } from "@/lib/utils";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// Nút trợ lý nổi ở góc phải dưới mọi trang app. Màn hình rộng: panel 380×560px. Màn hình hẹp: Sheet toàn màn hình,
// và lần đầu vào web chỉ hiện bong bóng lời chào cạnh nút.
export function AssistantWidget() {
  const { open, setOpen, send } = useAssistant();
  const mobile = useMediaQuery(MOBILE_QUERY);
  const [bubble, setBubble] = useState(false);
  const [draft, setDraft] = useState("");
  // Khách tự bấm mở thì đặt con trỏ vào ô nhập; tự mở lần đầu thì không (khỏi bật bàn phím, khỏi giật focus)
  const [focusInput, setFocusInput] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  // Trang chủ mở trợ lý bằng /packages?tro-ly=1 (kèm câu hỏi đã cất, hoặc ?hoi=). Trả true khi đã mở theo link.
  // Effect event: đọc send mới nhất (send đổi theo ngữ cảnh trang) mà effect mount không phải chạy lại.
  const openFromLink = useEffectEvent(() => {
    const url = new URL(window.location.href);
    if (!urlRequest(url.searchParams)) return false;
    const req = urlRequest(url.searchParams, takeAsk(safeStorage("session"), Date.now()))!;
    url.searchParams.delete("tro-ly");
    url.searchParams.delete("hoi");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    markSeen(safeStorage());
    setOpen(true);
    if (req.send) send(req.send);
    else if (req.prefill) setDraft(req.prefill);
    return true;
  });

  // Không mở theo link thì tự mở lần đầu vào web (điện thoại: chỉ bong bóng lời chào).
  // Chạy trong hẹn giờ sau khi gắn vào trang: URL và localStorage không có lúc render phía máy chủ.
  useEffect(() => {
    let auto: ReturnType<typeof setTimeout> | undefined;
    const start = setTimeout(() => {
      if (openFromLink() || !shouldAutoOpen(safeStorage())) return;
      auto = setTimeout(() => {
        if (window.matchMedia(MOBILE_QUERY).matches) setBubble(true);
        else setOpen(true);
      }, AUTO_OPEN_DELAY_MS);
    }, 0);
    return () => {
      clearTimeout(start);
      clearTimeout(auto);
    };
  }, [setOpen]);

  const close = useCallback(() => {
    markSeen(safeStorage());
    returnFocus.current = open;
    setBubble(false);
    setOpen(false);
  }, [open, setOpen]);

  // Đóng panel thì trả focus về nút trợ lý (nút bị ẩn lúc panel mở trên màn hình rộng)
  useEffect(() => {
    if (open || !returnFocus.current) return;
    returnFocus.current = false;
    fabRef.current?.focus();
  }, [open]);

  const openPanel = () => {
    setBubble(false);
    setFocusInput(true);
    setOpen(true);
  };

  const panel = <ChatPanel onClose={close} draft={draft} setDraft={setDraft} autoFocus={focusInput} />;

  return (
    <>
      {!(open && !mobile) && (
        <div className="fixed right-[var(--fab-offset)] bottom-[var(--fab-offset)] z-40 flex items-end gap-3">
          {bubble && (
            <div className="relative w-64 rounded-3xl rounded-br-lg border bg-card p-4 pr-10 text-sm leading-relaxed text-ink shadow-pop">
              <button type="button" onClick={openPanel} className="text-left">
                {WELCOME.split(". ")[0]}. Bấm để hỏi mình nhé.
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Đóng lời chào"
                className="absolute top-2 right-2 grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          )}
          <button
            ref={fabRef}
            type="button"
            onClick={openPanel}
            aria-label="Mở trợ lý MediFlow"
            className="grid size-[var(--fab-size)] shrink-0 cursor-pointer place-items-center rounded-full bg-action text-white shadow-pop transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-action-hover focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <MessageCircle aria-hidden="true" className="size-6" />
          </button>
        </div>
      )}

      {mobile ? (
        <Sheet open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
          {/* data-[side=bottom]: cùng biến thể với h-auto mặc định của Sheet thì mới thắng được nó */}
          <SheetContent side="bottom" showCloseButton={false} className="gap-0 rounded-none border-t-0 p-0 data-[side=bottom]:h-dvh">
            <SheetTitle className="sr-only">Trợ lý MediFlow</SheetTitle>
            <SheetDescription className="sr-only">Trò chuyện với trợ lý để chọn và đặt gói khám</SheetDescription>
            {/* khung phủ cả màn hình: bấm link (thẻ gói, bệnh viện, so sánh) thì đóng khung để thấy trang vừa mở */}
            <div className="flex min-h-0 flex-1 flex-col" onClickCapture={(e) => isLinkClick(e.target) && close()}>
              {panel}
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        open && (
          <section
            aria-label="Trợ lý MediFlow"
            onKeyDown={(e) => e.key === "Escape" && close()}
            className="fixed right-[var(--fab-offset)] bottom-[var(--fab-offset)] z-40 flex h-[min(560px,calc(100dvh-2*var(--fab-offset)))] w-[380px] max-w-[calc(100vw-2*var(--fab-offset))] flex-col overflow-hidden rounded-3xl border bg-background shadow-pop"
          >
            {panel}
          </section>
        )
      )}
    </>
  );
}

function ChatPanel({ onClose, draft, setDraft, autoFocus }: {
  onClose(): void;
  draft: string;
  setDraft(v: string): void;
  autoFocus: boolean;
}) {
  const { messages, send, busy, error, notice, remaining, newConversation, pending, needLogin,
    runQuick, startQuick, quickOpen } = useAssistant();
  const { user } = useAuth();
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Form đăng nhập trong khung: hết lượt khách, 429, hoặc hết phiên (thẻ xác nhận đã có form riêng)
  const outOfTurns = !user && remaining === 0;
  const loginNeeded = needsLogin({ needLogin, loggedIn: !!user, remaining, pending: !!pending });
  const loginTitle = error ?? (outOfTurns
    ? "Bạn đã dùng hết lượt hôm nay khi chưa đăng nhập. Đăng nhập để trò chuyện tiếp"
    : "Đăng nhập để trò chuyện tiếp");

  // Tin mới, thẻ xác nhận hoặc đang chờ trả lời thì cuộn xuống cuối
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, busy, pending]);

  async function submit(text: string) {
    if (await send(text)) setDraft("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b bg-card px-4 py-3">
        <span className="mf-icon size-9 rounded-xl">
          <Bot aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-ink">Trợ lý MediFlow</h2>
          <p className="truncate text-xs text-muted-foreground">Dữ liệu mô phỏng, đừng nhập thông tin sức khỏe thật</p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={newConversation} disabled={busy} aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới">
          <SquarePen aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Đóng trợ lý" title="Đóng">
          <X aria-hidden="true" />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
        {messages.length === 0 && !quickOpen ? (
          <WelcomeMessage onPick={submit} onQuick={startQuick} disabled={busy} />
        ) : (
          <MessageList messages={messages} busy={busy} onQuick={runQuick} onRestart={startQuick} loggedIn={!!user} />
        )}
        {quickOpen && (
          <div className="mt-4">
            <QuickStart user={user} busy={busy} onSubmit={runQuick} />
          </div>
        )}
        {pending && (
          <div className="mt-4">
            <BookingConfirm pending={pending} />
          </div>
        )}
        {loginNeeded && (
          <div className="mt-4">
            <InlineLogin title={loginTitle} />
          </div>
        )}
        {busy && (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <span aria-hidden="true" className="flex gap-1">
              <span className="size-1.5 animate-pulse rounded-full bg-brand" />
              <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:150ms]" />
              <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:300ms]" />
            </span>
            Trợ lý đang trả lời…
          </p>
        )}
        <SlowServerHint active={busy} className="mt-1 text-xs text-muted-foreground" />
        <div ref={endRef} />
      </div>

      <form
        className="grid gap-2 border-t bg-card px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
      >
        {error && !loginNeeded && (
          <p role="alert" className="rounded-2xl bg-danger-soft px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-2xl bg-muted px-3 py-2 text-sm text-muted-foreground">
            {notice}
          </p>
        )}
        <div className="flex items-end gap-2">
          <label htmlFor="assistant-input" className="sr-only">
            Tin nhắn cho trợ lý
          </label>
          <textarea
            id="assistant-input"
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={outOfTurns}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(draft);
              }
            }}
            placeholder={outOfTurns ? "Đăng nhập để hỏi tiếp" : "Hỏi về gói khám, đặt lịch…"}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-3xl border border-input bg-background px-4 py-2.5 text-base text-ink [field-sizing:content] placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none disabled:opacity-60"
          />
          <Button type="submit" size="icon" disabled={busy || outOfTurns || !draft.trim()} aria-label="Gửi">
            <SendHorizontal aria-hidden="true" />
          </Button>
        </div>
        {!user && remaining !== null && (
          <p className={cn("px-2 text-xs", remaining <= 2 ? "text-warning" : "text-muted-foreground")}>
            Còn {remaining} lượt hôm nay khi chưa đăng nhập
          </p>
        )}
      </form>
    </div>
  );
}
