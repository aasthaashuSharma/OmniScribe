from pyannote.audio import Pipeline
import os
from dotenv import load_dotenv

load_dotenv()
HF_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

print("Loading diarization model on CPU...")

# ✅ LOAD ONLY ONCE
diarization_pipeline = Pipeline.from_pretrained(
    "pyannote/speaker-diarization",
    use_auth_token=HF_TOKEN
)

def get_diarization_model():
    return diarization_pipeline