"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { api, ApiError, type ChatMessage, type Conversation, type PageContext, type PendingBooking, type QuickCommand, type Turn } from "@/lib/api";
import {
  chatReducer,
  EMPTY_CHAT,
  loadConversationId,
  markIntroSeen,
  resolveConversation,
  safeStorage,
  saveConversationId,
} from "@/lib/assistant";

type Assistant = {
  open: boolean;
  setOpen(open: boolean): void;
  quickOpen: boolean; // đang hiện form bước 1 của Đặt khám nhanh
  startQuick(): void;
  closeQuick(): void;
  conversation: Conversation | null;
  messages: ChatMessage[];
  pending: PendingBooking | null;
  remaining: number | null; // lượt còn lại hôm nay; null khi chưa biết
  busy: boolean; // đang chờ trợ lý: khóa nút gửi, Xác nhận, Hủy
  error: string | null;
  notice: string | null; // thông báo nhẹ, không phải lỗi (vd. lịch đã được xác nhận trước đó)
  needLogin: boolean; // hết lượt khách (429) hoặc xác nhận khi chưa đăng nhập (401): hiện form đăng nhập trong khung
  pageContext: PageContext;
  setPageContext: React.Dispatch<React.SetStateAction<PageContext>>;
  ensureConversation(): Promise<Conversation>;
  send(text: string): Promise<boolean>; // true khi gửi xong, để ô nhập chỉ xóa chữ lúc đó
  confirm(approved: boolean): Promise<void>;
  runQuick(cmd: QuickCommand): Promise<void>; // lệnh từ nút bấm: không qua Gemini, không trừ lượt chat
  newConversation(): void;
  reloadAfterLogin(): Promise<void>;
  clearError(): void;
};

const AssistantContext = createContext<Assistant | null>(null);

