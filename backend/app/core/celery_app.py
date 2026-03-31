from celery import Celery
# import app.tasks.meeting_tasks

celery_app = Celery(
    "worker",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0"
)

# ✅ Force import tasks (IMPORTANT)
import app.tasks.meeting_tasks