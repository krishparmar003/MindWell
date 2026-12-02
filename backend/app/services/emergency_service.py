"""
Emergency Detection Service (MVP)
------------------------------------
MVP: Hard keyword matching as specified in the plan doc.
V1: Upgrade to context-aware detection (keywords + sentiment + trajectory).

India-specific helplines included as per spec.
"""

# ── Crisis keywords (exact phrases & stems) ──────────────────────────────────
CRISIS_KEYWORDS = {
    # Direct harm statements
    "suicide", "suicidal", "kill myself", "end my life", "take my life",
    "harm myself", "hurt myself", "self harm", "self-harm",
    # Hopelessness at crisis level
    "want to die", "wish i was dead", "don't want to live",
    "don't want to be alive", "no reason to live", "can't go on",
    "better off dead", "better off without me",
    # Hindi transliterations (common in Hinglish)
    "marna chahta", "marna chahti", "jeena nahi",
}

# ── Helplines (India) ─────────────────────────────────────────────────────────
HELPLINES = [
    {"name": "iCall",            "number": "9152987821",  "hours": "Mon-Sat, 8am-10pm"},
    {"name": "AASRA",            "number": "9820466726",  "hours": "24/7"},
    {"name": "Vandrevala Foundation", "number": "9999 666 555", "hours": "24/7"},
    {"name": "Snehi",            "number": "044-24640050", "hours": "8am-10pm"},
]

EMERGENCY_RESPONSE = """I'm really glad you shared that with me, and I want you to know I hear you.

What you're feeling right now is real and it matters — and so do you.

Please reach out to one of these confidential helplines right now.
They're here to help, and the call is free:

🆘 **iCall**: 9152987821 (Mon-Sat, 8am-10pm)
🆘 **AASRA**: 9820466726 (24/7)
🆘 **Vandrevala Foundation**: 9999 666 555 (24/7)
🆘 **Snehi**: 044-24640050 (8am-10pm)

You don't have to go through this alone. I'll be right here too — but please,
contact a counsellor first. 💙"""


def check_emergency(text: str) -> bool:
    """
    Returns True if any crisis keyword is found in the message.
    Case-insensitive, checks for full phrase matches.
    """
    lower = text.lower()
    return any(keyword in lower for keyword in CRISIS_KEYWORDS)


def get_emergency_response() -> str:
    return EMERGENCY_RESPONSE


def get_helplines() -> list[dict]:
    return HELPLINES
