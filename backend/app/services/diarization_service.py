from app.models.diarization import get_diarization_model

pipeline = get_diarization_model()

def diarize_audio(audio_path: str):
    diarization = pipeline(audio_path)

    speakers = []
    for turn, _, speaker in diarization.itertracks(yield_label=True):
        speakers.append({
            "start": turn.start,
            "end": turn.end,
            "speaker": speaker
        })

    return speakers