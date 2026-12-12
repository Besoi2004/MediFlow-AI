# Kế hoạch 9: đồng bộ giao diện theo mockup

> Làm theo thứ tự bằng superpowers:executing-plans. Đánh dấu `- [x]` khi xong.

**Mục tiêu:** trang app giống mockup đã duyệt, Medi trượt từ phải, trang chủ (kit giữ nguyên) có chuyển động khi cuộn.

**Spec:** `docs/superpowers/specs/2026-12-12-dong-bo-giao-dien-design.md`

## Ràng buộc chung

- Chữ hiển thị tiếng Việt. Không sửa `frontend/public/assets/`. Không thêm dependency.
- Chuyển động chỉ dùng `opacity` và `translate`/`transform`, có nhánh `prefers-reduced-motion`.
- Commit một dòng tiếng Việt, không dấu hiệu Claude.

## Điểm dễ hỏng cần soát

1. Khung chat mở bằng link `?tro-ly=1` hay "Đặt khám nhanh" vẫn nhận con trỏ ở ô nhập (initialFocus).
2. Đóng khung chat thì con trỏ về ô Hỏi Medi (finalFocus=false giữ nguyên).
3. Công tắc "chỉ khác nhau" khi mọi hạng mục giống nhau: hiện dòng báo, không để bảng trống.
4. Chip thành phố giữ `?city=` trên URL như ô chọn cũ.
5. Trang chủ trên Firefox (chưa có `view()`): nội dung vẫn hiện đủ.

---

### Task 1: Đầu trang, Bệnh viện, Chi tiết gói

- [x] `components/PageHeader.tsx`: h1 `text-3xl font-bold sm:text-4xl lg:text-[2.75rem]`, mô tả `sm:text-lg`.
- [x] `app/(app)/hospitals/_view.tsx`: `role="group" aria-label="Lọc theo thành phố"` với nút chip `aria-pressed`, giá trị `all` + `CITY_OPTIONS`.
- [x] `HospitalCard`: `rounded-3xl p-6 sm:p-7`, tiêu đề `text-xl`.
- [x] `app/(app)/packages/[code]/_view.tsx`: chip dưới tiêu đề, hạng mục dạng ô `bg-surface`, phần chuẩn bị đóng mở (`aria-expanded`, chevron xoay), aside `bg-ink text-white` với hai nút.
- [x] `npx vitest run`, `npm run lint`.

### Task 2: Lịch hẹn, So sánh, Đăng nhập, Tư vấn viên

- [x] `BookingCard`: ô ngày `bg-ink text-white` (đã hủy giữ `bg-muted`), phần chuẩn bị có `mf-open`, nút hủy `bg-danger-soft` dạng viên.
- [x] `CompareTable`: prop `diffOnly`; `compare/_view.tsx` thêm công tắc `role="switch"`. Test: bật công tắc thì hàng có đủ các gói biến mất; tất cả giống nhau thì hiện "Các gói có cùng hạng mục".
- [x] `AuthShell`: prop `mode: "login" | "register"`, thanh chuyển hai link có `aria-current`, vệt chọn `mf-pill-{mode}`; cột trái gradient.
- [x] `_alerts.tsx`: badge "Cấp cứu" thêm `mf-pulse`.
- [x] `npx vitest run`, `npm run lint`.

### Task 3: Medi

- [x] `AssistantWidget`: `DialogContent` máy tính đặt `top-4 right-4 bottom-4`, rộng `min(440px, 100vw-32px)`, lớp `medi-slide` (vào: trượt từ phải; ra: trượt ra).
- [x] `MessageList`: mỗi `li` có `mf-msg`. Ba chấm "Medi đang trả lời" dùng `mf-dot`.
- [x] `globals.css`: keyframes `medi-slide`, `medi-slide-out`, `mf-msg`, `mf-dot`, `mf-pulse`, `mf-open`, `mf-pill-*`; thêm vào khối reduced-motion.
- [x] `npm run medi-css`, `npx vitest run`.

### Task 4: Trang chủ, kiểm tra, commit

- [x] `public/home.css`: `@keyframes home-reveal` (opacity + `translate`), áp cho `.section-head` và `.grid > *` của `#pricing, #ung-dung, #benh-vien, #so-sanh, #faq` và `.closing`, trong `@supports (animation-timeline: view())`, `prefers-reduced-motion: no-preference`, `html:not([data-motion="off"])`.
- [x] `npm run build`; xem trên trình duyệt: trang chủ, bệnh viện, chi tiết gói, so sánh, đăng nhập, khung chat; điện thoại 375px.
- [x] Sửa bảng trạng thái trong `CLAUDE.md`, `/graphify --update`, commit.
