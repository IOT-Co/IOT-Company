"""
TESTOGAUGE Django settings — production-oriented defaults.
Override via environment variables (see .env.example).
"""
import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
# Load backend/.env regardless of cwd so OPENAI_API_KEY and DB settings apply to manage.py/runserver.
load_dotenv(BASE_DIR / ".env")
load_dotenv()  # optional: extra vars from process cwd

SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY", "dev-only-change-me-in-production-not-secure"
)
DEBUG = os.environ.get("DJANGO_DEBUG", "0") == "1"
ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if h.strip()
]

INSTALLED_APPS = [
    "daphne",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "django_filters",
    "channels",
    "apps.tg",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # ASGI (Daphne) does not auto-serve static like runserver; needed for /admin/ CSS/JS.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("POSTGRES_DB", "testogauge"),
        "USER": os.environ.get("POSTGRES_USER", "testogauge"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", "testogauge"),
        "HOST": os.environ.get("POSTGRES_HOST", "localhost"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
    }
}

# SQLite fallback when USE_SQLITE=1 (local quick start without Docker)
if os.environ.get("USE_SQLITE") == "1":
    DATABASES["default"] = {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
# In DEBUG, serve static from app directories without collectstatic (dev/Docker + Daphne).
if DEBUG:
    WHITENOISE_USE_FINDERS = True
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
AUTH_USER_MODEL = "tg.User"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": ("rest_framework.permissions.IsAuthenticated",),
    "DEFAULT_FILTER_BACKENDS": (
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 50,
    "EXCEPTION_HANDLER": "apps.tg.exception_handler.custom_exception_handler",
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=int(os.environ.get("JWT_ACCESS_MINUTES", "60"))),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=int(os.environ.get("JWT_REFRESH_DAYS", "7"))),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

CORS_ALLOWED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "CORS_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if o.strip()
]
CORS_ALLOW_CREDENTIALS = True

# Warn loudly if a wildcard crept into CORS origins on a production deployment.
if not DEBUG:
    for _origin in CORS_ALLOWED_ORIGINS:
        if "*" in _origin:
            import warnings
            warnings.warn(
                f"CORS_ALLOWED_ORIGINS contains a wildcard '{_origin}'. "
                "This is unsafe with CORS_ALLOW_CREDENTIALS=True. "
                "Set CORS_ALLOWED_ORIGINS to explicit origins.",
                stacklevel=1,
            )

# HTTPS enforcement in production
if not DEBUG:
    SECURE_HSTS_SECONDS = int(os.environ.get("SECURE_HSTS_SECONDS", "31536000"))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    SECURE_SSL_REDIRECT = os.environ.get("SECURE_SSL_REDIRECT", "1") == "1"
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {
            "hosts": [
                (
                    os.environ.get("REDIS_HOST", "localhost"),
                    int(os.environ.get("REDIS_PORT", "6379")),
                )
            ],
        },
    },
}

# In-memory channel layer for local dev without Redis (set CHANNEL_LAYER_IN_MEMORY=1)
if os.environ.get("CHANNEL_LAYER_IN_MEMORY") == "1":
    CHANNEL_LAYERS = {
        "default": {"BACKEND": "channels.layers.InMemoryChannelLayer"},
    }

CELERY_BROKER_URL = os.environ.get(
    "CELERY_BROKER_URL", "redis://localhost:6379/1"
)
CELERY_RESULT_BACKEND = os.environ.get(
    "CELERY_RESULT_BACKEND", "redis://localhost:6379/2"
)
CELERY_TASK_ALWAYS_EAGER = os.environ.get("CELERY_TASK_ALWAYS_EAGER", "0") == "1"
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CELERY_RESULT_SERIALIZER = "json"

