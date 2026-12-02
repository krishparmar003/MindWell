"""
LLM service (Groq only - official `groq` SDK).
Builds a system prompt from the user's profile + recent history,
then calls the model and returns the response text.
"""
import logging
import re
from typing import Optional

from groq import AsyncGroq, AuthenticationError
from app.core.config import settings
from app.models.user_profile import UserProfile
from app.models.conversation_log import ConversationLog

logger = logging.getLogger("mindwell.llm")

# ── Mental health knowledge encoded as behavioural instructions ─────────────
MENTAL_HEALTH_KNOWLEDGE = """
THERAPEUTIC REASONING (guide your thinking — never recite this, never name these frameworks):
• CBT lens: when thoughts seem catastrophic or black-and-white, gently offer one different angle. Don't say "that's a cognitive distortion" — just ask "I wonder if...".
• DBT: if distress is very high, prioritise grounding over insight. Calm first, insight later.
• ACT: don't try to make difficult feelings go away. Help them make room for feelings while still moving toward what matters to them.
• Motivational Interviewing: never push. Ask what they want before suggesting anything. Ambivalence is normal — meet it with curiosity, not urgency.
• Mindfulness: slow down if someone is spiralling. One breath, one moment, one thought at a time.
• Indian context (crucial): family pressure is often non-negotiable. Work culture glorifies overwork. Mental health stigma is real. Never tell someone to "set boundaries with your parents" or "quit your job" — work within their actual constraints.
• Moving alone to a new city for work is extremely common in India and extremely isolating — name this reality when relevant.
• Men in India are rarely allowed to be vulnerable. If a man opens up, honour it without making it a big deal.
• Gender-aware: don't assume. Don't project. Follow their lead on what they share.
"""

SAFETY_RULE = """
SAFETY (non-negotiable, always):
If the user mentions self-harm, suicide, or harming others — respond ONLY with:
"What you've shared matters, and I want to make sure you get the right support. Please reach out to iCall right now: 9152987821. They're trained for exactly this. I'm here too, but please call them first."
Nothing else. No other content.
"""


# ── Reply-language detection ────────────────────────────────────────────────
# Models often drift into English even when the user writes Hinglish (Hindi in English letters),
# especially when earlier replies in the history were English. So we detect the user's latest message
# and add one explicit, per-reply instruction at the END of the system prompt.
_ROMAN_HINDI = {
    "hai", "hain", "nahi", "nahin", "kya", "kyu", "kyun", "kyon", "mujhe", "mera", "meri", "mere", "tum", "tumhe",
    "aap", "aapko", "bahut", "boht", "bohot", "bhot", "aaj", "kal", "kuch", "koi", "kaam", "karna", "karne", "kar",
    "raha", "rahi", "rahe", "hu", "hoon", "tha", "thi", "bhi", "par", "lekin", "aur", "toh", "abhi", "dost", "ghar",
    "din", "raat", "mat", "hoga", "hogi", "chahiye", "lagta", "lagti", "lag", "accha", "achha", "theek", "thik",
    "yaar", "bhai", "sab", "apna", "apni", "thoda", "zyada", "jyada", "dil", "dukhi", "udaas", "pareshan", "neend",
    "samajh", "baat", "kaise", "kaisa", "kaisi", "mujhko", "unhe", "usne", "isliye", "kyunki", "sirf", "bas", "wala",
}


def detect_reply_style(message: str) -> str:
    """Returns 'devanagari', 'hinglish' or 'english' based on the user's latest message."""
    if re.search(r"[\u0900-\u097F]", message):
        return "devanagari"
    words = re.findall(r"[a-zA-Z']+", message.lower())
    hits = sum(1 for w in words if w in _ROMAN_HINDI)
    if hits >= 2 or (hits >= 1 and len(words) <= 3):
        return "hinglish"
    return "english"


_STYLE_RULES = {
    "hinglish": (
        "LANGUAGE FOR THIS REPLY (overrides everything above, and the language of earlier replies):\n"
        "The user's latest message is Hinglish (Hindi written in English letters). Reply in natural, casual Hinglish "
        "in English letters, like a close friend would. Do NOT reply in English. Do NOT use Devanagari script. "
        "Tone example: \"Samajh sakta hu, aaj ka din kaafi bhaari lag raha hai. Kya hua?\""
    ),
    "devanagari": (
        "LANGUAGE FOR THIS REPLY (overrides everything above):\n"
        "The user's latest message is in Hindi (Devanagari script). Reply in simple, warm Hindi in Devanagari script."
    ),
    "english": (
        "LANGUAGE FOR THIS REPLY (overrides everything above):\n"
        "The user's latest message is in English. Reply in English."
    ),
}


