import os
import time
import subprocess
import threading
from dotenv import load_dotenv
import json
from app.services.summarization_service import summarize_meeting
from app.services.transcription_service import transcribe_audio
from app.services.diarization_service import diarize_audio
from app.utils.category_util import update_category_count
from app.utils.cache import (
    generate_file_hash,
    get_cache_path,
    load_cache,
    save_cache
)

progress_store = {}
load_dotenv()
HF_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

print("Initializing meeting processing...")
# ---------------- MERGE ----------------

def merge_speakers(transcripts, speakers):

    merged_segments = []
    current_speaker = None
    current_text = []

    for t in transcripts:
        best_speaker = "UNKNOWN"
        max_overlap = 0

        for s in speakers:
            overlap_start = max(t["start"], s["start"])
            overlap_end = min(t["end"], s["end"])
            overlap = max(0, overlap_end - overlap_start)

            if overlap > max_overlap:
                max_overlap = overlap
                best_speaker = s["speaker"]

        if best_speaker != current_speaker:
            if current_speaker is not None:
                merged_segments.append(
                    f"{current_speaker}: {' '.join(current_text)}"
                )
            current_speaker = best_speaker
            current_text = [t["text"]]
        else:
            current_text.append(t["text"])

    if current_speaker:
        merged_segments.append(
            f"{current_speaker}: {' '.join(current_text)}"
        )

    return "\n\n".join(merged_segments)


# ---------------- CONVERT TO WAV ----------------

def convert_to_wav(input_path):

    BASE_DIR = os.path.dirname(os.path.dirname(__file__))
    STORAGE_DIR = os.path.join(BASE_DIR, "storage")
    AUDIO_DIR = os.path.join(STORAGE_DIR, "audio")

    os.makedirs(AUDIO_DIR, exist_ok=True)

    filename = os.path.basename(input_path).rsplit(".", 1)[0]
    wav_path = os.path.join(AUDIO_DIR, f"{filename}.wav")

    command = [
        "ffmpeg",
        "-i", input_path,
        "-vn",
        "-acodec", "pcm_s16le",
        "-ar", "16000",
        "-ac", "1",
        wav_path,
        "-y"
    ]

    subprocess.run(command, check=True)
    return wav_path


# ---------------- MAIN PIPELINE ----------------

def process_meeting(file_path, audio_dir, transcript_dir, results_dir, job_id=None):

    filename = os.path.basename(file_path).rsplit(".", 1)[0]

    # ---------------- STEP 0: HANDLE AUDIO ----------------
    if file_path.endswith(".wav"):
        print("File already WAV, skipping conversion...")
        wav_path = file_path
    else:
        print("Converting to WAV...")
        wav_path = convert_to_wav(file_path)

        # if os.path.exists(file_path):
        #     os.remove(file_path)
        # this deletes the video mtlb uploads m video nhi jaigi

    # ---------------- CACHE CHECK (AFTER CONVERSION) ----------------
    # file_hash = generate_file_hash(wav_path)
    file_hash=filename
    # filhal same file name se cache kar rahe hain
    cache_path = get_cache_path(results_dir, file_hash)

    cached_data = load_cache(cache_path)

    if cached_data:
        print("⚡ Using cached result")
        return {
            "message": "Loaded from cache",
            "summary": cached_data
        }

    # ---------------- STEP 1 & 2 (PARALLEL) ----------------
    print("\nSTEP 1 & 2 — Running in Parallel")

    transcripts = []
    speakers = []

    def run_transcription():
        nonlocal transcripts
        print("Transcription started...")
    
        transcripts = transcribe_audio(wav_path)
    
        print("Transcription done")

    # 🔥 SAVE TRANSCRIPT IMMEDIATELY
        os.makedirs(transcript_dir, exist_ok=True)

        transcript_path = os.path.join(transcript_dir, f"{filename}_raw.txt")

        with open(transcript_path, "w", encoding="utf-8") as f:
            for t in transcripts:
                f.write(f"{t['start']} - {t['end']}: {t['text']}\n")

        print("Transcript saved early ⚡")

    def run_diarization():
        nonlocal speakers
        print("Diarization started...")
        speakers = diarize_audio(wav_path)
        print("Diarization done")

    t1 = threading.Thread(target=run_transcription)
    t2 = threading.Thread(target=run_diarization)

    t1.start()
    t2.start()

    t1.join()
    t2.join()

    # ---------------- STEP 3 ----------------
    print("\nSTEP 3 — Merging")
    merged_text = merge_speakers(transcripts, speakers)

    # ---------------- STEP 4 ----------------
    print("\nSTEP 4 — Summarization")
    start_time = time.time()
    summary = summarize_meeting(merged_text)
    # 🔥 Extract category safely
    category = summary.get("category", "general")
    update_category_count(results_dir, category)

    # 🔥 Create structured meeting object
    meeting_data = {
        "job_id": job_id,
        "category": category,
        "summary": summary,
         **summary ,
        "created_at": time.time()
     }
    print(f"Summarization Time: {round(time.time() - start_time, 2)} sec")


    # ---------------- SAVE OUTPUT ----------------
    os.makedirs(transcript_dir, exist_ok=True)
    os.makedirs(results_dir, exist_ok=True)

    transcript_path = os.path.join(transcript_dir, f"{filename}.txt")
    result_path = os.path.join(results_dir, f"{filename}.json")

    with open(transcript_path, "w", encoding="utf-8") as f:
        f.write(merged_text)

    with open(result_path, "w", encoding="utf-8") as f:
        json.dump(meeting_data, f, indent=4)

    # ---------------- CACHE RESULT ----------------
    save_cache(cache_path, meeting_data)

    # ---------------- CLEANUP ----------------
    if os.path.exists(wav_path) and not file_path.endswith(".wav"):
        os.remove(wav_path)

    # ---------------- RETURN ----------------
    return {
        "message": "Processing complete",
        "transcript_path": transcript_path,
        "summary_path": result_path,
        "summary": summary,
        "category": category
    }