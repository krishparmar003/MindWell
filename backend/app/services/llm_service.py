"""
LLM service (Groq only - official `groq` SDK).
Builds a system prompt from the user's profile + recent history,
then calls the model and returns the response text.
"""
import logging
from typing import Optional

from groq import AsyncGroq
from app.core.config import settings
from app.models.user_profile import UserProfile
from app.models.conversation_log import ConversationLog

logger = logging.getLogger("mindcare.llm")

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


def build_system_prompt(user: UserProfile, recent_history: list[ConversationLog],
                        sentiment_change: Optional[float]) -> str:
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

    return prompt


async def get_companion_response(
    user: UserProfile,
    user_message: str,
    recent_history: list[ConversationLog],
    sentiment_change: Optional[float] = None,
    voice: bool = False,
) -> str:
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set")

    client = AsyncGroq(
        api_key=settings.GROQ_API_KEY,
        timeout=settings.LLM_TIMEOUT_S,
    )

    model = settings.LLM_VOICE_MODEL if voice else settings.LLM_MODEL
    system_prompt = build_system_prompt(user, recent_history, sentiment_change)

    # Build proper multi-turn conversation history
    messages: list[dict] = [{"role": "system", "content": system_prompt}]
    for log in recent_history[-12:]:
        messages.append({"role": "user", "content": log.user_message})
        if log.ai_response:
            messages.append({"role": "assistant", "content": log.ai_response})

    # Append the current user message
    messages.append({"role": "user", "content": user_message})

    response = await client.chat.completions.create(
        model=model,
        max_tokens=settings.LLM_MAX_TOKENS,
        messages=messages,
    )

    text = (response.choices[0].message.content or "").strip()
    if not text:
        raise RuntimeError(f"Empty response from model {model}")
    return text
