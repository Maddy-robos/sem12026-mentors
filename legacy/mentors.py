"""Mentor data definitions and filtering logic."""

MAX_CAPACITY = 40  # Hard limit per mentor

MENTORS = [
    {
        "name": "Ketevan",
        "languages": ["English"],
        "regions": ["India", "USA/Canada"],
        "schedule_by_region": {
            "India": "Fri 7:00 PM IST",
            "USA/Canada": "Fri 9:30 AM EST / 6:30 AM PST (Fri 7:00 PM IST)",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Puja S Raj",
        "languages": ["English"],
        "regions": ["India"],
        "schedule_by_region": {
            "India": "Wed 8:00 PM IST",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Prabhav",
        "languages": ["English"],
        "regions": ["India", "UK/Europe/Africa", "Australia/NZ"],
        "schedule_by_region": {
            "India": "Sat 4:00 PM IST",
            "UK/Europe/Africa": "Sat 11:30 AM BST (Sat 4:00 PM IST)",
            "Australia/NZ": "Sat 8:30 PM AEST (Sat 4:00 PM IST)",
        },
        "max_capacity": 20,
    },
    {
        "name": "Prabhav (Hindi+Gujarati)",
        "languages": ["Hindi+Gujarati"],
        "regions": ["India"],
        "schedule_by_region": {
            "India": "Thu 9:30 PM IST",
        },
        "max_capacity": 20,
    },
    {
        "name": "Ishvin",
        "languages": ["English"],
        "regions": ["India", "UK/Europe/Africa"],
        "schedule_by_region": {
            "India": "Wed 8:00 PM IST",
            "UK/Europe/Africa": "Wed 3:30 PM BST (Wed 8:00 PM IST)",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Madhavan",
        "languages": ["English"],
        "regions": ["India", "USA/Canada"],
        "schedule_by_region": {
            "India": "Thu 5:00 AM IST",
            "USA/Canada": "Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST)",
        },
        "max_capacity": MAX_CAPACITY,
        "tag": "Brahma Muhurtha",
    },
    {
        "name": "Kishore",
        "languages": ["Hindi"],
        "regions": ["India", "USA/Canada", "UK/Europe/Africa", "Australia/NZ"],
        "schedule_by_region": {
            "India": "Thu 5:00 AM IST",
            "USA/Canada": "Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST)",
            "UK/Europe/Africa": "Thu 12:30 AM BST (Thu 5:00 AM IST)",
            "Australia/NZ": "Thu 9:30 AM AEST (Thu 5:00 AM IST)",
        },
        "max_capacity": MAX_CAPACITY,
        "tag": "Brahma Muhurtha",
    },
    {
        "name": "Chinmay",
        "languages": ["Hindi+Marathi"],
        "regions": ["India", "USA/Canada"],
        "schedule_by_region": {
            "India": "Thu 8:30 PM IST",
            "USA/Canada": "Thu 11:00 AM EST / 8:00 AM PST (Thu 8:30 PM IST)",
            "UK/Europe/Africa": "Thu 4:00 PM BST (Thu 8:30 PM IST)",
            "Australia/NZ": "Fri 1:00 AM AEST (Thu 8:30 PM IST)",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Ashish",
        "languages": ["English"],
        "regions": ["UK/Europe/Africa", "USA/Canada"],
        "schedule_by_region": {
            "UK/Europe/Africa": "Thu 8:00 PM BST",
            "USA/Canada": "Thu 3:00 PM EST / 12:00 PM PST (Thu 8:00 PM BST)",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Tanaya",
        "languages": ["English"],
        "regions": ["India", "UK/Europe/Africa", "Australia/NZ"],
        "schedule_by_region": {
            "India": "Fri 3:30 PM IST (Fri 11:00 AM BST)",
            "UK/Europe/Africa": "Fri 11:00 AM BST",
            "Australia/NZ": "Fri ~8:00 PM AEST (Fri 11:00 AM BST)",
        },
        "max_capacity": MAX_CAPACITY,
    },
    {
        "name": "Ramesh",
        "languages": ["English"],
        "regions": ["India"],
        "schedule_by_region": {
            "India": "Mon 8:30 PM IST",
        },
        "max_capacity": MAX_CAPACITY,
    },
]

LANGUAGES = ["English", "Hindi", "Hindi+Gujarati", "Hindi+Marathi"]

REGIONS = ["India", "USA/Canada", "UK/Europe/Africa", "Australia/NZ"]

# Explicit mapping: (language, region) -> list of mentor names
# These are hand-curated per the requirements document.
_MENTOR_MAP = {
    ("English", "India"): ["Ketevan", "Puja S Raj", "Prabhav", "Ishvin", "Madhavan", "Tanaya", "Ramesh"],
    ("English", "USA/Canada"): ["Madhavan", "Ashish", "Ketevan"],
    ("English", "UK/Europe/Africa"): ["Ashish", "Prabhav", "Tanaya", "Ishvin"],
    ("English", "Australia/NZ"): ["Tanaya", "Prabhav"],
    ("Hindi", "India"): ["Kishore"],
    ("Hindi", "USA/Canada"): ["Kishore"],
    ("Hindi", "UK/Europe/Africa"): ["Kishore"],
    ("Hindi", "Australia/NZ"): ["Kishore"],
    ("Hindi+Gujarati", "India"): ["Prabhav (Hindi+Gujarati)"],
    ("Hindi+Marathi", "India"): ["Chinmay"],
    ("Hindi+Marathi", "USA/Canada"): ["Chinmay"],
    ("Hindi+Marathi", "UK/Europe/Africa"): ["Chinmay"],
    ("Hindi+Marathi", "Australia/NZ"): ["Chinmay"],
}

_MENTORS_BY_NAME = {m["name"]: m for m in MENTORS}


def get_available_mentors(language: str, region: str) -> list[dict]:
    """Return list of mentor dicts available for the given language + region.

    Each returned dict includes a 'schedule' key with the region-appropriate
    time string so callers don't need to know about schedule_by_region.
    """
    names = _MENTOR_MAP.get((language, region), [])
    results = []
    for n in names:
        if n not in _MENTORS_BY_NAME:
            continue
        m = dict(_MENTORS_BY_NAME[n])  # shallow copy
        schedules = m["schedule_by_region"]
        # Prefer the user's region, fall back to first available entry
        m["schedule"] = schedules.get(region, next(iter(schedules.values())))
        results.append(m)
    return results
