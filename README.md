# MediFlow-AI

Nền tảng đặt lịch gói khám sức khỏe định kỳ của nhiều bệnh viện (dữ liệu mô phỏng), có trợ lý AI tích hợp. Dự án học tập.

Bản đang chạy: https://medi-flow-ai-one.vercel.app

- Thiết kế: [docs/superpowers/specs/2026-11-21-mediflow-ai-design.md](docs/superpowers/specs/2026-11-21-mediflow-ai-design.md)
- Kế hoạch: [docs/superpowers/plans/](docs/superpowers/plans/)

## Tính năng

- **Đặt khám không cần trợ lý:** danh sách bệnh viện, lọc và xem chi tiết gói, so sánh gói (kể cả khác bệnh viện), đặt lịch theo khung giờ, lịch hẹn của tôi, checklist chuẩn bị trước khi khám.
- **Hai vai trò:** khách hàng và tư vấn viên. Tư vấn viên xem hội thoại, cảnh báo và lịch đặt của khách.
- **Trợ lý Medi:** hỏi nhu cầu → gợi ý gói → so sánh → đặt lịch (chỉ đặt khi khách bấm xác nhận) → hướng dẫn chuẩn bị. Khách chưa đăng nhập cũng chat được, có giới hạn lượt.
- **An toàn:** bệnh viện, gói, giá, hạng mục đều lấy từ database; không chẩn đoán, không khuyên xét nghiệm ngoài gói; gặp triệu chứng cấp thì hướng đi khám/cấp cứu; che tên, số điện thoại, email, CCCD trước khi gửi cho LLM.

## Kiến trúc

| Phần | Công nghệ |
|---|---|
| Frontend (`frontend/`) | Next.js 16, React 19, Tailwind 4, shadcn/ui |
| Backend (`backend/`) | FastAPI, SQLAlchemy + Alembic, LangGraph + Gemini |
| Database | Postgres + pgvector (Docker khi chạy local, Neon khi deploy) |

Giao diện và trợ lý dùng chung `backend/app/services/`, nên đặt lịch qua form hay qua chat đều chạy cùng một quy tắc. Lớp an toàn nằm ở `backend/app/safety/` (luật cố định, không dựa vào LLM).

## Cần có

