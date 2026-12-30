"""FastAPI backend for Notes-to-Quiz Generator (all 8 core modules)."""

from __future__ import annotations

import hashlib
import io
import json
import os
import secrets
import time
import zipfile
import xml.etree.ElementTree as ET
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import AsyncIterator, List, Optional

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field

try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
except ImportError:
    pass

try:
    from .database import get_connection, init_db, serialize_question
    from .generator import (
        analyze_notes,
        generate_custom_questions,
        validate_question,
    )
except ImportError:
    from database import get_connection, init_db, serialize_question
    from generator import (
        analyze_notes,
        generate_custom_questions,
        validate_question,
    )

MAX_UPLOAD_MB = int(os.environ.get("MAX_UPLOAD_MB", "10"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024
RATE_LIMIT_PER_MINUTE = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "60"))
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    init_db()
    yield


app = FastAPI(title="Notes-to-Quiz Generator API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_request_log: dict[str, deque[float]] = defaultdict(deque)


def _check_rate_limit(request: Request) -> None:
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window = _request_log[client_ip]
    while window and now - window[0] > 60:
        window.popleft()
    if len(window) >= RATE_LIMIT_PER_MINUTE:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute and try again.",
        )
    window.append(now)


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()
    return f"{salt}${digest}"


def _verify_password(password: str, stored: str) -> bool:
    if "$" not in stored:
        return False
    salt, _ = stored.split("$", 1)
    return secrets.compare_digest(_hash_password(password, salt), stored)


def _extract_pdf_text(data: bytes) -> str:
    try:
        import pymupdf
    except ImportError as exc:
        raise HTTPException(
            status_code=500,
            detail="PDF support requires PyMuPDF. Install backend dependencies.",
        ) from exc
    try:
        doc = pymupdf.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Could not read PDF file. Check that it is not corrupted or password-protected.",
        ) from exc
    pages: list[str] = []
    try:
        for page in doc:
            pages.append(page.get_text("text"))
    finally:
        doc.close()
    return "\n\n".join(pages).strip()


def _extract_docx_text(data: bytes) -> str:
    """Extract paragraph text from DOCX without extra external dependencies."""
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        paragraphs = []
        for para in root.iter(f"{ns}p"):
            texts = [t.text for t in para.iter(f"{ns}t") if t.text]
            if texts:
                paragraphs.append("".join(texts))
        return "\n".join(paragraphs).strip()
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Could not read DOCX file. Make sure it is a valid .docx document.",
        ) from exc


def _extract_file_text(filename: str, data: bytes) -> str:
    low = filename.lower()
    if low.endswith(".pdf"):
        return _extract_pdf_text(data)
    if low.endswith(".docx"):
        return _extract_docx_text(data)
    if low.endswith(".txt") or low.endswith(".md"):
        try:
            return data.decode("utf-8").strip()
        except UnicodeDecodeError:
            return data.decode("latin-1", errors="ignore").strip()
    raise HTTPException(
        status_code=400,
        detail=f"Unsupported file type: {filename}. Upload PDF, DOCX, or TXT files.",
    )


def _save_note(title: str, content: str, user_id: Optional[int] = None) -> dict:
    analysis = analyze_notes(content)
    clean_title = title.strip() or "Untitled notes"
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO notes (user_id, title, content, summary, topics_json, concepts_json, keywords_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                clean_title,
                content,
                analysis["summary"],
                json.dumps(analysis["topics"]),
                json.dumps(analysis["key_concepts"]),
                json.dumps(analysis["keywords"]),
            ),
        )
        note_id = cur.lastrowid
    return {
        "id": note_id,
        "title": clean_title,
        "character_count": len(content),
        **analysis,
    }


