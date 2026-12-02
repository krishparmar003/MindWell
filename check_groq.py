"""
Checks your Groq setup in ~10 seconds. Run from the repo root with the venv active:

    python check_groq.py

It reads GROQ_API_KEY from the environment or from the root .env, never prints the key,
lists the models your key can see, and sends one tiny message to each candidate model.
"""
import os
from pathlib import Path

from dotenv import dotenv_values
from groq import Groq, AuthenticationError

env = dotenv_values(Path(__file__).parent / ".env")
get = lambda k, d="": (os.environ.get(k) or env.get(k) or d).strip()

key = get("GROQ_API_KEY")
print("1) API key")
if not key:
    raise SystemExit("   X GROQ_API_KEY is empty. Put it in the root .env as:  GROQ_API_KEY=gsk_...")
problems = []
if key[0] in "\"'" or key[-1] in "\"'": problems.append("has quote marks around it - remove them")
if " " in key: problems.append("contains a space")
if not key.startswith("gsk_"): problems.append("does not start with gsk_ (wrong value pasted?)")
print(f"   key found, {len(key)} characters, starts with {key[:4]!r}" + ("" if not problems else "  <-- " + "; ".join(problems)))

client = Groq(api_key=key.strip("\"'"), timeout=30)

print("\n2) Models your key can see")
try:
    ids = sorted(m.id for m in client.models.list().data)
    print("   " + ", ".join(ids))
except AuthenticationError:
    raise SystemExit("   X Groq says the key is INVALID (401). Make a new key at console.groq.com/keys and paste it again.")
except Exception as e:
    raise SystemExit(f"   X Could not reach Groq: {type(e).__name__}: {e}  (check internet / VPN / firewall)")

print("\n3) Test message to each candidate model")
candidates = []
for m in [get("LLM_MODEL", "openai/gpt-oss-120b"), get("LLM_VOICE_MODEL", "openai/gpt-oss-20b"),
          "openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile", "llama-3.1-8b-instant"]:
    if m and m not in candidates: candidates.append(m)

working = []
for model in candidates:
    params = dict(model=model, messages=[{"role": "user", "content": "Say hello in one short sentence."}], max_completion_tokens=400)
    if model.startswith("openai/gpt-oss"):
        params.update(reasoning_effort="low", max_completion_tokens=1500)
    try:
        r = client.chat.completions.create(**params)
        text = (r.choices[0].message.content or "").strip()
        if text:
            print(f"   OK    {model}: {text[:70]}"); working.append(model)
        else:
            print(f"   EMPTY {model}: no visible answer (finish_reason={r.choices[0].finish_reason})")
    except Exception as e:
        print(f"   FAIL  {model}: {type(e).__name__}: {str(e)[:160]}")

print()
if working:
    print(f"Result: this key works. Best choice -> in .env set:  LLM_MODEL={working[0]}")
else:
    print("Result: no model worked. Read the FAIL lines above (permission / not found / rate limit) and paste them to me.")