Docker Desktop, Python 3.13 + [uv](https://docs.astral.sh/uv/), Node 22 + npm.

## Chạy local

```powershell
# 1. Postgres + pgvector
docker compose up -d

# 2. Backend
cd backend
copy ..\.env.example .env      # rồi điền JWT_SECRET, GUEST_COOKIE_SECRET, mật khẩu seed, GOOGLE_API_KEY
uv sync
uv run alembic upgrade head
uv run python -m scripts.seed
uv run uvicorn app.main:app --reload   # http://localhost:8000/docs

# 3. Frontend (terminal khác)
cd frontend
copy .env.example .env.local   # BACKEND_URL trỏ tới backend ở bước 2
npm install
npm run dev                            # http://localhost:3000
```

CSS của Medi trên trang chủ (`public/medi/`, Tailwind riêng trong Shadow DOM) chỉ được dựng một lần lúc `npm run dev` khởi động (`predev`) và trước `npm run build`. Thêm lớp Tailwind mới vào các component của trợ lý thì chạy lại `npm run dev`, hoặc chạy `npm run medi-css`.

## Medi và đặt khám nhanh

Medi là trợ lý đặt khám của MediFlow, hiện ở trang chủ (bảng giới thiệu lần đầu, ô "Hỏi Medi", khung chat giữa màn hình) và trong app.

- **Luồng 3 bước bằng nút:** 1. Nhu cầu (cho ai, giới tính, tuổi, loại khám, khu vực) → 2. Gói và giờ (chọn gói, chọn khung giờ) → 3. Xác nhận (bấm "Xác nhận đặt lịch"). Khách có thể gõ chữ bất cứ lúc nào thay cho bấm nút.
- **API `POST /api/conversations/{conv_id}/quick`:** nhận một lệnh có kiểu cố định (giá trị trong danh sách hoặc mã khớp `^[A-Za-z0-9-]{1,20}$`), không gọi Gemini, không trừ lượt chat. Quota chat chỉ đếm tin `role="user"` có `source="chat"`; lệnh có hạn mức riêng (`source="quick"`), vượt thì trả 429 "Hôm nay bạn đã bấm quá nhiều lần".
- **Lịch chỉ được tạo bởi lệnh `book`** (khách bấm "Xác nhận đặt lịch"), `channel="assistant"`; gói, giá, giờ luôn đọc lại từ database. Bấm hai lần chỉ ra một lịch.
- **Eval:** kịch bản 29–33 kiểm tra giọng Medi và các tình huống mới; chạy `cd backend; uv run python -m scripts.run_eval`.
- **CSS của Medi trên trang chủ:** `cd frontend; npm run medi-css` dựng lại `public/medi/` (tự chạy trước `dev` và `build`).

## Test

```powershell
cd backend
uv run pytest
```

Test chạy trên database `mediflow_test` trong Postgres của Docker (tự tạo nếu chưa có), nên cần `docker compose up -d` trước.

## Deploy

Bản đang chạy: https://medi-flow-ai-one.vercel.app

| Dịch vụ | Vai trò | Gói |
|---|---|---|
| Vercel | Frontend Next.js. Trình duyệt chỉ gọi domain Vercel; rewrite chuyển `/api/*` sang Render, nên cookie đăng nhập thuộc domain Vercel | Hobby |
| Render | Backend FastAPI chạy từ `backend/Dockerfile`; mỗi lần khởi động chạy `alembic upgrade head`, `scripts.topup_slots` (thêm khung giờ 14 ngày tới) rồi `uvicorn` | Free, region **Oregon** |
| Neon | Postgres + pgvector (dữ liệu, checkpoint của trợ lý, RAG) | Free, region **aws-us-west-2** |

Backend và database đặt ở Mỹ vì Gemini từ chối IP của Render Singapore (`400 FAILED_PRECONDITION: User location is not supported`). Hai dịch vụ phải cùng region, nếu không mỗi truy vấn chậm thêm khoảng 170 ms.

**Biến môi trường** (chỉ ghi tên; giá trị nằm trong file không commit `backend/.env.render`):
- Render: `DATABASE_URL`, `JWT_SECRET`, `GUEST_COOKIE_SECRET`, `COOKIE_SECURE=true`, `LLM_PROVIDER`, `LLM_MODEL`, `GOOGLE_API_KEY`, `EMBEDDING_MODEL`, `EMBEDDING_DIM`, `CHAT_DAILY_LIMIT_PER_USER`, `CHAT_DAILY_LIMIT_PER_GUEST`, `CHAT_DAILY_LIMIT_ALL_GUESTS`. Trên Render: Root Directory `backend`, Runtime Docker, Health Check Path `/api/health`.
- Vercel: `BACKEND_URL=https://<dịch-vụ>.onrender.com` (không có `/` cuối). Next.js đọc biến này lúc build, nên đổi xong phải **Redeploy**.

`JWT_SECRET` và `GUEST_COOKIE_SECRET` của production khác bản dev, mỗi cái tạo bằng `uv run python -c "import secrets; print(secrets.token_urlsafe(48))"`.

**Migration và seed sang Neon** (chạy từ máy local, vì Render gói free không có shell). `DATABASE_URL` là chuỗi **direct** (không qua pooler) lấy bằng `neon connection-string --project-id <id>`, đổi tiền tố thành `postgresql+psycopg://`, giữ `?sslmode=require`:

```powershell
cd backend
$env:DATABASE_URL="postgresql+psycopg://...neon.tech/neondb?sslmode=require&channel_binding=require"
$env:SEED_CONSULTANT_PASSWORD="..."; $env:SEED_CUSTOMER_PASSWORD="..."   # mật khẩu production, khác bản dev
uv run alembic upgrade head
uv run python -m scripts.seed
Remove-Item Env:DATABASE_URL   # để lần chạy test sau không trỏ nhầm sang Neon
```

Migration tự bật extension `vector`. Lưu chuỗi kết nối và mật khẩu seed trong `backend/.env.neon` (đã nằm trong `.gitignore`), đừng ghi vào `backend/.env`: chạy local và test phải dùng Postgres trong Docker.

**Kiểm tra nhanh sau deploy:**

```powershell
cd backend
uv run python -m scripts.smoke --base-url https://medi-flow-ai-one.vercel.app --with-chat
```

Script in `[ĐẠT]` / `[SAI]` từng bước (health, danh mục, đăng ký, cookie, đặt rồi hủy lịch, trợ lý); có bước sai thì exit code 1. `--with-chat` tốn vài lượt Gemini. Mỗi lần chạy để lại một tài khoản `smoke-<uuid8>@mediflow.test`. Trợ lý trả "đang bận" thì xem dòng `agent failed:` trong log Render.

**Giới hạn gói miễn phí** (kiểm tra 2026-12-07):
- Render Free: 0,1 CPU, 512 MB RAM; ngủ sau 15 phút không có request, lần gọi đầu mất khoảng 1 phút (giao diện hiện "Máy chủ đang khởi động…"); 750 giờ chạy mỗi tháng cho cả workspace.
- Neon Free: mỗi project 1 GB lưu trữ, 100 CU-giờ và 5 GB truyền dữ liệu mỗi tháng; compute tự tắt sau 5 phút không dùng, bật lại trong vài trăm mili giây.
- Vercel Hobby: miễn phí, chỉ cho dự án phi thương mại.

## Chạy trên máy khác

File `backend/.env` không nằm trong git, nên trên máy mới phải tạo lại.

1. Cài Git, Docker Desktop, Node 22, uv (`winget install --id=astral-sh.uv -e` trên Windows, hoặc xem trang của uv).
2. `git clone https://github.com/Besoi2004/MediFlow-AI.git` rồi `cd MediFlow-AI`.
3. Tạo `backend/.env` từ `.env.example`, rồi điền:
   - `JWT_SECRET` và `GUEST_COOKIE_SECRET`: mỗi cái một chuỗi ngẫu nhiên dài ít nhất 32 ký tự. Tạo bằng `cd backend; uv run python -c "import secrets; print(secrets.token_urlsafe(48))"`.
   - `SEED_CONSULTANT_PASSWORD`, `SEED_CUSTOMER_PASSWORD`: mật khẩu tài khoản mẫu, tự đặt.
   - `GOOGLE_API_KEY`: key Gemini lấy từ Google AI Studio.
4. `docker compose up -d`, rồi làm tiếp các bước ở mục "Chạy local" (uv sync, alembic, seed).
5. `cd backend; uv run pytest`: phải ra toàn bộ PASS trước khi làm tiếp.
6. Tiến độ các kế hoạch nằm trong bảng ở `CLAUDE.md`.