# Device health (dashboard + alerts)
DEVICE_HEALTH_STALE_MINUTES = int(os.environ.get("DEVICE_HEALTH_STALE_MINUTES", "45"))
DEVICE_HEALTH_OFFLINE_AFTER_MINUTES = int(
    os.environ.get("DEVICE_HEALTH_OFFLINE_AFTER_MINUTES", "90")
)
DEVICE_HEALTH_BATTERY_WARNING = int(os.environ.get("DEVICE_HEALTH_BATTERY_WARNING", "20"))
DEVICE_HEALTH_BATTERY_CRITICAL = int(os.environ.get("DEVICE_HEALTH_BATTERY_CRITICAL", "10"))
DEVICE_HEALTH_SIGNAL_WARNING = int(os.environ.get("DEVICE_HEALTH_SIGNAL_WARNING", "-85"))
DASHBOARD_INSIGHTS_DEVICE_CAP = int(os.environ.get("DASHBOARD_INSIGHTS_DEVICE_CAP", "300"))

# OpenAI (backend only — never expose key to frontend)
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "").strip()
OPENAI_MODEL_DEFAULT = os.environ.get("OPENAI_MODEL_DEFAULT", "gpt-4o-mini").strip()
OPENAI_MODEL_PREMIUM = os.environ.get("OPENAI_MODEL_PREMIUM", "gpt-4o").strip()
OPENAI_TIMEOUT_SECONDS = float(os.environ.get("OPENAI_TIMEOUT_SECONDS", "60"))
OPENAI_MAX_OUTPUT_TOKENS = int(os.environ.get("OPENAI_MAX_OUTPUT_TOKENS", "2048"))

# Fine-tuned model IDs — set after `manage.py finetune activate`.
# When set, these override OPENAI_MODEL_DEFAULT for the matching feature.
OPENAI_FT_MODEL_ALERT_EXPLAIN = os.environ.get("OPENAI_FT_MODEL_ALERT_EXPLAIN", "").strip()
OPENAI_FT_MODEL_SUMMARY = os.environ.get("OPENAI_FT_MODEL_SUMMARY", "").strip()
OPENAI_FT_MODEL_ANALYSIS = os.environ.get("OPENAI_FT_MODEL_ANALYSIS", "").strip()
OPENAI_FT_MODEL_REPORT = os.environ.get("OPENAI_FT_MODEL_REPORT", "").strip()
# Base model for fine-tuning jobs (must be a fine-tunable snapshot, e.g. gpt-4o-mini-2024-07-18)
OPENAI_FINE_TUNE_BASE_MODEL = os.environ.get("OPENAI_FINE_TUNE_BASE_MODEL", "gpt-4o-mini-2024-07-18").strip()

# Public IoT ingest: max POSTs per IP+serial per minute (0 = disabled)
IOT_INGEST_RATE_LIMIT_PER_MINUTE = int(
    os.environ.get("IOT_INGEST_RATE_LIMIT_PER_MINUTE", "60")
)

# Auth endpoints: max requests per IP per minute (0 = disabled)
AUTH_RATE_LIMIT_PER_MINUTE = int(
    os.environ.get("AUTH_RATE_LIMIT_PER_MINUTE", "20")
)

# PDF reports: optional TTF paths (default = bundled DejaVu under apps/tg/fonts/)
PDF_FONT_REGULAR = os.environ.get("PDF_FONT_REGULAR", "").strip()
PDF_FONT_BOLD = os.environ.get("PDF_FONT_BOLD", "").strip()

# Staff/device test telemetry (POST .../send-test-telemetry/) when DEBUG is False
ALLOW_DEVICE_TEST_TELEMETRY = os.environ.get("ALLOW_DEVICE_TEST_TELEMETRY", "0") == "1"

_REDIS_HOST = os.environ.get("REDIS_HOST", "")
if _REDIS_HOST:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.redis.RedisCache",
            "LOCATION": f"redis://{_REDIS_HOST}:{os.environ.get('REDIS_PORT', '6379')}/3",
        }
    }
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "tg-default",
        }
    }