def _save_questions(note_id: int, questions: list[dict]) -> list[dict]:
    saved = []
    with get_connection() as conn:
        conn.execute("DELETE FROM questions WHERE note_id = ?", (note_id,))
        for q in questions:
            cur = conn.execute(
                """
                INSERT INTO questions
                    (note_id, qtype, difficulty, question, options, correct_index, answer_text, explanation, topic, source_line)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    note_id,
                    q.get("qtype", "mcq"),
                    q.get("difficulty", "Medium"),
                    q["question"],
                    json.dumps(q.get("options", [])),
                    int(q.get("correct_index", 0)),
                    q.get("answer_text", ""),
                    q.get("explanation", ""),
                    q.get("topic", "General"),
                    q.get("source_line", ""),
                ),
            )
            saved.append({"id": cur.lastrowid, "note_id": note_id, **q})
    return saved


# ---------- Health ----------
@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok"}


# ---------- Module 1: Auth & Profile ----------
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    university: str = Field(default="", max_length=120)
    college: str = Field(default="", max_length=120)
    branch: str = Field(default="", max_length=80)
    semester: str = Field(default="", max_length=40)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str
    new_password: str = Field(..., min_length=6, max_length=128)


class ProfileUpdateRequest(BaseModel):
    user_id: int
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=120)
    university: str = Field(default="", max_length=120)
    college: str = Field(default="", max_length=120)
    branch: str = Field(default="", max_length=80)
    semester: str = Field(default="", max_length=40)
    target_study_hours: str = Field(default="", max_length=20)


def _user_dict(row) -> dict:
    keys = row.keys()
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "university": row["university"] if "university" in keys else "",
        "college": row["college"] if "college" in keys else "",
        "branch": row["branch"] if "branch" in keys else "",
        "semester": row["semester"] if "semester" in keys else "",
        "target_study_hours": row["target_study_hours"] if "target_study_hours" in keys else "",
    }


@app.post("/api/auth/register")
def register(payload: RegisterRequest) -> dict:
    email = payload.email.strip().lower()
    pw_hash = _hash_password(payload.password)
    with get_connection() as conn:
        exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if exists:
            raise HTTPException(status_code=400, detail="An account with this email already exists.")
        cur = conn.execute(
            """
            INSERT INTO users (name, email, password_hash, university, college, branch, semester)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.name.strip(),
                email,
                pw_hash,
                payload.university.strip(),
                payload.college.strip(),
                payload.branch.strip(),
                payload.semester.strip(),
            ),
        )
        user_id = cur.lastrowid
        token = secrets.token_urlsafe(32)
        conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, user_id))
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return {"token": token, "user": _user_dict(row)}


@app.post("/api/auth/login")
def login(payload: LoginRequest) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not row or not _verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        token = secrets.token_urlsafe(32)
        conn.execute("INSERT INTO sessions (token, user_id) VALUES (?, ?)", (token, row["id"]))
    return {"token": token, "user": _user_dict(row)}


class ChangePasswordRequest(BaseModel):
    email: str
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


@app.post("/api/auth/change-password")
def change_password(payload: ChangePasswordRequest) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, password_hash FROM users WHERE email = ?", (email,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="No account found with that email.")
        if not _verify_password(payload.current_password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Current password is incorrect.")
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (_hash_password(payload.new_password), row["id"]),
        )
    return {"changed": True, "message": "Password changed successfully."}


class DeleteAccountRequest(BaseModel):
    email: str


@app.delete("/api/auth/account")
def delete_account(payload: DeleteAccountRequest) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Account not found.")
        conn.execute("DELETE FROM sessions WHERE user_id = ?", (row["id"],))
        conn.execute("DELETE FROM users WHERE id = ?", (row["id"],))
    return {"deleted": True, "message": "Account deleted permanently."}


@app.post("/api/auth/forgot-password")
def forgot_password(payload: ForgotPasswordRequest) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        row = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="No account found with that email.")
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (_hash_password(payload.new_password), row["id"]),
        )
    return {"reset": True, "message": "Password updated. You can now sign in with your new password."}


