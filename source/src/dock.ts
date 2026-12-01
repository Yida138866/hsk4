// Dock settings for the floating pet. New key — never touches hsk4-pet-v1.
import { setSpeechMuted } from "./audio";
import { useState, useEffect } from "./kit";

export type Dock = { lastTab: string; lastLesson: string; muted: boolean; hidden: boolean; minimized: boolean };
const KEY = "hsk4-dock-v1";
const empty = (): Dock => ({ lastTab: "lessons", lastLesson: "1", muted: false, hidden: false, minimized: false });

let D: Dock = empty();
try { D = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* */ }
if (typeof D.lastTab !== "string" || !D.lastTab) D.lastTab = "lessons";
if (typeof D.lastLesson !== "string" || !D.lastLesson) D.lastLesson = "1";
D.muted = !!D.muted; D.hidden = !!D.hidden; D.minimized = !!D.minimized;

const subs = new Set<() => void>();
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* */ }
  try { setSpeechMuted(D.muted); } catch { /* */ }
  subs.forEach((f) => f());
}
persist();

export function useDockState(): Dock {
  const [, f] = useState(0);
  useEffect(() => { const g = () => f((x: number) => x + 1); subs.add(g); return () => { subs.delete(g); }; }, []);
  return { ...D };
}

export function dock(): Dock { return D; }
export function rememberView(tab: string, lesson?: string) {
  if (!tab || tab === "pet") return; // keep last study tab, not the pet room
  D.lastTab = tab;
  if (lesson) D.lastLesson = lesson;
  persist();
}
export function lastView(): { tab: string; lesson: string } { return { tab: D.lastTab || "lessons", lesson: D.lastLesson || "1" }; }
export function setDock(p: Partial<Dock>) { D = { ...D, ...p }; persist(); }
export function goTab(tab: string, scroll?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("hsk4-goto", { detail: scroll ? { tab, scroll } : tab }));
}
