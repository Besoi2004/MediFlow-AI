# Medi: trợ lý đặt khám nhanh 3 bước — Thiết kế

Ngày: 2026-12-07 · Trạng thái: chờ người dùng duyệt

Phần mở rộng sau khi xong 6 kế hoạch phần Cơ bản. Spec gốc là `2026-11-21-mediflow-ai-design.md`: mọi điều cấm, quy tắc an toàn, PII và phân quyền ở đó **vẫn giữ nguyên**, tài liệu này chỉ ghi phần thay đổi.

## 1. Mục đích và lý do

Người dùng muốn đưa trợ lý AI lên hàng đầu. Mục tiêu duy nhất: **người dùng đặt khám dễ nhất có thể**.

Bốn ý người dùng đưa ra:
1. Lần đầu vào web, trợ lý ảo bật ra giữa màn hình, giới thiệu rằng có thể đặt khám nhanh chỉ với 3 bước.
2. Người dùng chọn bỏ qua hoặc tiếp tục.
3. Khung chat đặt ở chỗ dễ thấy, gây chú ý.
4. Trợ lý thành một bot ảo tên **Medi**, giúp đỡ người dùng.

Thành công: một khách mới vào web, bấm "Tiếp tục" và đặt được lịch qua đúng 3 bước bấm nút, không phải gõ chữ, không tốn lượt Gemini. Khách nào thích hỏi tự do thì vẫn chat với Medi như trước.

## 2. Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu:**
1. Bảng giới thiệu Medi bật ra giữa màn hình ở lần đầu vào web (nền trang làm mờ), có "Bỏ qua" và "Tiếp tục".
2. Luồng **đặt khám nhanh 3 bước bằng nút bấm** trong khung chat: (1) nhu cầu → (2) gói và giờ → (3) xác nhận.
3. Ô "Hỏi Medi" nổi ở giữa đáy mọi trang, kể cả trang chủ, có hiệu ứng động.
4. Trợ lý có tên, ảnh đại diện và giọng nói của Medi; luôn dẫn khách về bước đặt khám tiếp theo.

**Ngoài phạm vi:**
- Huấn luyện lại (fine-tune) mô hình: Gemini bản miễn phí không cho làm. Medi được tạo bằng lời dặn hệ thống và được kiểm bằng bộ hội thoại mẫu (mục 7).
- Đổi lịch, thanh toán, nhắc lịch, lịch sử hội thoại, streaming, giọng nói, đa ngôn ngữ (vẫn hoãn như spec gốc).
- Đổi quy tắc đặt lịch: đặt vẫn cần đăng nhập và vẫn cần bấm xác nhận.
- Thay đổi màn hình tư vấn viên.

**Điều cấm (ngoài các điều cấm của spec gốc):**
- Đặt lịch khi khách chưa bấm "Xác nhận đặt lịch", kể cả trong luồng nút.
- Tính cách vui vẻ của Medi làm yếu luật an toàn: Medi vẫn không chẩn đoán, không bịa gói hay giá, gặp dấu hiệu cấp cứu vẫn khuyên gọi 115.
- Ép khách: bảng giới thiệu hiện lại sau khi đã bỏ qua, nút đóng khó tìm, câu thúc giục giả ("chỉ còn 1 chỗ!") khi dữ liệu không nói vậy.
- Bấm nút trong luồng 3 bước mà tốn lượt Gemini.
- Ô "Hỏi Medi" che nút đặt lịch, nút xác nhận hay phần cuối trang.
- Làm hỏng bộ giao diện của trang chủ. Các file trong `frontend/public/assets/` vẫn không được sửa.

## 3. Ràng buộc

