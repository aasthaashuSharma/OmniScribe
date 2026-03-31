# 🧠 Meeting Intelligence System (AI Powered)

An end-to-end AI system that processes meeting audio/video and extracts structured insights like attendees, discussion points, action items, risks, and more.

---

## 🚀 Features

* 🎥 Process meeting videos (YouTube/local files)
* 🔊 Audio extraction and preprocessing
* 🧑‍🤝‍🧑 Speaker diarization (who spoke when)
* 📝 Automatic transcription
* 🤖 AI-powered structured summarization
* 🏷️ Smart category detection (e.g., HR, Engineering, Finance)
* 📊 Dynamic insights extraction:

  * discussion points
  * decisions
  * action items
  * risks
  * blockers
* ⚡ Caching system for faster re-processing

---

## 🏗️ Tech Stack

### Backend

* Python
* FastAPI
* OpenAI API (LLM)
* FFmpeg (audio/video processing)

### AI / ML

* Whisper / Speech-to-Text
* Speaker Diarization
* LLM-based structured extraction

### Tools

* yt-dlp (YouTube ingestion)
* Redis + Celery (optional async processing)

---

## 📂 Project Structure

```
meeting_poc/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   │
│   ├── storage/
│   ├── requirements.txt
│   └── .env
│
├── frontend/ (optional)
│   ├── src/
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## ⚙️ Setup Instructions

### 🔹 1. Clone the repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

---

### 🔹 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt
```

---

### 🔹 3. Environment Variables

Create a `.env` file inside `backend/`:

```
OPENAI_API_KEY=your_openai_api_key
HUGGINGFACE_TOKEN=your_hf_token
```

---

### 🔹 4. Install System Dependencies

* Install **FFmpeg**
* Install **Node.js** (required for yt-dlp)

Verify:

```bash
ffmpeg -version
node -v
```

---

### 🔹 5. Run Backend

```bash
uvicorn app.main:app --reload
```

---

### 🔹 6. Frontend Setup (if applicable)

```bash
cd frontend
npm install
npm run dev
```

---

## 🎯 API Usage

### Upload & Process Meeting

```
POST /api/v1/meeting/upload
```

### Get Results

```
GET /api/v1/meeting/{job_id}
```

---

## 📊 Example Output

```json
{
  "category": "education",
  "attendees": ["SPEAKER_01", "SPEAKER_02"],
  "insights": {
    "discussion_points": [...],
    "action_items": [...],
    "risks": [...]
  }
}
```

---

## 🔥 Key Highlights

* Dynamic schema (works for any meeting type)
* Robust error handling and fallback
* Scalable pipeline design
* Real-world system design concepts applied

---

## 🚧 Future Improvements

* 🔍 Semantic search (RAG)
* 📈 Dashboard analytics
* 🧠 Multi-category classification
* ☁️ Deployment (Docker + Cloud)
* ⚡ Async processing (Celery + Redis)


## ⭐ Show Your Support

If you like this project, give it a ⭐ on GitHub!
