import { NavIcon, type UiGlyph } from "./uiicons";
import { Pet3D, Room3D, artUrl } from "./art3d";
// Study pet + rewards. All data in localStorage; no backend.
import { useState, useEffect, ZH_FONT } from "./kit";
import type { ReactNode } from "./kit";
import { PetArt, PoopSvg, Room, usePetAct, ItemIcon, CUSTOM_ICONS } from "./petart";
import { UiIcon } from "./peticons";
import type { Kind, Equip } from "./petart";
import { speakSeq, SpeakBtn } from "./audio";
import { LINES } from "./pet_lines";
import { activeEvent, EVENTS, EV_STEPS } from "./petevents";
import type { Ev } from "./petevents";
import { ClassCard, TeacherView } from "./petcard";
import { PetMenu, DockPeek, type Panel } from "./pmenu";
import { useDockState } from "./dock";
import type { CardData } from "./petcard";

declare const __PET__: boolean;
declare const __PET_KEY__: string;
export const PET_ON = typeof __PET__ !== "undefined" && __PET__;
const KEY = typeof __PET_KEY__ === "string" ? __PET_KEY__ : "hsk4-pet-v1";
const LANG: "vi" | "en" = typeof location !== "undefined" && /\/en\/?/.test(location.pathname) ? "en" : "vi";
const VI = LANG === "vi";

export const STAGES = [
  { zh: "蛋", vi: "Trứng", en: "Egg", xp: 0, lessons: 0 },
  { zh: "宝宝", vi: "Em bé", en: "Baby", xp: 75, lessons: 2 },
  { zh: "小朋友", vi: "Bạn nhỏ", en: "Child", xp: 300, lessons: 6 },
  { zh: "少女", vi: "Thiếu nữ", en: "Teen", xp: 650, lessons: 10 },
  { zh: "毕业", vi: "Tốt nghiệp", en: "Graduate", xp: 1200, lessons: 15 },
];
export const DAILY_CAP = 60; // study XP per day; check-in and the pet quiz are outside this cap
export const XP_RULES = { task: 10, cards: 8, listen: 6, quizPerPoint: 2, rtestPerPoint: 1 };
export const PQ_RULES = { perRight: 4, perRightStars: 1, perfectXp: 5, perfectHearts: 1, n: 5 };
export function ciReward(day: number) { return day <= 3 ? { xp: 10, s: 1 } : day <= 6 ? { xp: 15, s: 2 } : { xp: 20, s: 3 }; }
export const CARE_RULES = {
  stepMs: 30 * 60 * 1000, // 30 minutes
  maxSteps: 96, // catch-up cap: still 48 hours
  hungerPerHr: 3.6667, // 2.75/0.75, ~17.7h from 100 until hunger < 35
  cleanPerHr: 1.4, // 1.05/0.75, ~32.1h from 100 until clean <= 55 (no poop)
  cleanPerPoopHr: 0.3333, // 0.25/0.75
  poopIntervalMin: 27 * 60, // 27 hours (36*0.75)
  poopCleanHit: 3,
  maxPoop: 2,
  bagMax: 20,
  neglectXpMult: 0.85,
  floorHunger: 20,
  floorClean: 30,
  hungryAt: 35,
  dirtyAt: 55,
};
export const FOODS: { id: "rice" | "milk" | "cake"; icon: string; zh: string; vi: string; en: string; fill: number; happy: number }[] = [
  { id: "rice", icon: "🍙", zh: "饭团", vi: "Cơm nắm", en: "Rice ball", fill: 25, happy: 4 },
  { id: "milk", icon: "🍓", zh: "草莓奶", vi: "Sữa dâu", en: "Berry milk", fill: 40, happy: 6 },
  { id: "cake", icon: "🍰", zh: "小蛋糕", vi: "Bánh kem", en: "Shortcake", fill: 60, happy: 10 },
];
export const PETS: [Kind, string, string, string][] = [["bunny", "小兔子", "Thỏ con", "Bunny"], ["panda", "小熊猫", "Gấu trúc nhỏ", "Little panda"], ["kitten", "小灰猫", "Mèo xám", "Grey kitten"], ["tiger", "小老虎", "Hổ con", "Little tiger"], ["dragon", "小龙", "Rồng con", "Little dragon"], ["puppy", "小狗", "Cún con", "Puppy"]];

type PQ = { day: string; items: { id: string; perm: number[] }[]; ans: number[]; done: boolean; got?: string };
type Grad = { pet: Kind; name: string; equip: Equip; date: string; xp: number; born: number };
type St = {
  v: 2; pet: Kind | null; name: string; xp: number; stars: number; hearts: number; happy: number;
  hunger: number; clean: number; poop: number; dirty: boolean; careAt: number; poopIn: number; careV?: number; bag: Record<string, number>;
  owned: string[]; equip: Equip; lessons: number[]; ready: boolean; best: number;
  day: string; dayXp: number; claims: Record<string, string>; streak: number; maxStreak: number; lastDay: string;
  stats: { lquiz?: number; cards: number; listen: number; quiz100: number; quiz: number; rtest: number; fed: number; tasks: number; checkins: number; pq: number; pq5: number; cleaned: number; bathed: number };
  gifts: string[]; stage: number; born: number;
  minStage: number; ciLast: string; ciStreak: number; ciMax: number; ciDays: string[]; pq: PQ | null;
  grads: Grad[]; gradDone: boolean; gradDate: string; earned: string[];
  wb: Record<string, WB>; wbCleared: number; lastPass: { l: number; day: string } | null; evXp: Record<string, number>; cardName: string; cardClass: string;
};
type WB = { src: string; l: number; ty: string; t: number; n?: number };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dayStr = (off: number) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00") - Date.parse(a + "T00:00:00")) / 86400000);
const fresh = (): St => ({ v: 2, pet: null, name: "", xp: 0, stars: 0, hearts: 0, happy: 70, hunger: 100, clean: 100, poop: 0, dirty: false, careAt: Date.now(), poopIn: CARE_RULES.poopIntervalMin, careV: 3, bag: { rice: 1, milk: 0, cake: 0 }, owned: [], equip: { furn: [] }, lessons: [], ready: false, best: -1, day: today(), dayXp: 0, claims: {}, streak: 0, maxStreak: 0, lastDay: "", stats: { cards: 0, listen: 0, quiz100: 0, quiz: 0, rtest: 0, fed: 0, tasks: 0, checkins: 0, pq: 0, pq5: 0, cleaned: 0, bathed: 0 }, gifts: [], stage: 0, born: Date.now(), minStage: 0, ciLast: "", ciStreak: 0, ciMax: 0, ciDays: [], pq: null, grads: [], gradDone: false, gradDate: "", earned: [], wb: {}, wbCleared: 0, lastPass: null, evXp: {}, cardName: "", cardClass: "" });
// Pet name: the student's own name (required), whitespace-trimmed.
export function petName(n: string | undefined | null): string { return String(n || "").replace(/\s+/g, " ").trim().slice(0, 12); }
// v1 → v2 + care migration: never demote a pet; existing pets start full & clean.
function migrate(o: Record<string, unknown>): St {
  const base = fresh();
  const hasCare = o.hunger !== undefined;
  const m = { ...base, ...o, stats: { ...base.stats, ...((o.stats as object) || {}) }, equip: { furn: [], ...((o.equip as object) || {}) }, bag: { ...base.bag, ...((o.bag as object) || {}) } } as St;
  if (o.v !== 2) {
    m.v = 2; m.minStage = Number(o.stage || 0);
    const t = today(); const ld = String(o.lastDay || "");
    if (ld && dayDiff(ld, t) <= 1 && Number(o.streak || 0) > 0) { m.ciStreak = Number(o.streak); m.ciLast = ld === t ? dayStr(-1) : ld; m.ciMax = Math.max(Number(o.maxStreak || 0), m.ciStreak); }
    else m.ciMax = Number(o.maxStreak || 0);
  }
  if (!hasCare && o.careAt === undefined) { m.hunger = 100; m.clean = 100; m.poop = 0; m.dirty = false; m.careAt = Date.now(); m.poopIn = CARE_RULES.poopIntervalMin; }
  m.hunger = Math.max(0, Math.min(100, Number(m.hunger ?? 100)));
  m.clean = Math.max(0, Math.min(100, Number(m.clean ?? 100)));
  m.poop = Math.max(0, Math.min(CARE_RULES.maxPoop, Math.floor(Number(m.poop || 0))));
  m.dirty = !!m.dirty;
  m.careAt = Number(m.careAt || Date.now());
  m.poopIn = Number(m.poopIn ?? CARE_RULES.poopIntervalMin);
  // careV 3: scale remaining poop timer once to the 27h interval. Do not rewind hunger/clean or scale twice.
  if (o.careV !== 3) {
    if (o.careV === 2) {
      // already on the 36h interval (2160 min) from careV 2
      if (m.poopIn > 0) m.poopIn = Math.round(m.poopIn * 0.75);
    } else {
      // original 6h interval (360 min)
      const oldInt = 360;
      if (m.poopIn > 0 && m.poopIn <= oldInt) m.poopIn = Math.round(m.poopIn * (CARE_RULES.poopIntervalMin / oldInt));
    }
    m.careV = 3;
  }
  return m;
}
function syncCare(s: St, now = Date.now()): boolean {
  if (!s.pet || stageOf(s) <= 0) {
    const ch = s.hunger !== 100 || s.clean !== 100 || s.poop !== 0 || s.dirty;
    if (ch) { s.hunger = 100; s.clean = 100; s.poop = 0; s.dirty = false; s.poopIn = CARE_RULES.poopIntervalMin; }
    if (Math.abs(now - (s.careAt || now)) >= CARE_RULES.stepMs) { s.careAt = now; return true; }
    return ch;
  }
  const dt = Math.max(0, now - (s.careAt || now));
  const steps = Math.min(CARE_RULES.maxSteps, Math.floor(dt / CARE_RULES.stepMs));
  if (steps <= 0) return false;
  const stepHr = CARE_RULES.stepMs / 3600000;
  const stepMin = CARE_RULES.stepMs / 60000;
  for (let i = 0; i < steps; i++) {
    s.hunger = Math.max(0, s.hunger - CARE_RULES.hungerPerHr * stepHr);
    s.clean = Math.max(0, s.clean - (CARE_RULES.cleanPerHr + CARE_RULES.cleanPerPoopHr * s.poop) * stepHr);
    s.poopIn = (s.poopIn ?? CARE_RULES.poopIntervalMin) - stepMin;
    while (s.poopIn <= 0) {
      s.poopIn += CARE_RULES.poopIntervalMin;
      if (s.poop < CARE_RULES.maxPoop) { s.poop += 1; s.clean = Math.max(0, s.clean - CARE_RULES.poopCleanHit); }
    }
  }
  s.hunger = Math.max(CARE_RULES.floorHunger, Math.min(100, Math.round(s.hunger * 10) / 10));
  s.clean = Math.max(CARE_RULES.floorClean, Math.min(100, Math.round(s.clean * 10) / 10));
  if (s.clean <= CARE_RULES.dirtyAt) s.dirty = true;
  s.careAt = dt > CARE_RULES.maxSteps * CARE_RULES.stepMs ? now : (s.careAt || now) + steps * CARE_RULES.stepMs;
  return true;
}
let loadedChanged = false;
function load(): St { try { const r = window.localStorage.getItem(KEY) || (KEY !== "hsk4-pet-v1" ? window.localStorage.getItem("hsk4-pet-v1") : null); if (r) { const m = migrate(JSON.parse(r)); loadedChanged = syncCare(m) || !JSON.parse(r).careAt; return m; } } catch (e) { /* storage unavailable */ } return fresh(); }
let S: St = typeof window !== "undefined" ? load() : fresh();
const subs = new Set<() => void>();
function save() { try { window.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } subs.forEach((f) => f()); }
export function usePet(): St { const [, f] = useState(0); useEffect(() => { const g = () => f((x: number) => x + 1); subs.add(g); return () => { subs.delete(g); }; }, []); return S; }

export function stageOf(s: St): number {
  let st = 0;
  for (let i = 1; i <= 4; i++) if (s.xp >= STAGES[i].xp) st = i;
  return Math.max(st, s.minStage || 0);
}
export function happyOf(s: St): number {
  let h = s.happy;
  if (s.lastDay && dayDiff(s.lastDay, today()) >= 3) h -= (!s.pet || stageOf(s) <= 0 ? 20 : 15);
  if (s.pet && stageOf(s) > 0) {
    if (s.hunger < 30) h -= 20; else if (s.hunger < 60) h -= 8;
    h -= 8 * (s.poop || 0);
    if (s.dirty) h -= 12; else if (s.clean < 50) h -= 6;
  }
  return Math.max(0, Math.min(100, Math.round(h)));
}
export function moodOf(s: St): string {
  if (s.lastDay && dayDiff(s.lastDay, today()) >= 3) return "miss";
  if (s.pet && stageOf(s) > 0 && (s.hunger < 25 || s.poop >= 2 || happyOf(s) < 35)) return "miss";
  if (s.pet && stageOf(s) > 0 && happyOf(s) >= 85 && s.hunger >= 75 && !s.dirty && s.poop === 0 && (!s.lastDay || dayDiff(s.lastDay, today()) < 2)) return "great";
  return "ok";
}
export function xpMult(s: St): number {
  if (!s.pet || stageOf(s) <= 0) return 1;
  return s.hunger < 25 || s.dirty || s.poop >= 2 || happyOf(s) < 40 ? CARE_RULES.neglectXpMult : 1;
}
export function needsCare(s: St): { hungry: boolean; poop: boolean; dirty: boolean } | null {
  if (!s.pet || stageOf(s) <= 0) return null;
  const hungry = s.hunger < CARE_RULES.hungryAt; const poop = s.poop > 0; const dirty = s.dirty || s.clean < CARE_RULES.dirtyAt;
  return hungry || poop || dirty ? { hungry, poop, dirty } : null;
}
export function ciCur(s: St): number { if (!s.ciLast) return 0; return dayDiff(s.ciLast, today()) <= 1 ? s.ciStreak : 0; }

// ---------- toasts / celebrations ----------
type Toast = { id: number; text: string; iconId?: string; kind: "reward" | "level" | "gift" | "info"; sub?: string; snap?: { pet: Kind; stage: number; equip: Equip } };
let toasts: Toast[] = []; let tid = 0;
const tsubs = new Set<() => void>();
function toast(text: string, kind: Toast["kind"] = "reward", sub?: string, iconId?: string) { const t: Toast = { id: ++tid, text, iconId, kind, sub, snap: kind === "level" && S.pet ? { pet: S.pet, stage: S.stage, equip: { ...S.equip } } : undefined }; toasts = [...toasts, t]; tsubs.forEach((f) => f()); setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); tsubs.forEach((f) => f()); }, kind === "level" ? 6000 : 3200); }
const TOAST_EMOJI_ICON: Record<string, UiGlyph> = {
  "🎉": "trophy", "🏅": "trophy", "🏆": "trophy", "⭐": "star", "🌟": "star", "💗": "heart", "🩷": "heart", "💕": "heart",
  "🎁": "bag", "🎓": "grad", "🔥": "fire", "✨": "sparkle", "🎊": "sparkle", "👗": "bag", "🎀": "sparkle",
};
const TOAST_EMOJI_RE = /(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+/gu;
function ToastText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0; let k = 0;
  for (const m of text.matchAll(TOAST_EMOJI_RE)) {
    const idx = m.index || 0;
    if (idx > last) out.push(text.slice(last, idx));
    const chars = Array.from(m[0]).filter((c) => c !== "\uFE0F" && c !== "\u200D");
    const g = chars.map((c) => TOAST_EMOJI_ICON[c]).find(Boolean) || "sparkle";
    out.push(<NavIcon key={"e" + k++} name={g} size={16} />);
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((x, i) => typeof x === "string" ? <span key={"t" + i}>{x.replace(/\s{2,}/g, " ")}</span> : x)}</>;
}
function useToasts(): Toast[] { const [, f] = useState(0); useEffect(() => { const g = () => f((x: number) => x + 1); tsubs.add(g); return () => { tsubs.delete(g); }; }, []); return toasts; }
export function say(k: string, then?: [string, string, string][]) { const pool = LINES.filter((l) => l.k === k); const l = pool[Math.floor(Math.random() * pool.length)]; if (!l) return null; speakSeq([[l.au, l.zh, "pet:" + l.au], ...(then || [])]); return l; }

// ---------- earning ----------
function touchDay() {
  const t = today();
  if (S.day !== t) { S.day = t; S.dayXp = 0; }
  if (S.lastDay !== t) { const gap = S.lastDay ? dayDiff(S.lastDay, t) : 99; S.streak = gap === 1 ? S.streak + 1 : 1; S.lastDay = t; S.maxStreak = Math.max(S.maxStreak, S.streak); }
}
function addFood(id: "rice" | "milk" | "cake", n = 1): string {
  const cur = S.bag[id] || 0; const nxt = Math.min(CARE_RULES.bagMax, cur + n);
  S.bag = { ...S.bag, [id]: nxt };
  if (nxt <= cur) return "";
  const f = FOODS.find((x) => x.id === id);
  return f ? `+${nxt - cur}${f.icon}` : "";
}
/** Small XP for chatting. Does not consume the daily study cap of 60. */
export function awardChatXp(n = 1): number {
  if (!PET_ON || !S.pet || n <= 0) return 0;
  touchDay();
  S.xp += n;
  evGain(n);
  const before = S.stage, now = stageOf(S);
  if (now > before) finish([]);
  else { evUnlock(); save(); }
  return n;
}
function gainXp(n: number): number {
  const bonus = ciCur(S) >= 7 ? 1.1 : 1;
  const mult = xpMult(S);
  const room = Math.max(0, DAILY_CAP - S.dayXp);
  const base = Math.min(room, n); S.dayXp += base;
  const got = base > 0 ? Math.max(1, Math.round(base * bonus * mult)) : 0; S.xp += got; evGain(got); return got;
}
// ---------- festival events ----------
export function evNow(): Ev | null { return activeEvent(today()); }
const evKey = (e: Ev) => `${e.id}-${today().slice(0, 4)}`;
function evGain(n: number) { const e = evNow(); if (!e || n <= 0) return; const k = evKey(e); S.evXp[k] = (S.evXp[k] || 0) + n; }
export function evProgress(s: St, e: Ev): number { return s.evXp[evKey(e)] || 0; }
function evUnlock(): boolean {
  const e = evNow(); if (!e || !S.pet) return false; const x = S.evXp[evKey(e)] || 0; let got = false;
  e.items.forEach((id, i) => { if (x >= EV_STEPS[i] && !S.owned.includes(id)) { S.owned.push(id); got = true; const it = SHOP.find((z) => z.id === id); toast(`🎁 ${VI ? "Quà giới hạn" : "Limited gift"}: ${it ? `${it.icon} ${it.zh} · ${VI ? it.vi : it.en}` : id}`, "gift"); } });
  return got;
}