# Billing (/api/billing/plan/, optional Stripe webhook)
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "").strip()
STRIPE_SECRET_KEY = os.environ.get("STRIPE_SECRET_KEY", "").strip()
BILLING_PLAN_SLUG = os.environ.get("BILLING_PLAN_SLUG", "enterprise").strip()
BILLING_PLAN_DISPLAY_NAME = os.environ.get(
    "BILLING_PLAN_DISPLAY_NAME", "Enterprise"
).strip()
BILLING_MAX_PROJECTS = int(os.environ.get("BILLING_MAX_PROJECTS", "10000"))
BILLING_MAX_DEVICES = int(os.environ.get("BILLING_MAX_DEVICES", "100000"))
BILLING_MAX_SEATS = int(os.environ.get("BILLING_MAX_SEATS", "500"))
BILLING_MONTHLY_LABEL = os.environ.get("BILLING_MONTHLY_LABEL", "Contact sales").strip()
BILLING_SETUP_LABEL = os.environ.get("BILLING_SETUP_LABEL", "—").strip()
BILLING_NEXT_INVOICE_LABEL = os.environ.get("BILLING_NEXT_INVOICE_LABEL", "—").strip()

# Email / SMTP
EMAIL_BACKEND = os.environ.get(
    "EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend"
)
EMAIL_HOST = os.environ.get("EMAIL_HOST", "")
EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
EMAIL_USE_TLS = os.environ.get("EMAIL_USE_TLS", "1") == "1"
EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "noreply@testogauge.com")
FRONTEND_BASE_URL = os.environ.get("FRONTEND_BASE_URL", "http://localhost:3000")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
    },
    "root": {
        "handlers": ["console"],
        "level": "INFO",
    },
    "loggers": {
        "django": {"handlers": ["console"], "level": "INFO", "propagate": False},
        "apps.tg": {"handlers": ["console"], "level": "DEBUG" if DEBUG else "INFO"},
    },
}

# ---------------------------------------------------------------------------
# Sentry error tracking (optional — only active when SENTRY_DSN is set)
# ---------------------------------------------------------------------------
SENTRY_DSN = os.environ.get("SENTRY_DSN", "").strip()
if SENTRY_DSN:
    import sentry_sdk
    from sentry_sdk.integrations.django import DjangoIntegration
    from sentry_sdk.integrations.celery import CeleryIntegration
    from sentry_sdk.integrations.redis import RedisIntegration

    sentry_sdk.init(
        dsn=SENTRY_DSN,
        integrations=[DjangoIntegration(), CeleryIntegration(), RedisIntegration()],
        traces_sample_rate=float(os.environ.get("SENTRY_TRACES_SAMPLE_RATE", "0.1")),
        profiles_sample_rate=float(os.environ.get("SENTRY_PROFILES_SAMPLE_RATE", "0.0")),
        environment=os.environ.get("SENTRY_ENVIRONMENT", "production" if not DEBUG else "development"),
        send_default_pii=False,
    )

# ---------------------------------------------------------------------------
# Feature flags (env-var-driven; all on by default)
# Set FEATURE_<NAME>=0 in the environment to disable a feature.
# ---------------------------------------------------------------------------
def _flag(name: str, default: bool = True) -> bool:
    val = os.environ.get(f"FEATURE_{name.upper()}")
    if val is None:
        return default
    return val.strip() not in ("0", "false", "no", "off")


FEATURES: dict[str, bool] = {
    "ai_summaries": _flag("AI_SUMMARIES"),
    "ai_assistant": _flag("AI_ASSISTANT"),
    "ai_report_draft": _flag("AI_REPORT_DRAFT"),
    "ai_alert_explain": _flag("AI_ALERT_EXPLAIN"),
    "ai_analyze": _flag("AI_ANALYZE"),
    "csv_upload_analysis": _flag("CSV_UPLOAD_ANALYSIS"),
    "predictive_insights": _flag("PREDICTIVE_INSIGHTS"),
    "webhooks": _flag("WEBHOOKS"),
    "scheduled_reports": _flag("SCHEDULED_REPORTS"),
    "advisor_chat": _flag("ADVISOR_CHAT"),
}
