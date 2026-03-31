from app.models.whisper import get_whisper_model

model = get_whisper_model()



def transcribe_audio(audio_path: str):
    try:
        segments, _ = model.transcribe(audio_path,
                                       beam_size=1,        # 🔥 faster
    vad_filter=True     )# skip silence )

        results = []
        for s in segments:
            results.append({
                "start": s.start,
                "end": s.end,
                "text": s.text.strip()
            })

        return results

    except Exception as e:
        print(f"Transcription error: {e}")
        return []

