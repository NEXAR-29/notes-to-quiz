# Notebench — Notes to Quiz

A web application where students paste study notes or upload a PDF, review and edit multiple-choice questions, take the quiz one question at a time, and review explanations with source lines and a topic summary.

## Project Structure

- `backend/` — FastAPI server, SQLite database setup, PDF text extraction (PyMuPDF), and question generator script.
- `frontend/` — React + Vite interface with custom SVG logo, favicon, and icon set.

## Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```

You can also run the question generator directly from the command line:

```bash
python backend/generator.py --input path/to/notes.txt --count 5
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The dev server proxies `/api` requests to `http://127.0.0.1:8000`.

## Configuration

Copy `backend/.env.example` to `backend/.env` to adjust:

- `MAX_UPLOAD_MB` — maximum PDF upload size (default `10`).
- `RATE_LIMIT_PER_MINUTE` — request limit per client IP (default `30`).
- `DATABASE_PATH` — path to the SQLite database file.
- `CORS_ORIGINS` — comma-separated list of allowed frontend origins.
- `MODEL_API_KEY`, `MODEL_API_URL`, `MODEL_NAME` — optional server-side language model endpoint settings. If omitted, the backend builds questions directly from the structure of your notes.

Never commit `.env` to Git.