// ---------- 错题本 (wrong-answer rescue) ----------
const WB_MAX = 300;
export function wbAdd(ids: string[], src: string) {
  if (!PET_ON) return; let n = 0;
  ids.forEach((id) => {
    const it = bankItem(id); if (!it) return;
    if (S.wb[id]) { S.wb[id] = { ...S.wb[id], src, n: (S.wb[id].n || 1) + 1, t: Date.now() }; n++; }
    else { S.wb[id] = { src, l: it.l, ty: it.ty, t: Date.now(), n: 1 }; n++; }
  });
  const keys = Object.keys(S.wb); if (keys.length > WB_MAX) keys.sort((a, b) => S.wb[a].t - S.wb[b].t).slice(0, keys.length - WB_MAX).forEach((k) => { delete S.wb[k]; });
  if (n) save();
}
function bankWord(it: BItem): string {
  if (it.ty === "meaning" || it.ty === "pinyin") { const m = it.stem.match(/[一-鿿]+/g); return m ? m[0] : ""; }
  if (it.ty === "hanzi" || it.ty === "fill" || it.ty === "grammar") { const w = it.opts[0] || ""; return /[一-鿿]/.test(w) ? w : ""; }
  const m = (it.stem + " " + (it.opts[0] || "")).match(/[一-鿿]+/g); return m ? m[0] : "";
}
export function wrongSummary(wb: Record<string, WB>): string {
  const c: Record<string, number> = {};
  Object.keys(wb).forEach((id) => {
    const it = bankItem(id); const w = it ? bankWord(it) : "";
    if (!w) return; c[w] = (c[w] || 0) + (wb[id].n || 1);
  });
  return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh")).slice(0, 8).map(([w, n]) => w + ":" + n).join(",");
}
// Lesson quiz questions (built from the word list) → matching items in the question bank.
export function quizWrong(qs: { id: string; kind: string; stem: string; opts: string[]; a: number }[], ans: Record<string, number>): string[] {
  const B = bank(); const out: string[] = [];
  qs.forEach((q) => {
    if (ans[q.id] === undefined || ans[q.id] === q.a) return;
    const k = q.kind; let hit: BItem | undefined;
    if (k.startsWith("看汉字选意思")) hit = B.find((x) => x.ty === "meaning" && x.stem === q.stem);
    else if (k.startsWith("看意思选汉字")) hit = B.find((x) => x.ty === "hanzi" && x.opts[0] === q.opts[q.a]);
    else if (k.startsWith("看汉字选拼音")) hit = B.find((x) => x.ty === "pinyin" && x.stem === q.stem);
    else { const right = q.opts[q.a]; hit = B.find((x) => (x.ty === "grammar" || x.ty === "fill") && x.opts[0] === right && x.l >= 1 && x.stem.replace(/＿+/g, "") === q.stem.replace(/＿+/g, "")) || B.find((x) => x.ty === "fill" && x.opts[0] === right); }
    if (hit) out.push(hit.id);
  });
  return out;
}
export function wbRescue(id: string, ok: boolean) {
  if (!S.wb[id]) return;
  if (!ok) return;
  delete S.wb[id]; S.wbCleared++;
  if (S.pet) { touchDay(); const xp = gainXp(2); S.stars += 1; const fd = addFood("rice", 1); finish([`🛟 ${VI ? "Cứu được 1 từ" : "Rescued"}`, `+1⭐`, ...(xp ? [`+${xp} XP`] : []), ...(fd ? [fd] : [])]); } else save();
}

function claim(k: string, perDay: boolean): boolean { const t = today(); const prev = S.claims[k]; if (prev && (!perDay || prev === t)) return false; S.claims[k] = t; return true; }
function graduate() {
  if (S.gradDone) return;
  S.gradDone = true; S.gradDate = today();
  SHOP.forEach((i) => { if (i.cat !== "food" && i.cat !== "action" && !i.ev && !i.limited && !i.daily && !S.owned.includes(i.id)) S.owned.push(i.id); });
  toast(VI ? "🎓 Tốt nghiệp! Mở khoá TẤT CẢ phụ kiện, trang phục, phòng và nội thất (trừ quà giới hạn dịp lễ) 🎁" : "🎓 Graduated! ALL accessories, outfits, rooms and furniture unlocked (festival-limited gifts excepted) 🎁", "gift");
}
function finish(parts: string[]) {
  const before = S.stage; const now = stageOf(S);
  S.happy = Math.min(100, S.happy + 3);
  if (parts.length) toast(parts.join("  "), "reward");
  if (now > before) { S.stage = now; if (before === 0) { S.hunger = 100; S.clean = 100; S.poop = 0; S.dirty = false; S.careAt = Date.now(); S.poopIn = CARE_RULES.poopIntervalMin; } const l = say(now === 4 ? "gradall" : "level"); toast(`🎉 ${STAGES[now].zh} · ${VI ? STAGES[now].vi : STAGES[now].en}${l ? " — " + l.zh : ""}`, "level", l ? (VI ? l.vi : l.en) : undefined); }
  if (now >= 4) graduate();
  if (evUnlock() && now === before) say("evitem");
  const nb: string[] = [];
  BADGES.forEach((b) => { if (!S.earned.includes(b.id) && b.ok(S)) { S.earned.push(b.id); if (b.id !== "first") nb.push(`${b.icon} ${b.zh}`); } });
  if (nb.length) toast(`🏅 ${VI ? "Huy hiệu mới" : "New badge"}: ${nb.join(" · ")}`, "gift");
  save();
}
export function petEvent(type: "task" | "cards" | "listen" | "quiz" | "rtest" | "fill" | "lquiz", d: { key?: string; lesson?: number; score?: number; n?: number; level?: number; wrong?: string[] } = {}) {
  if (!PET_ON) return;
  if (d.wrong && d.wrong.length) wbAdd(d.wrong, type);
  if (!S.pet) return;
  touchDay();
  const parts: string[] = []; let xp = 0;
  const capNote = () => (S.dayXp >= DAILY_CAP ? (VI ? " (đủ XP học hôm nay)" : " (daily study XP cap reached)") : "");
  if (type === "task") { if (!claim("t:" + d.key, false)) return; xp = gainXp(XP_RULES.task); S.stars += 1; S.stats.tasks++; const fd = addFood("rice", 1); parts.push(`+${xp} XP`, "+1⭐", ...(fd ? [fd] : [])); }
  if (type === "cards") { if (!claim("c:" + d.lesson, true)) return; xp = gainXp(XP_RULES.cards); S.stars += 1; S.stats.cards++; const fd = addFood("rice", 1); parts.push(`+${xp} XP`, "+1⭐", ...(fd ? [fd] : []), VI ? `Thẻ từ bài ${d.lesson}` : `Flashcards L${d.lesson}`); }
  if (type === "listen") { if (!claim("l:" + d.key, true)) return; xp = gainXp(XP_RULES.listen); S.stars += 1; S.stats.listen++; const fd = addFood("milk", 1); parts.push(`+${xp} XP`, "+1⭐", ...(fd ? [fd] : []), VI ? "Nghe bài khoá" : "Listened to a text"); }
  if (type === "quiz") {
    const sc = d.score ?? 0; const L = d.lesson ?? 0;
    if (sc >= 8 && !S.lessons.includes(L)) { S.lessons = [...S.lessons, L].sort((a, b) => a - b); S.lastPass = { l: L, day: today() }; }
    if (!claim("q:" + L, true)) { finish([]); return; }
    xp = gainXp(sc * XP_RULES.quizPerPoint); S.stats.quiz++; const fd = addFood(sc >= 8 ? "cake" : "milk", 1); parts.push(`+${xp} XP`, ...(fd ? [fd] : []));
    if (sc >= 8) { const h = sc === 10 ? 2 : 1; S.hearts += h; parts.push(`+${h}💗`); }
    if (sc === 10) S.stats.quiz100++;
  }
  if (type === "lquiz") {
    // 听力练习: same scale as the lesson quiz (+2 XP per point, hearts at 8+/10), once per set per day, plus +1⭐ at 8+/10.
    const sc = d.score ?? 0; const n = d.n ?? 10;
    if (!claim("lq:" + (d.key || ""), true)) { finish([]); return; }
    xp = gainXp(sc * XP_RULES.quizPerPoint); S.stats.lquiz = (S.stats.lquiz || 0) + 1; const fd = addFood(sc >= 8 ? "cake" : "milk", 1); parts.push(`+${xp} XP`, ...(fd ? [fd] : []));
    if (sc >= 8) { const h = sc === n ? 2 : 1; S.hearts += h; S.stars += 1; parts.push(`+${h}💗`, "+1⭐"); }
    parts.push(VI ? "🎧 Luyện nghe" : "🎧 Listening");
  }
  if (type === "fill") {
    if (!claim("f:" + (d.key || ""), true)) return;
    xp = gainXp(1); const fd = addFood("rice", 1);
    if (xp || fd) parts.push(...(xp ? [`+${xp} XP`] : []), ...(fd ? [fd] : []), VI ? "Điền từ" : "Fill-in");
  }
  if (type === "rtest") {
    const sc = d.score ?? 0; const k = "r:" + today(); const used = Number(S.claims[k] || 0);
    if ((d.level ?? 0) >= 3) S.ready = true;
    if (used >= 2) { finish([]); return; }
    S.claims[k] = String(used + 1);
    xp = gainXp(sc * XP_RULES.rtestPerPoint); let h = Math.floor(sc / 10); if (S.best >= 0 && sc > S.best) h += 2; S.best = Math.max(S.best, sc); S.hearts += h; S.stats.rtest++;
    const fd = addFood("cake", 1);
    parts.push(`+${xp} XP`); if (h) parts.push(`+${h}💗`); if (fd) parts.push(fd); if (d.level === 3) parts.push(VI ? "Sẵn sàng! 🎓" : "Ready! 🎓");
  }
  if (S.dayXp >= DAILY_CAP) parts.push(capNote());
  finish(parts);
}

// ---------- daily check-in (outside the study cap) ----------
export function checkIn(): boolean {
  if (!PET_ON || !S.pet) return false;
  const t = today(); if (S.ciLast === t) return false;
  touchDay();
  const gap = S.ciLast ? dayDiff(S.ciLast, t) : 99;
  S.ciStreak = gap === 1 ? S.ciStreak + 1 : 1; S.ciLast = t; S.ciMax = Math.max(S.ciMax, S.ciStreak);
  S.ciDays = [...S.ciDays.filter((x) => dayDiff(x, t) < 60), t]; S.stats.checkins++;
  const r = ciReward(S.ciStreak); S.xp += r.xp; S.stars += r.s; evGain(r.xp);
  if (S.ciStreak >= 7 && !S.gifts.includes("s7")) { S.gifts.push("s7"); if (!S.owned.includes("bow")) S.owned.push("bow"); S.stars += 10; toast(VI ? "🔥 Chuỗi 7 ngày! Quà: nơ xinh 🎀 + 10⭐" : "🔥 7-day streak! Gift: cute bow 🎀 + 10⭐", "gift"); }
  if (S.ciStreak >= 30 && !S.gifts.includes("s30")) { S.gifts.push("s30"); if (!S.owned.includes("crown")) S.owned.push("crown"); S.hearts += 5; toast(VI ? "🔥 Chuỗi 30 ngày! Quà: vòng hoa 🌸 + 5💗" : "🔥 30-day streak! Gift: flower crown 🌸 + 5💗", "gift"); }
  const fd = addFood(S.ciStreak >= 4 ? "cake" : "milk", 1);
  say("checkin");
  finish([`📅 ${VI ? "Ngày" : "Day"} ${S.ciStreak}`, `+${r.xp} XP`, `+${r.s}⭐`, ...(fd ? [fd] : [])]);
  return true;
}

// ---------- daily pet quiz (5 questions from the random-test bank, once per day) ----------
type BItem = { id: string; l: number; ty: string; stem: string; opts: string[]; ex: string; au?: [string, string]; passage?: string };
declare const HSK_BANK: BItem[];
const bank = (): BItem[] => (typeof HSK_BANK !== "undefined" ? HSK_BANK : []);
const rnd = (n: number) => Math.floor(Math.random() * n);
function shuf<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); const x = b[i]; b[i] = b[j]; b[j] = x; } return b; }
export function bankItem(id: string): BItem | undefined { return bank().find((x) => x.id === id); }
function pqDraw(): PQ["items"] {
  const top = Math.min(20, Math.max(4, (S.lessons.length ? Math.max(...S.lessons) : 0) + 2));
  const out: PQ["items"] = [];
  shuf(["meaning", "hanzi", "pinyin", "fill", "grammar"]).forEach((ty) => {
    let pool = bank().filter((x) => (ty === "grammar" ? x.ty === "grammar" || x.ty === "order" : x.ty === ty) && !x.passage && x.l <= top);
    if (!pool.length) pool = bank().filter((x) => x.ty === ty);
    const it = pool[rnd(pool.length)]; if (it) out.push({ id: it.id, perm: shuf([0, 1, 2, 3]) });
  });
  return out;
}
export function pqStart() { if (!PET_ON || !S.pet) return; const t = today(); if (S.pq && S.pq.day === t) return; S.pq = { day: t, items: pqDraw(), ans: [], done: false }; touchDay(); save(); say("pq"); }
export function pqAnswer(k: number) {
  const q = S.pq; if (!q || q.done || q.day !== today()) return;
  const i = q.ans.length; const d = q.items[i]; if (!d) return;
  q.ans = [...q.ans, k]; const ok = d.perm[k] === 0; const it = bankItem(d.id);
  if (!ok) wbAdd([d.id], "pq");
  say(ok ? "right" : "wrong", it && it.au ? [[it.au[0], it.au[1], "pq:" + d.id]] : undefined);
  save();
}
export function pqFinish() {
  const q = S.pq; if (!q || q.done || q.ans.length < q.items.length) return;
  q.done = true; const right = q.items.filter((d, i) => d.perm[q.ans[i]] === 0).length;
  let xp = right * PQ_RULES.perRight; let st = right * PQ_RULES.perRightStars; let h = 0;
  if (right === q.items.length) { xp += PQ_RULES.perfectXp; h = PQ_RULES.perfectHearts; S.stats.pq5++; }
  S.xp += xp; S.stars += st; S.hearts += h; S.stats.pq++; evGain(xp);
  q.got = `+${xp} XP · +${st}⭐${h ? ` · +${h}💗` : ""}`;
  const fd = addFood(right >= 4 ? "cake" : "milk", 1);
  say("pqdone");
  finish([`🧠 ${right}/${q.items.length}`, `+${xp} XP`, `+${st}⭐`, ...(h ? [`+${h}💗`] : []), ...(fd ? [fd] : [])]);
}

// ---------- graduation → adopt the next pet ----------
export function adopt(kind: Kind, rawName: string) {
  const name = petName(rawName); if (!name) return;
  if (!S.pet) { S = { ...fresh(), ...(S.grads.length ? keepAcross() : {}), pet: kind, name, born: Date.now() }; save(); return; }
  if (!S.gradDone) return;
  S.grads = [...S.grads, { pet: S.pet, name: S.name, equip: S.equip, date: S.gradDate || today(), xp: S.xp, born: S.born }];
  S = { ...S, pet: kind, name, xp: 0, lessons: [], ready: false, stage: 0, minStage: 0, gradDone: false, gradDate: "", happy: 75, hunger: 100, clean: 100, poop: 0, dirty: false, careAt: Date.now(), poopIn: CARE_RULES.poopIntervalMin, born: Date.now(), equip: { furn: [] } };
  say("newpet"); toast(VI ? `🥚 Chào mừng ${name}! Sao, tim, huy hiệu và bộ sưu tập vẫn được giữ.` : `🥚 Welcome, ${name}! Stars, hearts, badges and the collection are kept.`, "gift");
  save();
}
function keepAcross(): Partial<St> { return { stars: S.stars, hearts: S.hearts, owned: S.owned, earned: S.earned, grads: S.grads, stats: S.stats, gifts: S.gifts, ciLast: S.ciLast, ciStreak: S.ciStreak, ciMax: S.ciMax, ciDays: S.ciDays, pq: S.pq, claims: S.claims, day: S.day, dayXp: S.dayXp, best: S.best }; }

