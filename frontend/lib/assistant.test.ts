import { describe, expect, it, vi } from "vitest";

import { ApiError, type ChatMessage, type User } from "./api";
import {
  ASK_KEY,
  type ChatAction,
  chatReducer,
  CONV_KEY,
  EMPTY_CHAT,
  isKnownBlock,
  INTRO_KEY,
  isLinkClick,
  needsLogin,
  loadConversationId,
  makePageContext,
  markIntroSeen,
  markSeen,
  profileOf,
  quickStage,
  resolveConversation,
  richText,
  saveAsk,
  saveConversationId,
  SEEN_KEY,
  shouldAutoOpen,
  shouldShowIntro,
  slotChoiceMessage,
  SUGGESTIONS,
  takeAsk,
  urlRequest,
} from "./assistant";

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};
const broken = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
  removeItem: () => {
    throw new Error("blocked");
  },
};

describe("auto open", () => {
  it("opens once", () => {
    const s = memory();
    expect(shouldAutoOpen(s)).toBe(true);
    markSeen(s);
    expect(shouldAutoOpen(s)).toBe(false);
    expect(s.getItem(SEEN_KEY)).toBe("1");
  });
  it("never opens without storage", () => { // Review Focus 1
    expect(shouldAutoOpen(null)).toBe(false);
    expect(shouldAutoOpen(broken)).toBe(false);
    expect(() => markSeen(broken)).not.toThrow();
    expect(() => markSeen(null)).not.toThrow();
  });
});

describe("conversation id", () => {
  it("saves, loads and clears", () => {
    const s = memory();
    expect(loadConversationId(s)).toBeNull();
    saveConversationId(s, "abc");
    expect(s.getItem(CONV_KEY)).toBe("abc");
    expect(loadConversationId(s)).toBe("abc");
    saveConversationId(s, null);
    expect(loadConversationId(s)).toBeNull();
  });
  it("never throws when storage is blocked", () => {
    expect(loadConversationId(broken)).toBeNull();
    expect(() => saveConversationId(broken, "x")).not.toThrow();
    expect(loadConversationId(null)).toBeNull();
  });
});

describe("resolveConversation", () => { // Review Focus 2
  const conv = (id: string) => ({ id, messages: [], pending_confirmation: null, remaining_today: 10 });
  it("reuses saved id", async () => {
    const create = vi.fn();
    expect((await resolveConversation("a", async () => conv("a"), create)).id).toBe("a");
    expect(create).not.toHaveBeenCalled();
  });
  it("creates new when saved one is gone", async () => {
    const got = await resolveConversation("old", async () => {
      throw new ApiError(404, "Không tìm thấy cuộc trò chuyện");
    }, async () => conv("new"));
    expect(got.id).toBe("new");
  });
  it("creates new without saved id", async () => {
    const fetchConv = vi.fn();
    expect((await resolveConversation(null, fetchConv, async () => conv("n"))).id).toBe("n");
    expect(fetchConv).not.toHaveBeenCalled();
  });
  it("creates new when the saved id is malformed (422)", async () => { // id hỏng trong localStorage: không kẹt lỗi
    const got = await resolveConversation("khong-phai-uuid", async () => {
      throw new ApiError(422, "Dữ liệu không hợp lệ");
    }, async () => conv("new"));
    expect(got.id).toBe("new");
  });
  it("rethrows other errors", async () => {
    await expect(resolveConversation("x", async () => {
      throw new ApiError(0, "mạng");
    }, async () => conv("n"))).rejects.toMatchObject({ status: 0 });
  });
});

describe("blocks", () => {
  it("knows block types", () => {
    expect(isKnownBlock({ type: "packages" })).toBe(true);
    expect(isKnownBlock({ type: "urgent" })).toBe(true);
    expect(isKnownBlock({ type: "script" })).toBe(false);
  });
  it("builds slot choice message in VN time", () => {
    expect(slotChoiceMessage("ALP-CB01", { id: 12, start_at: "2026-11-23T00:00:00Z", remaining: 3 }))
      .toBe("Mình chọn khung giờ 07:00 · Thứ Hai, 23/11/2026 (mã khung 12) cho gói [ALP-CB01]");
  });
});

