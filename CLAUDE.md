# MediFlow-AI — ghi chú cho Claude

Dự án tự học theo đề VMEC-15: nền tảng đặt lịch gói khám định kỳ của nhiều bệnh viện (mô phỏng) có trợ lý AI. Chỉ làm phần **Cơ bản**; danh sách phần Nâng cao đang hoãn nằm ở mục 2 của spec.

- Spec (nguồn quyết định): `docs/superpowers/specs/2026-11-21-mediflow-ai-design.md`
- Kế hoạch, làm theo thứ tự, mỗi kế hoạch dùng skill `superpowers:executing-plans`:

| # | File | Trạng thái |
|---|---|---|
| 1 | `docs/superpowers/plans/2026-11-21-plan-1-khoi-tao-va-backend.md` | xong |
| 2 | `docs/superpowers/plans/2026-11-21-plan-2-loi-an-toan.md` | xong |
| 3 | `docs/superpowers/plans/2026-11-21-plan-3-giao-dien-dat-kham.md` | xong |
| 4 | `docs/superpowers/plans/2026-11-21-plan-4-agent.md` | xong |
| 5 | `docs/superpowers/plans/2026-11-21-plan-5-tro-ly-tren-giao-dien.md` | xong |
| 6 | `docs/superpowers/plans/2026-11-21-plan-6-deploy.md` | xong |
| 7 | `docs/superpowers/plans/2026-12-07-plan-7-medi-dat-kham-nhanh.md` | xong |
| 8 | `docs/superpowers/plans/2026-12-12-plan-8-giao-dien-moi.md` | xong |
| 9 | `docs/superpowers/plans/2026-12-12-plan-9-dong-bo-giao-dien.md` | xong |

Làm xong một kế hoạch thì sửa cột trạng thái ở bảng này trong cùng commit cuối.

## Quy tắc của người dùng

- **Commit message: một dòng ngắn, đơn giản, tiếng Việt có dấu** (ví dụ `feat: api danh mục gói khám`). **Không** thêm `Co-Authored-By: Claude` hay bất kỳ dấu hiệu Claude nào, kể cả trong mô tả PR.
- Trả lời người dùng bằng tiếng Việt. Chữ hiển thị trong app bằng tiếng Việt.
- Không bao giờ in hay commit nội dung `backend/.env` (có JWT secret, mật khẩu seed, API key Gemini).

## Chạy và test

- Cần Docker Desktop đang chạy (`docker compose up -d` ở gốc repo). Trên Windows, Docker Desktop có thể không tự bật sau khi khởi động lại máy.
- Backend: `cd backend; uv sync; uv run alembic upgrade head; uv run python -m scripts.seed; uv run pytest`.
- URL database phải dùng `127.0.0.1`, **không** dùng `localhost`: Postgres chỉ nghe IPv4, `localhost` trên Windows thử IPv6 trước và treo khoảng 20 giây mỗi kết nối.
- Frontend (Next.js 16): đọc `frontend/AGENTS.md` trước khi viết code Next.js; tài liệu đúng phiên bản nằm ở `frontend/node_modules/next/dist/docs/`.
- Cấu trúc frontend (từ Kế hoạch 3): trang app nằm trong route group `frontend/app/(app)/` (layout riêng nạp Tailwind + shadcn); trang chủ `frontend/app/page.tsx` dựng theo taste-skill, nạp bộ kit nguyên văn ở `frontend/public/assets/` (không sửa các file đó) và CSS riêng `frontend/public/home.css`. Liên kết giữa trang chủ và trang app dùng `<a>` (tải lại cả trang). Từ Kế hoạch 7, khung chat Medi trên trang chủ nằm trong Shadow DOM (CSS Tailwind riêng được sinh ra ở `frontend/public/medi/` bằng `npm run medi-css`, tự chạy trước dev/build), nên không đụng CSS bộ kit.
- Máy mới: xem mục "Chạy trên máy khác" trong `README.md`.
- Production (Kế hoạch 6, xem mục "Deploy" trong `README.md`): https://medi-flow-ai-one.vercel.app (Vercel) → https://mediflow-ai-1-bsan.onrender.com (Render, Oregon) → Neon project `misty-dust-42165334` (aws-us-west-2). Secret production nằm trong `backend/.env.render` và `backend/.env.neon` (không commit, không in ra). Kiểm tra: `cd backend; uv run python -m scripts.smoke --base-url https://medi-flow-ai-one.vercel.app --with-chat`.
- Đồ thị tri thức của repo nằm ở `graphify-out/`: đọc `GRAPH_REPORT.md` để nắm cấu trúc, hỏi sâu bằng `/graphify query "..."`. Làm xong mỗi kế hoạch thì chạy `/graphify --update` rồi commit lại `graphify-out/`.