@app.put("/api/auth/profile")
def update_profile(payload: ProfileUpdateRequest) -> dict:
    email = payload.email.strip().lower()
    with get_connection() as conn:
        conn.execute(
            """
            UPDATE users
            SET name = ?, email = ?, university = ?, college = ?, branch = ?, semester = ?, target_study_hours = ?
            WHERE id = ?
            """,
            (
                payload.name.strip(),
                email,
                payload.university.strip(),
                payload.college.strip(),
                payload.branch.strip(),
                payload.semester.strip(),
                payload.target_study_hours.strip(),
                payload.user_id,
            ),
        )
        row = conn.execute("SELECT * FROM users WHERE id = ?", (payload.user_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="User not found.")
    return _user_dict(row)


# ---------- Module 2 & 3: Notes Upload (PDF, DOCX, TXT, Multi-file, Text) + Analysis ----------
class TextNoteRequest(BaseModel):
    title: str = Field(default="Untitled notes", max_length=120)
    content: str = Field(..., min_length=1)
    count: int = Field(default=5, ge=1, le=20)
    difficulty: str = Field(default="Medium")
    qtypes: List[str] = Field(default_factory=lambda: ["mcq"])


@app.get("/api/notes")
def list_notes() -> list[dict]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                n.id,
                n.title,
                length(n.content) AS character_count,
                n.summary,
                n.topics_json,
                n.keywords_json,
                n.created_at,
                (SELECT COUNT(*) FROM questions q WHERE q.note_id = n.id) AS question_count
            FROM notes n
            ORDER BY n.id DESC
            """
        ).fetchall()
    return [
        {
            "id": r["id"],
            "title": r["title"],
            "character_count": r["character_count"],
            "summary": r["summary"] or "",
            "topics": json.loads(r["topics_json"] or "[]"),
            "keywords": json.loads(r["keywords_json"] or "[]"),
            "created_at": r["created_at"],
            "question_count": r["question_count"],
        }
        for r in rows
    ]


@app.get("/api/notes/{note_id}")
def get_note_detail(note_id: int) -> dict:
    with get_connection() as conn:
        note = conn.execute(
            "SELECT * FROM notes WHERE id = ?", (note_id,)
        ).fetchone()
        if not note:
            raise HTTPException(status_code=404, detail="Notes not found.")
    return {
        "id": note["id"],
        "title": note["title"],
        "content": note["content"],
        "summary": note["summary"] or "",
        "topics": json.loads(note["topics_json"] or "[]"),
        "key_concepts": json.loads(note["concepts_json"] or "[]"),
        "keywords": json.loads(note["keywords_json"] or "[]"),
        "created_at": note["created_at"],
    }


@app.delete("/api/notes/{note_id}")
def delete_note(note_id: int) -> dict:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Notes not found.")
    return {"deleted": True, "id": note_id}


@app.post("/api/notes/text")
def create_note_from_text(payload: TextNoteRequest, request: Request) -> dict:
    _check_rate_limit(request)
    content = payload.content.strip()
    if len(content) < 40:
        raise HTTPException(status_code=400, detail="Enter at least 40 characters of notes.")
    note = _save_note(payload.title, content)
    questions = generate_custom_questions(
        content, count=payload.count, qtypes=payload.qtypes, difficulty=payload.difficulty
    )
    saved_questions = _save_questions(note["id"], questions)
    return {"note": note, "questions": saved_questions}


@app.post("/api/notes/upload")
async def upload_multiple_notes(
    request: Request,
    files: List[UploadFile] = File(...),
    title: str = Form(default=""),
) -> dict:
    _check_rate_limit(request)
    if not files:
        raise HTTPException(status_code=400, detail="Select at least one file.")

    combined_parts: list[str] = []
    names: list[str] = []
    for f in files:
        raw = await f.read()
        if not raw:
            continue
        if len(raw) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail=f"{f.filename} exceeds maximum size of {MAX_UPLOAD_MB} MB.",
            )
        text = _extract_file_text(f.filename or "note.txt", raw)
        if text:
            names.append(f.filename or "file")
            combined_parts.append(f"# {f.filename}\n{text}")

    full_text = "\n\n".join(combined_parts).strip()
    if len(full_text) < 40:
        raise HTTPException(
            status_code=422,
            detail="Not enough readable text found in the uploaded files.",
        )

    note_title = title.strip() or (names[0].rsplit(".", 1)[0] if len(names) == 1 else f"Combined ({len(names)} files)")
    note = _save_note(note_title, full_text)
    return {"note": note, "files_processed": names}


# Keep single PDF route for backward compatibility
@app.post("/api/notes/pdf")
async def create_quiz_from_pdf(
    request: Request,
    file: UploadFile = File(...),
    title: str = Form(default=""),
    count: int = Form(default=5),
) -> dict:
    _check_rate_limit(request)
    raw = await file.read()
    text = _extract_file_text(file.filename or "note.pdf", raw)
    if len(text) < 40:
        raise HTTPException(status_code=422, detail="No readable text found in this file.")
    note_title = title.strip() or (file.filename or "Notes").rsplit(".", 1)[0]
    note = _save_note(note_title, text)
    qs = generate_custom_questions(text, count=max(1, min(int(count), 20)), qtypes=["mcq"])
    saved = _save_questions(note["id"], qs)
    return {"note": note, "questions": saved}


# ---------- Module 4 & 5: Customized Quiz Generation ----------
class CustomGenerateRequest(BaseModel):
    count: int = Field(default=5, ge=1, le=20)
    difficulty: str = Field(default="Medium")
    qtypes: List[str] = Field(default_factory=lambda: ["mcq"])
    topics: List[str] = Field(default_factory=list)
    prompt: str = Field(default="")
    settings: dict = Field(default_factory=dict)


@app.post("/api/notes/{note_id}/generate")
def generate_quiz_for_note(note_id: int, payload: CustomGenerateRequest) -> dict:
    with get_connection() as conn:
        note = conn.execute("SELECT id, title, content FROM notes WHERE id = ?", (note_id,)).fetchone()
        if not note:
            raise HTTPException(status_code=404, detail="Notes not found.")

    content = note["content"]
    user_prompt = (payload.prompt or "").strip()
    if user_prompt:
        # Prioritize lines/sentences that match keywords from the staff's prompt
        stop = {"focus", "create", "generate", "make", "from", "with", "that", "this", "about", "questions", "quiz", "only", "based", "give", "using", "important", "please", "more", "most"}
        keywords = [w.lower() for w in user_prompt.replace(",", " ").replace(".", " ").split() if len(w) > 3 and w.lower() not in stop]
        if keywords:
            lines = [ln.strip() for ln in content.splitlines() if ln.strip()]
            matched = [ln for ln in lines if any(k in ln.lower() for k in keywords)]
            if len(matched) >= 2:
                content = "\n".join(matched + [ln for ln in lines if ln not in matched])

    analysis = analyze_notes(content)
    qs = generate_custom_questions(
        content,
        count=payload.count,
        qtypes=payload.qtypes,
        difficulty=payload.difficulty,
        selected_topics=payload.topics or analysis.get("topics") or None,
        user_prompt=user_prompt,
    )
    if not qs:
        raise HTTPException(
            status_code=502,
            detail="AI question generation failed. Please verify your API key in backend/.env and try again.",
        )
    saved = _save_questions(note_id, qs)
    if payload.settings:
        with get_connection() as conn:
            conn.execute(
                "UPDATE notes SET quiz_settings_json = ? WHERE id = ?",
                (json.dumps(payload.settings), note_id),
            )
    return {
        "note": {"id": note["id"], "title": note["title"]},
        "questions": saved,
        "analysis": analysis,
        "prompt_used": user_prompt,
        "settings": payload.settings,
    }


@app.get("/api/notes/{note_id}/questions")
def get_note_questions(note_id: int) -> dict:
    with get_connection() as conn:
        note = conn.execute(
            "SELECT id, title, length(content) AS character_count, COALESCE(quiz_settings_json, '{}') AS quiz_settings_json FROM notes WHERE id = ?",
            (note_id,),
        ).fetchone()
        if not note:
            raise HTTPException(status_code=404, detail="Notes not found.")
        rows = conn.execute(
            "SELECT * FROM questions WHERE note_id = ? ORDER BY id ASC", (note_id,)
        ).fetchall()
    settings = json.loads(note["quiz_settings_json"] or "{}")
    return {
        "note": {"id": note["id"], "title": note["title"], "character_count": note["character_count"]},
        "questions": [serialize_question(r) for r in rows],
        "settings": settings,
    }


class QuestionCreateUpdateRequest(BaseModel):
    qtype: str = Field(default="mcq")
    difficulty: str = Field(default="Medium")
    question: str = Field(..., min_length=1)
    options: List[str] = Field(default_factory=list)
    correct_index: int = Field(default=0)
    answer_text: str = Field(default="")
    explanation: str = Field(default="")
    topic: str = Field(default="General")
    source_line: str = Field(default="")


@app.post("/api/notes/{note_id}/questions")
def add_question_to_note(note_id: int, payload: QuestionCreateUpdateRequest) -> dict:
    with get_connection() as conn:
        exists = conn.execute("SELECT id FROM notes WHERE id = ?", (note_id,)).fetchone()
        if not exists:
            raise HTTPException(status_code=404, detail="Notes not found.")
        cur = conn.execute(
            """
            INSERT INTO questions
                (note_id, qtype, difficulty, question, options, correct_index, answer_text, explanation, topic, source_line)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                note_id,
                payload.qtype,
                payload.difficulty,
                payload.question.strip(),
                json.dumps(payload.options),
                payload.correct_index,
                payload.answer_text,
                payload.explanation,
                payload.topic.strip() or "General",
                payload.source_line,
            ),
        )
        new_id = cur.lastrowid
    return {"id": new_id, "note_id": note_id, **payload.model_dump()}


