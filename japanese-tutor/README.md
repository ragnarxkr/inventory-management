# Japanese Tutor

A standalone conversational AI tutor for practicing Japanese, powered by Claude. Chat in Japanese
or English and get in-character replies with corrections, romaji, and English translations,
adapted to your level (Beginner / Intermediate / Advanced).

This is a self-contained project, independent of the rest of this repository.

## Setup

1. Get an Anthropic API key from https://console.anthropic.com/
2. Configure the key:
   ```bash
   cd japanese-tutor/server
   cp .env.example .env
   # edit .env and set ANTHROPIC_API_KEY
   ```
3. Run the server:
   ```bash
   uv run python main.py
   ```
4. Open http://localhost:8010 in your browser.

The FastAPI backend serves both the API and the static frontend, so there's nothing else to
start or build.

## How it works

- `server/main.py` — FastAPI app with a single `/api/chat` endpoint. Each request sends the full
  conversation history plus a level-specific system prompt to Claude, which replies in-character
  as a tutor.
- `client/` — a plain HTML/CSS/JS chat UI (no build step). It parses the tutor's reply into three
  parts: an optional correction of your last message, the Japanese reply, and a romaji +
  English translation block.

## Notes

- Conversation history lives in the browser tab only; refreshing or clicking "New chat" clears it.
- `ANTHROPIC_API_KEY` must be set on the server; it's never exposed to the client.
