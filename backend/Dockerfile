# Image backend cho Render (Docker, gói Free).
FROM python:3.13-slim

COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /bin/uv

ENV UV_PYTHON_DOWNLOADS=never \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH=/app/.venv/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

# Cài thư viện trước khi copy mã nguồn: sửa code không phải cài lại thư viện.
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY . .

# Không chạy bằng root.
RUN useradd --create-home --uid 1000 app
USER app

# Mỗi lần khởi động: chạy migration (chạy lại không sao), thêm khung giờ 14 ngày tới (lỗi thì vẫn mở API),
# rồi mới mở API. Render đặt PORT; chạy trên máy thì mặc định 8000.
CMD ["sh", "-c", "alembic upgrade head && { python -m scripts.topup_slots || echo 'Không thêm được khung giờ'; } && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