@app.put("/api/questions/{question_id}")
def update_question(question_id: int, payload: QuestionCreateUpdateRequest) -> dict:
    with get_connection() as conn:
        row = conn.execute("SELECT note_id FROM questions WHERE id = ?", (question_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Question not found.")
        conn.execute(
            """
            UPDATE questions
            SET qtype = ?, difficulty = ?, question = ?, options = ?, correct_index = ?,
                answer_text = ?, explanation = ?, topic = ?, source_line = ?
            WHERE id = ?
            """,
            (
                payload.qtype,
                payload.difficulty,
                payload.question.strip(),
                json.dumps(payload.options),
                payload.correct_index,
                payload.answer_text,
                payload.explanation,
                payload.topic.strip() or "General",
                payload.source_line,
                question_id,
            ),
        )
    return {"id": question_id, "note_id": row["note_id"], **payload.model_dump()}


@app.delete("/api/questions/{question_id}")
def delete_question(question_id: int) -> dict:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM questions WHERE id = ?", (question_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Question not found.")
    return {"deleted": True, "id": question_id}


# ---------- Module 6 & 7: Take Quiz & Results ----------
class AnswerSubmission(BaseModel):
    question_id: int
    selected_index: int = Field(default=-1)
    selected_text: str = Field(default="")


class AttemptRequest(BaseModel):
    note_id: int
    student_name: str = Field(default="Student")
    student_roll: str = Field(default="")
    time_taken_seconds: int = Field(default=0, ge=0)
    answers: List[AnswerSubmission]


@app.post("/api/attempts")
def submit_attempt(payload: AttemptRequest) -> dict:
    if not payload.answers:
        raise HTTPException(status_code=400, detail="No answers submitted.")

    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM questions WHERE note_id = ? ORDER BY id ASC",
            (payload.note_id,),
        ).fetchall()
        if not rows:
            raise HTTPException(status_code=404, detail="No questions found.")

        q_map = {r["id"]: serialize_question(r) for r in rows}
        a_map = {a.question_id: a for a in payload.answers}

        score = 0
        details = []
        topic_stats: dict[str, dict[str, int]] = {}

        for q_id, q in q_map.items():
            sub = a_map.get(q_id)
            sel_idx = sub.selected_index if sub else -1
            sel_text = (sub.selected_text if sub else "").strip()

            if q["qtype"] in ("fill_blank", "short_answer"):
                target = (q.get("answer_text") or "").strip().lower()
                user_val = sel_text.lower()
                if q["qtype"] == "fill_blank":
                    is_correct = bool(target) and user_val == target
                else:
                    is_correct = bool(user_val) and any(
                        w in target for w in user_val.split() if len(w) > 3
                    )
            else:
                is_correct = sel_idx == q["correct_index"]

            if is_correct:
                score += 1

            stat = topic_stats.setdefault(q["topic"] or "General", {"correct": 0, "total": 0})
            stat["total"] += 1
            if is_correct:
                stat["correct"] += 1

            details.append(
                {
                    "question_id": q_id,
                    "qtype": q["qtype"],
                    "question": q["question"],
                    "options": q["options"],
                    "selected_index": sel_idx,
                    "selected_text": sel_text,
                    "correct_index": q["correct_index"],
                    "answer_text": q.get("answer_text", ""),
                    "is_correct": is_correct,
                    "explanation": q["explanation"],
                    "topic": q["topic"],
                    "source_line": q["source_line"],
                }
            )

        total = len(q_map)
        cur = conn.execute(
            "INSERT INTO attempts (user_id, note_id, score, total, time_taken_seconds, student_name, student_roll) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                None,
                payload.note_id,
                score,
                total,
                payload.time_taken_seconds,
                payload.student_name.strip() or "Student",
                payload.student_roll.strip(),
            ),
        )
        attempt_id = cur.lastrowid

        for d in details:
            conn.execute(
                """
                INSERT INTO answers (attempt_id, question_id, selected_index, selected_text, is_correct)
                VALUES (?, ?, ?, ?, ?)
                """,
                (attempt_id, d["question_id"], d["selected_index"], d["selected_text"], int(d["is_correct"])),
            )

    topics = [
        {
            "topic": name,
            "correct": stat["correct"],
            "total": stat["total"],
            "accuracy": round((stat["correct"] / stat["total"]) * 100) if stat["total"] else 0,
        }
        for name, stat in topic_stats.items()
    ]
    topics.sort(key=lambda t: t["accuracy"])

    return {
        "attempt_id": attempt_id,
        "score": score,
        "total": total,
        "percentage": round((score / total) * 100) if total else 0,
        "time_taken_seconds": payload.time_taken_seconds,
        "topics": topics,
        "results": details,
    }


