from celery import Celery
from core.config import settings

celery_app = Celery(
    "room_ai_backend",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)
