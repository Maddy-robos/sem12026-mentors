"""Mentor Selection Tool — Student-facing Streamlit app."""

import streamlit as st

from db import delete_selection_by_email, get_mentor_counts, get_selection_by_email, init_db, insert_selection
from mentors import LANGUAGES, REGIONS, get_available_mentors

# --- Page Config ---
st.set_page_config(
    page_title="Mentor Selection | SEM12026",
    page_icon="🎓",
    layout="centered",
)

# --- Init DB ---
init_db()

# --- Custom CSS ---
st.markdown("""
<style>
    .mentor-card {
        padding: 1rem;
        border-radius: 0.5rem;
        margin-bottom: 0.5rem;
        border: 1px solid #e0e0e0;
    }
    .slots-green { color: #2e7d32; font-weight: bold; }
    .slots-yellow { color: #f9a825; font-weight: bold; }
    .slots-red { color: #c62828; font-weight: bold; }
    .tag { background: #fff3e0; color: #e65100; padding: 2px 8px; border-radius: 12px; font-size: 0.8em; }
</style>
""", unsafe_allow_html=True)

# --- Header ---
st.title("Mentor Selection Form")
st.markdown(
    "Select your mentor based on your **language**, **region**, and **availability**. "
    "Each mentor has a maximum of **40 mentees**. Slots are first-come, first-served."
)
st.divider()

# --- Check if already submitted ---
check_email = st.text_input(
    "Enter your email to check if you've already submitted",
    key="check_email",
    placeholder="your.email@example.com",
)
editing = False
existing = None
if check_email and "@" in check_email:
    existing = get_selection_by_email(check_email)
    if existing:
        st.success(
            f"You've already selected **{existing['mentor_name']}** "
            f"(Region: {existing['region']}, Language: {existing['language']})."
        )
        if st.button("Edit My Selection"):
            st.session_state["edit_mode"] = True

        if not st.session_state.get("edit_mode"):
            st.stop()
        else:
            editing = True
            st.info("Make your new selection below. Your previous choice will be replaced on submit.")

st.divider()

# --- Step 1: Language & Region ---
st.subheader("Step 1: Your Details")

# Pre-select language/region if editing
default_lang = 0
default_region = 0
if editing and existing:
    if existing["language"] in LANGUAGES:
        default_lang = LANGUAGES.index(existing["language"]) + 1
    if existing["region"] in REGIONS:
        default_region = REGIONS.index(existing["region"]) + 1

lang_options = ["-- Select your language --"] + LANGUAGES
region_options = ["-- Select your region --"] + REGIONS

col1, col2 = st.columns(2)
with col1:
    language = st.selectbox("Preferred Language", lang_options, index=default_lang)
with col2:
    region = st.selectbox("Your Region", region_options, index=default_region)

if language == "-- Select your language --" or region == "-- Select your region --":
    st.info("Please select your language and region above to see available mentors.")
    st.stop()

# --- Step 2: Show filtered mentors ---
st.subheader("Step 2: Choose Your Mentor")

mentors = get_available_mentors(language, region)
counts = get_mentor_counts()

if not mentors:
    st.warning("No mentors available for this language + region combination. Please contact the organizers.")
    st.stop()

# Build mentor options with slot info
mentor_options = []
mentor_details = {}
for m in mentors:
    current = counts.get(m["name"], 0)
    remaining = m["max_capacity"] - current
    mentor_options.append(m["name"])
    mentor_details[m["name"]] = {
        "schedule": m["schedule"],
        "remaining": remaining,
        "max_capacity": m["max_capacity"],
        "current": current,
        "tag": m.get("tag"),
    }

# Display mentor cards
for name, details in mentor_details.items():
    remaining = details["remaining"]
    if remaining > 10:
        slot_class = "slots-green"
        slot_text = f"{remaining} slots available"
    elif remaining > 0:
        slot_class = "slots-yellow"
        slot_text = f"Only {remaining} slots left!"
    else:
        slot_class = "slots-red"
        slot_text = "FULL"

    tag_html = f' <span class="tag">{details["tag"]}</span>' if details.get("tag") else ""

    st.markdown(
        f"""<div class="mentor-card">
            <strong>{name}</strong>{tag_html}<br>
            <small>Schedule: {details['schedule']}</small><br>
            <span class="{slot_class}">{slot_text}</span>
            <small>({details['current']}/{details['max_capacity']})</small>
        </div>""",
        unsafe_allow_html=True,
    )

# Filter out full mentors for selection
available_names = [n for n in mentor_options if mentor_details[n]["remaining"] > 0]

if not available_names:
    st.error("All mentors for your language + region are full. Please contact the organizers.")
    st.stop()

selected_mentor = st.radio(
    "Select your mentor",
    available_names,
    format_func=lambda n: f"{n} — {mentor_details[n]['schedule']} ({mentor_details[n]['remaining']} slots left)",
)

# --- Step 3: Submit ---
st.subheader("Step 3: Submit")

default_name = existing["full_name"] if editing and existing else ""
default_email = check_email if editing and check_email else ""

full_name = st.text_input("Full Name", value=default_name, placeholder="Your full name")
email = st.text_input("Email Address", value=default_email, placeholder="your.email@example.com",
                       disabled=editing)

confirm_tz = st.checkbox("I have selected a mentor suitable for my time zone")
confirm_attend = st.checkbox("I will attend sessions consistently")

button_label = "Update Selection" if editing else "Submit Selection"

if st.button(button_label, type="primary", use_container_width=True):
    # Validation
    if not full_name.strip():
        st.error("Please enter your full name.")
    elif not email.strip() or "@" not in email:
        st.error("Please enter a valid email address.")
    elif not confirm_tz or not confirm_attend:
        st.error("Please confirm both checkboxes before submitting.")
    else:
        # If editing, delete old entry first
        if editing:
            delete_selection_by_email(email.strip())

        # Find mentor capacity
        mentor_data = next(m for m in mentors if m["name"] == selected_mentor)
        result = insert_selection(
            full_name=full_name.strip(),
            email=email.strip(),
            region=region,
            language=language,
            mentor_name=selected_mentor,
            max_capacity=mentor_data["max_capacity"],
        )

        if result == "ok":
            st.session_state["edit_mode"] = False
            st.balloons()
            st.success(
                f"You've been assigned to **{selected_mentor}**! "
                f"Session: {mentor_data['schedule']}. See you there!"
            )
        elif result == "duplicate":
            dup = get_selection_by_email(email)
            if dup:
                st.warning(
                    f"You've already submitted! Your mentor is **{dup['mentor_name']}**."
                )
            else:
                st.warning("This email has already been used to submit a selection.")
        elif result == "full":
            st.error(
                f"**{selected_mentor}** just filled up! Please refresh the page and choose another mentor."
            )