const errorOf = (e: unknown) => (e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra"));

// Kết quả về muộn của tài khoản cũ (đăng xuất, đổi tài khoản giữa chừng) thì bỏ, không hiện cho người sau.
class Stale extends Error {}

const EXPIRED = "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại";

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading, refresh } = useAuth();
  const [open, setOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [chat, dispatch] = useReducer(chatReducer, EMPTY_CHAT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [pageContext, setPageContext] = useState<PageContext>({ page: "other" });

  // ref chặn bấm hai lần ngay lập tức: state busy chỉ cập nhật ở lần render sau (Review Focus 3)
  const busyRef = useRef(false);
  const convRef = useRef<Conversation | null>(null);
  const loadingRef = useRef<Promise<Conversation> | null>(null);
  const epochRef = useRef(0); // tăng khi đổi tài khoản hoặc bắt đầu hội thoại mới: kết quả cũ về muộn bị bỏ
  const expiredRef = useRef(false); // đang xóa chat vì hết phiên: giữ lời nhắc đăng nhập lại

  const apply = useCallback((conv: Conversation) => {
    convRef.current = conv;
    saveConversationId(safeStorage(), conv.id);
    dispatch({ type: "loaded", conv });
  }, []);

  const load = useCallback((savedId: string | null) => {
    // Mở panel và gửi tin cùng lúc chỉ tạo một hội thoại
    const epoch = epochRef.current;
    loadingRef.current ??= resolveConversation(
      savedId,
      (id) => api<Conversation>(`/conversations/${id}`),
      () => api<Conversation>("/conversations", { method: "POST" }),
    )
      .then((conv) => {
        if (epoch !== epochRef.current) throw new Stale();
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
    dispatch({ type: "forget" });
  }, []);

  const report = useCallback((e: unknown) => {
    if (!(e instanceof Stale)) setError(errorOf(e).message);
  }, []);

  // Mở khung chat bằng cách nào cũng tính là đã thấy bảng giới thiệu: không hiện lại lần sau.
  useEffect(() => {
    if (open) markIntroSeen(safeStorage());
  }, [open]);

  // Mở panel: hiện lại lịch sử nếu đã có hội thoại; chưa có thì chỉ hiện lời chào, chưa tạo gì trên máy chủ.
  useEffect(() => {
    if (!open || convRef.current || !loadConversationId(safeStorage())) return;
    load(loadConversationId(safeStorage())).catch(report);
  }, [open, load, report]);

  // Đổi tài khoản. Khách → đăng nhập: hội thoại khách đã chuyển sang tài khoản, tải lại. Đăng xuất hoặc đổi tài khoản:
  // xóa sạch ngay (máy dùng chung không được thấy hội thoại của người trước), bỏ mọi kết quả đang về muộn.
  const userId = authLoading ? undefined : (user?.id ?? null);
  const lastUser = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (userId === undefined) return;
    const before = lastUser.current;
    lastUser.current = userId;
    if (before === undefined || before === userId) return;
    if (before !== null) {
      epochRef.current += 1;
      loadingRef.current = null;
      convRef.current = null;
      saveConversationId(safeStorage(), null);
      dispatch({ type: "clear" });
      setQuickOpen(false); // form bước 1 của người trước không được nằm lại
      const expired = expiredRef.current;
      expiredRef.current = false;
      setNeedLogin(expired);
      setError(expired ? EXPIRED : null);
      setNotice(null);
      return;
    }
    // Giữ hội thoại hiện tại trong lúc tải lại (cùng id): bấm Xác nhận lúc này vẫn chạy, không bị bỏ qua im lặng
    if (convRef.current) load(convRef.current.id).catch(report);
  }, [userId, load, report]);

  // Phiên đăng nhập hết hạn (JWT hết hạn, máy chủ coi như khách): tải lại người dùng; effect ở trên xóa chat
  // và giữ lời nhắc đăng nhập lại.
  const expire = useCallback(async () => {
    expiredRef.current = true;
    await refresh();
    setNeedLogin(true);
    setError(EXPIRED);
  }, [refresh]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    const epoch = epochRef.current;
    // hiện ngay, giữ qua mọi lần tải hội thoại; thay bằng bản đã che thông tin cá nhân khi có trả lời
    dispatch({ type: "sending", message: { role: "user", text, blocks: [], created_at: new Date().toISOString() } });
    const post = (conv: Conversation) =>
      api<Turn>(`/conversations/${conv.id}/messages`, { method: "POST", json: { text, page_context: pageContext } });
    try {
      let turn: Turn;
      try {
        turn = await post(await ensureConversation());
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 404)) throw e;
        // Đang đăng nhập mà hội thoại "không tìm thấy": có thể phiên đã hết hạn (máy chủ coi là khách). Hỏi lại
        // trước, để không âm thầm chuyển khách sang một hội thoại khách mới và mất lịch sử.
        if (user && !(await api("/auth/me").then(() => true, (err) => !(err instanceof ApiError && err.status === 401)))) {
          await expire();
          return false;
        }
        forget(); // hội thoại vừa mất thật (DB reset, đổi tài khoản ở tab khác): tạo mới rồi gửi lại một lần
        turn = await post(await load(null));
      }
      if (epoch !== epochRef.current) throw new Stale();
      dispatch({ type: "sent", turn });
      setNeedLogin(false);
      setQuickOpen(false); // khách gõ tin thường thay vì điền bước 1: form bước 1 không nằm lại
      return true;
    } catch (e) {
      if (e instanceof Stale) return false; // đã đổi tài khoản: chat của người trước đã bị xóa
      const err = errorOf(e);
      dispatch({ type: "send_failed" });
      setError(err.fieldErrors.text ?? err.message);
      if (err.status === 429 && !user) setNeedLogin(true);
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [pageContext, ensureConversation, forget, load, user, expire]);

  const confirm = useCallback(async (approved: boolean) => {
    const conv = convRef.current;
    if (!conv || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    const epoch = epochRef.current;
    try {
      const turn = await api<Turn>(`/conversations/${conv.id}/confirm`, { method: "POST", json: { approved } });
      if (epoch === epochRef.current) dispatch({ type: "confirmed", turn });
    } catch (e) {
      if (epoch !== epochRef.current) return;
      const err = errorOf(e);
      if (err.status === 409) {
        // không còn lịch chờ (đã xác nhận ở tab khác, bấm hai lần): báo nhẹ, không phải lỗi
        dispatch({ type: "no_pending" });
        setNotice(err.message);
      } else if (err.status === 401) {
        await expire(); // thẻ xác nhận chỉ hiện nút khi đã đăng nhập: 401 nghĩa là phiên vừa hết hạn
      } else {
        setError(err.message);
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [expire]);

  const startQuick = useCallback(() => {
    setOpen(true);
    setQuickOpen(true);
    setError(null);
    setNotice(null);
  }, []);

  const closeQuick = useCallback(() => setQuickOpen(false), []);

  const runQuick = useCallback(async (cmd: QuickCommand) => {
    if (busyRef.current) return; // bấm đúp "Xác nhận đặt lịch": chỉ một lệnh đi (Review Focus 1)
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    const epoch = epochRef.current;
    const post = (conv: Conversation) => api<Turn>(`/conversations/${conv.id}/quick`, { method: "POST", json: cmd });
    try {
      let turn: Turn;
      try {
        turn = await post(await ensureConversation());
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 404)) throw e;
        // như send: đang đăng nhập mà "không tìm thấy" thì hỏi lại phiên trước khi tạo hội thoại mới
        if (user && !(await api("/auth/me").then(() => true, (err) => !(err instanceof ApiError && err.status === 401)))) {
          await expire();
          return;
        }
        forget(); // hội thoại cũ không còn thuộc về khách (Review Focus 4): tạo mới, chạy lại đúng một lần
        turn = await post(await load(null));
      }
      if (epoch !== epochRef.current) throw new Stale();
      dispatch({ type: "sent", turn });
      setNeedLogin(false);
      // Lệnh nào xong cũng đóng bước 1: tìm gói từ form, hay bấm nút của tin cũ trong lúc form còn mở
      setQuickOpen(false);
    } catch (e) {
      if (e instanceof Stale || epoch !== epochRef.current) return;
      const err = errorOf(e);
      if (err.status === 401) await expire();
      else setError(err.message);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [ensureConversation, forget, load, user, expire]);

  const newConversation = useCallback(() => {
    if (busyRef.current) return;
    epochRef.current += 1; // lịch sử cũ đang tải dở về sau thì bỏ, không hiện lại hội thoại cũ
    loadingRef.current = null;
    forget();
    setQuickOpen(false);
    setError(null);
    setNotice(null);
    setNeedLogin(false);
  }, [forget]);

  const reloadAfterLogin = useCallback(async () => {
    setNeedLogin(false);
    setError(null);
    const id = convRef.current?.id ?? loadConversationId(safeStorage());
    if (!id) return; // chưa có hội thoại: không có gì để tải lại
    await load(id).catch(report); // giữ hội thoại cũ (cùng id) tới khi tải xong
  }, [load, report]);

  const clearError = useCallback(() => {
    setError(null);
    setNotice(null);
  }, []);

  const { conversation, messages, pending, remaining } = chat;
  const value = useMemo(
    () => ({
      open, setOpen, quickOpen, startQuick, closeQuick, conversation, messages, pending, remaining, busy, error, notice, needLogin, pageContext, setPageContext,
      ensureConversation, send, confirm, runQuick, newConversation, reloadAfterLogin, clearError,
    }),
    [open, quickOpen, startQuick, closeQuick, runQuick, conversation, messages, pending, remaining, busy, error, notice, needLogin, pageContext, ensureConversation, send,
      confirm, newConversation, reloadAfterLogin, clearError],
  );
  return <AssistantContext value={value}>{children}</AssistantContext>;
}

export function useAssistant(): Assistant {
  const a = useContext(AssistantContext);
  if (!a) throw new Error("useAssistant phải nằm trong AssistantProvider");
  return a;
}
