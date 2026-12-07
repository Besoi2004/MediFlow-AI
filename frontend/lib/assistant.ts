// Logic của trợ lý không phụ thuộc React, test được bằng Vitest.
import {
  type AgeGroup,
  ApiError,
  type Booking,
  type ChatMessage,
  type ChecklistItem,
  type CompareData,
  type Conversation,
  type Gender,
  type Hospital,
  type PageContext,
  type PendingBooking,
  type PackageDetail,
  type PackageSummary,
  type QuickCity,
  type QuickPurpose,
  type QuickRetry,
  type QuickSearch,
  type Slot,
  type Turn,
  type User,
} from "./api";
import { formatDateTimeVN } from "./format";

export const SEEN_KEY = "mediflow.assistant_seen";
export const CONV_KEY = "mediflow.conversation_id";
export const AUTO_OPEN_DELAY_MS = 2000;
export const MOBILE_QUERY = "(max-width: 639px)";
export const MAX_MESSAGE_LENGTH = 2000; // khớp MessageIn của backend

// Viết sẵn, không gọi API (spec mục 10).
export const WELCOME =
  "Xin chào! Mình là trợ lý MediFlow. Mình giúp bạn chọn gói khám hợp tuổi và nhu cầu, so sánh gói, đặt lịch và hướng dẫn chuẩn bị trước khám.";
export const SUGGESTIONS = ["Gói nào hợp với tôi?", "So sánh gói tổng quát", "Cần chuẩn bị gì trước khám?"];

