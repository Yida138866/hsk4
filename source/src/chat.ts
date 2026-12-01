import { awardChatXp } from "./pet";
import { normalizeMode, type ChatMode, type StoredChatMode } from "./gemini";
import { sanitizeTurnForModel } from "./gemini";

export type ChatMsg = { role: "user" | "model"; text: string; at: number; mode?: StoredChatMode };
type Box = { by: Record<string, ChatMsg[]>; day: string; sent: number; xp: number };
const KEY = "hsk4-chat-v1";
const MAX_STORE = 120;
const DAILY_CAP = 80;
const XP_CAP = 10;

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function empty(): Box { return { by: {}, day: today(), sent: 0, xp: 0 }; }
function load(): Box {
  let b = empty();
  try { b = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* */ }
  if (!b.by || typeof b.by !== "object") b.by = {};
  if (b.day !== today()) { b.day = today(); b.sent = 0; b.xp = 0; }
  let dirty = false;
  for (const id of Object.keys(b.by)) {
    const list = b.by[id];
    if (!Array.isArray(list)) continue;
    for (const m of list) {
      const next = normalizeMode(m.mode);
      if (m.mode !== next) { m.mode = next; dirty = true; }
    }
  }
  if (dirty) save(b);
  return b;
}
function save(b: Box) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* */ } }

export const CHAT_DAILY_CAP = DAILY_CAP;
export function chatHistory(id = "pet", mode?: ChatMode): ChatMsg[] {
  const all = (load().by[id] || []).slice();
  if (!mode) return all;
  return all.filter((m) => normalizeMode(m.mode) === mode);
}
export function chatLeft(): number { const b = load(); return Math.max(0, DAILY_CAP - (b.sent || 0)); }
export function canSendChat(): boolean { return chatLeft() > 0; }

export function pushChat(id: string, msg: ChatMsg): ChatMsg[] {
  const b = load();
  const list = [...(b.by[id] || []), msg].slice(-MAX_STORE);
  b.by[id] = list;
  if (msg.role === "user") b.sent = (b.sent || 0) + 1;
  save(b);
  return list;
}
export function clearChat(id = "pet") {
  const b = load();
  b.by[id] = [];
  save(b);
}
export function turnsForSend(id = "pet", mode?: ChatMode, limit = 24): { role: "user" | "model"; text: string }[] {
  const list = mode ? chatHistory(id, mode) : chatHistory(id);
  return list.slice(-limit).map((m) => ({ role: m.role, text: sanitizeTurnForModel(m.role, m.text) }));
}
export function claimChatXp(): number {
  const b = load();
  if ((b.xp || 0) >= XP_CAP) return 0;
  const n = awardChatXp(1);
  if (n) { b.xp = (b.xp || 0) + 1; save(b); }
  return n;
}