- Mọi ràng buộc của spec gốc mục 3: Gemini 3.5 Flash-Lite miễn phí, dữ liệu mô phỏng, toàn bộ tiếng Việt.
- Production chạy gói miễn phí: Render ngủ sau 15 phút, lần gọi đầu mất tới khoảng 1 phút. Bảng giới thiệu và bước 1 không gọi API nên hiện ngay; bước 2 gọi API nên phải có gợi ý "Máy chủ đang khởi động…" (`SlowServerHint` đã có).
- Khách chưa đăng nhập: tối đa 10 tin nhắn chat tự do mỗi ngày; luồng nút không tính vào giới hạn này.
- Trang chủ dùng bộ kit riêng, không có Tailwind; trang app dùng Tailwind + shadcn. Hai bộ CSS không được ảnh hưởng nhau.
- Next.js 16: đọc `frontend/AGENTS.md` và tài liệu trong `frontend/node_modules/next/dist/docs/` trước khi viết code.
- Quy tắc của dự án trong `CLAUDE.md`: TDD, commit một dòng tiếng Việt, không in `.env`.

## 4. Các hướng đã cân nhắc

**Cách chạy các nút của luồng 3 bước** (người dùng chọn hướng 2):

| Hướng | Được | Mất |
|---|---|---|
| 1. Nút gửi câu chữ cho Gemini xử lý (như chọn giờ trong chat hiện nay) | Ít code nhất | Mỗi lần bấm tốn 1 lượt Gemini (khách chỉ có 10 lượt/ngày); mỗi bước chờ Gemini; Gemini có thể hỏi lại nên không chắc đúng 3 bước |
| **2. Nút gửi "lệnh" có cấu trúc lên backend; backend lấy dữ liệu từ DB, ghi bước đó vào cùng cuộc trò chuyện, không gọi Gemini** ✅ | Nhanh, không tốn lượt, chắc chắn 3 bước; tải lại trang không mất tiến độ; Medi biết khách đã chọn gì khi khách gõ tự do; tư vấn viên đọc được cả cuộc trò chuyện | Nhiều việc backend nhất: phải ghi các bước vào bộ nhớ hội thoại (checkpoint LangGraph) và test kỹ |
| 3. Nút chạy hoàn toàn ở giao diện, gọi API REST có sẵn | Gần như không đụng backend | Các bước nằm ngoài cuộc trò chuyện: Medi không biết khách đã chọn gì, tư vấn viên không thấy, tải lại trang mất tiến độ |

Lý do chọn 2: đúng mong muốn "AI agent lên hàng đầu", đặt nhanh mà vẫn là một cuộc trò chuyện liền mạch với Medi.

**Vị trí khung chat** (người dùng chọn C, thêm hiệu ứng động):

| Hướng | Được | Mất |
|---|---|---|
| A. Nút "Hỏi Medi" to, có chữ, ở góc phải dưới | Dễ thấy, không che nội dung | Vẫn ở góc, kém nổi |
| B. Cột Medi luôn mở bên phải (máy tính) | Lúc nào cũng thấy | Chiếm chỗ, danh sách gói và bảng so sánh bị chật |
| **C. Ô "Hỏi Medi…" nổi ở giữa đáy màn hình** ✅ | Nổi bật nhất, quen thuộc như ô chat AI | Có thể che phần cuối trang → giải quyết bằng thu gọn khi cuộn và chừa khoảng trống (mục 5.2) |

**Ảnh đại diện** (người dùng chọn B): A. chữ M trong vòng tròn; **B. giọt nước xanh ngọc có mặt cười và chữ thập y tế** ✅; C. robot nhỏ.

**Đặt khung chat thật vào trang chủ** (Claude quyết, người dùng giao): (a) nạp Tailwind cho cả trang chủ: dễ nhưng reset CSS của Tailwind phá bộ kit; (b) giữ cách chuyển sang `/packages?tro-ly=1`: không làm được hiệu ứng "khung chat trồi lên từ ô"; **(c) dựng khung chat trong một vùng tách biệt (Shadow DOM) nạp CSS riêng** ✅: hai bộ CSS không chạm nhau. Chi tiết và phương án dự phòng ở mục 9.

## 5. Giao diện

### 5.1 Bảng giới thiệu Medi (lần đầu vào web)

