import { describe, expect, it, vi } from "vitest";

import { ApiError } from "./api";
import {
  ASK_KEY,
  CONV_KEY,
  isKnownBlock,
  loadConversationId,
  makePageContext,
  markSeen,
  resolveConversation,
  richText,
  saveConversationId,
  SEEN_KEY,
  shouldAutoOpen,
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

describe("takeAsk", () => { // ô "Hỏi trợ lý" ở trang chủ cất câu hỏi vào sessionStorage rồi chuyển trang
  it("reads the question once", () => {
    const s = memory();
    s.setItem(ASK_KEY, "  gói tim mạch ở Đà Nẵng  ");
    expect(takeAsk(s)).toBe("gói tim mạch ở Đà Nẵng");
    expect(takeAsk(s)).toBeNull();
  });
  it("caps length and never throws", () => {
    const s = memory();
    s.setItem(ASK_KEY, "x".repeat(3000));
    expect(takeAsk(s)).toHaveLength(2000);
    expect(takeAsk(broken)).toBeNull();
    expect(takeAsk(null)).toBeNull();
  });
});

describe("urlRequest", () => { // trang chủ mở trợ lý bằng /packages?tro-ly=1&hoi=...
  it("sends a known suggestion", () => {
    expect(urlRequest(new URLSearchParams({ "tro-ly": "1", hoi: SUGGESTIONS[0] }))).toEqual({ open: true, send: SUGGESTIONS[0] });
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
