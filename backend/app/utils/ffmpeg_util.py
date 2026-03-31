import subprocess

FFMPEG_PATH = r"C:\Users\signity\Downloads\ffmpeg-2026-02-15-git-33b215d155-essentials_build\ffmpeg-2026-02-15-git-33b215d155-essentials_build\bin\ffmpeg.exe"


import subprocess

def convert_to_wav(input_path, output_path):
    command = [
        "ffmpeg",
        "-i", input_path,
        "-ac", "1",
        "-ar", "16000",
        output_path,
        "-y"
    ]
    subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return output_path
