"use client";

import { SendHorizontal, SquarePen, X } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

import { AskMediBar } from "@/components/assistant/AskMediBar";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { BookingConfirm } from "@/components/assistant/BookingConfirm";
import { InlineLogin } from "@/components/assistant/InlineLogin";
import { MediAvatar } from "@/components/assistant/MediAvatar";
import { MediIntro } from "@/components/assistant/MediIntro";
import { MessageList } from "@/components/assistant/MessageList";
import { QuickProgress } from "@/components/assistant/QuickProgress";
import { QuickStart } from "@/components/assistant/QuickStart";
import { useMediaQuery } from "@/components/assistant/useMediaQuery";
import { WelcomeMessage } from "@/components/assistant/WelcomeMessage";
import { useAuth } from "@/components/auth/AuthProvider";
import { SlowServerHint } from "@/components/SlowServerHint";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  INTRO_DELAY_MS,
  isLinkClick,
  markIntroSeen,
  MAX_MESSAGE_LENGTH,
  MOBILE_QUERY,
  needsLogin,
  quickStage,
  safeStorage,
  shouldShowIntro,
  urlRequest,
} from "@/lib/assistant";
import { cn } from "@/lib/utils";

// Medi trên mọi trang app: ô "Hỏi Medi" giữa đáy, bảng giới thiệu cho khách mới, và khung chat. Màn hình rộng: khung
// giữa màn hình trên nền mờ. Màn hình hẹp: Sheet toàn màn hình. Tư vấn viên không có Medi.
// askBarHidden: ẩn ô "Hỏi Medi" (trang chủ, khi ô "Hỏi trợ lý" ở đầu trang còn trên màn hình).
// askBarFallbackFocus: phần tử nhận con trỏ khi đóng khung chat lúc ô "Hỏi Medi" đang ẩn (trang chủ: ô "Hỏi trợ lý").
export function AssistantWidget({ askBarHidden = false, askBarFallbackFocus }: {
  askBarHidden?: boolean;
  askBarFallbackFocus?(): HTMLElement | null;
} = {}) {
  const { open, setOpen, send, startQuick } = useAssistant();
  const { user } = useAuth();
  const mobile = useMediaQuery(MOBILE_QUERY);
  const [intro, setIntro] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const consultant = user?.role === "consultant";
  // Khách đang gõ ở ô Hỏi Medi (con trỏ trong ô hoặc ô có chữ): bảng giới thiệu không bật lên giật con trỏ
  const typingRef = useRef(false);
  const onTypingChange = useCallback((typing: boolean) => {
    typingRef.current = typing;
  }, []);

  // Link mở trợ lý: /packages?tro-ly=1 (kèm ?hoi=). Trả true khi đã mở theo link.
  // Effect event: đọc send mới nhất (send đổi theo ngữ cảnh trang) mà effect mount không phải chạy lại.
  const openFromLink = useEffectEvent(() => {
    const url = new URL(window.location.href);
    const req = urlRequest(url.searchParams);
    if (!req) return false;
    url.searchParams.delete("tro-ly");
    url.searchParams.delete("hoi");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    // Tư vấn viên không có Medi: không mở, không gửi tin ngầm (chỉ chặn được khi đã biết tài khoản)
    if (consultant) return true;
    setOpen(true);
    if (req.send) send(req.send);
    else if (req.prefill) setDraft(req.prefill);
    return true;
  });

  // Bảng giới thiệu chỉ cho khách chưa thấy lần nào, và không chen ngang khi khung chat đã mở hoặc khách đang gõ
  // (lần này bỏ qua, không đặt cờ: lần vào sau vẫn hiện)
  const offerIntro = useEffectEvent(() => {
    if (!open && !consultant && !typingRef.current && shouldShowIntro(safeStorage())) setIntro(true);
  });

  // Chạy trong hẹn giờ sau khi gắn vào trang: URL và localStorage không có lúc render phía máy chủ. Không chờ
  // /api/auth/me: hóa ra là tư vấn viên thì widget trả null, bảng biến mất mà không đặt cờ.
  useEffect(() => {
    let later: ReturnType<typeof setTimeout> | undefined;
    const start = setTimeout(() => {
      if (!openFromLink()) later = setTimeout(() => offerIntro(), INTRO_DELAY_MS);
    }, 0);
    return () => {
      clearTimeout(start);
      clearTimeout(later);
    };
  }, []);

  // Khung chat đã mở (đã tính là thấy) hoặc hóa ra là tư vấn viên: bỏ hẳn bảng giới thiệu, không để nó hiện lại
  // khi đóng khung hay đăng xuất. Chỉnh state ngay lúc render (cách React khuyên thay cho effect).
  if (intro && (open || consultant)) setIntro(false);
  if (consultant) return null;

  const skipIntro = () => {
    markIntroSeen(safeStorage());
    setIntro(false);
  };
  const continueIntro = () => {
    skipIntro();
    startQuick();
  };
  const close = () => setOpen(false);

  // Bấm link trong khung (thẻ gói, bệnh viện, so sánh) thì đóng khung để thấy trang vừa mở
  const panel = (Title: TitleLike, Description: TitleLike) => (
    <div className="flex min-h-0 flex-1 flex-col" onClickCapture={(e) => isLinkClick(e.target) && close()}>
      <ChatPanel onClose={close} draft={draft} setDraft={setDraft} inputRef={inputRef} Title={Title} Description={Description} />
    </div>
  );

  return (
    <>
      <AskMediBar onTypingChange={onTypingChange} hidden={askBarHidden} fallbackFocus={askBarFallbackFocus} />
      <MediIntro open={intro && !open} onSkip={skipIntro} onContinue={continueIntro} />
      {mobile ? (
        <Sheet open={open} onOpenChange={setOpen}>
          {/* data-[side=bottom]: cùng biến thể với h-auto mặc định của Sheet thì mới thắng được nó */}
          <SheetContent side="bottom" showCloseButton={false} finalFocus={false} className="gap-0 rounded-none border-t-0 p-0 data-[side=bottom]:h-dvh">
            {panel(SheetTitle, SheetDescription)}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          {/* finalFocus false: ô Hỏi Medi (hoặc askBarFallbackFocus khi ô đang ẩn) tự nhận lại con trỏ khi khung đóng */}
          <DialogContent
            showCloseButton={false}
            initialFocus={inputRef}
            finalFocus={false}
            overlayClassName="supports-backdrop-filter:backdrop-blur-[4px]"
            className="medi-slide top-4 right-4 bottom-4 left-auto flex h-auto w-[min(440px,calc(100vw-32px))] max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-3xl bg-background p-0 sm:max-w-none"
          >
            {panel(DialogTitle, DialogDescription)}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

type TitleLike = React.ComponentType<{ className?: string; children?: React.ReactNode }>;

function ChatPanel({ onClose, draft, setDraft, inputRef, Title, Description }: {
  onClose(): void;
  draft: string;
  setDraft(v: string): void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  Title: TitleLike; // tiêu đề của hộp thoại đang chứa khung (Dialog hoặc Sheet), để trình đọc màn hình đọc tên khung
  Description: TitleLike;
}) {
  const { messages, send, busy, error, notice, remaining, newConversation, pending, needLogin,
    runQuick, startQuick, quickOpen } = useAssistant();
  const { user } = useAuth();
  const endRef = useRef<HTMLDivElement>(null);
  const stage = quickStage(messages, quickOpen);

  // Form đăng nhập trong khung: hết lượt khách, 429, hoặc hết phiên. Không hiện khi đã có form riêng: thẻ xác nhận
  // của trợ lý (pending), hoặc thẻ xác nhận đặt khám nhanh ở tin Medi cuối (bước 3).
  const outOfTurns = !user && remaining === 0;
  const confirmCardLogin = !user && quickStage(messages, false) === 3;
  const loginNeeded = needsLogin({ needLogin, loggedIn: !!user, remaining, pending: !!pending || confirmCardLogin });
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
        <MediAvatar size={36} />
        <div className="min-w-0 flex-1">
          <Title className="pr-0 font-sans text-base leading-snug font-semibold text-ink">Medi</Title>
          <Description className="truncate text-xs text-muted-foreground">Trợ lý đặt khám · dữ liệu mô phỏng</Description>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={newConversation} disabled={busy} aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới">
          <SquarePen aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Đóng khung chat" title="Đóng">
          <X aria-hidden="true" />
        </Button>
      </header>
      {stage !== null && (
        <div className="border-b bg-card px-4 py-2">
          <QuickProgress stage={stage} />
        </div>
      )}

      {/* relative: phần tử absolute ẩn bên trong (chú thích sr-only, input ẩn của Select) cuộn theo vùng này,
          không tràn ra khung cố định làm cả khung cuộn lệch khỏi đầu khung */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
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
              <span className="mf-dot size-1.5 rounded-full bg-brand" />
              <span className="mf-dot size-1.5 rounded-full bg-brand [animation-delay:150ms]" />
              <span className="mf-dot size-1.5 rounded-full bg-brand [animation-delay:300ms]" />
            </span>
            Medi đang trả lời…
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
            Tin nhắn cho Medi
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
            placeholder={outOfTurns ? "Đăng nhập để hỏi tiếp" : "Gõ câu hỏi cho Medi…"}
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