@app.get("/api/attempts/{attempt_id}/download")
def download_attempt_report(attempt_id: int) -> PlainTextResponse:
    with get_connection() as conn:
        att = conn.execute(
            """
            SELECT a.*, n.title AS note_title
            FROM attempts a JOIN notes n ON n.id = a.note_id
            WHERE a.id = ?
            """,
            (attempt_id,),
        ).fetchone()
        if not att:
            raise HTTPException(status_code=404, detail="Attempt not found.")
        rows = conn.execute(
            """
            SELECT q.question, q.explanation, q.answer_text, q.options, q.correct_index,
                   ans.selected_index, ans.selected_text, ans.is_correct
            FROM answers ans JOIN questions q ON q.id = ans.question_id
            WHERE ans.attempt_id = ?
            """,
            (attempt_id,),
        ).fetchall()

    pct = round((att["score"] / att["total"]) * 100) if att["total"] else 0
    lines = [
        f"Notes-to-Quiz Generator — Result Report",
        f"Quiz: {att['note_title']}",
        f"Date: {att['date']}",
        f"Score: {att['score']} / {att['total']} ({pct}%)",
        f"Time taken: {att['time_taken_seconds']}s",
        "=" * 50,
        "",
    ]
    for i, r in enumerate(rows, 1):
        opts = json.loads(r["options"])
        correct_str = r["answer_text"] or (opts[r["correct_index"]] if opts and 0 <= r["correct_index"] < len(opts) else "")
        lines.extend(
            [
                f"Q{i}. {r['question']}",
                f"Result: {'Correct' if r['is_correct'] else 'Incorrect'}",
                f"Correct Answer: {correct_str}",
                f"Explanation: {r['explanation']}",
                "",
            ]
        )
    return PlainTextResponse(
        content="\n".join(lines),
        headers={"Content-Disposition": f'attachment; filename="quiz-result-{attempt_id}.txt"'},
    )