// ---------- shop & badges ----------
type Item = { ev?: string; limited?: boolean; daily?: boolean; pet?: Kind; id: string; cat: "acc" | "outfit" | "food" | "room" | "furn" | "hold" | "action"; zh: string; vi: string; en: string; s?: number; h?: number; happy?: number; fill?: number; icon: string };
export const SHOP: Item[] = [
  // Accessories: 5 common + 3 exclusive per pet (8 per pet)
  { id: "bow", cat: "acc", zh: "蝴蝶结", vi: "Nơ xinh", en: "Bow", s: 15, icon: "🎀" },
  { id: "glasses", cat: "acc", zh: "眼镜", vi: "Kính", en: "Glasses", s: 20, icon: "👓" },
  { id: "beret", cat: "acc", zh: "贝雷帽", vi: "Mũ nồi", en: "Beret", s: 25, icon: "🧢" },
  { id: "crown", cat: "acc", zh: "花环", vi: "Vòng hoa", en: "Flower crown", s: 30, icon: "🌸" },
  { id: "starclip", cat: "acc", zh: "星星发卡", vi: "Kẹp tóc sao", en: "Star hairclip", s: 18, icon: "⭐" },
  { id: "bunny_carrot", pet: "bunny", cat: "acc", zh: "胡萝卜发卡", vi: "Kẹp cà rốt", en: "Carrot clip", s: 20, icon: "🥕" },
  { id: "bunny_earbow", pet: "bunny", cat: "acc", zh: "兔耳双蝴蝶结", vi: "Nơ đôi tai thỏ", en: "Twin ear bows", s: 24, icon: "🎀" },
  { id: "bunny_pearl", pet: "bunny", cat: "acc", zh: "珍珠发箍", vi: "Bờm ngọc trai", en: "Pearl headband", h: 3, icon: "🫧" },
  { id: "panda_bamboo", pet: "panda", cat: "acc", zh: "竹叶发簪", vi: "Trâm lá trúc", en: "Bamboo hairpin", s: 20, icon: "🎋" },
  { id: "panda_leaf", pet: "panda", cat: "acc", zh: "小嫩叶", vi: "Lá non xinh", en: "Sprout clip", s: 18, icon: "🌿" },
  { id: "panda_beret", pet: "panda", cat: "acc", zh: "熊猫小帽", vi: "Mũ trúc xinh", en: "Bamboo beret", h: 3, icon: "🐼" },
  { id: "kitten_bell", pet: "kitten", cat: "acc", zh: "金铃铛", vi: "Chuông vàng", en: "Golden bell", s: 20, icon: "🔔" },
  { id: "kitten_yarn", pet: "kitten", cat: "acc", zh: "毛线发饰", vi: "Kẹp cuộn len", en: "Yarn clip", s: 22, icon: "🧶" },
  { id: "kitten_fish", pet: "kitten", cat: "acc", zh: "小鱼发卡", vi: "Kẹp cá nhỏ", en: "Little fish clip", h: 3, icon: "🐟" },
  { id: "tiger_wang", pet: "tiger", cat: "acc", zh: "萌虎小皇冠", vi: "Vương miện hổ", en: "Tiger cub crown", s: 26, icon: "👑" },
  { id: "tiger_bandana", pet: "tiger", cat: "acc", zh: "活力头带", vi: "Băng đô đỏ", en: "Sport headband", s: 20, icon: "🧣" },
  { id: "tiger_star", pet: "tiger", cat: "acc", zh: "星星耳饰", vi: "Kẹp sao hổ con", en: "Tiger star clip", h: 3, icon: "✨" },
  { id: "dragon_gem", pet: "dragon", cat: "acc", zh: "额头宝石", vi: "Ngọc trán rồng", en: "Forehead gem", s: 24, icon: "💎" },
  { id: "dragon_hornflow", pet: "dragon", cat: "acc", zh: "龙角小花", vi: "Hoa cài sừng", en: "Horn blossoms", s: 22, icon: "🌸" },
  { id: "dragon_halo", pet: "dragon", cat: "acc", zh: "小龙光环", vi: "Vòng sáng rồng", en: "Starlight halo", h: 3, icon: "🌟" },
  { id: "puppy_bone", pet: "puppy", cat: "acc", zh: "骨头发卡", vi: "Kẹp xương nhỏ", en: "Bone hairclip", s: 18, icon: "🦴" },
  { id: "puppy_sunhat", pet: "puppy", cat: "acc", zh: "小草帽", vi: "Mũ cói nhỏ", en: "Straw sunhat", s: 26, icon: "👒" },
  { id: "puppy_bell", pet: "puppy", cat: "acc", zh: "爪印项圈", vi: "Vòng cổ dấu chân", en: "Paw collar", h: 3, icon: "🐾" },
  // Outfits: 5 common + 3 exclusive per pet (8 per pet)
  { id: "scarf", cat: "outfit", zh: "围巾", vi: "Khăn quàng", en: "Scarf", s: 15, icon: "🧣" },
  { id: "hoodie", cat: "outfit", zh: "卫衣", vi: "Áo hoodie", en: "Hoodie", s: 25, icon: "👕" },
  { id: "dress", cat: "outfit", zh: "连衣裙", vi: "Váy liền", en: "Dress", h: 4, icon: "👗" },
  { id: "aodai", cat: "outfit", zh: "奥黛", vi: "Áo dài", en: "Áo dài", h: 5, icon: "🌺" },
  { id: "cardigan", cat: "outfit", zh: "针织开衫", vi: "Áo len khoác", en: "Cozy cardigan", s: 28, icon: "🧥" },
  { id: "bunny_tutu", pet: "bunny", cat: "outfit", zh: "芭蕾蓬蓬裙", vi: "Váy múa xòe", en: "Ballet tutu", s: 30, icon: "🩰" },
  { id: "bunny_berry", pet: "bunny", cat: "outfit", zh: "草莓背带裙", vi: "Yếm dâu tây", en: "Berry pinafore", h: 4, icon: "🍓" },
  { id: "bunny_pajama", pet: "bunny", cat: "outfit", zh: "云朵睡衣", vi: "Đồ ngủ mây", en: "Cloud pajamas", s: 26, icon: "🌙" },
  { id: "panda_hanfu", pet: "panda", cat: "outfit", zh: "汉服小裙", vi: "Hán phục nhỏ", en: "Little hanfu", h: 4, icon: "🏮" },
  { id: "panda_bamboodress", pet: "panda", cat: "outfit", zh: "青竹背带裤", vi: "Yếm trúc xanh", en: "Bamboo overalls", s: 26, icon: "🎋" },
  { id: "panda_tea", pet: "panda", cat: "outfit", zh: "茶屋围裙", vi: "Tạp dề tiệm trà", en: "Tea-shop apron", s: 28, icon: "🍵" },
  { id: "kitten_maid", pet: "kitten", cat: "outfit", zh: "蕾丝围裙裙", vi: "Váy tạp dề ren", en: "Lace pinafore", h: 4, icon: "🎀" },
  { id: "kitten_sailor", pet: "kitten", cat: "outfit", zh: "海军领水手服", vi: "Áo thủy thủ", en: "Sailor uniform", s: 28, icon: "⚓" },
  { id: "kitten_cape", pet: "kitten", cat: "outfit", zh: "针织小披风", vi: "Áo choàng len", en: "Knit capelet", s: 25, icon: "🧶" },
  { id: "tiger_kungfu", pet: "tiger", cat: "outfit", zh: "功夫小衫", vi: "Áo võ nhỏ", en: "Kungfu jacket", s: 28, icon: "🥋" },
  { id: "tiger_sport", pet: "tiger", cat: "outfit", zh: "运动卫衣", vi: "Áo thể thao", en: "Varsity jacket", s: 26, icon: "🏅" },
  { id: "tiger_royal", pet: "tiger", cat: "outfit", zh: "小虎披风", vi: "Áo choàng hổ", en: "Royal cub cape", h: 4, icon: "👑" },
  { id: "dragon_wingcape", pet: "dragon", cat: "outfit", zh: "小龙翼披风", vi: "Áo choàng cánh rồng", en: "Little wing cape", h: 4, icon: "🦋" },
  { id: "dragon_cloud", pet: "dragon", cat: "outfit", zh: "祥云小袍", vi: "Áo mây lành", en: "Cloud robe", s: 30, icon: "☁️" },
  { id: "dragon_star", pet: "dragon", cat: "outfit", zh: "星辰小裙", vi: "Váy sao đêm", en: "Starry dress", s: 32, icon: "🌟" },
  { id: "puppy_raincoat", pet: "puppy", cat: "outfit", zh: "小黄雨衣", vi: "Áo mưa vàng", en: "Sunny raincoat", s: 24, icon: "🐥" },
  { id: "puppy_overalls", pet: "puppy", cat: "outfit", zh: "牛仔背带裤", vi: "Yếm denim", en: "Denim overalls", s: 26, icon: "👖" },
  { id: "puppy_picnic", pet: "puppy", cat: "outfit", zh: "格纹野餐裙", vi: "Váy ca-rô dã ngoại", en: "Picnic dress", h: 4, icon: "🧺" },
  // Food: 8 items
  { id: "boba", cat: "food", zh: "珍珠奶茶", vi: "Trà sữa trân châu", en: "Bubble tea", s: 5, happy: 25, fill: 20, icon: "🧋" },
  { id: "baozi", cat: "food", zh: "包子", vi: "Bánh bao", en: "Baozi", s: 3, happy: 15, fill: 15, icon: "🥟" },
  { id: "banhmi", cat: "food", zh: "越南面包", vi: "Bánh mì", en: "Bánh mì", s: 4, happy: 20, fill: 25, icon: "🥖" },
  { id: "mooncake", cat: "food", zh: "月饼", vi: "Bánh trung thu", en: "Mooncake", h: 2, happy: 40, fill: 35, icon: "🥮" },
  { id: "pho", cat: "food", zh: "河粉", vi: "Phở bò", en: "Phở", s: 6, happy: 30, fill: 40, icon: "🍜" },
  { id: "tangyuan", cat: "food", zh: "汤圆", vi: "Chè trôi nước", en: "Sweet dumplings", s: 4, happy: 22, fill: 20, icon: "🍡" },
  { id: "matcha", cat: "food", zh: "抹茶冰炫风", vi: "Matcha đá xay", en: "Matcha frappé", s: 5, happy: 28, fill: 30, icon: "🥤" },
  { id: "strawberry", cat: "food", zh: "草莓圣代", vi: "Kem dâu", en: "Berry sundae", h: 1, happy: 35, fill: 25, icon: "🍓" },
  // Rooms: 6 items
  { id: "sakura", cat: "room", zh: "樱花房间", vi: "Phòng hoa anh đào", en: "Sakura room", s: 20, icon: "🌸" },
  { id: "beach", cat: "room", zh: "海边", vi: "Bờ biển", en: "Beach", s: 30, icon: "🏖️" },
  { id: "night", cat: "room", zh: "星空", vi: "Trời sao", en: "Starry night", h: 3, icon: "🌙" },
  { id: "bamboo", cat: "room", zh: "竹林小院", vi: "Vườn trúc", en: "Bamboo garden", s: 24, icon: "🎍" },
  { id: "cafe", cat: "room", zh: "甜品咖啡屋", vi: "Quán bánh ngọt", en: "Sweet café", s: 28, icon: "☕" },
  { id: "cloud", cat: "room", zh: "云端小屋", vi: "Nhà trên mây", en: "Cloud cottage", h: 3, icon: "☁️" },
  // Furniture: 6 items
  { id: "plant", cat: "furn", zh: "盆栽", vi: "Chậu cây", en: "Plant", s: 10, icon: "🪴" },
  { id: "lamp", cat: "furn", zh: "台灯", vi: "Đèn bàn", en: "Lamp", s: 10, icon: "💡" },
  { id: "desk", cat: "furn", zh: "小书桌", vi: "Bàn học", en: "Study desk", s: 15, icon: "📚" },
  { id: "rug", cat: "furn", zh: "爱心小地毯", vi: "Thảm trái tim", en: "Heart rug", s: 12, icon: "🩷" },
  { id: "clock", cat: "furn", zh: "小兔挂钟", vi: "Đồng hồ treo tường", en: "Wall clock", s: 14, icon: "🕰️" },
  { id: "plushie", cat: "furn", zh: "小熊玩偶", vi: "Gấu bông", en: "Teddy plush", s: 18, icon: "🧸" },
  // festival-limited (earned by normal study during the event; not for sale)
  { ev: "tet", id: "lixi", cat: "hold", zh: "红包", vi: "Lì xì", en: "Red envelope", icon: "🧧" },
  { ev: "tet", id: "aodai_red", cat: "outfit", zh: "红色奥黛", vi: "Áo dài đỏ", en: "Red áo dài", icon: "👘" },
  { ev: "tet", id: "tetroom", cat: "room", zh: "新年房间", vi: "Phòng Tết hoa mai", en: "Tết room", icon: "🏮" },
  { ev: "mid", id: "lantern", cat: "hold", zh: "灯笼", vi: "Đèn lồng", en: "Lantern", icon: "🏮" },
  { ev: "mid", id: "bunnyears", cat: "acc", zh: "玉兔发箍", vi: "Bờm tai thỏ ngọc", en: "Moon-rabbit headband", icon: "🐰" },
  { ev: "mid", id: "moonroom", cat: "room", zh: "赏月房间", vi: "Phòng ngắm trăng", en: "Moon-viewing room", icon: "🌕" },
  { ev: "qixi", id: "hairpin", cat: "acc", zh: "发簪", vi: "Trâm cài tóc", en: "Hairpin", icon: "🌸" },
  { ev: "qixi", id: "fan", cat: "hold", zh: "团扇", vi: "Quạt tròn", en: "Round fan", icon: "🪭" },
  { ev: "qixi", id: "qixiroom", cat: "room", zh: "银河房间", vi: "Phòng Ngân Hà", en: "Milky Way room", icon: "🌌" },
  { ev: "val", id: "rose", cat: "hold", zh: "玫瑰", vi: "Hoa hồng", en: "Rose", icon: "🌹" },
  { ev: "val", id: "heartglasses", cat: "acc", zh: "爱心眼镜", vi: "Kính trái tim", en: "Heart glasses", icon: "💕" },
  { ev: "val", id: "valroom", cat: "room", zh: "爱心房间", vi: "Phòng trái tim", en: "Hearts room", icon: "💝" },
  { ev: "w38", id: "bouquet", cat: "hold", zh: "花束", vi: "Bó hoa", en: "Bouquet", icon: "💐" },
  { ev: "w38", id: "tiara", cat: "acc", zh: "小皇冠", vi: "Vương miện nhỏ", en: "Tiara", icon: "👑" },
  { ev: "w38", id: "w38room", cat: "room", zh: "花园房间", vi: "Phòng vườn hoa", en: "Flower garden room", icon: "🌷" },
  { ev: "w2010", id: "aodai_white", cat: "outfit", zh: "白色奥黛", vi: "Áo dài trắng", en: "White áo dài", icon: "🤍" },
  { ev: "w2010", id: "nonla", cat: "acc", zh: "斗笠", vi: "Nón lá", en: "Nón lá (conical hat)", icon: "👒" },
  { ev: "w2010", id: "w2010room", cat: "room", zh: "荷花房间", vi: "Phòng hoa sen", en: "Lotus room", icon: "🪷" },
  { ev: "xmas", id: "santahat", cat: "acc", zh: "圣诞帽", vi: "Mũ Noel", en: "Santa hat", icon: "🎅" },
  { ev: "xmas", id: "gift", cat: "hold", zh: "礼物盒", vi: "Hộp quà", en: "Gift box", icon: "🎁" },
  { ev: "xmas", id: "snowroom", cat: "room", zh: "雪景房间", vi: "Phòng tuyết", en: "Snowy room", icon: "❄️" },
  // --- New permanent Accessories (8) ---
  { id: "cherry_clip", cat: "acc", zh: "樱桃发卡", vi: "Kẹp anh đào", en: "Cherry hairclip", s: 28, icon: "🍒" },
  { id: "ribbon_silk", cat: "acc", zh: "丝带发结", vi: "Nơ lụa dài", en: "Silk ribbon", s: 32, icon: "🎀" },
  { id: "cat_headphones", cat: "acc", zh: "粉嫩耳机", vi: "Tai nghe mèo hồng", en: "Pastel headphones", s: 48, icon: "🎧" },
  { id: "moon_tiara", cat: "acc", zh: "月光小冠", vi: "Vương miện ánh trăng", en: "Moonlight tiara", s: 55, icon: "🌙" },
  { id: "pearl_beret", cat: "acc", zh: "珍珠丝绒贝雷帽", vi: "Mũ nồi nhung ngọc trai", en: "Pearl velvet beret", s: 65, icon: "👒" },
  { id: "angel_wings", cat: "acc", zh: "天使光环", vi: "Vòng thiên thần", en: "Angel halo", s: 75, icon: "😇" },
  { id: "crystal_crown", cat: "acc", zh: "水晶皇冠", vi: "Vương miện pha lê", en: "Crystal crown", s: 100, icon: "👑" },
  { id: "lotus_pin", cat: "acc", zh: "莲花步摇", vi: "Trâm hoa sen ngọc", en: "Jade lotus hairpin", h: 8, icon: "🪷" },
  // --- New permanent Outfits (8) ---
  { id: "sweater_heart", cat: "outfit", zh: "爱心毛衣", vi: "Áo len trái tim", en: "Heart-knit sweater", s: 38, icon: "🧶" },
  { id: "aodai_pink", cat: "outfit", zh: "樱粉奥黛", vi: "Áo dài hồng phấn", en: "Blossom pink áo dài", s: 45, icon: "🌸" },
  { id: "trench_coat", cat: "outfit", zh: "奶茶风衣", vi: "Áo măng-tô trà sữa", en: "Milk-tea trench coat", s: 52, icon: "🧥" },
  { id: "lolita_dress", cat: "outfit", zh: "草莓洛丽塔裙", vi: "Váy Lolita dâu tây", en: "Strawberry Lolita dress", s: 68, icon: "🍓" },
  { id: "hanfu_jade", cat: "outfit", zh: "青瓷汉服", vi: "Hán phục thanh ngọc", en: "Celadon jade hanfu", s: 85, icon: "🎋" },
  { id: "aodai_gold", cat: "outfit", zh: "鎏金锦缎奥黛", vi: "Áo dài gấm vàng", en: "Imperial gold áo dài", s: 95, icon: "✨" },
  { id: "princess_gown", cat: "outfit", zh: "星光公主裙", vi: "Váy công chúa ánh sao", en: "Starlight princess gown", s: 120, icon: "👗" },
  { id: "velvet_cape", cat: "outfit", zh: "玫瑰丝绒斗篷", vi: "Áo choàng nhung hoa hồng", en: "Rose velvet cape", h: 10, icon: "🌹" },
  // --- New permanent Rooms (5) ---
  { id: "bakery", cat: "room", zh: "草莓甜品屋", vi: "Tiệm bánh dâu tây", en: "Strawberry bakery", s: 50, icon: "🍰" },
  { id: "rosegarden", cat: "room", zh: "玫瑰花房", vi: "Nhà kính hoa hồng", en: "Rose conservatory", s: 55, icon: "🌹" },
  { id: "teahouse", cat: "room", zh: "江南茶室", vi: "Trà thất cổ điển", en: "Classic teahouse", s: 65, icon: "🍵" },
  { id: "aurora", cat: "room", zh: "极光雪夜", vi: "Đêm cực quang", en: "Aurora night", s: 90, icon: "🌌" },
  { id: "palace", cat: "room", zh: "梦幻水晶宫", vi: "Cung điện pha lê", en: "Crystal palace", s: 120, icon: "🏰" },
  // --- New permanent Furniture (7) ---
  { id: "fairylights", cat: "furn", zh: "暖光彩灯串", vi: "Dây đèn cổ tích", en: "Fairy string lights", s: 28, icon: "✨" },
  { id: "bookshelf", cat: "furn", zh: "梦幻书架", vi: "Kệ sách nhỏ", en: "Pastel bookshelf", s: 36, icon: "📚" },
  { id: "cushion_cloud", cat: "furn", zh: "云朵懒人沙发", vi: "Đệm mây êm ái", en: "Cloud beanbag", s: 40, icon: "☁️" },
  { id: "window_frame", cat: "furn", zh: "拱形花窗", vi: "Cửa sổ hoa vòm", en: "Arched flower window", s: 44, icon: "🪟" },
  { id: "tea_table", cat: "furn", zh: "下午茶小桌", vi: "Bàn trà chiều", en: "Afternoon tea table", s: 52, icon: "🫖" },
  { id: "musicbox", cat: "furn", zh: "水晶音乐盒", vi: "Hộp nhạc pha lê", en: "Crystal music box", s: 70, icon: "🎵" },
  { id: "chandelier", cat: "furn", zh: "水晶吊灯", vi: "Đèn chùm pha lê", en: "Crystal chandelier", s: 95, icon: "💎" },
  // --- New Year / Tết 2027 Seasonal Limited (buyable in 限定, 8 items) ---
  { limited: true, id: "ny_hairpin", cat: "acc", zh: "新年流苏发饰", vi: "Trâm tua rua Tết", en: "New Year tassel pin", s: 35, icon: "🏮" },
  { limited: true, id: "ny_fan_gold", cat: "hold", zh: "金箔折扇", vi: "Quạt xếp nhũ vàng", en: "Gold-leaf folding fan", s: 45, icon: "🪭" },
  { limited: true, id: "ny_lantern_pair", cat: "furn", zh: "双喜大红灯笼", vi: "Đôi đèn lồng đỏ", en: "Twin festive lanterns", s: 48, icon: "🏮" },
  { limited: true, id: "ny_peach_tree", cat: "furn", zh: "桃花盆景", vi: "Chậu hoa đào Tết", en: "Peach blossom bonsai", s: 55, icon: "🌸" },
  { limited: true, id: "ny_tangzhuang", cat: "outfit", zh: "喜庆唐装小袄", vi: "Áo Đường chúc Tết", en: "Festive Tang jacket", s: 65, icon: "🧧" },
  { limited: true, id: "ny_aodai_2027", cat: "outfit", zh: "2027新春锦绣奥黛", vi: "Áo dài gấm Xuân 2027", en: "2027 Spring brocade áo dài", s: 80, icon: "🌺" },
  { limited: true, id: "ny_fireworks_room", cat: "room", zh: "跨年烟花夜", vi: "Đêm pháo hoa Giao thừa", en: "New Year's Eve fireworks", s: 110, icon: "🎆" },
  { limited: true, id: "ny_crown_gold", cat: "acc", zh: "新春金梅花冠", vi: "Vương miện mai vàng", en: "Golden apricot crown", h: 9, icon: "🌼" },
  // --- Daily Rotating Limited-Time Shop Pool (12 items; 4 shown deterministically each day) ---
  { daily: true, id: "d_star_glasses", cat: "acc", zh: "星光圆眼镜", vi: "Kính tròn ánh sao", en: "Starlight glasses", s: 30, icon: "👓" },
  { daily: true, id: "d_bunny_hood", cat: "acc", zh: "草莓毛绒耳罩", vi: "Chụp tai dâu tây", en: "Berry earmuffs", s: 34, icon: "🍓" },
  { daily: true, id: "d_butterfly_pin", cat: "acc", zh: "幻彩蝴蝶发夹", vi: "Kẹp bướm ngũ sắc", en: "Butterfly hairclip", s: 42, icon: "🦋" },
  { daily: true, id: "d_sailor_pink", cat: "outfit", zh: "樱花水手裙", vi: "Váy thủy thủ anh đào", en: "Sakura sailor dress", s: 58, icon: "🎀" },
  { daily: true, id: "d_kimono_spring", cat: "outfit", zh: "绯樱小振袖", vi: "Áo hoa anh đào xuân", en: "Spring blossom robe", s: 78, icon: "🌸" },
  { daily: true, id: "d_magic_cloak", cat: "outfit", zh: "星辰魔法袍", vi: "Áo choàng phép thuật", en: "Starlight mage cloak", s: 88, icon: "✨" },
  { daily: true, id: "d_boba_plush", cat: "hold", zh: "迷你奶茶杯", vi: "Ly trà sữa mini", en: "Mini boba cup", s: 36, icon: "🧋" },
  { daily: true, id: "d_wand_star", cat: "hold", zh: "星月魔法棒", vi: "Đũa phép trăng sao", en: "Starlight wand", s: 50, icon: "🪄" },
  { daily: true, id: "d_bouquet_rose", cat: "hold", zh: "粉玫瑰花束", vi: "Bó hồng phấn", en: "Pink rose bouquet", h: 6, icon: "💐" },
  { daily: true, id: "d_cat_bed", cat: "furn", zh: "奶油蝴蝶结小窝", vi: "Ổ nơ kem xinh", en: "Cream bow pet bed", s: 46, icon: "🛋️" },
  { daily: true, id: "d_cherry_arch", cat: "furn", zh: "鲜花拱门", vi: "Cổng hoa lãng mạn", en: "Floral arch", s: 72, icon: "🌺" },
  { daily: true, id: "d_sunset_room", cat: "room", zh: "落日海湾", vi: "Vịnh hoàng hôn", en: "Sunset bay room", s: 85, icon: "🌅" },
  // --- Unlockable Elaborate Signature Pet Actions (6) ---
  { id: "act_bubbles", cat: "action", zh: "吹泡泡秀", vi: "Thổi bong bóng", en: "Bubble show", s: 30, icon: "🫧" },
  { id: "act_hearts", cat: "action", zh: "爱心雨", vi: "Cơn mưa trái tim", en: "Heart shower", s: 45, icon: "💗" },
  { id: "act_music", cat: "action", zh: "旋律演唱会", vi: "Hòa nhạc vui vẻ", en: "Mini concert", s: 60, icon: "🎵" },
  { id: "act_starmagic", cat: "action", zh: "星月魔法阵", vi: "Phép thuật trăng sao", en: "Starlight magic", s: 75, icon: "✨" },
  { id: "act_blossom", cat: "action", zh: "花瓣旋风", vi: "Cơn lốc cánh hoa", en: "Blossom swirl", s: 90, icon: "🌸" },
  { id: "act_fireworks", cat: "action", zh: "跨年烟花秀", vi: "Pháo hoa Giao thừa", en: "Fireworks show", s: 120, icon: "🎆" },
];

