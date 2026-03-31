from app.core.celery_app import celery_app
from app.services.meeting_service import process_meeting as process_service
import  os
import json 
from datetime import datetime
from app.utils.category_util import update_category_count

print("✅ Processing completed, updating status...")

def update_job_status(results_dir, job_id, updates):
    print("✅ Processing completed, updating status...")
    for file in os.listdir(results_dir):
        if job_id in file:
            
            file_path = os.path.join(results_dir, file)

            with open(file_path, "r") as f:
                job = json.load(f)

            job.update(updates)

            with open(file_path, "w") as f:
                json.dump(job, f)

            return

@celery_app.task
def process_meeting(job_id, file_path, audio_dir, transcript_dir, results_dir):

    try:
        result = process_service(
            file_path=file_path,
            audio_dir=audio_dir,
            transcript_dir=transcript_dir,
            results_dir=results_dir
        )

        # 🔥 HANDLE BOTH CASES (CRITICAL FIX)
        if "category" in result:
            category = result["category"]
        else:
            category = result.get("summary", {}).get("category", "general")

        print("🔥 CATEGORY DETECTED:", category)

        update_category_count(results_dir, category or "general")

        update_job_status(results_dir, job_id, {
            "status": "completed",
            "completed_at": datetime.now().isoformat()
        })

        return result

    except Exception as e:
        update_job_status(results_dir, job_id, {
            "status": "failed"
        })
        raise e