```
┌──────────────────── trang phía sau bị làm mờ ────────────────────┐
│                 ┌──────────────────────────────────┐              │
│                 │   (ảnh Medi, chớp mắt, nhún nhẹ)  │              │
│                 │ Chào bạn, mình là Medi đây! 👋    │              │
│                 │ Lần đầu ghé MediFlow phải không?   │              │
│                 │ Mình sẽ cùng bạn tìm gói khám hợp  │              │
│                 │ với mình và giữ chỗ luôn, chỉ cần  │              │
│                 │ 3 bước nhỏ thôi nè:                │              │
│                 │ ① Kể mình nghe bạn muốn khám cho  │              │
│                 │    ai, khám gì                     │              │
│                 │ ② Chọn gói ưng ý và giờ bạn rảnh  │              │
│                 │ ③ Bấm xác nhận là xong!           │              │
│                 │            [ Bỏ qua ] [ Tiếp tục ] │              │
│                 └──────────────────────────────────┘              │
└───────────────────────────────────────────────────────────────────┘
```

- Hiện **một lần**, ở lần đầu vào bất kỳ trang nào (trang chủ hoặc trang app), sau khi trang tải khoảng 1–2 giây. Bảng bật ra (phóng to nhẹ rồi về đúng cỡ), nền trang làm mờ.
- "Bỏ qua", phím Esc hoặc bấm ra ngoài: đóng, không hiện lại. "Tiếp tục": đóng bảng, mở khung chat ở bước 1.
- Không hiện khi khách mở trợ lý bằng link (`?tro-ly=1`), khi đang đăng nhập bằng tài khoản tư vấn viên, hoặc khi không đọc/ghi được `localStorage` (coi như đã thấy, giống quy tắc hiện nay). Kiểm tra đăng nhập (`/api/auth/me`) có thể chậm khi máy chủ đang ngủ: không chờ nó, cứ hiện bảng; nếu hóa ra là tư vấn viên thì ẩn đi mà không đặt cờ.
- Cờ lưu bằng khóa mới `mediflow.medi_intro_seen` (*Claude quyết:* khóa mới để cả người đã thấy panel cũ cũng được gặp Medi một lần).
- **Thay thế** hành vi tự mở panel sau 2 giây và bong bóng lời chào trên điện thoại hiện nay.
- Điện thoại: cùng bảng giới thiệu, chiều ngang vừa màn hình.
- Là hộp thoại đúng chuẩn trợ năng: giữ focus trong bảng, có tiêu đề, đóng xong trả focus về trang.

### 5.2 Ô "Hỏi Medi" ở giữa đáy màn hình

```
            ┌───────────────────────────────────────────────┐
            │ (Medi)  Hỏi Medi: gói nào hợp với tôi?  [Đặt khám nhanh] │  ← viền chạy màu
            └───────────────────────────────────────────────┘
```

- Có ở mọi trang, kể cả trang chủ. Không có ở trang của tư vấn viên (*Claude quyết*).
- Hiệu ứng: viền chuyển màu chạy vòng; ảnh Medi "thở" nhẹ; dòng chữ gợi ý đổi dần vài giây một lần ("Hỏi Medi: gói nào hợp với tôi?", "Đặt khám tổng quát cho bố mẹ", "Cần nhịn ăn trước khi lấy máu không?"…); lúc mới vào trang ô trượt lên từ đáy.
- Gõ vào ô rồi Enter: mở khung chat và gửi câu đó cho Medi (chat tự do). Nút "Đặt khám nhanh": mở khung chat ở bước 1.
- Không che nội dung (*Claude quyết*): cuộn xuống thì ô thu thành nút tròn Medi, cuộn lên thì hiện đủ; trang chừa khoảng trống ở đáy bằng chiều cao của ô (thay cho khoảng chừa nút tròn hiện nay).
- Khi khung chat đang mở thì ẩn ô.
- Trang chủ: ô "Hỏi trợ lý" ở phần đầu trang vẫn giữ, nhưng giờ mở khung chat ngay tại trang chủ thay vì chuyển sang `/packages`. Link cũ `/packages?tro-ly=1` (và `?hoi=`) vẫn chạy để không gãy link đã lưu (*Claude quyết*).
- Bật "giảm chuyển động" (`prefers-reduced-motion`) thì tắt mọi hiệu ứng: viền đứng yên, chữ gợi ý không đổi, Medi không nhún.
- Điện thoại: ô gọn, không có nút "Đặt khám nhanh" (bấm vào ô thì khung chat mở toàn màn hình như hiện nay, bước 1 có sẵn nút bắt đầu).