// Deterministic daily rotating shop: picks 1 acc, 1 outfit, 1 hold, 1 room/furn per calendar day (YYYY-MM-DD).
export function dailyShopItems(day: string): Item[] {
  const n = Math.max(0, Math.floor(Date.parse(day + "T00:00:00Z") / 86400000)) || 20000;
  const pool = SHOP.filter((i) => i.daily);
  const bAcc = pool.filter((i) => i.cat === "acc");
  const bOut = pool.filter((i) => i.cat === "outfit");
  const bHold = pool.filter((i) => i.cat === "hold");
  const bSpace = pool.filter((i) => i.cat === "room" || i.cat === "furn");
  const pick = (arr: Item[], mul: number, off: number) => arr.length ? [arr[(n * mul + off) % arr.length]] : [];
  return [...pick(bAcc, 1, 0), ...pick(bOut, 2, 1), ...pick(bHold, 1, 2), ...pick(bSpace, 2, 0)];
}
const ACTION_LINES: Record<string, Line> = {
  act_bubbles: { zh: "看我吹的彩虹泡泡，亮晶晶的！", vi: "Xem mình thổi bong bóng cầu vồng lấp lánh nè!", en: "Look at my shiny rainbow bubbles!" },
  act_hearts: { zh: "满满的爱心全都送给你！", vi: "Gửi tặng cậu cơn mưa trái tim tràn đầy yêu thương!", en: "Sending you a whole shower of hearts!" },
  act_music: { zh: "一起来听我唱歌跳舞吧！", vi: "Cùng nghe mình hát và nhảy múa nhé!", en: "Let's sing and groove together!" },
  act_starmagic: { zh: "星月魔法！祝你今天学习超顺利！", vi: "Phép thuật trăng sao! Chúc cậu học thật suôn sẻ!", en: "Starlight magic! Wishing you smooth studying!" },
  act_blossom: { zh: "花瓣飞起来啦，好浪漫呀！", vi: "Cánh hoa bay xoay vòng đẹp quá đi!", en: "Swirling blossoms — how magical!" },
  act_fireworks: { zh: "新年快乐！一起看绚丽的烟花吧！", vi: "Chúc mừng năm mới! Cùng ngắm pháo hoa rực rỡ nhé!", en: "Happy New Year! Let's watch the fireworks!" },
};

const BADGES: { id: string; icon: string; zh: string; vi: string; en: string; ok: (s: St) => boolean }[] = [
  { id: "first", icon: "🌱", zh: "第一步", vi: "Bước đầu tiên", en: "First step", ok: (s) => s.xp > 0 },
  { id: "vocab", icon: "📇", zh: "词汇达人", vi: "Cao thủ từ vựng (10 lượt thẻ từ)", en: "Vocab star (10 flashcard sets)", ok: (s) => s.stats.cards >= 10 },
  { id: "gram", icon: "✏️", zh: "语法小能手", vi: "Giỏi ngữ pháp (5 bài kiểm tra 10/10)", en: "Grammar whiz (5 perfect quizzes)", ok: (s) => s.stats.quiz100 >= 5 },
  { id: "ear", icon: "🎧", zh: "听力小耳朵", vi: "Đôi tai nhỏ (nghe 20 bài khoá)", en: "Little ears (20 texts heard)", ok: (s) => s.stats.listen >= 20 },
  { id: "half", icon: "📖", zh: "半程达人", vi: "Nửa chặng (10 bài)", en: "Halfway (10 lessons)", ok: (s) => s.lessons.length >= 10 },
  { id: "s7", icon: "🔥", zh: "坚持7天", vi: "Điểm danh 7 ngày liền", en: "7-day check-in streak", ok: (s) => s.ciMax >= 7 },
  { id: "s30", icon: "🏅", zh: "坚持30天", vi: "Điểm danh 30 ngày liền", en: "30-day check-in streak", ok: (s) => s.ciMax >= 30 },
  { id: "food", icon: "🍡", zh: "小吃货", vi: "Tín đồ ăn uống (cho ăn 10 lần)", en: "Foodie (fed 10 times)", ok: (s) => s.stats.fed >= 10 },
  { id: "fashion", icon: "👗", zh: "时尚达人", vi: "Fashionista (5 món đồ)", en: "Fashionista (5 items)", ok: (s) => s.owned.filter((x) => SHOP.find((i) => i.id === x && (i.cat === "acc" || i.cat === "outfit"))).length >= 5 },
  { id: "ready", icon: "🎯", zh: "测验高手", vi: "Sẵn sàng HSK 4", en: "HSK 4 ready", ok: (s) => s.ready },
  { id: "rescue", icon: "🛟", zh: "救援小英雄", vi: "Anh hùng cứu từ (20 từ)", en: "Word rescuer (20 words)", ok: (s) => s.wbCleared >= 20 },
  { id: "festival", icon: "🎊", zh: "节日小达人", vi: "Quà dịp lễ đầu tiên", en: "First festival gift", ok: (s) => s.owned.some((x) => SHOP.some((i) => i.ev && i.id === x)) },
  { id: "pq5", icon: "🧠", zh: "小测验王", vi: "Vua đố vui (5 lần đúng 5/5)", en: "Quiz champ (5 perfect pet quizzes)", ok: (s) => s.stats.pq5 >= 5 },
  { id: "grad", icon: "🎓", zh: "毕业生", vi: "Tốt nghiệp (mở khoá mọi món đồ)", en: "Graduate (all items unlocked)", ok: (s) => s.gradDone || s.grads.length > 0 },
  { id: "collector", icon: "🏆", zh: "宠物收藏家", vi: "Nhà sưu tầm (3 bạn tốt nghiệp)", en: "Collector (3 graduates)", ok: (s) => s.grads.length + (s.gradDone ? 1 : 0) >= 3 },
];
function afterEat(fill: number, happyGain: number, icon: string, iconId?: string): Line | null {
  S.hunger = Math.min(100, S.hunger + fill);
  S.happy = Math.min(100, S.happy + happyGain);
  S.stats.fed++;
  const l = say(S.hunger >= 95 ? "full" : "fed");
  toast(iconId && CUSTOM_ICONS.has(iconId) ? `+${fill}% ${VI ? "độ no" : "full"}${l ? " · " + l.zh : ""}` : `${icon} +${fill}% ${VI ? "độ no" : "full"}${l ? " · " + l.zh : ""}`, "info", undefined, iconId);
  finish([]);
  return l;
}
function feedBag(id: "rice" | "milk" | "cake"): { ok: boolean; line: Line | null } {
  const f = FOODS.find((x) => x.id === id);
  if (!f || !S.pet || stageOf(S) <= 0 || (S.bag[id] || 0) <= 0) return { ok: false, line: null };
  if (S.hunger >= 100) { toast(VI ? "Đã no 100% rồi! 💗" : "Already 100% full! 💗", "info"); return { ok: false, line: null }; }
  S.bag = { ...S.bag, [id]: S.bag[id] - 1 };
  const l = afterEat(f.fill, f.happy, f.icon);
  return { ok: true, line: l };
}
function cleanPoop(n = CARE_RULES.maxPoop): { ok: boolean; line: Line | null } {
  if (!S.pet || S.poop <= 0) return { ok: false, line: null };
  const took = Math.min(S.poop, n);
  S.poop -= took;
  S.clean = Math.min(100, Math.round((S.clean + took * 10) * 10) / 10);
  S.happy = Math.min(100, S.happy + took * 4);
  S.stats.cleaned = (S.stats.cleaned || 0) + took;
  const l = say("clean");
  toast(`🧹✨ ${VI ? "Đã dọn sạch sẽ!" : "All tidy!"}${l ? " " + l.zh : ""}`, "info");
  save();
  return { ok: true, line: l };
}
function giveBath(): { ok: boolean; line: Line | null } {
  if (!S.pet || stageOf(S) <= 0) return { ok: false, line: null };
  if (!S.dirty && S.clean >= 100) return { ok: false, line: null };
  S.dirty = false; S.clean = 100; S.happy = Math.min(100, S.happy + 10);
  S.stats.bathed = (S.stats.bathed || 0) + 1;
  const l = say("clean");
  toast(`🛁🫧 ${VI ? "Tắm sạch bóng thơm tho!" : "Sparkling clean!"}${l ? " " + l.zh : ""}`, "info");
  save();
  return { ok: true, line: l };
}
function buy(it: Item): { ok: boolean; line: Line | null } {
  if (it.pet && it.pet !== S.pet) return { ok: false, line: null };
  if (it.cat !== "food" && S.owned.includes(it.id)) return { ok: false, line: null };
  if (it.s && S.stars < it.s) return { ok: false, line: null }; if (it.h && S.hearts < it.h) return { ok: false, line: null };
  if (it.cat === "food") {
    if (!S.pet || stageOf(S) <= 0) { toast(VI ? "Trứng chưa cần ăn đâu 🥚" : "Eggs don't need food yet 🥚", "info"); return { ok: false, line: null }; }
    if (S.hunger >= 100) { toast(VI ? "Đã no 100% rồi! 💗" : "Already 100% full! 💗", "info"); return { ok: false, line: null }; }
    S.stars -= it.s || 0; S.hearts -= it.h || 0;
    const l = afterEat(it.fill || 20, it.happy || 10, it.icon, it.id);
    return { ok: true, line: l };
  }
  S.stars -= it.s || 0; S.hearts -= it.h || 0;
  S.owned.push(it.id); if (it.cat !== "action") wear(it); toast(`${VI ? it.vi : it.en} ✓`, "info", undefined, it.id);
  save();
  return { ok: true, line: null };
}
function wear(it: Item) {
  if (it.pet && it.pet !== S.pet) return;
  if (it.cat === "furn") { const f = S.equip.furn || []; S.equip = { ...S.equip, furn: f.includes(it.id) ? f.filter((x) => x !== it.id) : [...f, it.id] }; }
  else if (it.cat === "acc" || it.cat === "outfit" || it.cat === "room" || it.cat === "hold") { S.equip = { ...S.equip, [it.cat]: S.equip[it.cat] === it.id ? undefined : it.id }; }
  save();
}

// ---------- context-aware dialogue (fixed lines = pre-generated audio; dynamic lines = browser TTS) ----------
type Line = { zh: string; vi: string; en: string; au?: string; tts?: boolean };
function fixedLine(k: string): Line | null { const pool = LINES.filter((l) => l.k === k); return pool.length ? pool[rnd(pool.length)] : null; }
function speakTTS(t: string) {
  try { const ss = window.speechSynthesis; if (!ss) return; const u = new SpeechSynthesisUtterance(t); u.lang = "zh-CN"; const v = ss.getVoices().find((x) => /^zh[-_](CN|Hans)/i.test(x.lang)); if (v) u.voice = v; u.rate = 0.95; u.pitch = 1.25; ss.cancel(); ss.speak(u); } catch (e) { /* no TTS */ }
}
export function speakLine(l: Line) { if (l.au) speakSeq([[l.au, l.zh, "pet:" + l.au]]); else if (l.tts) speakTTS(l.zh); }
function weakLesson(s: St): { l: number; g: boolean } | null {
  const c: Record<number, [number, number]> = {};
  Object.values(s.wb).forEach((w) => { const g = w.ty === "grammar" || w.ty === "fill" || w.ty === "order"; c[w.l] = c[w.l] || [0, 0]; c[w.l][0]++; if (g) c[w.l][1]++; });
  let best = 0, n = 0; Object.keys(c).forEach((k) => { const v = c[Number(k)][0]; if (v > n) { n = v; best = Number(k); } });
  return n >= 2 && best >= 1 && best <= 20 ? { l: best, g: c[best][1] * 2 >= c[best][0] } : null;
}
function learnedWord(s: St): { h: string; m: string } | null {
  const ls = s.lessons.length ? s.lessons : [1, 2]; const pool = bank().filter((x) => x.ty === "meaning" && ls.includes(x.l));
  const it = pool[rnd(pool.length)]; return it ? { h: it.stem, m: it.opts[0] } : null;
}
export function ctxLines(s: St): { l: Line; w: number }[] {
  const out: { l: Line; w: number }[] = []; const push = (l: Line | null, w: number) => { if (l) out.push({ l, w }); };
  if (stageOf(s) === 0) { push(fixedLine("egg"), 3); const e0 = evNow(); if (e0) push(fixedLine(e0.line), 2); return out; }
  const e = evNow(); if (e) push(fixedLine(e.line), 3);
  if (s.hunger < 35) push(fixedLine("hungry"), 5);
  if (s.poop > 0) push(fixedLine("poop"), 5);
  if (s.dirty || s.clean < 55) push(fixedLine("dirty"), 5);
  if (s.hunger >= 95 && !s.dirty && s.poop === 0) { push(fixedLine("full"), 1); push(fixedLine("clean"), 1); }
  if (moodOf(s) === "miss") { push(fixedLine("miss"), 4); push(fixedLine("back"), 3); }
  const h = new Date().getHours(); push(fixedLine(h >= 5 && h < 10 ? "morning" : h >= 10 && h < 13 ? "noon" : h >= 13 && h < 17 ? "afternoon" : h >= 17 && h < 22 ? "evening" : "night"), 2);
  if (s.lastPass && dayDiff(s.lastPass.day, today()) <= 2) push(fixedLine("pass" + s.lastPass.l), 4);
  const wk = weakLesson(s); if (wk) push(fixedLine((wk.g ? "weakg" : "weakw") + wk.l), 3);
  const n = Object.keys(s.wb).length;
  if (n) { push({ zh: `错题本里有${n}个小单词在等你，不着急哦～`, vi: `Sổ lỗi có ${n} từ nhỏ đang đợi cậu, không vội đâu～`, en: `${n} little words are waiting in the mistake book, no rush～`, tts: true }, 2); push(fixedLine("rescue"), 1); }
  const cs = ciCur(s); if (cs >= 2) { push({ zh: `我们已经连续打卡${cs}天啦！`, vi: `Chúng mình đã điểm danh ${cs} ngày liền rồi!`, en: `We've checked in ${cs} days in a row!`, tts: true }, 2); push(fixedLine("streak"), 1); }
  const w = learnedWord(s); if (w) push({ zh: `你还记得「${w.h}」是什么意思吗？`, vi: `Cậu còn nhớ «${w.h}» nghĩa là gì không? → ${w.m}`, en: `Do you remember what «${w.h}» means? → ${w.m}`, tts: true }, 2);
  push(fixedLine("cheer"), 1); push(fixedLine("hi"), 1); push(fixedLine("chat"), 3);
  return out;
}
export function pickLine(s: St, avoid?: string): Line | null {
  const c = ctxLines(s).filter((x) => x.l.zh !== avoid); if (!c.length) return null;
  let r = Math.random() * c.reduce((a, x) => a + x.w, 0); for (const x of c) { r -= x.w; if (r <= 0) return x.l; } return c[0].l;
}

