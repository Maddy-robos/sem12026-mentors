"""Mentor data definitions and filtering logic."""

MAX_CAPACITY = 40  # Hard limit per mentor

MENTORS = [
    {
        "name": "Ketevan",
        "languages": ["English"],
        "regions": ["India"],
        "schedule": "Thu 7:00 PM IST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Puja S Raj",
        "languages": ["English"],
        "regions": ["India"],
        "schedule": "Wed 8:00 PM IST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Prabhav",
        "languages": ["English"],
        "regions": ["India", "UK/Europe/Africa", "Australia/NZ"],
        "schedule": "Thu 9:30 PM IST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Ishvin",
        "languages": ["English"],
        "regions": ["India"],
        "schedule": "Wed 8:00 PM IST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Madhavan",
        "languages": ["English"],
        "regions": ["India", "USA/Canada"],
        "schedule": "Thu 5:00 AM IST / Wed 7:30 PM EST",
        "max_capacity": MAX_CAPACITY,
        "tag": "Brahma Muhurtha",
    },
    {
        "name": "Kishore",
        "languages": ["Hindi"],
        "regions": ["India", "USA/Canada"],
        "schedule": "Thu 5:00 AM IST / Wed evening US",
        "max_capacity": MAX_CAPACITY,
        "tag": "Brahma Muhurtha",
    },
    {
        "name": "Chinmay",
        "languages": ["Hindi+Marathi"],
        "regions": ["India", "USA/Canada"],
        "schedule": "Thu 8:30 PM IST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Ashish",
        "languages": ["English"],
        "regions": ["UK/Europe/Africa", "USA/Canada"],
        "schedule": "Thu 8:00 PM BST / 3:00 PM EST",
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Tanaya",
        "languages": ["English"],
        "regions": ["Australia/NZ"],
        "schedule": "Fri 11:00 AM BST / ~8:00 PM AEST",
        "max_capacity": MAX_CAPACITY,
    },
]

LANGUAGES = ["English", "Hindi", "Hindi+Marathi"]

REGIONS = ["India", "USA/Canada", "UK/Europe/Africa", "Australia/NZ"]

# Explicit mapping: (language, region) -> list of mentor names
# These are hand-curated per the requirements document.
_MENTOR_MAP = {
    ("English", "India"): ["Ketevan", "Puja S Raj", "Prabhav", "Ishvin", "Madhavan"],
    ("English", "USA/Canada"): ["Madhavan", "Ashish"],
    ("English", "UK/Europe/Africa"): ["Ashish", "Prabhav"],
    ("English", "Australia/NZ"): ["Tanaya", "Prabhav"],
    ("Hindi", "India"): ["Kishore"],
    ("Hindi", "USA/Canada"): ["Kishore"],
    ("Hindi", "UK/Europe/Africa"): ["Kishore"],
    ("Hindi", "Australia/NZ"): ["Kishore"],
    ("Hindi+Marathi", "India"): ["Chinmay", "Kishore"],
    ("Hindi+Marathi", "USA/Canada"): ["Chinmay", "Kishore"],
    ("Hindi+Marathi", "UK/Europe/Africa"): ["Chinmay", "Kishore"],
    ("Hindi+Marathi", "Australia/NZ"): ["Chinmay", "Kishore"],
}

_MENTORS_BY_NAME = {m["name"]: m for m in MENTORS}


def get_available_mentors(language: str, region: str) -> list[dict]:
    """Return list of mentor dicts available for the given language + region."""
    names = _MENTOR_MAP.get((language, region), [])
    return [_MENTORS_BY_NAME[n] for n in names if n in _MENTORS_BY_NAME]