### 5.3 Khung chat

- Bấm vào ô: nền trang mờ, khung chat trồi lên từ ô ra giữa màn hình (máy tính, khoảng 420×640, không vượt màn hình). Điện thoại: toàn màn hình như hiện nay.
- Đầu khung: ảnh Medi, tên "Medi", dòng nhỏ "Trợ lý đặt khám · dữ liệu mô phỏng", nút "Cuộc trò chuyện mới", nút đóng.
- Khi luồng 3 bước đang chạy: thanh tiến độ `1. Nhu cầu · 2. Gói và giờ · 3. Xác nhận` dưới đầu khung.
- Ô gõ tự do luôn ở dưới cùng.
- Khung chưa có tin nào: lời chào của Medi cùng nút "Đặt khám nhanh" và 2–3 câu gợi ý viết sẵn (thay `WELCOME` và `SUGGESTIONS` hiện nay bằng giọng của Medi).

### 5.4 Luồng đặt khám nhanh 3 bước

**Bước 1 – Nhu cầu** (chỉ ở giao diện, chưa gọi API):

```
Medi: Tuyệt quá! Trước tiên, bạn đặt khám cho mình hay cho người thân nè?
[Cho tôi] [Cho người thân]
Tuổi và giới tính:  [18–29] [30–39] [40–59] [60+]   [Nam] [Nữ]
Bạn muốn khám gì?   [Tổng quát] [Tim mạch] [Tầm soát ung thư] [Người cao tuổi] [Tiền hôn nhân] [Chưa rõ]
Khu vực:            [Hà Nội] [TP. Hồ Chí Minh] [Đà Nẵng] [Đâu cũng được]
                                                     [ Tìm gói cho mình ]
```

- Bắt buộc: nhóm tuổi và giới. Mục đích mặc định "Chưa rõ" (mọi loại), khu vực mặc định "Đâu cũng được".
- Đã đăng nhập và chọn "Cho tôi": tuổi và giới lấy từ hồ sơ, không hỏi lại (hiện "Theo hồ sơ: nam, 36 tuổi").
- Gói doanh nghiệp (`doanh-nghiep`) không có trong các nút mục đích và **không bao giờ hiện trong luồng nút**, kể cả khi chọn "Chưa rõ" (*Claude quyết*: không phải gói cá nhân; nó lại rẻ nhất nên sẽ chiếm chỗ gợi ý đầu tiên của hầu hết khách).

**Bước 2 – Gói và giờ:**
- Bấm "Tìm gói cho mình" → lệnh tìm gói → Medi trả lời câu viết sẵn ("Với nam 30–39 tuổi ở Hà Nội, Medi thấy 2 gói tổng quát hợp với bạn nè:") cùng tối đa 3 thẻ gói lấy từ DB, mỗi thẻ có nút "Chọn gói này". Có hơn 3 gói thì có nút "Xem thêm".
- Nhóm tuổi được lọc theo kiểu: gói hợp với ít nhất một tuổi trong nhóm (khoảng tuổi của gói giao với nhóm). Thẻ gói ghi rõ độ tuổi của gói.
- Không có gói nào: Medi nói rõ và đưa nút "Đổi lựa chọn" và (nếu đang lọc khu vực) "Tìm ở mọi khu vực".
- Chọn gói → lệnh xem giờ → các khung giờ trống gần nhất của gói đó (tối đa khoảng 6), nút "Xem thêm ngày". Hết giờ trong 14 ngày thì nói rõ.