// ---------- export / import ----------
const KEYS = ["hsk4-pet-v1", "hsk4-plan-vi-v1", "hsk4-plan-v1", "hsk4-reader-v1", "hsk4-music-v1", "hsk4-rtest-history-v1", "hsk4-fav-v1"];
function exportCode(): string { const o: Record<string, string> = {}; KEYS.forEach((k) => { try { const v = window.localStorage.getItem(k); if (v !== null) o[k] = v; } catch (e) { /* ignore */ } }); return "HSK4PET1:" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function importCode(c: string): boolean {
  try { const m = c.trim().match(/^HSK4PET1:([A-Za-z0-9+/=]+)$/); if (!m) return false; const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (typeof o !== "object") return false; Object.keys(o).forEach((k) => { if (KEYS.includes(k) && typeof o[k] === "string") window.localStorage.setItem(k, o[k]); }); return true; } catch (e) { return false; }
}

// ---------- UI ----------
const box = { borderRadius: 22, padding: "14px", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.7)", boxShadow: "0 6px 18px rgba(var(--sh),0.08)" } as const;
const btn = (on = false) => ({ cursor: "pointer", border: on ? "none" : "1.5px solid rgba(var(--pr),0.3)", borderRadius: 9999, padding: "8px 14px", fontFamily: "inherit", fontSize: 14, fontWeight: 800, background: on ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)", color: on ? "#fff" : "var(--head)", boxShadow: on ? "0 4px 12px rgba(var(--pr),0.28)" : "none" } as const);
function Bar({ v, max, color }: { v: number; max: number; color?: string }) { const p = max > 0 ? Math.min(1, v / max) : 1; return <span style={{ display: "block", height: 10, borderRadius: 9999, background: "var(--track)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${p * 100}%`, background: color || "linear-gradient(90deg,var(--g1),var(--g2))", transition: "width .6s" }} /></span>; }
export function PetSvg({ kind, stage, mood, equip, size, room, anim = true, lite = false, tap = 0, care, dirty = false }: { kind: Kind; stage: number; mood?: string; equip?: Equip; size: number | string; room?: boolean; anim?: boolean; lite?: boolean; tap?: number; care?: { seq: number; act: string }; dirty?: boolean }) {
  const act = usePetAct({ anim, lite, mood: mood || "ok", egg: (stage || 0) <= 0, tap, care });
  const svgPet = <PetArt kind={kind} stage={stage} mood={mood || "ok"} equip={equip} size={size} anim={anim} lite={lite} act={act} dirty={dirty} />;
  const art3d = <Pet3D kind={kind} stage={stage} mood={mood} equip={equip} act={act} lite={lite} dirty={dirty} size={size} inRoom={!!room} fallback={svgPet} />;
  return room
    ? <Room3D id={equip?.room} furn={equip?.furn} size={size} fallback={<Room id={equip?.room} furn={equip?.furn} size={size}>{svgPet}</Room>}>{art3d}</Room3D>
    : art3d;
}
const L3 = (zh: string, vi: string, en: string) => `${zh} · ${VI ? vi : en}`;

const CAT_3D_IMG: Record<string, string> = {
  acc: "acc/bow.webp",
  outfit: "outfits_thumb/aodai_pink.webp",
  food: "food/boba.webp",
  furn: "furn/bookshelf.webp",
  limited: "hold/gift.webp",
  room: "rooms/sakura.webp",
  action: "hold/d_wand_star.webp",
};
function CatThumb3D({ id, size = 30 }: { id: string; size?: number }) {
  const rel = CAT_3D_IMG[id];
  if (!rel) return <UiIcon name={id} size={size} />;
  return <img src={artUrl(rel)} alt="" aria-hidden="true" draggable={false} style={{ width: size, height: size, objectFit: id === "room" ? "cover" : "contain", borderRadius: id === "room" ? 7 : 0, filter: "drop-shadow(0 2px 3px rgba(80,35,60,0.22))" }} />;
}
type WardTab = "acc" | "outfit" | "food" | "furn" | "limited";
const WARD_TABS: { id: WardTab; shop: Item["cat"]; icon: string; zh: string; vi: string; en: string }[] = [
  { id: "acc", shop: "acc", icon: "🎀", zh: "饰品", vi: "Phụ kiện", en: "Accessories" },
  { id: "outfit", shop: "outfit", icon: "👗", zh: "衣服", vi: "Trang phục", en: "Outfits" },
  { id: "food", shop: "food", icon: "🍱", zh: "美食", vi: "Đồ ăn", en: "Food" },
  { id: "furn", shop: "furn", icon: "🛋️", zh: "家具", vi: "Nội thất", en: "Furniture" },
  { id: "limited", shop: "hold", icon: "🎁", zh: "限定", vi: "Giới hạn", en: "Limited" },
];
function wardOwn(s: St, cat: "acc" | "outfit" | "room" | "furn" | "hold", evOnly: boolean) {
  return SHOP.filter((i) => i.cat === cat && (!!i.ev || !!i.limited) === evOnly && s.owned.includes(i.id) && (!i.pet || i.pet === s.pet));
}
function wardOn(s: St, it: Item) {
  return it.cat === "furn" ? (s.equip.furn || []).includes(it.id) : (s.equip as Record<string, unknown>)[it.cat] === it.id;
}
function wardSort<T extends Item>(s: St, items: T[]) {
  return [...items].sort((a, b) => (wardOn(s, a) === wardOn(s, b) ? 0 : wardOn(s, a) ? -1 : 1));
}
function goShopCat(setCat: (c: Item["cat"]) => void, c: Item["cat"]) {
  setCat(c);
  setTimeout(() => { const e = document.getElementById("pet-shop"); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 40);
}
function WardChip({ it, on, count, disabled, onClick }: { it: { id: string; icon: string; zh: string; vi: string; en: string }; on?: boolean; count?: number; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`ward-chip${on ? " on" : ""}`} data-id={it.id} disabled={disabled} onClick={onClick} aria-pressed={!!on} style={{
      flex: "0 0 76px", width: 76, minWidth: 76, borderRadius: 16, padding: "8px 4px 7px", cursor: disabled ? "default" : "pointer",
      fontFamily: "inherit", textAlign: "center", opacity: disabled ? 0.45 : 1,
      background: on ? "linear-gradient(160deg,var(--soft1),var(--soft2))" : "var(--sf2)",
      border: on ? "2px solid var(--pri)" : "1.5px solid rgba(var(--pr),0.18)", color: "var(--head)",
    }}>
      <div className="pet-thumb-well" style={{ width: 48, height: 48, margin: "0 auto 2px", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}><ItemIcon id={it.id} fallback={it.icon} size={42} /></div>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 12, fontWeight: 800, lineHeight: "15px", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.zh}</div>
      <div style={{ fontSize: 10, color: "var(--muted)", lineHeight: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{VI ? it.vi : it.en}{count != null ? ` ×${count}` : ""}</div>
    </button>
  );
}
function WardStrip({ children }: { children: (JSX.Element | null)[] | JSX.Element | null }) {
  return <div className="ward-strip">{children}</div>;
}
function WardEmpty({ text, shop, setCat }: { text: string; shop: Item["cat"]; setCat: (c: Item["cat"]) => void }) {
  return (
    <div style={{ textAlign: "center", padding: "8px 6px 4px" }}>
      <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: "18px", marginBottom: 8 }}>{text}</div>
      <button type="button" className="ward-go-shop" onClick={() => goShopCat(setCat, shop)} style={{ ...btn(true), padding: "6px 14px", fontSize: 12.5, display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="bag" size={14} active /> {L3("去商店看看", "Xem cửa hàng", "See the shop")}</button>
    </div>
  );
}
function QuickWardrobe({ s, st, setCat, onFeed }: { s: St; st: number; setCat: (c: Item["cat"]) => void; onFeed: (id: "rice" | "milk" | "cake") => void }) {
  const [tab, setTab] = useState<WardTab | null>(null);
  const acc = wardOwn(s, "acc", false);
  const outfits = wardOwn(s, "outfit", false);
  const rooms = wardOwn(s, "room", false);
  const furn = wardOwn(s, "furn", false);
  const limited = SHOP.filter((i) => (!!i.ev || !!i.limited || (!!i.daily && i.cat === "hold")) && s.owned.includes(i.id) && (!i.pet || i.pet === s.pet));
  const foods = FOODS.filter((f) => (s.bag[f.id] || 0) > 0);
  const emptyMsg: Record<WardTab, string> = {
    acc: VI ? "Chưa có phụ kiện nào. Vào cửa hàng chọn một món xinh nhé!" : "No accessories yet. Pick a cute one in the shop!",
    outfit: VI ? "Tủ đồ còn trống. Mua một bộ trang phục ở cửa hàng nhé!" : "The wardrobe is empty. Grab an outfit in the shop!",
    food: VI ? "Túi chưa có đồ ăn. Học bài sẽ được thêm snack, hoặc mua ở cửa hàng!" : "No snacks in the bag yet. Study to earn some, or buy a treat in the shop!",
    furn: VI ? "Chưa có phòng hoặc nội thất. Vào cửa hàng trang trí nhà nhé!" : "No rooms or furniture yet. Decorate in the shop!",
    limited: VI ? "Chưa có quà giới hạn. Học trong dịp lễ là nhận được!" : "No limited gifts yet. Just study during a festival to receive them!",
  };
  return (
    <div className="quick-ward" style={{ marginTop: 10, minWidth: 0, overflow: "hidden" }}>
      <div className="ward-tabs pet-cat-dock" role="tablist">
        {WARD_TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} aria-expanded={on} className={`ward-tab pet-cat-tile ward-tab-${t.id}${on ? " on pet-cat-tile-on" : ""}`} onClick={() => setTab(on ? null : t.id)}>
              <span className="ward-ico pet-cat-thumb" aria-hidden><CatThumb3D id={t.id} size={30} /></span>
              <span className="ward-zh" lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 12.5, fontWeight: 800, color: on ? "#fff" : "var(--head)" }}>{t.zh}</span>
              <span className="ward-sublab" style={{ fontSize: 10, fontWeight: 600, opacity: on ? 0.92 : 0.72, color: on ? "#fff" : "var(--muted)" }}>{VI ? t.vi : t.en}</span>
            </button>
          );
        })}
      </div>
      {tab ? (
        <div className={`ward-panel ward-panel-${tab}`} role="tabpanel">
          {tab === "acc" ? (acc.length ? <WardStrip key={s.equip.acc || "a"}>{wardSort(s, acc).map((it) => <WardChip key={it.id} it={it} on={wardOn(s, it)} onClick={() => wear(it)} />)}</WardStrip> : <WardEmpty text={emptyMsg.acc} shop="acc" setCat={setCat} />) : null}
          {tab === "outfit" ? (outfits.length ? <WardStrip key={s.equip.outfit || "o"}>{wardSort(s, outfits).map((it) => <WardChip key={it.id} it={it} on={wardOn(s, it)} onClick={() => wear(it)} />)}</WardStrip> : <WardEmpty text={emptyMsg.outfit} shop="outfit" setCat={setCat} />) : null}
          {tab === "food" ? (foods.length ? <WardStrip>{foods.map((f) => {
            const dis = st === 0 || s.hunger >= 100;
            return <WardChip key={f.id} it={f} count={s.bag[f.id] || 0} disabled={dis} onClick={() => { if (!dis) onFeed(f.id); }} />;
          })}</WardStrip> : <WardEmpty text={emptyMsg.food} shop="food" setCat={setCat} />) : null}
          {tab === "furn" ? (rooms.length + furn.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div className="ward-sub" style={{ fontSize: 11.5, fontWeight: 800, color: "var(--head)", padding: "0 4px", display: "inline-flex", alignItems: "center", gap: 4 }}><UiIcon name="room" size={16} /> {L3("房间", "Phòng", "Rooms")}</div>
              {rooms.length ? <WardStrip key={s.equip.room || "r"}>{wardSort(s, rooms).map((it) => <WardChip key={it.id} it={it} on={wardOn(s, it)} onClick={() => wear(it)} />)}</WardStrip>
                : <div style={{ fontSize: 12, color: "var(--muted)", padding: "0 4px 4px" }}>{VI ? "Chưa có phòng. " : "No rooms yet. "}<button type="button" onClick={() => goShopCat(setCat, "room")} style={{ ...btn(), padding: "3px 10px", fontSize: 11 }}>{L3("去商店", "Cửa hàng", "Shop")}</button></div>}
              <div className="ward-sub" style={{ fontSize: 11.5, fontWeight: 800, color: "var(--head)", padding: "0 4px" }}><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><UiIcon name="furn" size={16} /> {L3("家具", "Nội thất", "Furniture")}</span></div>
              {furn.length ? <WardStrip key={(s.equip.furn || []).join(",")}>{wardSort(s, furn).map((it) => <WardChip key={it.id} it={it} on={wardOn(s, it)} onClick={() => wear(it)} />)}</WardStrip>
                : <div style={{ fontSize: 12, color: "var(--muted)", padding: "0 4px 4px" }}>{VI ? "Chưa có nội thất. " : "No furniture yet. "}<button type="button" onClick={() => goShopCat(setCat, "furn")} style={{ ...btn(), padding: "3px 10px", fontSize: 11 }}>{L3("去商店", "Cửa hàng", "Shop")}</button></div>}
            </div>
          ) : <WardEmpty text={emptyMsg.furn} shop="furn" setCat={setCat} />) : null}
          {tab === "limited" ? (limited.length ? <WardStrip key={"l-" + [s.equip.acc, s.equip.outfit, s.equip.room, s.equip.hold, (s.equip.furn || []).join(".")].join()}>{wardSort(s, limited).map((it) => <WardChip key={it.id} it={it} on={wardOn(s, it)} onClick={() => wear(it)} />)}</WardStrip> : <WardEmpty text={emptyMsg.limited} shop="hold" setCat={setCat} />) : null}
        </div>
      ) : null}
    </div>
  );
}


