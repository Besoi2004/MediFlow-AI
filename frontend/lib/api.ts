import type { Block } from "./assistant";

// Mọi request tới backend đi qua api(): /api/* được Next rewrites sang FastAPI, cùng origin nên cookie đi kèm.

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const UNREACHABLE = "Không kết nối được máy chủ, vui lòng thử lại";

export async function api<T>(
  path: string,
  opts: { method?: string; json?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const hasJson = opts.json !== undefined;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: opts.method ?? "GET",
      headers: hasJson ? { "Content-Type": "application/json" } : undefined,
      body: hasJson ? JSON.stringify(opts.json) : undefined,
      signal: opts.signal,
    });
  } catch (e) {
    if (opts.signal?.aborted) throw e; // component đã rời trang, không phải lỗi mạng
    throw new ApiError(0, UNREACHABLE);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch((e) => {
    if (opts.signal?.aborted) throw e; // bị hủy giữa lúc đọc body: báo hủy như lúc fetch, không trả null
    if (!(e instanceof SyntaxError)) throw new ApiError(0, UNREACHABLE); // mất kết nối giữa lúc đọc body
    return null; // không phải JSON
  });
  if (!res.ok) {
    const errors: { field: string; message: string }[] = body?.errors ?? [];
    // Backend tắt thì rewrites của Next trả 500 dạng chữ, không phải lỗi mạng
    const fallback = res.status >= 500 && body === null ? UNREACHABLE : "Có lỗi xảy ra";
    const detail = typeof body?.detail === "string" ? body.detail : fallback;
    throw new ApiError(res.status, detail, Object.fromEntries(errors.map((e) => [e.field, e.message])));
  }
  if (body === null) throw new ApiError(res.status, "Có lỗi xảy ra"); // 2xx không phải JSON (không API nào trả null)
  return body as T;
}

// Kiểu dữ liệu khớp schema backend (backend/app/schemas.py). Ngày giờ là chuỗi ISO.
export type Gender = "male" | "female";

export type User = {
  id: number;
  email: string;
  full_name: string;
  role: "customer" | "consultant";
  birth_date: string | null;
  gender: Gender | null;
  phone: string | null;
};

export type Hospital = { code: string; name: string; city: string; address: string; phone: string; description: string };

export type PackageSummary = {
  code: string;
  name: string;
  hospital_code: string;
  hospital_name: string;
  city: string;
  price_vnd: number;
  gender_scope: "any" | Gender;
  age_min: number;
  age_max: number | null;
  tags: string[];
};

export type HospitalDetail = Hospital & { packages: PackageSummary[] };

export type PackageItem = { code: string; name: string; category: string; prep_instruction: string; fasting_hours: number };

export type PackageDetail = PackageSummary & { description: string; items: PackageItem[] };

export type CompareData = {
  packages: PackageSummary[];
  rows: { item_code: string; item_name: string; category: string; included: boolean[] }[];
};

export type Slot = { id: number; start_at: string; remaining: number };

export type Booking = {
  id: number;
  status: "booked" | "cancelled";
  channel: "web" | "assistant";
  package_code: string;
  package_name: string;
  hospital_code: string;
  hospital_name: string;
  start_at: string;
  price_snapshot_vnd: number;
  created_at: string;
};

export type ConsultantBooking = Booking & { customer_name: string; customer_phone: string | null; customer_email: string };

export type ChecklistItem = { text: string; items: string[] };

// ---- Trợ lý AI (backend Kế hoạch 4: app/schemas.py MessageOut, TurnOut, ConversationOut, AlertOut) ----

export type PageContext = {
  page: "home" | "hospitals" | "hospital" | "packages" | "package" | "compare" | "bookings" | "other";
  code?: string;
  codes?: string[];
};

// Lệnh đặt khám nhanh (POST /quick): giá trị nằm trong danh sách cố định, khớp backend.
export type AgeGroup = "18-29" | "30-39" | "40-59" | "60+";
export type QuickPurpose = "tong-quat" | "tim-mach" | "ung-thu" | "cao-tuoi" | "tien-hon-nhan";
export type QuickCity = "Hà Nội" | "TP. Hồ Chí Minh" | "Đà Nẵng";
export type QuickSearch = {
  action: "search";
  for_whom: "self" | "other";
  age_group?: AgeGroup | null;
  gender?: Gender | null;
  purpose?: QuickPurpose | null;
  city?: QuickCity | null;
  offset?: number;
};
export type QuickRetry =
  | QuickSearch
  | { action: "slots"; package_code: string; date_from?: string | null }
  | { action: "pick_slot"; package_code: string; slot_id: number }
  | { action: "book"; package_code: string; slot_id: number };
export type QuickCommand = QuickRetry | { action: "clear_emergency"; retry?: QuickRetry | null };

export type ChatMessage = { role: "user" | "assistant"; text: string; blocks: Block[]; created_at: string };

// Thẻ xác nhận đặt lịch: payload interrupt() của tool create_booking, mọi giá trị lấy từ DB.
export type PendingBooking = {
  type: "confirm_booking";
  package_code: string;
  package_name: string;
  hospital_name: string;
  slot_id: number;
  start_at: string;
  price_vnd: number;
  login_required: boolean;
};

export type Turn = { messages: ChatMessage[]; pending_confirmation: PendingBooking | null; remaining_today: number };

export type Conversation = Turn & { id: string };

export type AlertItem = {
  id: number;
  created_at: string;
  severity: "emergency" | "see_doctor";
  rule_id: string;
  matched_text: string;
  status: "open" | "resolved";
  conversation_id: string;
  customer_name: string | null;
  customer_phone: string | null;
};
