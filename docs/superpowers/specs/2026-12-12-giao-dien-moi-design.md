# Giao diện mới và chuyển động mượt (thiết kế)

Mockup đã duyệt: https://claude.ai/artifact/NNiUv6m2CBS4gVvzdvFWPu (3 bảng: Gói khám, Chọn giờ và xác nhận, Quy tắc chuyển động).

## Mục đích

Làm mới phần nhìn của các trang app (`app/(app)/`) và thêm chuyển động mượt cho các thành phần, giữ nhận diện MediFlow.

## Mục tiêu / không làm

- Có: font Be Vietnam Pro cho trang app; bộ token chuyển động chung; nội dung vào trang hiện dần, thẻ hiện lần lượt; thẻ nhấc lên khi rê chuột; nút co nhẹ khi bấm; thanh so sánh trồi lên; ô giờ nảy khi chọn; header trong mờ.
- Không: trang chủ (bộ kit `public/assets/` không được sửa); đổi bộ lọc dạng Select sang chip (bộ lọc có tuổi, giới tính, bệnh viện, không hợp chip); thư viện chuyển động mới; đổi luồng hay chữ.
- Không được: chuyển động khi người dùng bật giảm chuyển động; hiệu ứng làm lệch bố cục hay che nội dung; đổi màu làm hỏng tỉ lệ tương phản đã có.

## Cách làm (đã chọn)

| Cách | Đánh đổi |
|---|---|
| **CSS thuần + token trong `globals.css`** (chọn) | Không thêm phụ thuộc, chạy cả SSR, tắt gọn bằng một khối reduced-motion. Không có chuyển động khi rời phần tử. |
| Thư viện `motion` | Có exit animation, layout animation; thêm ~30 KB và phải đổi nhiều component sang client. |
| View Transitions của Next 16 | Chuyển trang đẹp nhưng còn thử nghiệm; không giải quyết chuyển động trong trang. |

## Quyết định

- Token: `--ease-out: cubic-bezier(.22,1,.36,1)`, `--ease-spring: cubic-bezier(.34,1.56,.64,1)`, `--dur-fast: 160ms`, `--dur-base: 320ms`, `--dur-slow: 560ms`.
- Chỉ động `transform`/`translate`/`scale` và `opacity`.
- Lớp chung: `.mf-in` (hiện dần, trồi 16px, 560ms), `.mf-stagger` (con thứ i trễ 120ms + 60ms·i, tối đa 8 con, con sau cùng lúc), `.mf-pop` (nảy 0.94 → 1.02 → 1, 360ms). `animation-fill-mode: backwards` để không giữ transform sau khi chạy xong.
- Font Be Vietnam Pro qua `next/font` (biến `--font-be-vietnam`), chỉ cho trang app; trang chủ giữ Inter.
- Màu, bo góc, bóng giữ nguyên bộ Teal Ocean.

## Để người làm tự quyết

Áp `.mf-stagger` vào những lưới thẻ nào; độ mờ của header.
