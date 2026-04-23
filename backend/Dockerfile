FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Collect static files so WhiteNoise can serve /admin/ assets without runserver.
# DJANGO_STATIC_ROOT defaults to /app/staticfiles in settings; override if needed.
RUN DJANGO_SECRET_KEY=build-placeholder \
    DJANGO_DEBUG=0 \
    USE_SQLITE=1 \
    python manage.py collectstatic --noinput 2>/dev/null || true

# Run as non-root for better container security.
RUN adduser --disabled-password --gecos "" appuser \
    && chown -R appuser:appuser /app
USER appuser

ENV PYTHONUNBUFFERED=1
ENV DJANGO_SETTINGS_MODULE=config.settings

EXPOSE 8000

CMD ["daphne", "-b", "0.0.0.0", "-p", "8000", "config.asgi:application"]
