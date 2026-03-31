import os
import hashlib
import json


def generate_file_hash(file_path: str) -> str:
    with open(file_path, "rb") as f:
        return hashlib.md5(f.read()).hexdigest()


def get_cache_path(results_dir: str, file_hash: str) -> str:
    return os.path.join(results_dir, f"{file_hash}.json")


def load_cache(cache_path: str):
    if os.path.exists(cache_path):
        with open(cache_path, "r") as f:
            return json.load(f)
    return None


def save_cache(cache_path: str, data):
    with open(cache_path, "w") as f:
        json.dump(data, f, indent=4)