import os
import uuid
import json
import re


def generate_meeting_id():
    return str(uuid.uuid4())


def ensure_directory(path: str):
    if not os.path.exists(path):
        os.makedirs(path)


def save_uploaded_file(upload_dir: str, meeting_id: str, filename: str, file_bytes: bytes):
    ensure_directory(upload_dir)

    safe_filename = filename.replace(" ", "_").replace("(", "").replace(")", "")
    file_path = os.path.join(upload_dir, f"{meeting_id}_{safe_filename}")

    with open(file_path, "wb") as f:
        f.write(file_bytes)

    return file_path


def save_text_file(file_path: str, text: str):
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(text)


def save_json_file(file_path: str, data: dict):
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)


def read_json_file(file_path: str):
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)
    
    
def clean_filename(filename: str) -> str:
    name = os.path.splitext(filename)[0]
    name = re.sub(r'[^a-zA-Z0-9]+', '_', name)
    return name.lower()