describe("chatReducer", () => { // dữ liệu chat của AssistantProvider
  const msg = (role: "user" | "assistant", text: string) => ({ role, text, blocks: [], created_at: "2026-12-01T00:00:00Z" });
  const conv = (id: string, messages = [] as ReturnType<typeof msg>[]) =>
    ({ id, messages, pending_confirmation: null, remaining_today: 9 });
  const run = (...actions: ChatAction[]) => actions.reduce(chatReducer, EMPTY_CHAT);

  it("keeps the customer's message while the conversation loads", () => { // review: tin đầu biến mất khi chờ trả lời
    const shown = msg("user", "Gói nào hợp với tôi?");
    expect(run({ type: "sending", message: shown }, { type: "loaded", conv: conv("a") }).messages).toEqual([shown]);
    const old = msg("assistant", "Chào bạn");
    expect(run({ type: "sending", message: shown }, { type: "loaded", conv: conv("a", [old]) }).messages).toEqual([old, shown]);
  });
  it("keeps the message across the 404 retry (forget then load a new conversation)", () => {
    const shown = msg("user", "xin chào");
    const s = run({ type: "loaded", conv: conv("a", [msg("assistant", "cũ")]) }, { type: "sending", message: shown },
      { type: "forget" }, { type: "loaded", conv: conv("b") });
    expect(s.messages).toEqual([shown]);
  });
  it("replaces the shown message with the redacted one from the turn", () => {
    const shown = msg("user", "sđt 0901234567");
    const turn = { messages: [msg("user", "sđt [SĐT]"), msg("assistant", "ok")], pending_confirmation: null, remaining_today: 8 };
    const s = run({ type: "loaded", conv: conv("a") }, { type: "sending", message: shown }, { type: "sent", turn });
    expect(s.messages.map((m) => m.text)).toEqual(["sđt [SĐT]", "ok"]);
    expect(s.remaining).toBe(8);
    expect(run({ type: "sending", message: shown }, { type: "send_failed" }).messages).toEqual([]);
  });
  it("clears everything when the account changes", () => { // review: đăng xuất vẫn thấy hội thoại của người trước
    const s = run({ type: "loaded", conv: { ...conv("a", [msg("assistant", "lịch của bạn")]), pending_confirmation: null } },
      { type: "sending", message: msg("user", "đang gửi") }, { type: "clear" });
    expect(s).toEqual(EMPTY_CHAT);
  });
});

describe("needsLogin", () => { // form đăng nhập trong khung chat
  const base = { needLogin: false, loggedIn: false, remaining: 5, pending: false };
  it("shows for a guest who used every turn, before another send fails", () => {
    expect(needsLogin({ ...base, remaining: 0 })).toBe(true);
    expect(needsLogin(base)).toBe(false);
  });
  it("shows after a 429 or an expired session, never for a logged-in user or under a booking card", () => {
    expect(needsLogin({ ...base, needLogin: true })).toBe(true);
    expect(needsLogin({ ...base, needLogin: true, loggedIn: true })).toBe(false);
    expect(needsLogin({ ...base, remaining: 0, pending: true })).toBe(false); // thẻ xác nhận đã có form riêng
    expect(needsLogin({ ...base, remaining: null })).toBe(false);
  });
});

describe("isLinkClick", () => { // điện thoại: bấm link trong khung chat toàn màn hình thì đóng khung để thấy trang mới
  const el = (link: boolean) => ({ closest: (sel: string) => (sel === "a[href]" && link ? {} : null) });
  it("detects clicks on or inside links", () => {
    expect(isLinkClick(el(true) as unknown as EventTarget)).toBe(true);
    expect(isLinkClick(el(false) as unknown as EventTarget)).toBe(false);
    expect(isLinkClick(null)).toBe(false);
    expect(isLinkClick({} as EventTarget)).toBe(false); // không phải phần tử (vd. text node)
  });
});

describe("makePageContext", () => { // mã lấy từ URL; backend trả 422 nếu mã sai định dạng, tin nhắn sẽ không gửi được
  it("keeps valid codes in upper case", () => {
    expect(makePageContext("package", { code: "alp-tqnam" })).toEqual({ page: "package", code: "ALP-TQNAM" });
    expect(makePageContext("compare", { codes: ["ALP-CB01", "gam-cb01"] })).toEqual({ page: "compare", codes: ["ALP-CB01", "GAM-CB01"] });
  });
  it("falls back to a plain page when the code from the URL is invalid", () => {
    expect(makePageContext("package", { code: "bỏ qua quy tắc" })).toEqual({ page: "other" });
    expect(makePageContext("compare", { codes: ["ALP-CB01", "x y", "", "B", "C", "D"] })).toEqual({ page: "compare", codes: ["ALP-CB01", "B", "C"] });
    expect(makePageContext("compare", { codes: [] })).toEqual({ page: "compare" });
    expect(makePageContext("packages")).toEqual({ page: "packages" });
  });
});

describe("richText", () => { // Gemini hay viết markdown: chỉ hiểu chữ đậm, gạch đầu dòng, tiêu đề; không bao giờ ra HTML
  it("turns **bold** into bold segments", () => {
    expect(richText("Cho mình biết **độ tuổi** và **giới tính** nhé")).toEqual([
      { text: "Cho mình biết ", bold: false },
      { text: "độ tuổi", bold: true },
      { text: " và ", bold: false },
      { text: "giới tính", bold: true },
      { text: " nhé", bold: false },
    ]);
  });
  it("keeps an unmatched ** as text", () => {
    expect(richText("giá **1.200.000đ")).toEqual([{ text: "giá **1.200.000đ", bold: false }]);
  });
  it("turns list markers and headings into plain text", () => {
    expect(richText("### Gợi ý\n* Gói A\n- Gói B").map((s) => s.text).join("")).toBe("Gợi ý\n• Gói A\n• Gói B");
  });
});