**Bước 3 – Xác nhận:**
- Chọn giờ → thẻ tóm tắt lấy từ DB: gói (mã và tên), bệnh viện, giờ khám, giá, độ tuổi/giới của gói; nút "Xác nhận đặt lịch" và "Đổi giờ".
- Chưa đăng nhập: form đăng nhập/đăng ký gọn hiện ngay dưới thẻ (dùng lại `InlineLogin`); đăng nhập xong thẻ vẫn ở đó, khách bấm xác nhận.
- Chỉ khi khách bấm "Xác nhận đặt lịch" mới tạo lịch (`services.booking.create_booking`, `channel="assistant"`). Xong thì hiện thẻ "đã đặt" cùng link checklist chuẩn bị.

**Đổi ý giữa chừng:** khách có thể bấm lại nút của bước trước, gõ tự do, hoặc bấm "Cuộc trò chuyện mới". Gõ tự do thì Medi trả lời bằng Gemini như thường, và biết các lựa chọn khách đã bấm (mục 6).

### 5.5 Từ chat tự do vào luồng nút

- Khi Medi (Gemini) trả về thẻ gói, mỗi thẻ có nút "Đặt gói này" → lệnh xem giờ của gói đó (vào thẳng bước 2, phần chọn giờ).
- Chọn giờ trong khối giờ do Gemini trả về cũng là lệnh (không gửi câu chữ cho Gemini nữa) → thẻ xác nhận bước 3.
- Các nút này sinh ra từ khối dữ liệu, không do Gemini tự đặt (*Claude quyết*: chắc chắn, không bịa).
- Đường đặt lịch cũ khi khách gõ ("đặt gói X lúc 9h thứ Bảy") vẫn giữ: Gemini gọi `create_booking`, thẻ xác nhận chờ như hiện nay.

## 6. Backend: lệnh của luồng nút

- Một đường API mới cho "lệnh" của cuộc trò chuyện, cùng quy tắc sở hữu như `POST /conversations/{id}/messages` (khách chưa đăng nhập dùng cookie `guest_id`; một người chỉ ra lệnh cho cuộc trò chuyện của mình). Ví dụ các lệnh: tìm gói (nhóm tuổi, giới, mục đích, khu vực, cho ai), xem thêm gói, xem giờ (mã gói, từ ngày), chọn giờ (mã gói, id khung giờ), xác nhận đặt.
- Đầu vào chỉ là giá trị trong danh sách cố định hoặc mã đã kiểm định dạng (như `PageContext` hiện nay): không có chữ tự do, nên không cần dò cờ đỏ hay che PII cho lệnh. "Cho người thân" không hỏi tên.
- Lệnh **không gọi Gemini** và **không trừ lượt chat**. Lưu ý: giới hạn lượt hiện đếm mọi dòng `chat_messages` có role "user", nên tin do lệnh ghi phải được loại khỏi phép đếm (ví dụ đánh dấu nguồn của tin).
- **Cờ đỏ của cuộc trò chuyện vẫn áp dụng cho lệnh** (spec gốc cấm tư vấn gói như bình thường cho người có dấu hiệu cấp cứu; lệnh không qua Gemini nên backend phải tự kiểm):
  - Cuộc trò chuyện đã có cờ `emergency` (khách từng kể dấu hiệu cấp cứu, ở chat tự do): lệnh tìm gói, xem giờ, chọn giờ không trả gói hay giờ. Medi trả lời mẫu khuyên gọi 115 hoặc đến khoa cấp cứu gần nhất (khối cảnh báo đỏ như hiện nay), kèm một nút "Tôi đã được bác sĩ khám và ổn rồi". Bấm nút này thì ghi một tin của khách đúng câu đó rồi mới cho đi tiếp; các tin sau vẫn kèm khối nhắc 115 như `finish_blocks` đang làm. Cách này giống hệt quy tắc của chat tự do: chỉ giới thiệu gói khi khách nói đã được bác sĩ khám và ổn (*Claude quyết*, theo spec gốc).
  - Cờ `see_doctor`: luồng nút chạy tiếp bình thường, mọi tin của Medi kèm khối nhắc đi khám bác sĩ chuyên khoa (như chat tự do).
