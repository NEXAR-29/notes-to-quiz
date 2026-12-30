"""SQLite database setup and helper functions for Notes-to-Quiz Generator."""

from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from typing import Iterator

DB_PATH = os.environ.get("DATABASE_PATH", os.path.join(os.path.dirname(__file__), "notebench.db"))


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _ensure_column(conn: sqlite3.Connection, table: str, column: str, definition: str) -> None:
    cols = [r["name"] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def init_db() -> None:
    """Create and migrate all tables."""
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                summary TEXT DEFAULT '',
                topics_json TEXT DEFAULT '[]',
                concepts_json TEXT DEFAULT '[]',
                keywords_json TEXT DEFAULT '[]',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                note_id INTEGER NOT NULL,
                qtype TEXT NOT NULL DEFAULT 'mcq',
                difficulty TEXT NOT NULL DEFAULT 'Medium',
                question TEXT NOT NULL,
                options TEXT NOT NULL,
                correct_index INTEGER NOT NULL DEFAULT 0,
                answer_text TEXT DEFAULT '',
                explanation TEXT NOT NULL,
                topic TEXT NOT NULL,
                source_line TEXT NOT NULL,
                FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                note_id INTEGER NOT NULL,
                score INTEGER NOT NULL,
                total INTEGER NOT NULL,
                time_taken_seconds INTEGER DEFAULT 0,
                date TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
                FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS answers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attempt_id INTEGER NOT NULL,
                question_id INTEGER NOT NULL,
                selected_index INTEGER NOT NULL DEFAULT -1,
                selected_text TEXT DEFAULT '',
                is_correct INTEGER DEFAULT 0,
                FOREIGN KEY (attempt_id) REFERENCES attempts (id) ON DELETE CASCADE,
                FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
            );
            """
        )

        # Safe migrations for existing DB files
        _ensure_column(conn, "users", "university", "TEXT DEFAULT ''")
        _ensure_column(conn, "users", "college", "TEXT DEFAULT ''")
        _ensure_column(conn, "users", "branch", "TEXT DEFAULT ''")
        _ensure_column(conn, "users", "semester", "TEXT DEFAULT ''")
        _ensure_column(conn, "users", "target_study_hours", "TEXT DEFAULT ''")
        _ensure_column(conn, "notes", "summary", "TEXT DEFAULT ''")
        _ensure_column(conn, "notes", "topics_json", "TEXT DEFAULT '[]'")
        _ensure_column(conn, "notes", "concepts_json", "TEXT DEFAULT '[]'")
        _ensure_column(conn, "notes", "keywords_json", "TEXT DEFAULT '[]'")
        _ensure_column(conn, "notes", "quiz_settings_json", "TEXT DEFAULT '{}'")
        _ensure_column(conn, "questions", "qtype", "TEXT NOT NULL DEFAULT 'mcq'")
        _ensure_column(conn, "questions", "difficulty", "TEXT NOT NULL DEFAULT 'Medium'")
        _ensure_column(conn, "questions", "answer_text", "TEXT DEFAULT ''")
        _ensure_column(conn, "attempts", "time_taken_seconds", "INTEGER DEFAULT 0")
        _ensure_column(conn, "attempts", "student_name", "TEXT DEFAULT 'Student'")
        _ensure_column(conn, "attempts", "student_roll", "TEXT DEFAULT ''")
        _ensure_column(conn, "answers", "selected_text", "TEXT DEFAULT ''")
        _ensure_column(conn, "answers", "is_correct", "INTEGER DEFAULT 0")


def serialize_question(row: sqlite3.Row) -> dict:
    keys = row.keys()
    return {
        "id": row["id"],
        "note_id": row["note_id"],
        "qtype": row["qtype"] if "qtype" in keys else "mcq",
        "difficulty": row["difficulty"] if "difficulty" in keys else "Medium",
        "question": row["question"],
        "options": json.loads(row["options"]),
        "correct_index": row["correct_index"],
        "answer_text": row["answer_text"] if "answer_text" in keys else "",
        "explanation": row["explanation"],
        "topic": row["topic"],
        "source_line": row["source_line"],
    }
