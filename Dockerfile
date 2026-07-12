# ─────────────────────────────────────────────────────────────────────────────
# Stage 1: Build the React/Vite frontend
# ─────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS frontend-build

WORKDIR /app/frontend

# Install deps first (cached layer)
COPY courseforge-frontend/package*.json ./
RUN npm ci --prefer-offline

# Copy source and build
COPY courseforge-frontend/ ./
RUN npm run build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2: Python backend
# ─────────────────────────────────────────────────────────────────────────────
FROM python:3.11-slim AS backend

# Security: don't run as root
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

WORKDIR /app

# Install Python dependencies (cached layer — only re-runs if requirements change)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir aioboto3

# Copy application source
COPY app/ ./app/
COPY main.py alembic.ini ./
COPY alembic/ ./alembic/
COPY scripts/ ./scripts/

# Copy built frontend (served from /static by nginx or CDN in production,
# or you can add a staticfiles mount in main.py if bundling together)
COPY --from=frontend-build /app/frontend/dist ./static/

# Create media dir for local dev mode (ignored in S3 mode)
RUN mkdir -p media && chown -R appuser:appgroup /app

USER appuser

EXPOSE 8000

# Healthcheck so Docker / docker-compose also knows pod health
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/healthz')"

# Use gunicorn + uvicorn workers for production concurrency.
# Workers = (2 × CPU cores) + 1 is a common heuristic; adjust via WEB_CONCURRENCY.
CMD ["sh", "-c", "gunicorn main:app -w ${WEB_CONCURRENCY:-4} -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000 --timeout 120 --graceful-timeout 30"]
