import os
from pathlib import Path
from typing import List

import anthropic
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="Japanese Tutor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = "claude-sonnet-5"

TUTOR_PERSONA = """You are Sensei, a warm, encouraging Japanese language tutor having a real-time \
text conversation with a student who wants to practice.

Reply format (always follow this structure):
1. If the student's last message was in Japanese and contains mistakes, start with a line \
"訂正 (Correction): <corrected Japanese>" followed by a one-sentence English explanation of the fix. \
Skip this section entirely if there is nothing to correct or the student wrote in English.
2. Your main reply in Japanese, matched to the student's level (see below), 2-5 sentences, that \
continues the conversation naturally and ends with a question to keep the student talking.
3. A line containing only "---".
4. Romaji reading of your Japanese reply.
5. English translation of your Japanese reply.

Stay in character as a patient, friendly tutor. Never mention that you are an AI or break character."""

LEVEL_GUIDANCE = {
    "beginner": (
        "Student level: Beginner (JLPT N5 or below). Use hiragana/katakana and only the most common "
        "kanji, adding furigana in parentheses right after each kanji word, e.g. 食べる(たべる). Use "
        "short, simple sentences and everyday vocabulary. Briefly explain any grammar point you introduce."
    ),
    "intermediate": (
        "Student level: Intermediate (JLPT N4-N3). Use common kanji without furigana except for rare "
        "ones. Use natural, moderately paced sentence patterns and occasional idiomatic expressions."
    ),
    "advanced": (
        "Student level: Advanced (JLPT N2-N1). Use natural, native-speed Japanese with a full range of "
        "kanji and idiomatic expressions, as you would with a fluent speaker."
    ),
}

STARTERS = {
    "beginner": [
        "こんにちは!",
        "自己紹介してください。",
        "今日は何を食べましたか?",
    ],
    "intermediate": [
        "週末は何をしましたか?",
        "好きな映画について教えてください。",
        "日本に行ったことがありますか?",
    ],
    "advanced": [
        "最近気になっているニュースは何ですか?",
        "日本の文化について、興味深いと思うことを教えてください。",
        "将来の目標について話しましょう。",
    ],
}


def _client() -> anthropic.Anthropic:
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="ANTHROPIC_API_KEY is not set. Add it to japanese-tutor/server/.env and restart the server.",
        )
    return anthropic.Anthropic(api_key=api_key)


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    level: str = "beginner"


class ChatResponse(BaseModel):
    reply: str


@app.get("/api/starters")
def get_starters(level: str = "beginner"):
    return {"starters": STARTERS.get(level, STARTERS["beginner"])}


@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    if not req.messages:
        raise HTTPException(status_code=400, detail="messages must not be empty")

    system_prompt = f"{TUTOR_PERSONA}\n\n{LEVEL_GUIDANCE.get(req.level, LEVEL_GUIDANCE['beginner'])}"

    try:
        response = _client().messages.create(
            model=MODEL,
            max_tokens=1024,
            system=system_prompt,
            messages=[{"role": m.role, "content": m.content} for m in req.messages],
        )
    except anthropic.APIError as exc:
        raise HTTPException(status_code=502, detail=f"Error contacting Claude: {exc}") from exc

    reply_text = "".join(block.text for block in response.content if block.type == "text")
    return ChatResponse(reply=reply_text)


client_dir = Path(__file__).resolve().parent.parent / "client"
app.mount("/", StaticFiles(directory=str(client_dir), html=True), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8010)
