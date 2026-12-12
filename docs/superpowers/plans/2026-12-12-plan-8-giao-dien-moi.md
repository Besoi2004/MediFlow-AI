# Giao diện mới và chuyển động mượt – Kế hoạch 8

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Áp mockup đã duyệt vào các trang app: font mới, token chuyển động, hiệu ứng vào trang, rê chuột, bấm, thanh so sánh, chọn giờ.

**Architecture:** Toàn bộ chuyển động là CSS trong `frontend/app/globals.css` (token + 3 lớp chung + khối reduced-motion). Component chỉ thêm lớp, không thêm state hay JS.

**Tech Stack:** Next.js 16, Tailwind 4, shadcn/base-ui, `next/font/google`.

**Spec:** `docs/superpowers/specs/2026-12-12-giao-dien-moi-design.md`

## Global Constraints

- Không sửa file trong `frontend/public/assets/` hay CSS trang chủ.
- Chỉ động transform/translate/scale và opacity; mọi lớp mới tắt trong `@media (prefers-reduced-motion: reduce)`.
- Chữ hiển thị tiếng Việt; không đổi chữ hay luồng.
- Commit một dòng tiếng Việt có dấu, không dấu hiệu Claude.

## Review Focus

- Người bật giảm chuyển động: không có hiệu ứng nào chạy (kiểm bằng `resize_window`/emulate trong trình duyệt).
- Đổi bộ lọc gói khám: thẻ mới hiện dần, thẻ cũ không nhấp nháy lại.
- Thẻ đang hiện dần vẫn nhấc lên được khi rê chuột (không bị keyframe giữ transform).
- Khung chat Medi (Shadow DOM trên trang chủ) không bị ảnh hưởng: chạy `npm run medi-css` trong build.
- Điện thoại 390px: thanh so sánh và header không tràn.

---

### Task 1: Token, font và lớp chuyển động chung

**Files:** Modify `frontend/app/layout.tsx`, `frontend/app/globals.css`

- [ ] Thêm `Be_Vietnam_Pro` (weight 400–700, subsets vietnamese + latin, `variable: "--font-be-vietnam"`) vào `<html className>` cạnh Inter.
- [ ] `globals.css`: `--font-sans`/`--font-heading` dùng `var(--font-be-vietnam)`; thêm 5 token của spec vào `:root`; thêm `.mf-in`, `.mf-stagger`, `.mf-pop` và đưa chúng vào khối reduced-motion.
- [ ] `npm run lint` và `npm test` qua.

### Task 2: Header, nút, thẻ, thanh so sánh

**Files:** Modify `components/SiteHeader.tsx`, `components/ui/button.tsx`, `components/catalog/PackageCard.tsx`, `components/catalog/HospitalCard.tsx`, `components/catalog/CompareBar.tsx`, `components/PageHeader.tsx`

- [ ] Header: nền `bg-background/80` + `backdrop-blur-md`.
- [ ] Nút: bấm co `scale-96` (thay lún 1px), transition `--dur-fast` `--ease-out`.
- [ ] PackageCard, HospitalCard: rê chuột nhấc 4px + `shadow-lift`, transition `--dur-base` `--ease-out`.
- [ ] CompareBar: thêm `mf-in`, bo `sm:rounded-full`.
- [ ] PageHeader: thêm `mf-in`.

### Task 3: Hiện lần lượt và chọn giờ

**Files:** Modify `app/(app)/packages/_view.tsx`, `app/(app)/hospitals/_view.tsx`, `app/(app)/hospitals/[code]/_view.tsx`, `app/(app)/bookings/_view.tsx`, `components/booking/SlotPicker.tsx`

- [ ] Thêm `mf-stagger` vào các lưới thẻ.
- [ ] SlotPicker: ô đang chọn thêm `mf-pop`; danh sách ngày thêm `mf-stagger`.

### Task 4: Kiểm tra và hoàn tất

- [ ] `npm run lint`, `npm test`, `npm run build` qua.
- [ ] Xem trên trình duyệt `/packages`, `/hospitals`, `/book/<mã>` ở 1440px và 390px, cả chế độ giảm chuyển động.
- [ ] Sửa bảng trạng thái trong `CLAUDE.md`, chạy `/graphify --update`, commit.