const TEACHER = typeof location !== "undefined" && /[?&]teacher=1/.test(location.search);
export function PetTab() { return <>{TEACHER ? <TeacherView vi={VI} /> : null}<PetTabInner /></>; }
function PetTabInner() {
  const s = usePet();
  const [name, setName] = useState("");
  const [pick, setPick] = useState<Kind>("bunny");
  const [line, setLine] = useState<Line | null>(() => (S.pet ? pickLine(S) : null));
  const [cat, setCat] = useState<Item["cat"]>("acc");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [pop, setPop] = useState(0);
  const [care, setCare] = useState<{ seq: number; act: string }>({ seq: 0, act: "" });
  const [poopPop, setPoopPop] = useState<{ id: number; idx: number } | null>(null);
  const [adopting, setAdopting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [rn, setRn] = useState("");
  const st = stageOf(s); const mood = moodOf(s);
  const triggerCare = (act: string, l: Line | null) => { setCare((c) => ({ seq: c.seq + 1, act })); if (l) setLine(l); };
  const sweep = (idx: number, count: number) => { const r = cleanPoop(count); if (r.ok) { setPoopPop({ id: Date.now(), idx }); setTimeout(() => setPoopPop(null), 650); triggerCare("sparkle", r.line); } };
  useEffect(() => { if (s.pet && st !== s.stage) { S.stage = st; save(); } if (s.pet && st >= 4 && !s.gradDone) { graduate(); save(); } }, [st]);
  if (!s.pet || adopting) {
    const pets = PETS; const next = !!s.pet;
    const doneKinds = [...s.grads.map((g) => g.pet), ...(s.gradDone && s.pet ? [s.pet] : [])];
    return (
      <section id="pet-top" className="card" style={{ display: "flex", flexDirection: "column", gap: 14, padding: "20px 16px", borderRadius: 24, background: "rgba(var(--sf),0.92)", boxShadow: "0 8px 26px rgba(var(--sh),0.12)", border: "1.5px solid rgba(var(--bd),0.55)" }}>
        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: "var(--head)", display: "flex", alignItems: "center", gap: 10 }}><span aria-hidden className="sec-icon-badge"><NavIcon name="paw" size={18} active /></span><span>{next ? L3("领养新宠物", "Nhận nuôi bạn mới", "Adopt a new pet") : L3("领养宠物", "Nhận nuôi thú cưng", "Adopt a pet")}</span></h2>
        {next ? <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: "var(--ok)", background: "var(--okbg)", borderRadius: 14, padding: "8px 12px" }}>{VI ? `🎓 ${s.name} đã tốt nghiệp và sẽ vào «Bộ sưu tập». Bạn mới bắt đầu lại từ quả trứng (XP và số bài đã qua tính lại từ 0), nhưng ⭐, 💗, huy hiệu, đồ đã mở khoá và bộ sưu tập đều được giữ nguyên.` : `🎓 ${s.name} has graduated and moves to your collection. The new pet starts from an egg (XP and lessons passed restart at 0), but ⭐, 💗, badges, unlocked items and the collection are all kept.`}</p> : null}
        <p style={{ margin: 0, fontSize: 14, lineHeight: "21px", color: "var(--ink-c)" }}>{VI ? "Chọn một bạn nhỏ và đặt tên. Bạn ấy sẽ lớn lên nhờ việc học của cậu: trứng → em bé → bạn nhỏ → thiếu nữ → tốt nghiệp 🎓. Không bao giờ bị phạt, chỉ có phần thưởng!" : "Choose a little friend and give it a name. It grows as you study: egg → baby → child → teen → graduate 🎓. No penalties, only rewards!"}</p>
        <div className="adopt" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px,1fr))", gap: 10 }}>
          {pets.map(([k, zh, v, e]) => (
            <button key={k} aria-pressed={pick === k} onClick={() => setPick(k)} style={{ cursor: "pointer", borderRadius: 22, padding: "10px 6px", background: pick === k ? "linear-gradient(160deg,var(--soft1),var(--soft2))" : "var(--sf-c)", border: pick === k ? "2.5px solid var(--pri)" : "1.5px solid rgba(var(--pr),0.25)", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <PetSvg kind={k} stage={2} size={"100%"} lite />
              <span lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 800, color: "var(--head)", fontSize: 16 }}>{zh}</span>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>{VI ? v : e}{doneKinds.includes(k) ? " 🎓" : ""}</span>
            </button>
          ))}
        </div>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "var(--head)", fontWeight: 700 }}>{L3("名字", "Tên", "Name")}
          <input value={name} maxLength={12} name="hsk4-pet-nickname" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} onChange={(e) => setName(e.target.value)} placeholder={VI ? "ví dụ: 小美, Bông, Mochi…" : "e.g. 小美, Mochi…"} style={{ padding: "10px 14px", borderRadius: 16, border: "1.5px solid rgba(var(--pr),0.3)", fontSize: 16, fontFamily: "inherit" }} />
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="adopt-go" disabled={!name.trim()} onClick={() => { const first = !s.pet; adopt(pick, name.trim()); setAdopting(false); setName(""); if (first) { const l = say("egg"); if (l) setLine(l); } }} style={{ ...btn(true), opacity: name.trim() ? 1 : 0.5, padding: "11px 20px", fontSize: 15 }}>💗 {L3("领养", "Nhận nuôi", "Adopt")}</button>
          {next ? <button onClick={() => setAdopting(false)} style={btn()}>{VI ? "Để sau" : "Later"}</button> : null}
        </div>
        {next ? null : <ImportBox code={code} setCode={setCode} msg={msg} setMsg={setMsg} />}
      </section>
    );
  }
  const next = STAGES[Math.min(4, st + 1)];
  const talk = () => { const l = pickLine(s, line ? line.zh : undefined); if (l) speakLine(l); if (l) setLine(l); setPop((x: number) => x + 1); };
  const happyNow = happyOf(s);
  const mult = xpMult(s);
  const poopSpots: [number, number][] = [[70, 6], [15, 7], [56, 2]];
  return (
    <section id="pet-top" className="card" style={{ display: "flex", flexDirection: "column", gap: 14, padding: "20px 16px", borderRadius: 24, background: "rgba(var(--sf),0.92)", boxShadow: "0 8px 26px rgba(var(--sh),0.12)", border: "1.5px solid rgba(var(--bd),0.55)", minWidth: 0 }}>
      <h2 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: "var(--head)", display: "flex", alignItems: "center", gap: 10 }}><span aria-hidden className="sec-icon-badge"><NavIcon name="paw" size={18} active /></span><span>{L3("我的宠物", "Thú cưng", "My Pet")}</span></h2>
      {evNow() ? <EventBanner s={s} e={evNow() as Ev} /> : null}
      <div className="pet-main" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 260px", maxWidth: 360, minWidth: 0, width: "100%", position: "relative" }}>
          <div className="pet-stage-box" style={{ position: "relative", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 24px rgba(var(--dp),0.15)" }}>
            <button aria-label="pet" onClick={talk} style={{ cursor: "pointer", border: "none", padding: 0, background: "transparent", width: "100%", display: "block" }}>
              <PetSvg kind={s.pet} stage={st} mood={mood} equip={s.equip} size={"100%"} room tap={pop} care={care} dirty={st > 0 && s.dirty} />
            </button>
            {st > 0 && s.poop > 0 ? Array.from({ length: Math.min(3, s.poop) }, (_, idx) => {
              const [lx, by] = poopSpots[idx];
              return <button key={idx} className="pet-poop" aria-label={VI ? "Dọn phân" : "Clean poop"} title={VI ? "Chạm để dọn!" : "Tap to clean!"} onClick={(e) => { e.stopPropagation(); sweep(idx, 1); }} style={{ position: "absolute", left: `${lx}%`, bottom: `${by}%`, width: "16%", padding: 0, border: "none", background: "transparent", cursor: "pointer", zIndex: 3 }}><PoopSvg size="100%" /></button>;
            }) : null}
            {poopPop ? <span key={poopPop.id} className="poop-pop" aria-hidden style={{ position: "absolute", left: `${poopSpots[poopPop.idx]?.[0] ?? 58}%`, bottom: `${(poopSpots[poopPop.idx]?.[1] ?? 6) + 5}%`, fontSize: 24, zIndex: 4 }}>✨</span> : null}
            {pop ? <div key={pop} className="hearts-pop" aria-hidden>💗<span>💗</span><span>💗</span></div> : null}
            {line ? <div className="bubble" style={{ position: "absolute", left: 10, right: 10, top: 10, background: "rgba(var(--sf),0.95)", borderRadius: 18, padding: "8px 12px", boxShadow: "0 4px 14px rgba(var(--dp),0.15)", fontSize: 13, lineHeight: "19px", color: "var(--ink-c)", zIndex: 4 }}>
              <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 16, color: "var(--head)", fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}><UiIcon name="sound" size={16} /><span>{line.zh}</span></div>{VI ? line.vi : line.en}</div> : null}
          </div>
          <div className="pet-talk-hint" style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}><span>{VI ? "Chạm vào bạn ấy để nghe nói chuyện" : "Tap your pet to hear it talk"}</span><UiIcon name="sound" size={14} /></div>
          {st > 0 ? (() => {
            const acts = SHOP.filter((i) => i.cat === "action" && s.owned.includes(i.id));
            return (
              <div className="pet-action-bar" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, padding: "6px 0 2px", marginTop: 4 }}>
                {acts.map((a) => (
                  <button key={a.id} type="button" className={`pet-act-btn pet-act-btn-${a.id}`} onClick={() => triggerCare(a.id, ACTION_LINES[a.id] || null)} style={{
                    display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 9999,
                    background: "linear-gradient(160deg,var(--sf-c),var(--soft1))", border: "1.5px solid rgba(var(--pr),0.32)",
                    boxShadow: "0 2px 6px rgba(var(--sh),0.12), inset 0 1px 0 rgba(255,255,255,0.8)",
                    color: "var(--head)", fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                  }}>
                    <ItemIcon id={a.id} fallback={a.icon} size={18} />
                    <span lang="zh-Hans" style={{ fontFamily: ZH_FONT }}>{a.zh}</span>
                  </button>
                ))}
                <button type="button" className="pet-act-more" onClick={() => goShopCat(setCat, "action")} style={{
                  display: "inline-flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 9999,
                  background: "var(--sf2)", border: "1.5px dashed rgba(var(--pr),0.45)", color: "var(--head)",
                  fontWeight: 800, fontSize: 11.5, cursor: "pointer", fontFamily: "inherit",
                }}>
                  <UiIcon name="action" size={17} />
                  <span>{acts.length ? (VI ? "+ Thêm động tác" : "+ More moves") : (VI ? "Mở khoá động tác mới" : "Unlock new moves")}</span>
                </button>
              </div>
            );
          })() : null}
          <QuickWardrobe s={s} st={st} setCat={setCat} onFeed={(id) => { const r = feedBag(id); if (r.ok) triggerCare("eat", r.line); }} />
        </div>
        <div style={{ flex: "1 1 240px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="pet-xp-card" style={{ ...box }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {renaming
                ? <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><input className="rename-in" value={rn} maxLength={12} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} onChange={(e) => setRn(e.target.value)} style={{ width: 130, padding: "6px 10px", borderRadius: 12, border: "1.5px solid rgba(var(--pr),0.35)", fontSize: 16, fontFamily: "inherit" }} /><button className="rename-ok" disabled={!petName(rn)} onClick={() => { const v = petName(rn); if (v) { S.name = v; save(); } setRenaming(false); }} style={{ ...btn(true), padding: "6px 12px", fontSize: 13 }}>{VI ? "Xong" : "OK"}</button></span>
                : <span className="pet-name" lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 22, fontWeight: 800, color: "var(--head)" }}>{s.name}</span>}
              {renaming ? null : <button className="rename" aria-label={VI ? "Đổi tên" : "Rename"} title={VI ? "Đổi tên" : "Rename"} onClick={() => { setRn(s.name); setRenaming(true); }} style={{ border: "1px solid rgba(var(--pr),0.25)", background: "var(--sf2)", borderRadius: 10, cursor: "pointer", padding: "3px 6px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><NavIcon name="edit" size={15} /></button>}
              <span style={{ fontSize: 12, fontWeight: 800, color: "#fff", background: "linear-gradient(135deg,var(--g1),var(--g2))", borderRadius: 9999, padding: "3px 10px" }}>{STAGES[st].zh} · {VI ? STAGES[st].vi : STAGES[st].en}</span>
            </div>
            <div style={{ fontSize: 13, color: "var(--ink-c)", marginTop: 8 }}>XP {s.xp}{st < 4 ? ` / ${next.xp}` : ""}</div>
            <Bar v={s.xp} max={st < 4 ? next.xp : s.xp} />
            {st < 4 ? (
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6, lineHeight: "18px" }}>
                {VI ? "Để lớn lên: " : "To grow: "}{`XP ${Math.min(s.xp, next.xp)}/${next.xp}${s.xp >= next.xp ? " ✓" : ""}`}
              </div>
            ) : <div style={{ fontSize: 13, color: "var(--ok)", marginTop: 6, display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="grad" size={16} /> {VI ? "Đã tốt nghiệp! Giỏi quá!" : "Graduated! Amazing!"}</div>}
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{VI ? "XP học hôm nay" : "Study XP today"}: {s.day === today() ? s.dayXp : 0}/{DAILY_CAP}{ciCur(s) >= 7 ? (VI ? " · thưởng chuỗi +10%" : " · streak bonus +10%") : ""}</div>
          </div>
          <div className="pet-stats-grid" style={{ ...box, padding: 10, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, textAlign: "center", background: "linear-gradient(160deg,var(--sf-c),var(--sf2))" }}>
            <div style={{ borderRadius: 16, padding: "8px 4px 7px", background: "linear-gradient(180deg,#fffdf2,#fff3cc)", border: "1.5px solid rgba(224,162,40,0.28)", boxShadow: "0 3px 8px rgba(212,138,30,0.12), inset 0 1px 0 #ffffff" }}>
              <div style={{ height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><NavIcon name="star" size={26} /></div>
              <b className="cur-stars" style={{ color: "#8f4e0a", fontSize: 18, display: "block", lineHeight: "22px" }}>{s.stars}</b>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#a66c22" }}>{VI ? "Sao" : "Stars"}</span>
            </div>
            <div style={{ borderRadius: 16, padding: "8px 4px 7px", background: "linear-gradient(180deg,#fff5f9,#ffe0ee)", border: "1.5px solid rgba(224,75,130,0.26)", boxShadow: "0 3px 8px rgba(201,46,100,0.12), inset 0 1px 0 #ffffff" }}>
              <div style={{ height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><NavIcon name="heart" size={26} /></div>
              <b className="cur-hearts" style={{ color: "#a81d52", fontSize: 18, display: "block", lineHeight: "22px" }}>{s.hearts}</b>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#b84472" }}>{VI ? "Tim" : "Hearts"}</span>
            </div>
            <div style={{ borderRadius: 16, padding: "8px 4px 7px", background: "linear-gradient(180deg,#fff7f2,#ffe5d6)", border: "1.5px solid rgba(224,108,58,0.26)", boxShadow: "0 3px 8px rgba(201,70,30,0.12), inset 0 1px 0 #ffffff" }}>
              <div style={{ height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><NavIcon name="fire" size={26} /></div>
              <b className="cur-streak" style={{ color: "#a83814", fontSize: 18, display: "block", lineHeight: "22px" }}>{ciCur(s)}</b>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#b85c38" }}>{VI ? "Ngày" : "Days"}</span>
            </div>
          </div>
          <div className="care-bars" style={{ ...box, background: "linear-gradient(160deg,var(--sf-c),var(--sf2))", display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "var(--ink-c)", marginBottom: 4 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}><span style={{ width: 24, height: 24, borderRadius: 8, background: "#fff3e0", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><UiIcon name="rice" size={19} /></span> {L3("饱食", "Độ no", "Satiety")}</span>
                <b style={{ fontSize: 12, padding: "2px 8px", borderRadius: 9999, background: "rgba(var(--pr),0.1)", color: "var(--head)" }}>{Math.round(s.hunger)}%</b>
              </div>
              <Bar v={s.hunger} max={100} color={s.hunger < 30 ? "linear-gradient(90deg,#ff7b6b,#ffaa80)" : "linear-gradient(90deg,#ffad5c,#ff73ae)"} />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "var(--ink-c)", marginBottom: 4 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}><span style={{ width: 24, height: 24, borderRadius: 8, background: "#e8f6ff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><UiIcon name="bubbles" size={19} /></span> {L3("清洁", "Sạch sẽ", "Cleanliness")}</span>
                <b style={{ fontSize: 12, padding: "2px 8px", borderRadius: 9999, background: "rgba(90,168,235,0.14)", color: "var(--head)" }}>{Math.round(s.clean)}%{s.dirty ? (VI ? " · Bẩn" : " · Muddy") : s.poop > 0 ? ` · ×${s.poop}` : ""}</b>
              </div>
              <Bar v={s.clean} max={100} color={s.clean < 50 || s.dirty ? "linear-gradient(90deg,#d8a878,#ffd36e)" : "linear-gradient(90deg,#58d4bc,#6aa8ff)"} />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "var(--ink-c)", marginBottom: 4 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}><span style={{ width: 24, height: 24, borderRadius: 8, background: "#ffeef5", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><UiIcon name="heart" size={18} /></span> {L3("心情", "Vui vẻ", "Mood")}</span>
                <b style={{ fontSize: 12, padding: "2px 8px", borderRadius: 9999, background: "rgba(255,102,153,0.14)", color: "var(--head)" }}>{happyNow}%</b>
              </div>
              <Bar v={happyNow} max={100} color="linear-gradient(90deg,#ffcc4d,#ff73ae)" />
            </div>
            {st === 0 ? <div style={{ fontSize: 12, color: "var(--muted)" }}>{VI ? "🥚 Trứng đang ấp nên chưa cần ăn hay tắm đâu nhé!" : "🥚 Still an egg — no food or bath needed yet!"}</div>
              : mult < 1 ? <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: "17px" }}>{VI ? `${s.name} hơi đói hoặc hơi bẩn nên XP học tạm chậm nhẹ (×0.85) — cho ăn / dọn dẹp là bình thường ngay, không bao giờ ốm hay tụt cấp 💗` : `${s.name} is a little hungry or messy, so study XP is gently slowed (×0.85) — a snack or tidy-up fixes it right away; pets never get sick or lose a stage 💗`}</div>
              : mood === "miss" ? <div style={{ fontSize: 12, color: "var(--muted)" }}>{VI ? `${s.name} nhớ cậu lắm… Học một chút hoặc cho ăn để bạn ấy vui lại nhé! (Không bị trừ gì đâu 💗)` : `${s.name} misses you… Study a little or have a snack together! (Nothing is ever lost 💗)`}</div> : null}
          </div>
        </div>
      </div>
      <div className="care-tray" style={{ ...box, background: "linear-gradient(160deg,var(--sf-c),var(--sf2))", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <span style={{ fontWeight: 800, color: "var(--head)", display: "inline-flex", alignItems: "center", gap: 6 }}><UiIcon name="food" size={20} /> {L3("照顾宠物", "Chăm sóc bạn nhỏ", "Pet care")}</span>
          {st > 0 && s.hunger >= 100 ? <span style={{ fontSize: 12, fontWeight: 700, color: "var(--ok)", background: "var(--okbg)", padding: "3px 10px", borderRadius: 9999 }}>{VI ? "✓ Đã no 100%" : "✓ Full 100%"}</span> : null}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          {FOODS.map((f) => {
            const cnt = s.bag[f.id] || 0;
            const dis = st === 0 || cnt <= 0 || s.hunger >= 100;
            return (
              <button key={f.id} className={`care-feed care-feed-${f.id}`} disabled={dis} onClick={() => { const r = feedBag(f.id); if (r.ok) triggerCare("eat", r.line); }} title={s.hunger >= 100 ? (VI ? "Đã no 100%" : "Already full") : undefined} style={{ ...btn(!dis), padding: "7px 12px", fontSize: 13, opacity: dis ? 0.5 : 1, display: "inline-flex", alignItems: "center", gap: 5 }}>
                <UiIcon name={f.id} size={18} />
                <span>{VI ? f.vi : f.en}</span>
                <span style={{ fontSize: 11.5, opacity: 0.9 }}>+{f.fill}%</span>
                <span style={{ fontSize: 11.5, background: dis ? "rgba(var(--dp),0.12)" : "rgba(var(--sf),0.28)", borderRadius: 9999, padding: "1px 6px" }}>×{cnt}</span>
              </button>
            );
          })}
          <button className="care-clean" disabled={st === 0 || s.poop <= 0} onClick={() => sweep(0, CARE_RULES.maxPoop)} style={{ ...btn(st > 0 && s.poop > 0), padding: "7px 12px", fontSize: 13, opacity: st > 0 && s.poop > 0 ? 1 : 0.45 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><UiIcon name="clean" size={16} /> {VI ? "Dọn dẹp" : "Clean"}</span>{s.poop > 0 ? ` (${s.poop})` : ""}
          </button>
          <button className="care-bath" disabled={st === 0 || (!s.dirty && s.clean >= 100)} onClick={() => { const r = giveBath(); if (r.ok) triggerCare("bath", r.line); }} style={{ ...btn(st > 0 && (s.dirty || s.clean < 100)), padding: "7px 12px", fontSize: 13, opacity: st > 0 && (s.dirty || s.clean < 100) ? 1 : 0.45 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><UiIcon name="bath" size={16} /> {VI ? "Tắm rửa" : "Bath"}</span>
          </button>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{VI ? "Học từ mới, nghe bài khoá, làm bài tập hoặc điểm danh mỗi ngày đều tặng thêm đồ ăn vào túi! Đạt 100% no sẽ không cho ăn thêm để tránh lãng phí." : "Studying flashcards, listening, quizzes and daily check-in all add snacks to your bag! Feeding stops at 100% satiety."}</div>
      </div>
      {s.gradDone ? <GradCard s={s} onNext={() => { setAdopting(true); setTimeout(() => { const e = document.getElementById("pet-top"); if (e && e.scrollIntoView) e.scrollIntoView({ block: "start" }); }, 30); }} /> : null}
      <CheckIn s={s} />
      <WrongBook s={s} />
      <PetQuiz s={s} />
      <div id="pet-shop" style={{ ...box }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          <div style={{ fontWeight: 800, color: "var(--head)", fontSize: 16, display: "inline-flex", alignItems: "center", gap: 6 }}><UiIcon name="shop" size={21} /> {L3("商店", "Cửa hàng", "Shop")}</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "4px 11px", borderRadius: 9999, background: "var(--sf2)", border: "1.5px solid rgba(var(--bd),0.8)", fontSize: 13, fontWeight: 800, color: "var(--head)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><UiIcon name="star" size={16} />{s.stars}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><UiIcon name="heart" size={16} />{s.hearts}</span>
          </div>
        </div>
        {/* Daily rotating limited-time shop */}
        {(() => {
          const dItems = dailyShopItems(today());
          return (
            <div className="daily-shop" style={{ marginBottom: 12, padding: "10px 10px 11px", borderRadius: 18, background: "linear-gradient(145deg,var(--soft1),var(--soft2))", border: "1.5px solid rgba(var(--pr),0.28)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--head)", display: "inline-flex", alignItems: "center", gap: 5 }}><UiIcon name="daily" size={18} /> {L3("每日限时精选", "Cửa hàng xoay vòng hôm nay", "Today's rotating shop")}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", background: "rgba(var(--sf),0.75)", padding: "2px 8px", borderRadius: 9999 }}>{today()} · {VI ? "Đổi mỗi ngày" : "Refreshes daily"}</span>
              </div>
              <div className="shop">
                {dItems.map((it) => {
                  const own = s.owned.includes(it.id);
                  const on = own && wardOn(s, it);
                  const afford = (it.s ? s.stars >= it.s : true) && (it.h ? s.hearts >= it.h : true);
                  return (
                    <div key={it.id} className="daily-card" style={{ minWidth: 0, borderRadius: 14, padding: "8px 6px", background: "rgba(var(--sf),0.92)", border: on ? "2px solid var(--pri)" : "1.5px solid rgba(var(--pr),0.22)", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <div className="pet-thumb-well" style={{ width: 64, height: 64, margin: "0 auto 4px", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}><ItemIcon id={it.id} fallback={it.icon} size={54} /></div>
                        <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 13, fontWeight: 800, color: "var(--head)", lineHeight: "17px", marginTop: 2 }}>{it.zh}</div>
                        <div style={{ fontSize: 10.5, color: "var(--muted)", lineHeight: "14px", marginTop: 1 }}>{VI ? it.vi : it.en}</div>
                      </div>
                      <div>
                        {own ? <button onClick={() => wear(it)} style={{ ...btn(on), marginTop: 6, padding: "4px 10px", fontSize: 11.5 }}>{on ? (VI ? "Đang dùng ✓" : "On ✓") : VI ? "Dùng" : "Use"}</button>
                          : <button disabled={!afford} onClick={() => buy(it)} style={{ ...btn(afford), marginTop: 6, padding: "4px 10px", fontSize: 11.5, opacity: afford ? 1 : 0.45 }}>{it.s ? `${it.s}⭐` : `${it.h}💗`} {VI ? "Mua" : "Buy"}</button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {([
            ["acc", "acc", "饰品", "Phụ kiện", "Accessories"],
            ["outfit", "outfit", "衣服", "Trang phục", "Outfits"],
            ["room", "room", "房间", "Phòng", "Rooms"],
            ["furn", "furn", "家具", "Nội thất", "Furniture"],
            ["action", "action", "动作", "Động tác", "Moves"],
            ["hold", "limited", "限定", "Giới hạn", "Limited"],
            ["food", "food", "美食", "Đồ ăn", "Food"],
          ] as [Item["cat"], string, string, string, string][]).map(([c, ico, zh, v, e]) => (
            <button key={c} className={`shop-tab shop-tab-${c}`} onClick={() => setCat(c)} style={{ ...btn(cat === c), display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 10px", fontSize: 12.5 }}>
              <CatThumb3D id={ico} size={20} /><span>{zh} · {VI ? v : e}</span>
            </button>
          ))}
        </div>
        <div className="shop">
          {cat === "hold" ? <div style={{ gridColumn: "1 / -1", fontSize: 12, color: "var(--muted)", lineHeight: "17px", padding: "2px 2px 4px" }}>{VI ? "🧧 Bộ sưu tập Năm mới / Tết 2027 có thể mua ngay bằng ⭐ hoặc 💗! Quà sự kiện dịp lễ đã nhận cũng hiển thị tại đây." : "🧧 New Year / Tết 2027 seasonal items are available to buy with ⭐ or 💗! Any festival gifts you earned also appear here."}</div> : null}
          {cat === "action" ? <div style={{ gridColumn: "1 / -1", fontSize: 12, color: "var(--muted)", lineHeight: "17px", padding: "2px 2px 4px" }}>{VI ? "✨ Mở khoá động tác biểu diễn đặc biệt bằng ⭐! Sau khi mua, chạm nút ngay dưới phòng thú cưng để biểu diễn." : "✨ Unlock signature animated moves with ⭐! Once unlocked, tap the pills under your pet's room to perform them."}</div> : null}
          {SHOP.filter((i) => !i.daily && (cat === "hold" ? (!!i.limited || (!!i.ev && s.owned.includes(i.id))) : i.cat === cat && !i.ev && !i.limited) && (!i.pet || i.pet === s.pet)).map((it) => {
            const own = it.cat !== "food" && s.owned.includes(it.id);
            const on = own && it.cat !== "action" && wardOn(s, it);
            const afford = (it.s ? s.stars >= it.s : true) && (it.h ? s.hearts >= it.h : true);
            const fullBlock = it.cat === "food" && (st === 0 || s.hunger >= 100);
            const canBuy = afford && !fullBlock;
            const highTier = (it.s && it.s >= 80) || (it.h && it.h >= 8);
            return (
              <div key={it.id} style={{ minWidth: 0, borderRadius: 14, padding: "8px 6px", background: on ? "linear-gradient(160deg,var(--soft1),var(--soft2))" : "var(--sf2)", border: on ? "2px solid var(--pri)" : highTier ? "1.5px solid rgba(var(--pr),0.4)" : "1.5px solid rgba(var(--pr),0.18)", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
                {highTier ? <span style={{ position: "absolute", right: 6, top: 5, fontSize: 9.5, fontWeight: 800, color: "var(--pri)", background: "rgba(var(--sf),0.85)", padding: "1px 5px", borderRadius: 9999 }}>{it.limited ? "2027" : "★"}</span> : null}
                <div>
                  <div className="pet-thumb-well" style={{ width: 68, height: 68, margin: "0 auto 4px", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center" }}><ItemIcon id={it.id} fallback={it.icon} size={58} /></div>
                  <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 13.5, fontWeight: 800, color: "var(--head)", lineHeight: "17px", marginTop: 2 }}>{it.zh}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: "14px", marginTop: 1 }}>{VI ? it.vi : it.en}{it.pet ? (VI ? " · riêng" : " · exclusive") : ""}{it.ev || it.limited ? (VI ? " · giới hạn" : " · limited") : ""}{it.fill ? ` · +${it.fill}%` : ""}{it.happy ? ` · +${it.happy}♡` : ""}</div>
                </div>
                <div>
                  {own ? (it.cat === "action"
                    ? <button onClick={() => { triggerCare(it.id, ACTION_LINES[it.id] || null); document.getElementById("pet-top")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} style={{ ...btn(true), marginTop: 6, padding: "4px 10px", fontSize: 11.5 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>{VI ? "Biểu diễn" : "Play"} <NavIcon name="play" size={12} active /></span></button>
                    : <button onClick={() => wear(it)} style={{ ...btn(on), marginTop: 6, padding: "4px 10px", fontSize: 11.5 }}>{on ? (VI ? "Đang dùng ✓" : "On ✓") : VI ? "Dùng" : "Use"}</button>)
                    : <button disabled={!canBuy} onClick={() => { const r = buy(it); if (r.ok && it.cat === "food") triggerCare("eat", r.line); if (r.ok && it.cat === "action") { triggerCare(it.id, ACTION_LINES[it.id] || null); document.getElementById("pet-top")?.scrollIntoView({ behavior: "smooth", block: "start" }); } }} style={{ ...btn(canBuy), marginTop: 6, padding: "4px 10px", fontSize: 11.5, opacity: canBuy ? 1 : 0.45 }}>{it.s ? `${it.s}⭐` : `${it.h}💗`} {it.cat === "food" ? (s.hunger >= 100 && st > 0 ? (VI ? "Đã no" : "Full") : VI ? "Cho ăn" : "Feed") : VI ? "Mua" : "Buy"}</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Collection s={s} />
      <ClassCard vi={VI} data={cardData(s)} onChange={(n, c) => { S.cardName = n; S.cardClass = c; save(); }} pet={s.pet ? <PetSvg kind={s.pet} stage={st} equip={s.equip} size={420} room anim={false} /> : null} />
      <div style={{ ...box }}>
        <div style={{ fontWeight: 800, color: "var(--head)", marginBottom: 8 }}>🏅 {L3("徽章", "Huy hiệu", "Badges")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px,1fr))", gap: 8 }}>
          {BADGES.map((b) => { const ok = s.earned.includes(b.id) || b.ok(s); return <div key={b.id} title={VI ? b.vi : b.en} style={{ textAlign: "center", borderRadius: 16, padding: "8px 4px", background: ok ? "linear-gradient(160deg,var(--warm),var(--soft1))" : "var(--sf2)", opacity: ok ? 1 : 0.55, filter: ok ? "none" : "grayscale(1)" }}><div style={{ fontSize: 26 }}>{b.icon}</div><div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 13, fontWeight: 800, color: "var(--head)" }}>{b.zh}</div><div style={{ fontSize: 10.5, color: "var(--muted)", lineHeight: "14px" }}>{VI ? b.vi : b.en}</div></div>; })}
        </div>
      </div>
      <div style={{ ...box, fontSize: 13, lineHeight: "20px", color: "var(--ink-c)" }}>
        <div style={{ fontWeight: 800, color: "var(--head)", marginBottom: 6, display: "inline-flex", alignItems: "center", gap: 6 }}><UiIcon name="star" size={19} /> {L3("怎么获得奖励", "Cách nhận thưởng", "How to earn")}</div>
        {VI ? <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>Đánh dấu xong một nhiệm vụ trong «Kế hoạch học tập»: +10 XP, +1⭐</li>
          <li>Xem hết một lượt thẻ từ của một bài: +8 XP, +1⭐ (mỗi bài 1 lần/ngày)</li>
          <li>Nghe hết một bài khoá («Nghe cả bài»): +6 XP, +1⭐ (mỗi bài 1 lần/ngày)</li>
          <li>Kiểm tra từng bài: +2 XP mỗi câu đúng; ≥8/10 được +1💗, 10/10 được +2💗 (mỗi bài 1 lần/ngày). ≥8/10 = bài đó được tính là «đã qua».</li>
          <li>🎧 Luyện nghe: +2 XP mỗi câu đúng; ≥8/10 được +1💗 +1⭐, 10/10 được +2💗 +1⭐ (mỗi đề 1 lần/ngày).</li>
          <li>Kiểm tra ngẫu nhiên: +1 XP mỗi câu đúng, +1💗 mỗi 10 câu đúng, phá kỷ lục cũ +2💗 (tối đa 2 lần/ngày)</li>
          <li>Tối đa {DAILY_CAP} XP học/ngày (học đều quan trọng hơn học dồn).</li>
          <li>📅 Điểm danh mỗi ngày (ngoài giới hạn trên): ngày 1–3 +10 XP +1⭐, ngày 4–6 +15 XP +2⭐, từ ngày 7 +20 XP +3⭐ (tối đa). Lỡ một ngày thì quay lại ngày 1. Chuỗi ≥7 ngày: XP học +10%; quà ở 7 và 30 ngày.</li>
          <li>🧠 Đố vui của thú cưng (1 lần/ngày, ngoài giới hạn): 5 câu, mỗi câu đúng +4 XP +1⭐; đúng cả 5 thêm +5 XP +1💗.</li>
          <li>🍙 Học bài, làm bài kiểm tra, điểm danh và đố vui đều tặng thêm đồ ăn (🍙/🍓/🍰) để chăm sóc thú cưng (không bao giờ ốm hay mất cấp!).</li>
          <li>🎓 Tốt nghiệp = mở khoá tất cả phụ kiện, trang phục, phòng, nội thất + huy hiệu, rồi nhận nuôi bạn mới.</li>
        </ul> : <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>Tick off a study-plan task: +10 XP, +1⭐</li>
          <li>Go through a lesson's flashcards once: +8 XP, +1⭐ (once per lesson per day)</li>
          <li>Listen to a whole text («Play all»): +6 XP, +1⭐ (once per text per day)</li>
          <li>Lesson quiz: +2 XP per correct answer; ≥8/10 gives +1💗, 10/10 gives +2💗 (once per lesson per day). ≥8/10 marks the lesson as passed.</li>
          <li>🎧 Listening practice: +2 XP per correct answer; ≥8/10 gives +1💗 +1⭐, 10/10 gives +2💗 +1⭐ (once per set per day).</li>
          <li>Random level test: +1 XP per correct answer, +1💗 per 10 correct, +2💗 for beating your best (max 2 rewarded per day)</li>
          <li>Up to {DAILY_CAP} study XP per day (steady beats cramming).</li>
          <li>📅 Daily check-in (outside that cap): days 1–3 +10 XP +1⭐, days 4–6 +15 XP +2⭐, day 7 on +20 XP +3⭐ (max). Miss a day and it restarts at day 1. Streak ≥7 days: +10% study XP; gifts at 7 and 30 days.</li>
          <li>🧠 Pet quiz (once a day, outside the cap): 5 questions, +4 XP +1⭐ each correct; all 5 right adds +5 XP +1💗.</li>
          <li>🍙 Tasks, flashcards, listening, quizzes, check-in and the pet quiz also earn food (🍙/🍓/🍰) for caring for your pet (never gets sick or loses a stage!).</li>
          <li>🎓 Graduating unlocks every accessory, outfit, room and furniture item plus a badge, then you can adopt another pet.</li>
        </ul>}
        <div style={{ marginTop: 6 }}>{VI ? "Lớn lên" : "Growth"}: {STAGES.slice(1).map((g) => `${g.zh} ${g.xp} XP`).join(" → ")}</div>
      </div>
      <div style={{ ...box }}>
        <div style={{ fontWeight: 800, color: "var(--head)", marginBottom: 6, display: "inline-flex", alignItems: "center", gap: 6 }}><UiIcon name="save" size={19} /> {L3("转移进度", "Chuyển tiến độ sang máy khác", "Move progress to another device")}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button style={btn(true)} onClick={() => { const c = exportCode(); setCode(c); try { navigator.clipboard && navigator.clipboard.writeText(c); } catch (e) { /* ignore */ } setMsg(VI ? "Đã tạo mã (và sao chép nếu trình duyệt cho phép). Dán mã này ở máy mới." : "Code created (and copied if allowed). Paste it on the new device."); }}>{VI ? "Xuất mã" : "Export code"}</button>
          <button style={btn()} onClick={() => { const c = exportCode(); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([c], { type: "text/plain" })); a.download = "hsk4-progress.txt"; a.click(); }}>{VI ? "Tải file" : "Download file"}</button>
        </div>
        <ImportBox code={code} setCode={setCode} msg={msg} setMsg={setMsg} />
      </div>
    </section>
  );
}

const SAY_BUBBLE = { position: "relative", background: "var(--sf-c)", borderRadius: 18, padding: "10px 12px", border: "1.5px solid rgba(var(--bd),0.95)", boxShadow: "0 4px 14px rgba(var(--dp),0.1)", flex: 1, minWidth: 0 } as const;
function CheckIn({ s }: { s: St }) {
  const [burst, setBurst] = useState(0);
  const t = today(); const done = s.ciLast === t; const cur = ciCur(s);
  const nextDay = cur + 1; const r = ciReward(done ? cur : nextDay); const tomorrow = ciReward(done ? cur + 1 : nextDay + 1);
  const base = Math.max(1, (done ? cur : nextDay) - 3);
  const days = Array.from({ length: 7 }, (_, i) => base + i);
  const last14 = Array.from({ length: 14 }, (_, i) => dayStr(i - 13));
  return (
    <div className={`checkin${burst ? " ci-pop" : ""}`} key={burst} style={{ ...box, background: "linear-gradient(160deg,var(--sf2),var(--sf2))", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div className="flame" style={{ fontSize: 40, lineHeight: "44px" }} aria-hidden>🔥</div>
        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ fontWeight: 800, color: "var(--head)" }}>📅 {L3("每日打卡", "Điểm danh mỗi ngày", "Daily check-in")}</div>
          <div style={{ fontSize: 13, color: "var(--ink-c)" }}>{VI ? <>Chuỗi hiện tại: <b className="ci-streak">{cur}</b> ngày · kỷ lục {s.ciMax}</> : <>Current streak: <b className="ci-streak">{cur}</b> days · best {s.ciMax}</>}</div>
        </div>
        {done
          ? <div style={{ ...btn(), cursor: "default", color: "var(--ok)", borderColor: "#9fe0c4" }}>✓ {VI ? "Đã điểm danh" : "Checked in"}</div>
          : <button className="ci-btn pulse" onClick={() => { if (checkIn()) setBurst((x: number) => x + 1); }} style={{ ...btn(true), padding: "11px 18px", fontSize: 15 }}>✋ {L3("打卡", "Điểm danh", "Check in")} +{r.xp} XP +{r.s}⭐</button>}
      </div>
      <div className="ci-track" style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0,1fr))", gap: 5, marginTop: 12 }}>
        {days.map((d) => { const got = d <= cur && (done || d < nextDay); const isNext = !done && d === nextDay; const isTom = done && d === cur + 1; const rr = ciReward(d);
          return <div key={d} style={{ textAlign: "center", borderRadius: 14, padding: "6px 2px", background: got ? "linear-gradient(160deg,var(--g1),var(--g2))" : isNext || isTom ? "var(--sf-c)" : "rgba(var(--sf),0.6)", border: isNext || isTom ? "2px dashed var(--pri)" : "1.5px solid rgba(var(--pr),0.15)", color: got ? "#fff" : "var(--head)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.85 }}>{VI ? `Ngày ${d}` : `Day ${d}`}</div>
            <div style={{ fontSize: 14, fontWeight: 800 }}>{got ? "✓" : `+${rr.xp}`}</div>
            <div style={{ fontSize: 10 }}>{"⭐".repeat(rr.s)}</div>
          </div>; })}
      </div>
      <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8, lineHeight: "18px" }}>
        {done ? (VI ? `🎁 Ngày mai (ngày ${cur + 1}): +${tomorrow.xp} XP +${tomorrow.s}⭐${cur + 1 === 4 || cur + 1 === 7 ? " — lên mức thưởng mới!" : ""}` : `🎁 ${cur + 1 === 4 || cur + 1 === 7 ? "Hôm nay lên mức thưởng mới! " : ""}`)
          : (done ? `🎁 Tomorrow (day ${cur + 1}): +${tomorrow.xp} XP +${tomorrow.s}⭐${cur + 1 === 4 || cur + 1 === 7 ? " — next reward tier!" : ""}` : `🎁 ${cur + 1 === 4 || cur + 1 === 7 ? "New reward tier today! " : ""}`)}
        {VI ? " Lỡ một ngày sẽ quay về ngày 1 (+10)." : " Miss a day and it restarts at day 1 (+10)."}
      </div>
      <div aria-label={VI ? "14 ngày gần nhất" : "Last 14 days"} style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
        {last14.map((d) => { const on = s.ciDays.includes(d); return <span key={d} title={d} style={{ width: 16, height: 16, borderRadius: 6, background: on ? "var(--g1)" : "rgba(var(--pr),0.12)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "#fff", outline: d === t ? "2px solid var(--g2)" : "none" }}>{on ? "✓" : ""}</span>; })}
      </div>
      {burst ? <div className="confetti" aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 120 }}>{["💗", "⭐", "🔥", "✨", "🌸", "⭐"].map((c, i) => <span key={i} style={{ left: `${8 + i * 15}%`, animationDelay: `${i * 0.1}s`, animationIterationCount: 2 }}>{c}</span>)}</div> : null}
    </div>
  );
}

const PQT: Record<string, [string, string, string]> = {
  meaning: ["这个词是什么意思？", "Từ này nghĩa là gì?", "What does this word mean?"],
  hanzi: ["哪个词是这个意思？", "Từ nào có nghĩa này?", "Which word means this?"],
  pinyin: ["拼音是哪个？", "Pinyin đúng là?", "Which pinyin is right?"],
  fill: ["选词填空", "Chọn từ điền vào chỗ trống", "Fill in the blank"],
  grammar: ["语法", "Ngữ pháp", "Grammar"],
  order: ["选出正确的句子", "Chọn câu đúng", "Pick the correct sentence"],
};
function PetQuiz({ s }: { s: St }) {
  const t = today(); const q = s.pq && s.pq.day === t ? s.pq : null;
  const st = stageOf(s);
  const head = <div style={{ fontWeight: 800, color: "var(--head)", marginBottom: 8 }}>🧠 {L3("宠物小测验", "Thú cưng đố vui", "Pet quiz")} <span style={{ fontWeight: 600, fontSize: 12, color: "var(--muted)" }}>· {VI ? "5 câu mỗi ngày" : "5 questions a day"}</span></div>;
  const avatar = s.pet ? <div style={{ width: 64, flex: "0 0 64px" }}><PetSvg kind={s.pet} stage={st} equip={s.equip} size={64} /></div> : null;
  if (!q) return (
    <div className="pquiz" style={{ ...box }}>{head}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{avatar}
        <div style={SAY_BUBBLE}><div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 700, color: "var(--head)" }}>我来考考你，准备好了吗？</div><div style={{ fontSize: 13, color: "var(--ink-c)" }}>{VI ? `${s.name} có 5 câu đố cho cậu. Mỗi câu đúng +4 XP +1⭐, đúng hết +5 XP +1💗.` : `${s.name} has 5 questions for you. +4 XP +1⭐ per correct answer, all 5 right: +5 XP +1💗.`}</div></div>
      </div>
      <button className="pq-start" onClick={() => pqStart()} style={{ ...btn(true), marginTop: 10 }}>▶ {L3("开始", "Bắt đầu", "Start")}</button>
    </div>
  );
  const n = q.items.length; const i = q.ans.length;
  if (q.done || i >= n) {
    const right = q.items.filter((d, k) => d.perm[q.ans[k]] === 0).length;
    return (
      <div className="pquiz" style={{ ...box }}>{head}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{avatar}
          <div style={SAY_BUBBLE}><div className="pq-score" style={{ fontSize: 22, fontWeight: 800, color: "var(--head)" }}>{right}/{n} {right === n ? "🎉" : right >= 3 ? "👏" : "💪"}</div>
            <div style={{ fontSize: 13, color: "var(--ink-c)" }}>{q.done ? q.got : ""}{q.done ? (VI ? " · Mai quay lại có câu đố mới nhé!" : " · Come back tomorrow for new questions!") : ""}</div></div>
        </div>
        {!q.done ? <button className="pq-finish" onClick={() => pqFinish()} style={{ ...btn(true), marginTop: 10 }}>🎁 {VI ? "Nhận thưởng" : "Claim reward"}</button> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
          {q.items.map((d, k) => { const it = bankItem(d.id); if (!it) return null; const ok = d.perm[q.ans[k]] === 0; return (
            <div key={d.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, background: ok ? "var(--okbg)" : "var(--sf2)", borderRadius: 12, padding: "6px 10px" }}>
              <span>{ok ? "✅" : "❌"}</span><span style={{ flex: 1, minWidth: 0 }}><b lang="zh-Hans" style={{ fontFamily: ZH_FONT }}>{it.stem}</b> → {it.opts[0]}</span>
              {it.au ? <SpeakBtn items={[[it.au[0], it.au[1], "pqr:" + d.id]]} k={"pqr:" + d.id} size={28} /> : null}
            </div>); })}
        </div>
      </div>
    );
  }
  const d = q.items[i]; const it = bankItem(d.id);
  if (!it) return null;
  const lab = PQT[it.ty] || PQT.grammar;
  const zhStem = it.ty !== "hanzi";
  return (
    <div className="pquiz" style={{ ...box }}>{head}
      <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>{q.items.map((_, k) => <span key={k} style={{ flex: 1, height: 6, borderRadius: 9999, background: k < i ? "var(--g1)" : k === i ? "var(--g2)" : "var(--track)" }} />)}</div>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>{avatar}
        <div className="pq-q" style={SAY_BUBBLE}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{i + 1}/{n} · {lab[0]} · {VI ? lab[1] : lab[2]}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <div lang={zhStem ? "zh-Hans" : undefined} style={{ fontFamily: zhStem ? ZH_FONT : "inherit", fontSize: it.ty === "meaning" || it.ty === "pinyin" ? 26 : 17, fontWeight: 700, color: "var(--ink-c)", lineHeight: 1.4 }}>{it.stem}</div>
            {it.au && it.ty === "meaning" ? <SpeakBtn items={[[it.au[0], it.au[1], "pqs:" + d.id]]} k={"pqs:" + d.id} size={30} /> : null}
          </div>
        </div>
      </div>
      <div className="pq-opts" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px,1fr))", gap: 8, marginTop: 10 }}>
        {d.perm.map((oi, k) => <button key={k} onClick={() => pqAnswer(k)} style={{ ...btn(), textAlign: "left", borderRadius: 16, padding: "10px 12px", fontFamily: /[\u4e00-\u9fff]/.test(it.opts[oi]) ? ZH_FONT : "inherit", fontWeight: 700 }}>{"ABCD"[k]}. {it.opts[oi]}</button>)}
      </div>
      {i > 0 ? (() => { const pd = q.items[i - 1]; const pit = bankItem(pd.id); const ok = pd.perm[q.ans[i - 1]] === 0; return pit ? <div className="pq-fb" style={{ marginTop: 8, fontSize: 13, color: ok ? "var(--ok)" : "var(--acc)" }}>{ok ? (VI ? "✅ Câu trước đúng rồi!" : "✅ Last one was right!") : (VI ? `❌ Câu trước: đáp án là ${pit.opts[0]}` : `❌ Last one: the answer was ${pit.opts[0]}`)}</div> : null; })() : null}
    </div>
  );
}

function GradCard({ s, onNext }: { s: St; onNext: () => void }) {
  return (
    <div className="gradcard" style={{ ...box, background: "linear-gradient(160deg,var(--warm),var(--soft1) 60%,var(--soft2))", textAlign: "center", border: "2px solid #ffd36e" }}>
      <div style={{ fontSize: 34 }}>🎓🏅</div>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 20, fontWeight: 800, color: "var(--head)" }}>{L3("毕业成就达成！", "Đạt thành tựu tốt nghiệp!", "Graduation achievement!")}</div>
      <div style={{ fontSize: 13, color: "var(--ink-c)", margin: "6px 0 10px", lineHeight: "20px" }}>{VI ? `${s.name} đã tốt nghiệp ngày ${s.gradDate}. Tất cả phụ kiện, trang phục, phòng và nội thất đã được mở khoá. Cậu có thể nhận nuôi một bạn mới — ${s.name} sẽ ở trong «Bộ sưu tập».` : `${s.name} graduated on ${s.gradDate}. Every accessory, outfit, room and furniture item is unlocked. You can adopt a new pet — ${s.name} stays in your collection.`}</div>
      <button className="adopt-next" onClick={onNext} style={{ ...btn(true), padding: "11px 20px", fontSize: 15 }}>🥚 {L3("领养下一只", "Nhận nuôi bạn mới", "Adopt another pet")}</button>
    </div>
  );
}

function Collection({ s }: { s: St }) {
  const [sel, setSel] = useState(-1);
  const list: (Grad & { cur?: boolean })[] = [...s.grads, ...(s.pet ? [{ pet: s.pet, name: s.name, equip: s.equip, date: s.gradDate, xp: s.xp, born: s.born, cur: true }] : [])];
  if (!s.grads.length && !s.gradDone) return null;
  const v = sel >= 0 && sel < list.length ? list[sel] : null;
  const vst = v ? (v.cur ? stageOf(s) : 4) : 0;
  return (
    <div className="collection" style={{ ...box }}>
      <div style={{ fontWeight: 800, color: "var(--head)", marginBottom: 8 }}>🏆 {L3("毕业相册", "Bộ sưu tập tốt nghiệp", "Graduates gallery")} <span style={{ fontWeight: 600, fontSize: 12, color: "var(--muted)" }}>· {s.grads.length + (s.gradDone ? 1 : 0)} 🎓</span></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(92px,1fr))", gap: 8 }}>
        {list.map((g, k) => { const gs = g.cur ? stageOf(s) : 4; const kind = PETS.find((p) => p[0] === g.pet);
          return <button key={k} aria-pressed={sel === k} onClick={() => setSel(sel === k ? -1 : k)} style={{ cursor: "pointer", borderRadius: 18, padding: 6, background: sel === k ? "linear-gradient(160deg,var(--soft1),var(--soft2))" : "var(--sf2)", border: sel === k ? "2px solid var(--pri)" : "1.5px solid rgba(var(--pr),0.18)", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <PetSvg kind={g.pet} stage={gs} equip={g.equip} size={"100%"} anim={false} />
            <span lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 800, color: "var(--head)", fontSize: 13, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.name}</span>
            <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{kind ? kind[1] : ""}{g.cur ? (VI ? " · hiện tại" : " · current") : " 🎓"}</span>
          </button>; })}
      </div>
      {v ? <div className="coll-view" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
        <div style={{ width: 180, maxWidth: "50%" }}><PetSvg kind={v.pet} stage={vst} equip={v.equip} size={"100%"} room /></div>
        <div style={{ fontSize: 13, color: "var(--ink-c)", lineHeight: "20px" }}>
          <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 18, fontWeight: 800, color: "var(--head)" }}>{v.name}</div>
          <div>{(PETS.find((p) => p[0] === v.pet) || [])[1]} · {VI ? (PETS.find((p) => p[0] === v.pet) || [])[2] : (PETS.find((p) => p[0] === v.pet) || [])[3]}</div>
          <div>XP {v.xp}</div>
          {v.date ? <div>🎓 {v.date}</div> : null}
        </div>
      </div> : <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>{VI ? "Chạm vào một bạn để xem." : "Tap a pet to view it."}</div>}
    </div>
  );
}

function readBestTest(): [number, number] {
  try { const h = JSON.parse(window.localStorage.getItem("hsk4-rtest-history-v1") || "[]"); let b = -1, n = 0; (Array.isArray(h) ? h : []).forEach((x: { score?: number; n?: number }) => { if (typeof x.score === "number" && x.score > b) { b = x.score; n = x.n || 30; } }); return b >= 0 ? [b, n] : [0, 0]; } catch (e) { return [0, 0]; }
}
function listenSummary(): string {
  // "correct/answered/sets" from the listening module (hsk4-listen-v1); "" when never used.
  try { const o = JSON.parse(window.localStorage.getItem("hsk4-listen-v1") || "{}") || {}; const n = Number(o.tn) || 0; if (!n) return ""; return `${Number(o.tc) || 0}/${n}/${Object.keys(o.b || {}).length}`; } catch (e) { return ""; }
}
function cardData(s: St): CardData {
  const st = stageOf(s); const kind = PETS.find((p) => p[0] === s.pet); const [b, bn] = readBestTest();
  const icons = BADGES.filter((x) => s.earned.includes(x.id) || x.ok(s)).map((x) => x.icon).join("");
  return { n: s.cardName || "", c: s.cardClass || "", k: s.pet || "", kz: kind ? kind[1] : "", pn: s.name, st, stz: STAGES[st].zh, l: s.lessons.length, b, bn, s: ciCur(s), bd: icons, g: s.grads.length + (s.gradDone ? 1 : 0), d: today(), ww: wrongSummary(s.wb), la: listenSummary() };
}

function EventBanner({ s, e }: { s: St; e: Ev }) {
  const x = evProgress(s, e); const greet = LINES.find((l) => l.k === e.line);
  return (
    <div className="evbanner" data-ev={e.id} style={{ borderRadius: 22, padding: "14px 16px", background: e.bg, color: e.id === "mid" || e.id === "qixi" ? "#fff" : "var(--head)", boxShadow: "0 8px 22px rgba(var(--dp),0.15)", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.5, opacity: 0.85 }}>{VI ? "SỰ KIỆN GIỚI HẠN" : "LIMITED EVENT"}</span><span aria-hidden className="ev-deco" style={{ marginLeft: "auto", fontSize: 24, letterSpacing: 4 }}>{e.deco}</span></div>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 20, fontWeight: 800, marginTop: 2 }}>{e.zh} · {VI ? e.vi : e.en}</div>
      {greet ? <button onClick={() => speakLine(greet)} style={{ marginTop: 6, textAlign: "left", cursor: "pointer", border: "none", borderRadius: 16, padding: "8px 12px", background: "rgba(var(--sf),0.88)", color: "var(--ink-c)", fontFamily: "inherit", fontSize: 13, lineHeight: "19px", maxWidth: "100%" }}>
        <span lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 800, color: "var(--head)", fontSize: 15 }}>🔊 {greet.zh}</span><br />{VI ? greet.vi : greet.en}</button> : null}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
        {e.items.map((id, i) => { const it = SHOP.find((z) => z.id === id); const got = s.owned.includes(id); return (
          <div key={id} className={got ? "ev-got" : "ev-lock"} style={{ flex: "1 1 90px", textAlign: "center", borderRadius: 16, padding: "8px 6px", background: got ? "rgba(var(--sf),0.95)" : "rgba(var(--sf),0.55)", color: "var(--head)", border: got ? "2px solid #ffd36e" : "1.5px dashed rgba(var(--dp),0.35)" }}>
            <div style={{ fontSize: 24, filter: got ? "none" : "grayscale(0.6)" }}>{it ? it.icon : "🎁"}</div>
            <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 13, fontWeight: 800 }}>{it ? it.zh : id}</div>
            <div style={{ fontSize: 11 }}>{got ? (VI ? "Đã nhận ✓" : "Received ✓") : `${Math.min(x, EV_STEPS[i])}/${EV_STEPS[i]} XP`}</div>
          </div>); })}
      </div>
      <div style={{ fontSize: 12, marginTop: 8, opacity: 0.92 }}>{VI ? "Quà tự đến khi cậu học như mọi ngày (XP kiếm được trong dịp lễ). Không có nhiệm vụ thêm, không hết hạn đáng lo — món đã nhận giữ mãi." : "Gifts arrive as you study normally (XP earned during the festival). No extra tasks, and anything received is yours to keep."}</div>
    </div>
  );
}

function shortEx(ex: string): string { const t = ex.split(/\s(?:Câu gốc|Full line|Original):/)[0]; return t.length > 220 ? t.slice(0, 218) + "…" : t; }
function WrongBook({ s }: { s: St }) {
  const ids = Object.keys(s.wb);
  const [sess, setSess] = useState<{ ids: string[]; perm: number[][]; pick: (number | null)[]; i: number } | null>(null);
  const [hint, setHint] = useState<Line | null>(null);
  const st = stageOf(s);
  const start = () => { const pool = ids.slice().sort((a, b) => s.wb[a].t - s.wb[b].t).slice(0, 12); const set = shuf(pool).slice(0, 5); setSess({ ids: set, perm: set.map(() => shuf([0, 1, 2, 3])), pick: set.map(() => null), i: 0 }); const l = fixedLine("rescue"); if (l) { setHint(l); speakLine(l); } };
  const head = <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}><span style={{ fontWeight: 800, color: "var(--head)" }}>📒 {L3("错题本", "Sổ giải cứu từ sai", "Word rescue book")}</span><span className="wb-count" style={{ fontSize: 12, fontWeight: 800, color: "var(--head)", background: "var(--track)", borderRadius: 9999, padding: "2px 10px" }}>{ids.length}</span><span style={{ fontSize: 11.5, color: "var(--muted)" }}>{VI ? "· không bắt buộc" : "· optional"}</span></div>;
  const avatar = s.pet ? <div style={{ width: 58, flex: "0 0 58px" }}><PetSvg kind={s.pet} stage={st} equip={s.equip} size={58} /></div> : null;
  if (!sess) {
    const l = ids.length ? (hint || fixedLine("rescue")) : fixedLine("wbempty");
    return (
      <div className="wrongbook" style={{ ...box }}>{head}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{avatar}
          {l ? <button onClick={() => speakLine(l)} style={{ ...SAY_BUBBLE, textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}><div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 700, color: "var(--head)" }}>🔊 {l.zh}</div><div style={{ fontSize: 12.5, color: "var(--ink-c)" }}>{VI ? l.vi : l.en}</div></button> : null}
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)", margin: "8px 0", lineHeight: "18px" }}>{VI ? "Câu sai trong kiểm tra ngẫu nhiên, kiểm tra từng bài và đố vui của thú cưng tự động vào đây (không trùng lặp). Trả lời đúng 1 lần là cứu được: +1⭐ +2 XP (trong giới hạn XP học)." : "Wrong answers from the random test, lesson quizzes and the pet quiz land here automatically (no duplicates). Answer one right once to rescue it: +1⭐ +2 XP (within the study cap)."}</div>
        {ids.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>{ids.slice(0, 10).map((id) => { const it = bankItem(id); return it ? <span key={id} lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 12, background: "var(--sf2)", border: "1px solid rgba(var(--bd),0.9)", borderRadius: 9999, padding: "2px 8px", color: "var(--head)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.ty === "hanzi" ? it.opts[0] : it.stem}</span> : null; })}{ids.length > 10 ? <span style={{ fontSize: 12, color: "var(--muted)" }}>+{ids.length - 10}</span> : null}</div> : null}
        {ids.length ? <button className="wb-start" onClick={start} style={btn(true)}>🛟 {VI ? `Cứu ${Math.min(5, ids.length)} từ` : `Rescue ${Math.min(5, ids.length)}`}</button> : null}
      </div>
    );
  }
  const i = sess.i; const n = sess.ids.length;
  if (i >= n) {
    const got = sess.pick.filter((p, k) => p !== null && sess.perm[k][p] === 0).length;
    return (
      <div className="wrongbook" style={{ ...box }}>{head}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{avatar}
          <div style={SAY_BUBBLE}><div className="wb-result" style={{ fontSize: 20, fontWeight: 800, color: "var(--head)" }}>🛟 {got}/{n}</div><div style={{ fontSize: 13, color: "var(--ink-c)" }}>{VI ? (got ? `Cứu được ${got} từ, cảm ơn cậu! Từ chưa cứu vẫn đợi ở đây, lúc nào rảnh mình làm tiếp.` : "Không sao cả, mấy từ này vẫn đợi ở đây, lúc nào rảnh mình làm tiếp nhé.") : got ? `Rescued ${got}, thank you! The rest will wait here whenever you're free.` : "No worries, these words will wait here whenever you're free."}</div></div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {Object.keys(s.wb).length ? <button className="wb-again" onClick={start} style={btn(true)}>🛟 {VI ? "Thêm 5 từ" : "5 more"}</button> : null}
          <button className="wb-done" onClick={() => { setSess(null); setHint(null); }} style={btn()}>{VI ? "Xong" : "Done"}</button>
        </div>
      </div>
    );
  }
  const id = sess.ids[i]; const it = bankItem(id); const perm = sess.perm[i]; const pk = sess.pick[i];
  const next = () => setSess({ ...sess, i: i + 1 });
  if (!it) { next(); return null; }
  const lab = PQT[it.ty] || PQT.grammar; const zhStem = it.ty !== "hanzi";
  const answered = pk !== null; const ok = answered && perm[pk as number] === 0;
  return (
    <div className="wrongbook" style={{ ...box }}>{head}
      <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>{sess.ids.map((_, k) => <span key={k} style={{ flex: 1, height: 6, borderRadius: 9999, background: k < i ? "#7ad8c8" : k === i ? "var(--g2)" : "var(--track)" }} />)}</div>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>{avatar}
        <div className="wb-q" data-id={id} style={SAY_BUBBLE}>
          <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{i + 1}/{n} · {lab[0]} · {VI ? lab[1] : lab[2]} · {VI ? `Bài ${it.l}` : `L${it.l}`}</div>
          <div lang={zhStem ? "zh-Hans" : undefined} style={{ fontFamily: zhStem ? ZH_FONT : "inherit", fontSize: it.ty === "meaning" || it.ty === "pinyin" ? 26 : 17, fontWeight: 700, color: "var(--ink-c)", lineHeight: 1.4, marginTop: 4 }}>{it.stem}</div>
        </div>
      </div>
      <div className="wb-opts" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px,1fr))", gap: 8, marginTop: 10 }}>
        {perm.map((oi, k) => { const right = oi === 0; const mine = pk === k; return <button key={k} disabled={answered} onClick={() => { const p2 = sess.pick.slice(); p2[i] = k; setSess({ ...sess, pick: p2 }); const good = perm[k] === 0; wbRescue(id, good); speakSeq([[(LINES.find((l) => l.k === (good ? "rescued" : "wrong")) || LINES[0]).au, "", "wb:fb"], ...(it.au ? [[it.au[0], it.au[1], "wb:" + id] as [string, string, string]] : [])]); }} style={{ ...btn(), textAlign: "left", borderRadius: 16, padding: "10px 12px", fontFamily: /[\u4e00-\u9fff]/.test(it.opts[oi]) ? ZH_FONT : "inherit", fontWeight: 700, background: answered && right ? "var(--okbg)" : answered && mine ? "var(--sf2)" : "var(--sf-c)", borderColor: answered && right ? "#7ad8c8" : undefined, cursor: answered ? "default" : "pointer" }}>{"ABCD"[k]}. {it.opts[oi]}{answered && right ? " ✓" : ""}</button>; })}
      </div>
      {answered ? <div className="wb-ex" style={{ marginTop: 10, borderRadius: 14, background: ok ? "var(--okbg)" : "var(--sf2)", padding: "8px 12px", fontSize: 13, color: "var(--ink-c)", lineHeight: "20px", display: "flex", gap: 8, alignItems: "flex-start" }}>
        <span style={{ flex: 1 }}><b style={{ color: ok ? "var(--ok)" : "var(--acc)" }}>{ok ? (VI ? "🛟 Cứu được rồi! " : "🛟 Rescued! ") : (VI ? "Gần đúng rồi, lần sau nhé. " : "So close, next time! ")}</b>{shortEx(it.ex)}</span>
        {it.au ? <SpeakBtn items={[[it.au[0], it.au[1], "wbx:" + id]]} k={"wbx:" + id} size={30} /> : null}
      </div> : null}
      {answered ? <button className="wb-next" onClick={next} style={{ ...btn(true), marginTop: 10 }}>{i + 1 < n ? (VI ? "Tiếp ›" : "Next ›") : (VI ? "Xem kết quả" : "See result")}</button> : null}
    </div>
  );
}

function ImportBox({ code, setCode, msg, setMsg }: { code: string; setCode: (s: string) => void; msg: string; setMsg: (s: string) => void }) {
  return (
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
      <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={3} placeholder={VI ? "Dán mã tiến độ (HSK4PET1:…) để nhập" : "Paste a progress code (HSK4PET1:…) to import"} style={{ width: "100%", borderRadius: 14, border: "1.5px solid rgba(var(--pr),0.3)", padding: 8, fontSize: 12, fontFamily: "ui-monospace, monospace" }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button style={btn()} onClick={() => { if (importCode(code)) { setMsg(VI ? "Đã nhập! Đang tải lại…" : "Imported! Reloading…"); setTimeout(() => location.reload(), 600); } else setMsg(VI ? "Mã không hợp lệ." : "Invalid code."); }}>{VI ? "Nhập mã" : "Import code"}</button>
        <label style={{ ...btn(), display: "inline-block" }}>{VI ? "Chọn file…" : "Choose file…"}<input type="file" accept=".txt,text/plain" style={{ display: "none" }} onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) f.text().then((t) => setCode(t.trim())); }} /></label>
        {msg ? <span style={{ fontSize: 12, color: "var(--head)" }}>{msg}</span> : null}
      </div>
    </div>
  );
}

export function PetWidget() {
  const s = usePet(); const ts = useToasts();
  const dock = useDockState();
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<Panel>("menu");
  const [wTap, setWTap] = useState(0);
  const go = () => window.dispatchEvent(new CustomEvent("hsk4-goto", { detail: "pet" }));
  const openMenu = () => { setPanel("menu"); setMenu((x) => !x); };
  const closeMenu = () => { setMenu(false); setPanel("menu"); };
  useEffect(() => {
    if (PET_ON && TEACHER) setTimeout(() => { go(); setTimeout(() => { const e = document.getElementById("teacher-top"); if (e && e.scrollIntoView) e.scrollIntoView({ block: "start" }); }, 120); }, 60);
    const id = window.setInterval(() => { if (syncCare(S)) save(); }, 60000);
    return () => clearInterval(id);
  }, []);
  if (!PET_ON) return null;
  const st = stageOf(s); const next = STAGES[Math.min(4, st + 1)];
  const ev = evNow();
  const careNeed = needsCare(s);
  const toasts = (
      <div className="toasts" aria-live="polite" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 96, zIndex: 80, display: "flex", flexDirection: "column", gap: 8, alignItems: "center", pointerEvents: "none", width: "min(92vw, 420px)" }}>
        {ts.slice(-3).map((t) => t.kind === "level"
          ? <div key={t.id} className="levelup" style={{ position: "relative", overflow: "hidden", pointerEvents: "none", background: "linear-gradient(135deg,var(--sf-c),var(--soft1))", borderRadius: 26, padding: "16px 18px", boxShadow: "0 14px 40px rgba(var(--dp),0.3)", textAlign: "center", border: "2px solid var(--pri)", width: "100%" }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: "var(--acc)", letterSpacing: 2, display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="sparkle" size={15} /> LEVEL UP <NavIcon name="sparkle" size={15} /></div>
            {t.snap ? <div style={{ width: 110, margin: "4px auto" }}><PetSvg kind={t.snap.pet} stage={t.snap.stage} equip={t.snap.equip} size={110} /></div> : null}
            <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 16, fontWeight: 800, color: "var(--head)" }}><ToastText text={t.text} /></div>
            {t.sub ? <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{t.sub}</div> : null}
            <div className="confetti lvl-fx" aria-hidden>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const side = i % 2 === 0;
                const heart = i % 3 !== 1;
                return (
                  <span key={i} className="lvl-fx-p" style={{ [side ? "left" : "right"]: `${1 + ((i * 3) % 6)}%`, top: `${6 + ((i * 29) % 78)}%`, animationDelay: `${(i * 0.21).toFixed(2)}s` }}>
                    {heart
                      ? <svg viewBox="0 0 24 24" width="17" height="17"><path d="M12 21.2 C12 21.2 3 15.2 3 8.8 A5 5 0 0 1 12 5.9 A5 5 0 0 1 21 8.8 C21 15.2 12 21.2 12 21.2 Z" fill={i % 4 === 0 ? "#ff6f9f" : "#ff9ec0"} stroke="#fff" strokeWidth="1.2" /></svg>
                      : <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2 L14.9 8.2 L21.7 9.1 L16.7 13.8 L18 20.6 L12 17.3 L6 20.6 L7.3 13.8 L2.3 9.1 L9.1 8.2 Z" fill="#ffc53d" stroke="#fff" strokeWidth="1.1" strokeLinejoin="round" /></svg>}
                  </span>
                );
              })}
            </div>
          </div>
          : <div key={t.id} className="toast" style={{ background: t.kind === "gift" ? "linear-gradient(135deg,var(--warm),var(--soft1))" : "var(--sf-c)", borderRadius: 9999, padding: "9px 16px", boxShadow: "0 8px 24px rgba(var(--dp),0.22)", fontSize: 14, fontWeight: 800, color: "var(--head)", border: "1.5px solid rgba(var(--bd),0.95)", display: "inline-flex", alignItems: "center", gap: 6 }}>{t.iconId && CUSTOM_ICONS.has(t.iconId) ? <ItemIcon id={t.iconId} fallback="" size={20} /> : null}<ToastText text={t.text} /></div>)}
      </div>
  );
  if (dock.hidden) return <><DockPeek kind="hide" />{toasts}</>;
  if (dock.minimized) return <><DockPeek kind="min" />{toasts}<PetMenu open={menu} panel={panel} setPanel={setPanel} onClose={closeMenu} /></>;
  return (
    <>
      {toasts}
      <PetMenu open={menu} panel={panel} setPanel={setPanel} onClose={closeMenu} />
      <button className="pet-widget" aria-label={VI ? "Thú cưng của tôi" : "My pet"} aria-expanded={menu} onClick={() => { setWTap((x) => x + 1); openMenu(); }} style={{ position: "fixed", right: 12, bottom: "calc(12px + env(safe-area-inset-bottom, 0px))", zIndex: 70, cursor: "pointer", border: "2px solid rgba(var(--bd),0.95)", background: "rgba(var(--sf),0.95)", borderRadius: 24, padding: "6px 10px 8px", boxShadow: "0 8px 22px rgba(var(--dp),0.2)", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, width: 84, overflow: "hidden" }}>
        {ev ? <span className="widget-ev" aria-hidden style={{ position: "absolute", top: -10, left: -8, fontSize: 22 }}>{ev.icon}</span> : null}
        {careNeed ? <span className="widget-care" aria-label={VI ? "Cần chăm sóc" : "Needs care"} style={{ position: "absolute", top: 4, right: 6, minWidth: 20, height: 20, padding: "0 4px", borderRadius: 9999, background: "#ff5fa2", color: "#fff", fontSize: 11, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(var(--pr),0.45)", zIndex: 2 }}>{careNeed.poop ? "💩" : careNeed.dirty ? "🫧" : "🍙"}</span> : null}
        {s.pet ? <PetSvg kind={s.pet} stage={st} mood={moodOf(s)} equip={s.equip} size={58} lite tap={wTap} dirty={st > 0 && s.dirty} /> : <span style={{ fontSize: 34, lineHeight: "50px" }}>🥚</span>}
        <span style={{ fontSize: 10.5, fontWeight: 800, color: "var(--head)", maxWidth: 70, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.pet ? s.name : VI ? "Nhận nuôi!" : "Adopt!"}</span>
        {s.pet ? <span style={{ width: 64 }}><Bar v={st >= 4 ? 1 : s.xp} max={st >= 4 ? 1 : next.xp} /></span> : null}
      </button>
    </>
  );
}

// Existing pets move up on the next page load if XP already meets the current thresholds (never demote).
if (typeof window !== "undefined") { if (S.pet && stageOf(S) > (S.stage || 0)) finish([]); else if (loadedChanged) save(); }
