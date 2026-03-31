import whisperx
import torch
import os
from pyannote.audio import Pipeline
from dotenv import load_dotenv

load_dotenv()
HF_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

device = "cuda" if torch.cuda.is_available() else "cpu"

print("Loading WhisperX model...")

model = whisperx.load_model("small", device)

# ✅ correct diarization init
diarize_model = Pipeline.from_pretrained(
    "pyannote/speaker-diarization-3.1",a
    token=HF_TOKEN
)


def process_audio_whisperx(audio_path: str):

    print("STEP 1 — Transcription")
    result = model.transcribe(audio_path)

    print("STEP 2 — Alignment")
    model_a, metadata = whisperx.load_align_model(
        language_code=result["language"],
        device=device
    )

    result = whisperx.align(
        result["segments"],
        model_a,
        metadata,
        audio_path,
        device
    )

    print("STEP 3 — Diarization")
    diarize_segments = diarize_model(audio_path)

    print("STEP 4 — Assign Speakers")
    result = whisperx.assign_word_speakers(
        diarize_segments,
        result
    )

    return result