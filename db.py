"""SQLite database operations for mentor selections."""

import sqlite3
from pathlib import Path

import pandas as pd

DB_PATH = Path(__file__).parent / "mentor_selections.db"


def _get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.execute("PRAGMA journal_mode=WAL")
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the selections table if it doesn't exist."""
    conn = _get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS selections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            region TEXT NOT NULL,
            language TEXT NOT NULL,
            mentor_name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def insert_selection(
    full_name: str,
    email: str,
    region: str,
    language: str,
    mentor_name: str,
    max_capacity: int,
) -> str:
    """Insert a selection. Returns 'ok', 'full', or 'duplicate'."""
    conn = _get_conn()
    try:
        cursor = conn.execute(
            "SELECT COUNT(*) as cnt FROM selections WHERE mentor_name = ?",
            (mentor_name,),
        )
        count = cursor.fetchone()["cnt"]
        if count >= max_capacity:
            return "full"
        conn.execute(
            "INSERT INTO selections (full_name, email, region, language, mentor_name) VALUES (?, ?, ?, ?, ?)",
            (full_name, email.strip().lower(), region, language, mentor_name),
        )
        conn.commit()
        return "ok"
    except sqlite3.IntegrityError:
        return "duplicate"
    finally:
        conn.close()


def get_mentor_counts() -> dict[str, int]:
    """Return {mentor_name: count} for all selections."""
    conn = _get_conn()
    rows = conn.execute(
        "SELECT mentor_name, COUNT(*) as cnt FROM selections GROUP BY mentor_name"
    ).fetchall()
    conn.close()
    return {row["mentor_name"]: row["cnt"] for row in rows}


def get_all_selections() -> pd.DataFrame:
    """Return all selections as a DataFrame."""
    conn = _get_conn()
    df = pd.read_sql_query(
        "SELECT full_name, email, region, language, mentor_name, created_at FROM selections ORDER BY created_at",
        conn,
    )
    conn.close()
    return df


def delete_selection_by_email(email: str) -> bool:
    """Delete a selection by email. Returns True if a row was deleted."""
    conn = _get_conn()
    cursor = conn.execute(
        "DELETE FROM selections WHERE email = ?", (email.strip().lower(),)
    )
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted


def get_selection_by_email(email: str) -> dict | None:
    """Look up an existing selection by email."""
    conn = _get_conn()
    row = conn.execute(
        "SELECT * FROM selections WHERE email = ?", (email.strip().lower(),)
    ).fetchone()
    conn.close()
    if row:
        return dict(row)
    return None
