"""Database operations for mentor selections — Supabase backend."""

from collections import Counter
from datetime import datetime, timezone

import pandas as pd
import streamlit as st
from supabase import create_client


@st.cache_resource
def _get_client():
    return create_client(
        st.secrets["supabase"]["url"],
        st.secrets["supabase"]["key"],
    )


def init_db():
    """No-op — table is created in Supabase dashboard."""
    pass


def insert_selection(
    full_name: str,
    email: str,
    region: str,
    language: str,
    mentor_name: str,
    max_capacity: int,
) -> str:
    """Insert a selection. Returns 'ok', 'full', or 'duplicate'."""
    client = _get_client()
    email = email.strip().lower()

    # Check capacity
    count_resp = (
        client.table("selections")
        .select("id", count="exact")
        .eq("mentor_name", mentor_name)
        .execute()
    )
    if count_resp.count is not None and count_resp.count >= max_capacity:
        return "full"

    # Try to insert
    try:
        client.table("selections").insert({
            "full_name": full_name,
            "email": email,
            "region": region,
            "language": language,
            "mentor_name": mentor_name,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return "ok"
    except Exception as e:
        if "duplicate" in str(e).lower() or "unique" in str(e).lower():
            return "duplicate"
        raise


def get_mentor_counts() -> dict[str, int]:
    """Return {mentor_name: count} for all selections."""
    client = _get_client()
    resp = client.table("selections").select("mentor_name").execute()
    names = [row["mentor_name"] for row in resp.data]
    return dict(Counter(names))


def get_all_selections() -> pd.DataFrame:
    """Return all selections as a DataFrame."""
    client = _get_client()
    resp = (
        client.table("selections")
        .select("full_name, email, region, language, mentor_name, created_at")
        .order("created_at")
        .execute()
    )
    if resp.data:
        return pd.DataFrame(resp.data)
    return pd.DataFrame(columns=["full_name", "email", "region", "language", "mentor_name", "created_at"])


def delete_selection_by_email(email: str) -> bool:
    """Delete a selection by email. Returns True if a row was deleted."""
    client = _get_client()
    resp = (
        client.table("selections")
        .delete()
        .eq("email", email.strip().lower())
        .execute()
    )
    return len(resp.data) > 0


def get_selection_by_email(email: str) -> dict | None:
    """Look up an existing selection by email."""
    client = _get_client()
    resp = (
        client.table("selections")
        .select("*")
        .eq("email", email.strip().lower())
        .execute()
    )
    if resp.data:
        return resp.data[0]
    return None