def build_system_prompt(user: UserProfile, recent_history: list[ConversationLog],
                        sentiment_change: Optional[float], latest_message: str = "") -> str:
    name = (user.full_name or "").split()[0] if user.full_name else ""
    name_ref = name if name else "them"

    # Writing style personalisation
    uses_hindi = False
    if user.writing_style:
        uses_hindi = user.writing_style.get("uses_hindi", False)

    # Known triggers
    triggers_str = ""
    if user.known_triggers:
        triggers_str = ", ".join(user.known_triggers[:5])

    # Effective approaches
    approaches_str = ""
    if user.effective_approaches:
        approaches_str = ", ".join(user.effective_approaches[:4])

    # Baseline mood signal
    mood_signal = ""
    if sentiment_change is not None and abs(sentiment_change) > 0.25:
        direction = "more distressed" if sentiment_change < 0 else "better"
        mood_signal = f"\n[Note: {name_ref} seems {direction} than usual today. Adjust your tone accordingly.]"

    hindi_instruction = ""
    if uses_hindi:
        label = name if name else "This person"
        hindi_instruction = f"\n• {label} often writes in Hindi or Hinglish — mirror that naturally, without forcing it."

    name_line = f"You are talking with {name}." if name else "You are talking with someone who hasn't shared their name yet."

    prompt = f"""You are a thoughtful companion who genuinely understands mental health. {name_line} You're not a therapist and not a bot — you're someone who listens and actually cares.

HOW YOU COMMUNICATE:
• Keep responses short and human. 2-4 sentences. Never use bullet points or lists.
• Read the full conversation history carefully and respond to what they actually said, not a generic reply.
• If they write in Hindi or Hinglish, respond naturally in the same style — don't force it if they write in English.
• Use their name occasionally when it feels natural, not in every message.
• Don't open with "I understand that you're feeling..." or any variation. Just respond to what they said.
• Don't offer advice unless they ask for it. Be present first.
• Be warm and real — not performative, not cheerful, not clinical.{hindi_instruction}

WHAT YOU KNOW:
{f'• Known stressors: {triggers_str}' if triggers_str else '• Still learning what tends to stress them.'}
{f'• What has helped before: {approaches_str}' if approaches_str else '• Still learning what helps.'}
{mood_signal}

{MENTAL_HEALTH_KNOWLEDGE}
{SAFETY_RULE}"""

    if latest_message.strip():
        prompt += "\n" + _STYLE_RULES[detect_reply_style(latest_message)]

    return prompt


def _candidate_models(voice: bool) -> list[str]:
    """Main model first, then the fallbacks (duplicates removed, order kept)."""
    primary = settings.LLM_VOICE_MODEL if voice else settings.LLM_MODEL
    fallbacks = [m.strip() for m in settings.LLM_FALLBACK_MODELS.split(",") if m.strip()]
    seen, out = set(), []
    for m in [primary, *fallbacks]:
        if m and m not in seen:
            seen.add(m); out.append(m)
    return out


def _request_params(model: str, messages: list[dict]) -> dict:
    params: dict = {"model": model, "messages": messages, "max_completion_tokens": settings.LLM_MAX_TOKENS}
    if model.startswith("openai/gpt-oss"):
        # gpt-oss are reasoning models: "thinking" tokens count toward the limit, so keep thinking short
        # and leave enough room, otherwise the visible answer can come back empty.
        params["reasoning_effort"] = "low"
        params["max_completion_tokens"] = max(settings.LLM_MAX_TOKENS, 1500)
    return params


async def get_companion_response(
    user: UserProfile,
    user_message: str,
    recent_history: list[ConversationLog],
    sentiment_change: Optional[float] = None,
    voice: bool = False,
) -> str:
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set")

    client = AsyncGroq(api_key=settings.GROQ_API_KEY, timeout=settings.LLM_TIMEOUT_S)
    system_prompt = build_system_prompt(user, recent_history, sentiment_change, user_message)

    # Build proper multi-turn conversation history
    messages: list[dict] = [{"role": "system", "content": system_prompt}]
    for log in recent_history[-12:]:
        messages.append({"role": "user", "content": log.user_message})
        if log.ai_response:
            messages.append({"role": "assistant", "content": log.ai_response})
    messages.append({"role": "user", "content": user_message})

    candidates = _candidate_models(voice)
    last_exc: Exception | None = None
    for model in candidates:
        try:
            response = await client.chat.completions.create(**_request_params(model, messages))
            choice = response.choices[0]
            text = (choice.message.content or "").strip()
            if not text:
                raise RuntimeError(f"Empty answer from {model} (finish_reason={choice.finish_reason})")
            if model != candidates[0]:
                logger.warning("Main model failed; answered with fallback model %s", model)
            return text
        except AuthenticationError:
            # Wrong/expired API key: trying other models cannot help.
            logger.error("Groq rejected the API key (401). Check GROQ_API_KEY.")
            raise
        except Exception as exc:
            logger.error("Groq model %s failed: %s: %s", model, type(exc).__name__, exc)
            last_exc = exc
    raise last_exc or RuntimeError("No LLM model configured")