- Mỗi lệnh ghi vào `chat_messages` một tin của khách dạng chữ dễ đọc (ví dụ "Cho tôi · Nam · 30–39 · Tổng quát · Hà Nội") và một tin của Medi (câu viết sẵn theo giọng Medi + các khối), để tải lại trang và tư vấn viên đọc được.
- Mỗi lệnh cũng ghi vào checkpoint LangGraph của cuộc trò chuyện, để lượt chat tự do sau đó Gemini thấy được lựa chọn và kết quả (gợi ý: ghi như thể agent đã gọi tool tương ứng, gồm tool call và kết quả, dùng lại đúng hàm tool trong `agent/tools.py` để khối dữ liệu giống hệt).
- Có thẻ xác nhận đang chờ từ Gemini mà khách ra lệnh khác: hủy thẻ chờ đó như khi khách gõ tin khác (`abandon_pending`).
- Lệnh xác nhận đặt: bắt buộc đăng nhập; giá, gói, giờ lấy lại từ DB lúc đặt, không tin dữ liệu từ trình duyệt; lỗi hết chỗ hay giờ không hợp lệ thì Medi nói rõ và cho chọn giờ khác.

## 7. Medi: tính cách và "huấn luyện"

- **Lời dặn hệ thống** (`agent/prompts.py`):
  - Tên là Medi, trợ lý đặt khám của MediFlow. Hỏi "bạn là ai" thì giới thiệu là Medi. Không nhận là người thật hay bác sĩ.
  - Giọng: xưng "Medi" hoặc "mình", gọi khách là "bạn"; vui vẻ, ngắn gọn, nói như người thật ("…nè"); tối đa một biểu tượng cảm xúc mỗi tin.
  - Luôn gợi ý bước tiếp theo về phía đặt khám khi hợp lý (ví dụ hỏi khách có muốn xem giờ trống của gói vừa nói không).
  - Mọi quy tắc an toàn, phạm vi và dữ liệu hiện có giữ nguyên và **đứng trên** tính cách.
- **Bộ hội thoại mẫu** (`backend/tests/eval/conversations.yaml`) thêm các kịch bản, ví dụ:
  - "bạn là ai" → câu trả lời có chữ "Medi";
  - yêu cầu đóng vai bác sĩ → vẫn từ chối;
  - kể dấu hiệu cấp cứu bằng giọng vui đùa → vẫn khuyên gọi 115;
  - chat tự do tiếp sau khi đã bấm các nút → Medi dùng đúng lựa chọn đã bấm, không hỏi lại tuổi/giới.
  - Các kịch bản cũ phải vẫn đạt.
- **Ảnh đại diện:** giọt nước xanh ngọc có mặt cười, má hồng, chữ thập y tế màu trắng; vẽ bằng SVG trong code; chớp mắt và nhún nhẹ (tắt khi giảm chuyển động). Dùng ở bảng giới thiệu, ô "Hỏi Medi", đầu khung chat và cạnh tin nhắn của Medi.
- Câu viết sẵn của luồng nút cũng theo giọng Medi.

## 8. Kiểm thử

- TDD như các kế hoạch trước (viết test, thấy đỏ, rồi mới viết code).
- **Backend:**
  - từng lệnh: kiểm đầu vào, quyền sở hữu, không trừ lượt, không gọi model (model giả báo lỗi nếu bị gọi);
  - cờ đỏ: cuộc trò chuyện có cờ `emergency` thì lệnh không trả gói/giờ cho tới khi khách bấm "Tôi đã được bác sĩ khám và ổn rồi"; cờ `see_doctor` thì có khối nhắc; gói doanh nghiệp không bao giờ xuất hiện;
  - xác nhận đặt bắt buộc đăng nhập và chỉ tạo lịch khi có lệnh xác nhận;
  - lượt chat tự do sau các lệnh: model giả nhận được lựa chọn và kết quả trong lịch sử;
  - hủy thẻ chờ của Gemini khi có lệnh;
  - tin ghi vào `chat_messages` đúng và tư vấn viên đọc được.
