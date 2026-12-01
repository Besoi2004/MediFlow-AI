// Chữ dùng chung trên giao diện.

// Đúng nguyên văn output_guard.DISCLAIMER ở backend.
export const DISCLAIMER = "Thông tin chỉ mang tính tham khảo, vui lòng tham vấn bác sĩ để cá nhân hóa tầm soát.";

export const TAG_LABEL: Record<string, string> = {
  "tong-quat": "Tổng quát",
  "tim-mach": "Tim mạch",
  "ung-thu": "Tầm soát ung thư",
  "cao-tuoi": "Người cao tuổi",
  "tien-hon-nhan": "Tiền hôn nhân",
  "doanh-nghiep": "Doanh nghiệp",
};

export const CITY_OPTIONS = ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng"];

export const GENDER_LABEL: Record<string, string> = { male: "Nam", female: "Nữ" };

export const CATEGORY_LABEL: Record<string, string> = {
  kham: "Khám lâm sàng",
  "xet-nghiem": "Xét nghiệm",
  "chan-doan-hinh-anh": "Chẩn đoán hình ảnh",
  "tham-do-chuc-nang": "Thăm dò chức năng",
};

// Nhóm hạng mục theo loại, giữ thứ tự xuất hiện.
export function byCategory<T extends { category: string }>(rows: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const r of rows) groups.set(r.category, [...(groups.get(r.category) ?? []), r]);
  return [...groups];
}

// Tên luật cờ đỏ (backend app/safety/red_flags.yaml) cho trang tư vấn viên
export const RULE_LABEL: Record<string, string> = {
  dau_nguc: "Đau ngực",
  kho_tho: "Khó thở",
  dot_quy: "Dấu hiệu đột quỵ",
  ngat: "Ngất",
  co_giat: "Co giật",
  xuat_huyet: "Chảy máu, nôn hoặc ho ra máu",
  sot_cung_co: "Sốt cao kèm cứng cổ",
  tu_tu: "Ý định tự tử",
  thai_ra_mau: "Có thai kèm ra máu",
  dau_bung_du_doi: "Đau bụng dữ dội",
  dau_keo_dai: "Đau kéo dài nhiều ngày",
  sot_keo_dai: "Sốt kéo dài",
  sut_can: "Sụt cân không rõ lý do",
  khoi_u: "Khối u sờ thấy",
  ho_keo_dai: "Ho kéo dài",
};