@app.get("/api/staff/results")
def get_staff_results() -> list[dict]:
    """Return all student submissions linked to quizzes created by staff."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                a.id AS attempt_id,
                a.note_id,
                n.title AS quiz_title,
                COALESCE(a.student_name, 'Student') AS student_name,
                COALESCE(a.student_roll, '') AS student_roll,
                a.score,
                a.total,
                COALESCE(a.time_taken_seconds, 0) AS time_taken_seconds,
                a.date
            FROM attempts a
            JOIN notes n ON n.id = a.note_id
            ORDER BY a.id DESC
            """
        ).fetchall()
    return [
        {
            **dict(r),
            "percentage": round((r["score"] / r["total"]) * 100) if r["total"] else 0,
        }
        for r in rows
    ]


@app.get("/api/quizzes/history")
def get_quizzes_history() -> list[dict]:
    """Return full details and attendee count for every quiz created."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                n.id AS note_id,
                n.title,
                n.created_at,
                (SELECT COUNT(*) FROM questions q WHERE q.note_id = n.id) AS question_count,
                (SELECT COUNT(*) FROM attempts a WHERE a.note_id = n.id) AS attendee_count,
                (SELECT ROUND(AVG(CASE WHEN a.total > 0 THEN (CAST(a.score AS FLOAT) / a.total) * 100 ELSE 0 END))
                 FROM attempts a WHERE a.note_id = n.id) AS avg_percentage,
                (SELECT ROUND(MAX(CASE WHEN a.total > 0 THEN (CAST(a.score AS FLOAT) / a.total) * 100 ELSE 0 END))
                 FROM attempts a WHERE a.note_id = n.id) AS high_percentage,
                (SELECT MAX(a.date) FROM attempts a WHERE a.note_id = n.id) AS last_attempt_date
            FROM notes n
            WHERE (SELECT COUNT(*) FROM questions q WHERE q.note_id = n.id) > 0
            ORDER BY n.id DESC
            """
        ).fetchall()
    return [
        {
            "note_id": r["note_id"],
            "title": r["title"],
            "created_at": r["created_at"],
            "question_count": r["question_count"],
            "attendee_count": r["attendee_count"],
            "avg_percentage": int(r["avg_percentage"]) if r["avg_percentage"] is not None else 0,
            "high_percentage": int(r["high_percentage"]) if r["high_percentage"] is not None else 0,
            "last_attempt_date": r["last_attempt_date"] or r["created_at"],
        }
        for r in rows
    ]