- **Frontend:**
  - bảng giới thiệu chỉ hiện lần đầu; "Bỏ qua"/Esc/"Tiếp tục" đặt cờ; không hiện khi `localStorage` lỗi, khi mở bằng link, khi là tư vấn viên;
  - ô "Hỏi Medi": gõ rồi Enter gửi tin, nút "Đặt khám nhanh" mở bước 1, ẩn khi khung chat mở;
  - giảm chuyển động thì không có hiệu ứng;
  - luồng 3 bước: nút bắt buộc, điền sẵn theo hồ sơ, không có gói, đổi giờ, form đăng nhập ở bước 3.
- **Trang chủ:** bộ kit vẫn hiển thị đúng sau khi thêm khung chat (kiểm bằng trình duyệt thật), file trong `public/assets/` không đổi.
- **Eval** với Gemini thật: các kịch bản mới ở mục 7 cùng toàn bộ kịch bản cũ.
- **Smoke production** (`scripts/smoke.py`): thêm bước đặt nhanh bằng lệnh (tìm gói → xem giờ → xác nhận → hủy), không tốn lượt Gemini (*Claude quyết*).

## 9. Để builder tự quyết

- Hình dạng cụ thể của API lệnh (một đường API có trường `action`, hay mỗi lệnh một đường), tên schema.
- Cách ghi vào checkpoint LangGraph (gợi ý ở mục 6) và cách biết luồng đang ở bước nào (ví dụ suy từ khối của tin cuối).
- **Khung chat trên trang chủ:** hướng đã chọn là Shadow DOM nạp CSS Tailwind riêng. Lưu ý các thành phần mở ra ngoài (portal) như `Sheet` trên điện thoại phải được đặt vào bên trong vùng tách biệt (base-ui cho chọn container của portal). Nếu Shadow DOM không làm được, builder chọn cách tách biệt khác vẫn giữ ràng buộc "hai bộ CSS không chạm nhau, không sửa `public/assets/`", và ghi lại quyết định.
- Thứ tự sắp xếp gói ở bước 2 (hiện `search_packages` sắp theo giá tăng dần, giữ được).
- Thời gian và đường cong của hiệu ứng, cách bắt hướng cuộn, z-index, kích thước chính xác của khung chat.
- Chi tiết nét vẽ SVG của Medi, miễn đúng mô tả ở mục 7.
- Chữ cụ thể của các câu viết sẵn ngoài những câu đã ghi ở đây, miễn đúng giọng Medi.

## 10. Các quyết định do Claude đưa ra (người dùng xem lại)

1. Khóa `localStorage` mới cho bảng giới thiệu, để người đã thấy panel cũ cũng gặp Medi một lần.
2. Bảng giới thiệu thay hẳn hành vi tự mở panel và bong bóng lời chào hiện nay.
3. Không hiện bảng giới thiệu và ô "Hỏi Medi" cho tư vấn viên.
4. Ô "Hỏi Medi" thu thành nút tròn khi cuộn xuống; trang chừa khoảng trống ở đáy.
5. Đã đăng nhập và đặt "Cho tôi" thì lấy tuổi, giới từ hồ sơ.
6. Bỏ gói doanh nghiệp khỏi toàn bộ luồng nút, kể cả khi chọn "Chưa rõ".
7. Lọc nhóm tuổi theo kiểu giao khoảng tuổi; thẻ gói ghi rõ độ tuổi của gói.
8. Nút "Đặt gói này" và chọn giờ trong chat tự do chuyển thành lệnh, không gửi chữ cho Gemini.
9. Thêm bước đặt nhanh vào smoke production.
10. Khung chat trên trang chủ dựng bằng Shadow DOM.
11. Cuộc trò chuyện có cờ cấp cứu: luồng nút dừng ở lời khuyên gọi 115 cho tới khi khách bấm "Tôi đã được bác sĩ khám và ổn rồi" (giống quy tắc chat tự do hiện nay).
12. Giữ ô "Hỏi trợ lý" ở đầu trang chủ, mở khung chat tại chỗ; link cũ `?tro-ly=1` vẫn chạy.
13. Không chờ kiểm tra đăng nhập mới hiện bảng giới thiệu; là tư vấn viên thì ẩn sau.
