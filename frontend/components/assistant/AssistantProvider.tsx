"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { api, ApiError, type ChatMessage, type Conversation, type PageContext, type PendingBooking, type Turn } from "@/lib/api";
import { loadConversationId, markSeen, resolveConversation, safeStorage, saveConversationId } from "@/lib/assistant";

type Assistant = {
  open: boolean;
  setOpen(open: boolean): void;
  conversation: Conversation | null;
  messages: ChatMessage[];
  pending: PendingBooking | null;
  remaining: number | null; // lượt còn lại hôm nay; null khi chưa biết
  busy: boolean; // đang chờ trợ lý: khóa nút gửi, Xác nhận, Hủy
  error: string | null;
  needLogin: boolean; // hết lượt khách (429) hoặc xác nhận khi chưa đăng nhập (401): hiện form đăng nhập trong khung
  pageContext: PageContext;
  setPageContext: React.Dispatch<React.SetStateAction<PageContext>>;
  ensureConversation(): Promise<Conversation>;
  send(text: string): Promise<boolean>; // true khi gửi xong, để ô nhập chỉ xóa chữ lúc đó
  confirm(approved: boolean): Promise<void>;
  newConversation(): void;
  reloadAfterLogin(): Promise<void>;
  clearError(): void;
};

const AssistantContext = createContext<Assistant | null>(null);

const errorOf = (e: unknown) => (e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra"));

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<PendingBooking | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [pageContext, setPageContext] = useState<PageContext>({ page: "other" });

  // ref chặn bấm hai lần ngay lập tức: state busy chỉ cập nhật ở lần render sau (Review Focus 3)
  const busyRef = useRef(false);
  const convRef = useRef<Conversation | null>(null);
  const loadingRef = useRef<Promise<Conversation> | null>(null);

  const apply = useCallback((conv: Conversation) => {
    convRef.current = conv;
    saveConversationId(safeStorage(), conv.id);
    setConversation(conv);
    setMessages(conv.messages);
    setPending(conv.pending_confirmation);
    setRemaining(conv.remaining_today);
  }, []);

  const load = useCallback((savedId: string | null) => {
    // Mở panel và gửi tin cùng lúc chỉ tạo một hội thoại
    loadingRef.current ??= resolveConversation(
      savedId,
      (id) => api<Conversation>(`/conversations/${id}`),
      () => api<Conversation>("/conversations", { method: "POST" }),
    )
      .then((conv) => {
        apply(conv);
        return conv;
      })
      .finally(() => {
        loadingRef.current = null;
      });
    return loadingRef.current;
  }, [apply]);

  const ensureConversation = useCallback(async () => convRef.current ?? load(loadConversationId(safeStorage())), [load]);

  const forget = useCallback(() => {
    convRef.current = null;
    saveConversationId(safeStorage(), null);
    setConversation(null);
    setMessages([]);
    setPending(null);
    setRemaining(null);
  }, []);

  // Mở panel: hiện lại lịch sử nếu đã có hội thoại; chưa có thì chỉ hiện lời chào, chưa tạo gì trên máy chủ.
  useEffect(() => {
    if (!open || convRef.current || !loadConversationId(safeStorage())) return;
    load(loadConversationId(safeStorage())).catch((e) => setError(errorOf(e).message));
  }, [open, load]);

  // Đổi tài khoản (đăng nhập thì hội thoại khách đã chuyển sang tài khoản; đăng xuất thì hội thoại không còn đọc được):
  // tải lại theo id đã lưu, 404 thì tạo mới.
  const userId = authLoading ? undefined : (user?.id ?? null);
  const lastUser = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (userId === undefined) return;
    const before = lastUser.current;
    lastUser.current = userId;
    if (before === undefined || before === userId || !convRef.current) return;
    const id = convRef.current.id;
    convRef.current = null;
    load(id).catch((e) => setError(errorOf(e).message));
  }, [userId, load]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    markSeen(safeStorage());
    const shown: ChatMessage = { role: "user", text, blocks: [], created_at: new Date().toISOString() };
    setMessages((m) => [...m, shown]); // hiện ngay, thay bằng bản đã che thông tin cá nhân khi có trả lời
    const post = async (conv: Conversation) =>
      api<Turn>(`/conversations/${conv.id}/messages`, { method: "POST", json: { text, page_context: pageContext } });
    try {
      let turn: Turn;
      try {
        turn = await post(await ensureConversation());
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 404)) throw e;
        forget(); // hội thoại vừa mất (DB reset, đổi tài khoản ở tab khác): tạo mới rồi gửi lại một lần
        setMessages([shown]);
        turn = await post(await load(null));
      }
      setMessages((m) => [...m.filter((x) => x !== shown), ...turn.messages]);
      setPending(turn.pending_confirmation);
      setRemaining(turn.remaining_today);
      setNeedLogin(false);
      return true;
    } catch (e) {
      const err = errorOf(e);
      setMessages((m) => m.filter((x) => x !== shown));
      setError(err.fieldErrors.text ?? err.message);
      if (err.status === 429 && !user) setNeedLogin(true);
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [pageContext, ensureConversation, forget, load, user]);

  const confirm = useCallback(async (approved: boolean) => {
    const conv = convRef.current;
    if (!conv || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const turn = await api<Turn>(`/conversations/${conv.id}/confirm`, { method: "POST", json: { approved } });
      setMessages((m) => [...m, ...turn.messages]);
      setPending(turn.pending_confirmation);
      setRemaining(turn.remaining_today);
    } catch (e) {
      const err = errorOf(e);
      setError(err.message);
      if (err.status === 409) setPending(null); // không còn lịch chờ (đã xác nhận ở tab khác, hoặc bấm hai lần)
      if (err.status === 401) setNeedLogin(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  const newConversation = useCallback(() => {
    if (busyRef.current) return;
    forget();
    setError(null);
    setNeedLogin(false);
  }, [forget]);

  const reloadAfterLogin = useCallback(async () => {
    setNeedLogin(false);
    setError(null);
    const id = convRef.current?.id ?? loadConversationId(safeStorage());
    convRef.current = null;
    if (!id) return; // chưa có hội thoại: không có gì để tải lại
    try {
      await load(id);
    } catch (e) {
      setError(errorOf(e).message);
    }
  }, [load]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      open, setOpen, conversation, messages, pending, remaining, busy, error, needLogin, pageContext, setPageContext,
      ensureConversation, send, confirm, newConversation, reloadAfterLogin, clearError,
    }),
    [open, conversation, messages, pending, remaining, busy, error, needLogin, pageContext, ensureConversation, send,
      confirm, newConversation, reloadAfterLogin, clearError],
  );
  return <AssistantContext value={value}>{children}</AssistantContext>;
}

export function useAssistant(): Assistant {
  const a = useContext(AssistantContext);
  if (!a) throw new Error("useAssistant phải nằm trong AssistantProvider");
  return a;
}