# ---------- Module 8: Dashboard & History ----------
@app.get("/api/dashboard")
def get_dashboard(days: int = 7) -> dict:
    with get_connection() as conn:
        notes_count = conn.execute("SELECT COUNT(*) FROM notes").fetchone()[0]
        quizzes_count = conn.execute("SELECT COUNT(DISTINCT note_id) FROM questions").fetchone()[0]
        avg_row = conn.execute(
            "SELECT AVG(CASE WHEN total > 0 THEN (CAST(score AS FLOAT) / total) * 100 ELSE 0 END) FROM attempts"
        ).fetchone()[0]
        average_score = round(avg_row) if avg_row is not None else 0

        recent_attempts = conn.execute(
            """
            SELECT a.id, a.note_id, n.title AS quiz_title, a.score, a.total, a.time_taken_seconds, a.date
            FROM attempts a JOIN notes n ON n.id = a.note_id
            ORDER BY a.id DESC LIMIT 20
            """
        ).fetchall()

        recent_notes = conn.execute(
            "SELECT id, title, created_at FROM notes ORDER BY id DESC LIMIT 5"
        ).fetchall()

        ans_rows = conn.execute(
            """
            SELECT q.topic, ans.is_correct
            FROM answers ans JOIN questions q ON q.id = ans.question_id
            """
        ).fetchall()

    activity = []
    for n in recent_notes:
        activity.append(
            {"type": "note_uploaded", "title": n["title"], "meta": "Notes Uploaded", "date": n["created_at"]}
        )
    for a in recent_attempts[:5]:
        pct = round((a["score"] / a["total"]) * 100) if a["total"] else 0
        activity.append(
            {"type": "quiz_completed", "title": a["quiz_title"], "meta": f"Quiz Completed • {pct}%", "date": a["date"]}
        )
    activity.sort(key=lambda x: x["date"] or "", reverse=True)

    recent_quizzes = [
        {
            "attempt_id": a["id"],
            "note_id": a["note_id"],
            "title": a["quiz_title"],
            "question_count": a["total"],
            "score": a["score"],
            "time_taken_seconds": a["time_taken_seconds"] or 0,
            "percentage": round((a["score"] / a["total"]) * 100) if a["total"] else 0,
            "date": a["date"],
        }
        for a in recent_attempts
    ]

    topic_map: dict[str, dict[str, int]] = {}
    for r in ans_rows:
        t = r["topic"] or "General"
        stat = topic_map.setdefault(t, {"correct": 0, "total": 0})
        stat["total"] += 1
        if r["is_correct"]:
            stat["correct"] += 1

    topics = [
        {
            "topic": name,
            "correct": stat["correct"],
            "total": stat["total"],
            "accuracy": round((stat["correct"] / stat["total"]) * 100) if stat["total"] else 0,
        }
        for name, stat in topic_map.items()
    ]
    topics.sort(key=lambda x: x["accuracy"])

    chart = [
        {
            "label": (q["title"][:8] + "..") if len(q["title"]) > 8 else q["title"],
            "percentage": q["percentage"],
        }
        for q in reversed(recent_quizzes[: min(days, 7)])
    ]

    return {
        "summary": {
            "notes_uploaded": notes_count,
            "quizzes_generated": quizzes_count,
            "average_score": average_score,
        },
        "recent_activity": activity[:6],
        "recent_quizzes": recent_quizzes,
        "performance_chart": chart,
        "topics": topics,
    }