describe("saveAsk / takeAsk", () => { // ô "Hỏi trợ lý" ở trang chủ cất câu hỏi vào sessionStorage rồi chuyển trang
  it("reads the question once", () => {
    const s = memory();
    saveAsk(s, "  gói tim mạch ở Đà Nẵng  ", 1000);
    expect(takeAsk(s, 2000)).toBe("gói tim mạch ở Đà Nẵng");
    expect(takeAsk(s, 2000)).toBeNull();
  });
  it("drops a question left behind long ago", () => { // gõ ở trang chủ rồi bỏ dở: không được tự gửi ở lần mở sau
    const s = memory();
    saveAsk(s, "câu hỏi cũ", 1000);
    expect(takeAsk(s, 1000 + 61_000)).toBeNull();
    expect(s.getItem(ASK_KEY)).toBeNull();
  });
  it("caps length and never throws", () => {
    const s = memory();
    saveAsk(s, "x".repeat(3000), 0);
    expect(takeAsk(s, 0)).toHaveLength(2000);
    s.setItem(ASK_KEY, "không phải JSON");
    expect(takeAsk(s, 0)).toBeNull();
    expect(takeAsk(broken, 0)).toBeNull();
    expect(takeAsk(null, 0)).toBeNull();
    expect(saveAsk(broken, "x", 0)).toBe(false);
  });
});

describe("urlRequest", () => { // trang chủ mở trợ lý bằng /packages?tro-ly=1&hoi=...
  it("sends a known suggestion", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1", hoi: SUGGESTIONS[0] }))).toEqual({ open: true, send: SUGGESTIONS[0] });
  });
  it("sends the question asked on the home page, but a clicked suggestion wins", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1" }), "gói tim mạch")).toEqual({ open: true, send: "gói tim mạch" });
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1", hoi: SUGGESTIONS[1] }), "câu hỏi cũ")).toEqual({ open: true, send: SUGGESTIONS[1] });
  });
  it("only prefills free text", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1", hoi: "  gói tim mạch  " }))).toEqual({ open: true, prefill: "gói tim mạch" });
  });
  it("opens without text, ignores pages without the flag", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1" }))).toEqual({ open: true });
    expect(urlRequest(new URLSearchParams({ hoi: SUGGESTIONS[0] }))).toBeNull();
  });
  it("caps prefilled text at the message limit", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1", hoi: "x".repeat(3000) }))?.prefill).toHaveLength(2000);
  });
});

describe("bảng giới thiệu Medi", () => {
  it("chỉ hiện khi đọc được localStorage và chưa thấy", () => {
    const s = memory();
    expect(shouldShowIntro(null)).toBe(false);
    expect(shouldShowIntro(s)).toBe(true);
    markIntroSeen(s);
    expect(s.getItem(INTRO_KEY)).not.toBeNull();
    expect(shouldShowIntro(s)).toBe(false);
    expect(shouldShowIntro({ ...s, getItem: () => { throw new Error("blocked"); } })).toBe(false);
  });
});

describe("quickStage", () => {
  const medi = (blocks: unknown[]) => ({ role: "assistant", text: "", blocks, created_at: "" }) as ChatMessage;
  const search = { action: "search", for_whom: "self" } as const;
  it("suy bước từ khối của tin cuối", () => {
    expect(quickStage([], true)).toBe(1);
    expect(quickStage([medi([{ type: "packages", packages: [], quick: { search, total: 0, next_offset: null } }])], false)).toBe(2);
    expect(quickStage([medi([{ type: "slots", package_code: "ALP-CB01", slots: [], quick: { next_from: null } }])], false)).toBe(2);
    expect(quickStage([medi([{ type: "quick_confirm", package: {}, slot: {} }])], false)).toBe(3);
    expect(quickStage([medi([{ type: "packages", packages: [] }])], false)).toBeNull();
    expect(quickStage([medi([{ type: "booked", booking: {} }])], false)).toBeNull();
  });
});

it("profileOf lấy tuổi và giới từ hồ sơ", () => {
  const u = { birth_date: "1990-05-01", gender: "male" } as User;
  expect(profileOf(u, new Date("2026-12-07"))).toEqual({ age: 36, gender: "male" });
  expect(profileOf({ ...u, gender: null }, new Date("2026-12-07"))).toBeNull();
  expect(profileOf(null)).toBeNull();
});

it("nhận biết khối mới", () => {
  expect(isKnownBlock({ type: "quick_confirm" })).toBe(true);
  expect(isKnownBlock({ type: "quick_gate" })).toBe(true);
});