export type KVStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// localStorage có thể bị chặn (ẩn danh, chính sách trình duyệt): thử ghi rồi xóa một khóa, lỗi thì không dùng.
// kind "session": sessionStorage, chỉ sống trong tab này (câu hỏi gửi từ trang chủ).
export function safeStorage(kind: "local" | "session" = "local"): KVStore | null {
  try {
    const s = kind === "session" ? window.sessionStorage : window.localStorage;
    const probe = "mediflow.probe";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

// Không đọc được thì coi như đã thấy: không tự mở (Review Focus 1).
export function shouldAutoOpen(s: KVStore | null): boolean {
  if (!s) return false;
  try {
    return s.getItem(SEEN_KEY) !== "1";
  } catch {
    return false;
  }
}

export function markSeen(s: KVStore | null): void {
  try {
    s?.setItem(SEEN_KEY, "1");
  } catch {
    // bị chặn: lần sau không đọc được nên cũng không tự mở
  }
}

export function loadConversationId(s: KVStore | null): string | null {
  try {
    return s?.getItem(CONV_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveConversationId(s: KVStore | null, id: string | null): void {
  try {
    if (id) s?.setItem(CONV_KEY, id);
    else s?.removeItem(CONV_KEY);
  } catch {
    // bị chặn: hội thoại chỉ sống đến khi tải lại trang
  }
}

// Khối giao diện trong tin của trợ lý: artifact của các tool (backend app/agent/tools.py) và khối code tự gắn.
export type Block =
  | { type: "packages"; packages: PackageSummary[]; quick?: { search: QuickSearch; total: number; next_offset: number | null } }
  | { type: "hospitals"; hospitals: Hospital[] }
  | { type: "package_details"; packages: PackageDetail[] }
  | { type: "compare"; data: CompareData }
  | { type: "slots"; package_code: string; slots: Slot[]; quick?: { next_from: string | null } }
  | { type: "checklist"; package_code: string; items: ChecklistItem[] }
  | { type: "sources"; items: { source: string; title: string }[] }
  | { type: "booked"; booking: Booking }
  | { type: "error"; message: string }
  | { type: "urgent"; message: string }
  | { type: "see_doctor"; message: string }
  | { type: "disclaimer"; text: string }
  | { type: "quick_confirm"; package: PackageSummary; slot: Slot }
  | { type: "quick_gate"; retry: QuickRetry | null };

const BLOCK_TYPES = new Set<string>([
  "packages", "hospitals", "package_details", "compare", "slots", "checklist", "sources", "booked", "error", "urgent",
  "see_doctor", "disclaimer", "quick_confirm", "quick_gate",
]);

export function isKnownBlock(b: { type: string }): b is Block {
  return BLOCK_TYPES.has(b.type);
}

// Dữ liệu chat của AssistantProvider. optimistic: tin khách vừa gõ, hiện ngay trong lúc chờ trả lời; mọi lần tải lại
// hội thoại (tạo mới, 404 rồi tạo lại) đều giữ nó ở cuối, tới khi lượt trả về bản đã che thông tin cá nhân.
export type ChatState = {
  conversation: Conversation | null;
  messages: ChatMessage[];
  pending: PendingBooking | null;
  remaining: number | null;
  optimistic: ChatMessage | null;
};

export type ChatAction =
  | { type: "loaded"; conv: Conversation }
  | { type: "forget" } // bỏ hội thoại hiện tại (tạo mới, hoặc 404 rồi gửi lại), giữ tin đang gửi
  | { type: "clear" } // đổi tài khoản: xóa sạch, không để lại gì của người trước
  | { type: "sending"; message: ChatMessage }
  | { type: "sent"; turn: Turn }
  | { type: "send_failed" }
  | { type: "confirmed"; turn: Turn }
  | { type: "no_pending" };

export const EMPTY_CHAT: ChatState = { conversation: null, messages: [], pending: null, remaining: null, optimistic: null };

const withOptimistic = (messages: ChatMessage[], s: ChatState) => (s.optimistic ? [...messages, s.optimistic] : messages);

export function chatReducer(s: ChatState, a: ChatAction): ChatState {
  switch (a.type) {
    case "loaded":
      return { ...s, conversation: a.conv, messages: withOptimistic(a.conv.messages, s), pending: a.conv.pending_confirmation,
        remaining: a.conv.remaining_today };
    case "forget":
      return { ...EMPTY_CHAT, optimistic: s.optimistic, messages: withOptimistic([], s) };
    case "clear":
      return EMPTY_CHAT;
    case "sending":
      return { ...s, optimistic: a.message, messages: [...s.messages, a.message] };
    case "sent":
      return { ...s, optimistic: null, messages: [...s.messages.filter((m) => m !== s.optimistic), ...a.turn.messages],
        pending: a.turn.pending_confirmation, remaining: a.turn.remaining_today };
    case "send_failed":
      return { ...s, optimistic: null, messages: s.messages.filter((m) => m !== s.optimistic) };
    case "confirmed":
      return { ...s, messages: [...s.messages, ...a.turn.messages], pending: a.turn.pending_confirmation,
        remaining: a.turn.remaining_today };
    case "no_pending":
      return { ...s, pending: null };
  }
}

// Cú bấm rơi vào (hoặc bên trong) một link: trên điện thoại khung chat phủ cả màn hình, phải đóng để thấy trang mới.
export function isLinkClick(target: EventTarget | null): boolean {
  const el = target as { closest?: (selector: string) => unknown } | null;
  return typeof el?.closest === "function" && el.closest("a[href]") !== null;
}

// Ngữ cảnh trang gửi kèm tin nhắn. Mã lấy từ URL nên phải đúng định dạng mã (backend trả 422 với mã lạ, vì ngữ cảnh
// được chèn vào prompt); mã sai thì coi như trang thường.
const CODE_RE = /^[A-Za-z0-9-]{1,20}$/;

export function makePageContext(page: PageContext["page"], opts: { code?: string; codes?: string[] } = {}): PageContext {
  if (opts.code !== undefined) return CODE_RE.test(opts.code) ? { page, code: opts.code.toUpperCase() } : { page: "other" };
  if (opts.codes !== undefined) {
    const codes = opts.codes.filter((c) => CODE_RE.test(c)).map((c) => c.toUpperCase()).slice(0, 3);
    return codes.length ? { page, codes } : { page };
  }
  return { page };
}

// Gemini hay viết markdown. Chỉ hiểu chữ đậm (**…**), gạch đầu dòng và tiêu đề; trả về đoạn chữ để render bằng
// phần tử React (không bao giờ dùng HTML từ chữ của trợ lý).
export type TextSegment = { text: string; bold: boolean };

export function richText(text: string): TextSegment[] {
  const plain = text
    .replace(/^(\s*)#{1,6}\s+/gm, "$1") // "### Gợi ý" → "Gợi ý"
    .replace(/^(\s*)[*-]\s+/gm, "$1• "); // "* Gói A" → "• Gói A"
  const parts = plain.split("**");
  if (parts.length % 2 === 0) parts.splice(-2, 2, `${parts.at(-2)}**${parts.at(-1)}`); // "**" lẻ: giữ nguyên chữ
  return parts.map((t, i) => ({ text: t, bold: i % 2 === 1 })).filter((s) => s.text !== "");
}

// Khách bấm một giờ trong khối "slots": gửi lại cho trợ lý kèm mã khung để nó gọi create_booking đúng khung.
export function slotChoiceMessage(packageCode: string, slot: Slot): string {
  return `Mình chọn khung giờ ${formatDateTimeVN(slot.start_at)} (mã khung ${slot.id}) cho gói [${packageCode}]`;
}

// Hội thoại đã lưu không dùng được nữa thì âm thầm tạo mới (Review Focus 2): 404 (của người khác, DB vừa reset)
// hoặc 422 (id trong localStorage bị hỏng, không phải UUID).
export async function resolveConversation(
  savedId: string | null,
  fetchConv: (id: string) => Promise<Conversation>,
  createConv: () => Promise<Conversation>,
): Promise<Conversation> {
  if (!savedId) return createConv();
  try {
    return await fetchConv(savedId);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 422)) return createConv();
    throw e;
  }
}

// Form đăng nhập trong khung chat: sau 429 hoặc hết phiên (needLogin), hoặc khách vừa dùng hết lượt (remaining 0)
// để khỏi phải gửi thêm một tin thất bại. Không hiện cho người đã đăng nhập, và không chồng lên thẻ xác nhận
// (thẻ đó có form riêng).
export function needsLogin(s: { needLogin: boolean; loggedIn: boolean; remaining: number | null; pending: boolean }): boolean {
  return !s.loggedIn && !s.pending && (s.needLogin || s.remaining === 0);
}

// Ô "Hỏi trợ lý" ở trang chủ cất câu hỏi vào sessionStorage rồi mở /packages?tro-ly=1: câu hỏi không nằm trên URL
// (lịch sử, nhật ký máy chủ), và trang lạ không ghi được vào đây. Đọc một lần rồi xóa; câu cất quá 1 phút
// (gõ rồi bỏ dở) thì bỏ, không tự gửi ở lần mở trợ lý sau.
export const ASK_KEY = "mediflow.assistant_ask";
export const ASK_PAGE = "/packages?tro-ly=1";
const ASK_MAX_AGE_MS = 60_000;

export function saveAsk(s: KVStore | null, text: string, now: number): boolean {
  try {
    if (!s) return false;
    s.setItem(ASK_KEY, JSON.stringify({ text, at: now }));
    return true;
  } catch {
    return false;
  }
}

export function takeAsk(s: KVStore | null, now: number): string | null {
  try {
    const raw = s?.getItem(ASK_KEY);
    s?.removeItem(ASK_KEY);
    if (!raw) return null;
    const { text, at } = JSON.parse(raw) as { text?: unknown; at?: unknown };
    if (typeof text !== "string" || typeof at !== "number" || now - at > ASK_MAX_AGE_MS) return null;
    return text.trim().slice(0, MAX_MESSAGE_LENGTH) || null;
  } catch {
    return null;
  }
}

// Trang chủ (bộ kit, không có khung chat) mở trợ lý bằng link /packages?tro-ly=1&hoi=...
// Chỉ tự gửi câu gợi ý viết sẵn hoặc câu vừa gõ ở trang chủ (asked, từ sessionStorage); câu khác trên URL chỉ điền
// sẵn, để link từ trang lạ không gửi được tin thay khách. Câu gợi ý khách vừa bấm thắng câu hỏi cất từ trước.
export type UrlRequest = { open: true; send?: string; prefill?: string };

export function urlRequest(params: URLSearchParams, asked: string | null = null): UrlRequest | null {
  if (params.get("tro-ly") !== "1") return null;
  const text = (params.get("hoi") ?? "").trim().slice(0, MAX_MESSAGE_LENGTH);
  if (SUGGESTIONS.includes(text)) return { open: true, send: text };
  if (asked) return { open: true, send: asked };
  return text ? { open: true, prefill: text } : { open: true };
}

// Bảng giới thiệu Medi: hiện một lần cho khách mới. Không đọc được localStorage thì không hiện (không hiện lặp lại).
export const INTRO_KEY = "mediflow.medi_intro_seen";
export const INTRO_DELAY_MS = 1500;

export function shouldShowIntro(s: KVStore | null): boolean {
  if (!s) return false;
  try {
    return s.getItem(INTRO_KEY) === null;
  } catch {
    return false;
  }
}

export function markIntroSeen(s: KVStore | null): void {
  try {
    s?.setItem(INTRO_KEY, "1");
  } catch {
    // bị chặn: lần sau không đọc được nên cũng không hiện lại
  }
}

// Câu chữ cố định của Medi.
export const MEDI_WELCOME =
  "Chào bạn, Medi đây! Mình giúp bạn tìm gói khám hợp với mình, so sánh gói và giữ chỗ luôn. Bấm \"Đặt khám nhanh\" là xong trong 3 bước nè 😊";
export const MEDI_SUGGESTIONS = ["Gói nào hợp với tôi?", "So sánh gói tổng quát", "Cần chuẩn bị gì trước khám?"];
export const ASK_HINTS = [
  "Hỏi Medi: gói nào hợp với tôi?",
  "Đặt khám tổng quát cho bố mẹ",
  "Cần nhịn ăn trước khi lấy máu không?",
  "So sánh gói tim mạch",
];
export const ASK_HINT_MS = 3000;
export const QUICK_FIRST_QUESTION = "Tuyệt quá! Trước tiên, bạn đặt khám cho mình hay cho người thân nè?";
export const QUICK_STEPS = ["1. Nhu cầu", "2. Gói và giờ", "3. Xác nhận"];
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export const AGE_GROUPS: { value: AgeGroup; label: string }[] = [
  { value: "18-29", label: "18–29" },
  { value: "30-39", label: "30–39" },
  { value: "40-59", label: "40–59" },
  { value: "60+", label: "60+" },
];
export const QUICK_PURPOSES: { value: QuickPurpose | null; label: string }[] = [
  { value: "tong-quat", label: "Tổng quát" },
  { value: "tim-mach", label: "Tim mạch" },
  { value: "ung-thu", label: "Tầm soát ung thư" },
  { value: "cao-tuoi", label: "Người cao tuổi" },
  { value: "tien-hon-nhan", label: "Tiền hôn nhân" },
  { value: null, label: "Chưa rõ" },
];
export const QUICK_CITIES: { value: QuickCity | null; label: string }[] = [
  { value: "Hà Nội", label: "Hà Nội" },
  { value: "TP. Hồ Chí Minh", label: "TP. Hồ Chí Minh" },
  { value: "Đà Nẵng", label: "Đà Nẵng" },
  { value: null, label: "Đâu cũng được" },
];

// Tuổi và giới từ hồ sơ để bỏ qua câu hỏi tương ứng; thiếu một trong hai thì không dùng.
export function profileOf(user: User | null, today = new Date()): { age: number; gender: Gender } | null {
  if (!user?.birth_date || !user.gender) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(user.birth_date);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < mo || (today.getMonth() + 1 === mo && today.getDate() < d)) age -= 1;
  return age >= 0 ? { age, gender: user.gender } : null;
}

// Bước của luồng đặt khám nhanh (1 nhu cầu, 2 gói và giờ, 3 xác nhận), suy từ khối của tin Medi cuối.
export function quickStage(messages: ChatMessage[], quickOpen: boolean): 1 | 2 | 3 | null {
  if (quickOpen) return 1;
  const last = [...messages].reverse().find((m) => m.role === "assistant");
  const blocks = last?.blocks ?? [];
  if (blocks.some((b) => b.type === "quick_confirm")) return 3;
  if (blocks.some((b) => (b.type === "packages" || b.type === "slots") && b.quick)) return 2;
  return null;
}
