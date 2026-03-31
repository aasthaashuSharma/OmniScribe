# yha apis h
import os
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.tasks.meeting_tasks import process_meeting
from app.utils.category_util import load_categories
import json
import uuid
import re
from app.utils.file_util import clean_filename
from datetime import datetime


router = APIRouter()

# 🔹 BASE_DIR = backend/app
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

# 🔹 storage paths
STORAGE_DIR = os.path.join(BASE_DIR, "storage")
UPLOAD_DIR = os.path.join(STORAGE_DIR, "uploads")
AUDIO_DIR = os.path.join(STORAGE_DIR, "audio")
TRANSCRIPT_DIR = os.path.join(STORAGE_DIR, "transcripts")
RESULTS_DIR = os.path.join(STORAGE_DIR, "results")

# ✅ create all folders
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(TRANSCRIPT_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)


@router.get("/jobs")
def get_history():
    jobs = []
    results_dir = RESULTS_DIR

    for file in os.listdir(results_dir):

        # ✅ only JSON files
        if not file.endswith(".json"):
            continue

        # ✅ ONLY include job files (contain "__")
        if "__" not in file:
            continue

        file_path = os.path.join(results_dir, file)

        with open(file_path, "r") as f:
            job = json.load(f)

        jobs.append({
            "job_id": job.get("job_id"),
            "filename": f"{job.get('filename')}.json",
            "status": job.get("status", "uploaded"),
            "uploaded_at": job.get("uploaded_at", datetime.now().isoformat()),
            "processing_started_at": job.get("processing_started_at"),
            "completed_at": job.get("completed_at"),
        })

    return jobs
    
@router.get("/result/{filename}")
def get_result(filename: str):

    path = os.path.join(RESULTS_DIR, filename)

    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File not found")

    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
    
@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):

    filename = file.filename.lower()
    clean_name = clean_filename(filename)  # ✅ use here

    if filename.endswith((".mp4", ".mov", ".mkv")):
        file_path = os.path.join(UPLOAD_DIR, filename)
    elif filename.endswith((".wav", ".mp3", ".m4a")):
        file_path = os.path.join(AUDIO_DIR, filename)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file type")

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    job_id = str(uuid.uuid4())

    job_data = {
    "job_id": job_id,
    "filename": clean_name,
    "file_path": file_path,
    "status": "uploaded",
    "uploaded_at": datetime.now().isoformat(),
    "processing_started_at": None,
    "completed_at": None
}

    job_file = os.path.join(RESULTS_DIR, f"{clean_name}__{job_id}.json")

    with open(job_file, "w") as f:
        json.dump(job_data, f)

    return job_data

    
def find_job_file(job_id):
    for file in os.listdir(RESULTS_DIR):
        if job_id in file:
            return os.path.join(RESULTS_DIR, file)
    return None


@router.post("/process/{job_id}")
def start_processing(job_id: str):

    job_file = find_job_file(job_id)

    if not job_file:
        raise HTTPException(status_code=404, detail="Job not found")

    with open(job_file, "r") as f:
        job = json.load(f)

    task = process_meeting.delay(
        job["job_id"],
        job["file_path"],
        AUDIO_DIR,
        TRANSCRIPT_DIR,
        RESULTS_DIR
    )

    job["status"] = "processing"
    job["processing_started_at"] = datetime.now().isoformat()
    job["task_id"] = str(task.id)   # in case we want to track the celery task id for debugging or monitoring

    with open(job_file, "w") as f:
        json.dump(job, f)

    return {
        "task_id": task.id,
        "status": "processing"
    }
    
@router.get("/categories")
def get_categories():
    return load_categories(RESULTS_DIR)