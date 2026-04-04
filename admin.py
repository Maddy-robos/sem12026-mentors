"""Admin Dashboard — Password-gated view of mentor allocations."""

import streamlit as st

from db import delete_selection_by_email, get_all_selections, get_mentor_counts, init_db
from mentors import MENTORS

# --- Page Config ---
st.set_page_config(
    page_title="Admin | Mentor Selection",
    page_icon="🔒",
    layout="wide",
)

init_db()

# --- Password Gate ---
ADMIN_PASSWORD = st.secrets.get("app", {}).get("admin_password", "sem12026admin")

if "admin_authenticated" not in st.session_state:
    st.session_state.admin_authenticated = False

if not st.session_state.admin_authenticated:
    st.title("Admin Login")
    password = st.text_input("Enter admin password", type="password")
    if st.button("Login"):
        if password == ADMIN_PASSWORD:
            st.session_state.admin_authenticated = True
            st.rerun()
        else:
            st.error("Incorrect password.")
    st.stop()

# --- Dashboard ---
st.title("Mentor Selection — Admin Dashboard")

counts = get_mentor_counts()
df = get_all_selections()
total = len(df)

# --- Summary Metrics ---
st.subheader(f"Total Registrations: {total}")

cols = st.columns(3)
for i, mentor in enumerate(MENTORS):
    name = mentor["name"]
    current = counts.get(name, 0)
    cap = mentor["max_capacity"]
    with cols[i % 3]:
        st.metric(name, f"{current} / {cap}")
        st.progress(min(current / cap, 1.0))

st.divider()

# --- Full Data Table ---
st.subheader("All Selections")

if not df.empty:
    # CSV Export
    csv = df.to_csv(index=False)
    st.download_button(
        "Download CSV",
        csv,
        "mentor_selections.csv",
        "text/csv",
        use_container_width=True,
    )
    st.dataframe(df, use_container_width=True, hide_index=True)
else:
    st.info("No selections yet.")

st.divider()

# --- Per-Mentor Breakdown ---
st.subheader("Per-Mentor Breakdown")

for mentor in MENTORS:
    name = mentor["name"]
    current = counts.get(name, 0)
    schedule = next(iter(mentor["schedule_by_region"].values()))
    with st.expander(f"{name} — {current}/{mentor['max_capacity']} ({schedule})"):
        if not df.empty:
            mentor_df = df[df["mentor_name"] == name]
            if not mentor_df.empty:
                st.dataframe(
                    mentor_df[["full_name", "email", "region", "language", "created_at"]],
                    use_container_width=True,
                    hide_index=True,
                )
            else:
                st.info("No students assigned yet.")
        else:
            st.info("No students assigned yet.")

st.divider()

# --- Delete Erroneous Entries ---
st.subheader("Delete Entry")
st.caption("Remove an erroneous selection by email. The student will be able to re-submit.")

delete_email = st.text_input("Email of entry to delete", placeholder="student@example.com")
if st.button("Delete Entry", type="secondary"):
    if not delete_email or "@" not in delete_email:
        st.error("Please enter a valid email address.")
    else:
        if delete_selection_by_email(delete_email):
            st.success(f"Deleted entry for **{delete_email}**. The page will refresh.")
            st.rerun()
        else:
            st.warning(f"No entry found for **{delete_email}**.")
