#backend strattup file: api gets imported here and celery tasks gets imported in celery_app.py to avoid circular imports


from fastapi import FastAPI
from app.api.routes.meeting_routes import router as meeting_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Meeting Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Meeting Backend Running"}

app.include_router(meeting_router, prefix="/api/v1/meeting", tags=["Meeting"])

# uvicorn app.main:app --reload  :cmd to run backend in dev mode

# pip install yt-dlp
# yt-dlp -o "C:\Users\signity\Downloads\%(title)s.%(ext)s" "YOUTUBE_URL"

# command for redis :    exec -it stoic_blackwell redis-cli ping
# celery -A app.core.celery_app.celery_app worker --pool=solo --loglevel=info

