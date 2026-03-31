from faster_whisper import WhisperModel

print("Loading Whisper model...")

whisper_model = WhisperModel(
    "small",            # or tiny/base
    device="cpu",
    compute_type="int8"
)

def get_whisper_model():
    return whisper_model