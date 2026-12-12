# Đồng bộ giao diện theo mockup, Medi trượt từ phải, chuyển động trang chủ

Ngày: 2026-12-12. Tiếp nối Kế hoạch 8 (font Be Vietnam Pro, token chuyển động, `.mf-in`/`.mf-stagger`/`.mf-pop`).

## Vì sao

Người dùng đã duyệt mockup cho mọi trang trên canvas "MediFlow – mockup giao diện mới" và muốn:

- các trang app giống mockup để đồng bộ;
- trang chủ **giữ nguyên bộ kit taste-skill**, chỉ thêm chuyển động mượt;
- khung chat Medi nổi, có chuyển động, ở mọi trang chính để hỏi bất cứ lúc nào.

## Hiện trạng

- Medi đã có ở mọi trang app (layout `app/(app)/layout.tsx`) và trang chủ (`HomeMedi`, Shadow DOM). Riêng tư vấn viên không có Medi (giữ nguyên: Medi là trợ lý của khách).
- Ô "Hỏi Medi" đã có viền chạy vòng, avatar thở, thu gọn khi cuộn. Khung chat máy tính là hộp thoại giữa màn hình.
- Bố cục các trang app đã gần mockup; khác ở cỡ tiêu đề, chip lọc, khối giá tối, phần chuẩn bị đóng mở, công tắc "chỉ hiện khác nhau", nút chuyển Đăng nhập/Đăng ký.

## Cách làm (đã chọn)

| Cách | Được | Mất |
|---|---|---|
| **Sửa component sẵn có theo mockup, chuyển động bằng CSS (chọn)** | Giữ logic, test, URL; thêm ít code | Không giống mockup từng pixel |
| Dựng lại từng trang theo HTML mockup | Giống hệt | Viết lại logic đã test, nhiều rủi ro |

Trang chủ: chuyển động khi cuộn bằng CSS scroll-driven animation (`animation-timeline: view()`) trong `public/home.css` (file riêng, không phải kit). Trình duyệt không hỗ trợ thì trang đứng yên như cũ. Dùng thuộc tính `translate` thay vì `transform` để không đè hiệu ứng rê chuột của kit. Bỏ qua hero (kit đã có hiệu ứng vào trang) và phần "3 bước" (moment pinned của kit).

Mockup trang Tư vấn viên bỏ tab chỉ vì luật bảng của canvas; code giữ tab (trạng thái trên URL `?tab=`).

## Phạm vi

1. `PageHeader`: tiêu đề to, đậm như mockup; mô tả cỡ lớn hơn.
2. Bệnh viện: lọc thành phố bằng chip (`aria-pressed`) thay ô chọn.
3. Chi tiết gói: hàng chip dưới tiêu đề (loại gói, đối tượng, bệnh viện · thành phố); hạng mục dạng ô; "Chuẩn bị trước khám" đóng mở có mũi tên xoay; khối giá nền tối có "Đặt lịch gói này" và "Thêm vào so sánh" (`/packages?compare=<mã>`).
4. Lịch của tôi: ô ngày nền tối; phần chuẩn bị trượt xuống khi mở; nút hủy dạng viên nền đỏ nhạt.
5. So sánh: công tắc "Chỉ hiện hạng mục khác nhau".
6. Đăng nhập/Đăng ký: cột trái nền gradient; nút chuyển hai trang dạng viên, vệt chọn trượt vào.
7. Tư vấn viên: nhãn "Cấp cứu" có vòng sáng lan.
8. Medi: khung chat máy tính trượt vào từ phải, cao gần hết màn hình; tin nhắn mới trồi lên; ba chấm "đang trả lời" nảy. Điện thoại giữ khung toàn màn hình từ dưới lên.
9. Trang chủ: tiêu đề và thẻ các phần hiện dần khi cuộn tới.

Mọi chuyển động tắt khi `prefers-reduced-motion: reduce`; trang chủ còn tắt theo `html[data-motion="off"]` của kit.

## Không làm

- Không sửa file trong `frontend/public/assets/`.
- Không thêm thư viện chuyển động.
- Không đổi API, dữ liệu, logic đặt lịch.
