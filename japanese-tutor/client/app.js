const chatLog = document.getElementById("chat-log");
const emptyState = document.getElementById("empty-state");
const starterChips = document.getElementById("starter-chips");
const typingIndicator = document.getElementById("typing-indicator");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const resetBtn = document.getElementById("reset-btn");
const levelButtons = document.querySelectorAll(".level-btn");

let messages = [];
let level = "beginner";
let busy = false;

function setLevel(newLevel) {
  level = newLevel;
  levelButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.level === newLevel);
  });
  if (messages.length === 0) {
    loadStarters();
  }
}

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => setLevel(btn.dataset.level));
});

resetBtn.addEventListener("click", () => {
  messages = [];
  chatLog.innerHTML = "";
  chatLog.appendChild(emptyState);
  emptyState.hidden = false;
  loadStarters();
});

sendBtn.addEventListener("click", handleSend);
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSend();
});

async function loadStarters() {
  try {
    const res = await fetch(`/api/starters?level=${level}`);
    const data = await res.json();
    starterChips.innerHTML = "";
    data.starters.forEach((text) => {
      const chip = document.createElement("button");
      chip.className = "starter-chip";
      chip.textContent = text;
      chip.addEventListener("click", () => {
        messageInput.value = text;
        handleSend();
      });
      starterChips.appendChild(chip);
    });
  } catch {
    // silently ignore; starters are a nice-to-have
  }
}

function handleSend() {
  const text = messageInput.value.trim();
  if (!text || busy) return;
  messageInput.value = "";
  addUserMessage(text);
  sendToTutor();
}

function addUserMessage(text) {
  emptyState.hidden = true;
  messages.push({ role: "user", content: text });
  const row = document.createElement("div");
  row.className = "msg-row user";
  row.innerHTML = `<div class="bubble"></div>`;
  row.querySelector(".bubble").textContent = text;
  chatLog.appendChild(row);
  scrollToBottom();
}

function parseTutorReply(raw) {
  const separatorMatch = raw.split(/\n?---\n?/);
  let japanesePart = raw.trim();
  let romaji = "";
  let english = "";

  if (separatorMatch.length >= 2) {
    japanesePart = separatorMatch[0].trim();
    const rest = separatorMatch.slice(1).join("---").trim().split("\n").filter(Boolean);
    romaji = rest[0] || "";
    english = rest.slice(1).join(" ").trim();
  }

  let correction = "";
  const correctionMatch = japanesePart.match(/^訂正[^\n]*[:：][^\n]*(?:\n(?!\n).*)?/);
  if (correctionMatch) {
    correction = correctionMatch[0].trim();
    japanesePart = japanesePart.slice(correctionMatch[0].length).trim();
  }

  return { correction, main: japanesePart, romaji, english };
}

function addTutorMessage(raw) {
  emptyState.hidden = true;
  messages.push({ role: "assistant", content: raw });
  const { correction, main, romaji, english } = parseTutorReply(raw);

  const row = document.createElement("div");
  row.className = "msg-row tutor";

  let html = `<div class="bubble"></div>`;
  row.innerHTML = html;
  row.querySelector(".bubble").textContent = main;

  if (correction) {
    const c = document.createElement("div");
    c.className = "correction";
    c.textContent = correction;
    row.appendChild(c);
  }

  if (romaji || english) {
    const t = document.createElement("div");
    t.className = "translation-block";
    t.innerHTML = `<div class="romaji"></div><div class="english"></div>`;
    t.querySelector(".romaji").textContent = romaji;
    t.querySelector(".english").textContent = english;
    row.appendChild(t);
  }

  chatLog.appendChild(row);
  scrollToBottom();
}

function addErrorBubble(text) {
  const row = document.createElement("div");
  row.className = "error-bubble";
  row.textContent = text;
  chatLog.appendChild(row);
  scrollToBottom();
}

function scrollToBottom() {
  chatLog.scrollTop = chatLog.scrollHeight;
}

function setBusy(value) {
  busy = value;
  sendBtn.disabled = value;
  typingIndicator.hidden = !value;
  if (value) scrollToBottom();
}

async function sendToTutor() {
  setBusy(true);
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, level }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || "Request failed");
    }
    const data = await res.json();
    addTutorMessage(data.reply);
  } catch (e) {
    addErrorBubble(e.message);
  } finally {
    setBusy(false);
  }
}

loadStarters();
