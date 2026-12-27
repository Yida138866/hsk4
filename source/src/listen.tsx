import { NavIcon } from "./uiicons";
// 听力练习 · Luyện nghe · Listening practice — 3 original sets per lesson in the HSK 4 listening format.
// Audio: pre-recorded MP3 per line (female / male / announcer voices); falls back to the browser's zh-CN speech voice.
import { useState, useEffect, useRef, ZH_FONT } from "./kit";
import { Select } from "./kit";
import { stopSpeech, duckMusic, AUDIO_BASE } from "./audio";
import { loveCheer } from "./love";
import { petEvent } from "./pet";
import { QuizCelebrate, pickFx } from "./celebrate";
import type { FxKind } from "./celebrate";

type Seg = { s: "M" | "F"; sp: number; zh: string; py: string; vi: string; en: string };
type LQ = { zh: string; py: string; vi: string; en: string; o: string[]; a: number };
type Item = { p: 1 | 2 | 3; segs: Seg[]; qs: LQ[] };
export type LSet = { id: string; l: number; n: number; t: [string, string, string]; items: Item[]; w: string[] };
declare const HSK_LISTEN: LSet[];
export const LSETS: LSet[] = typeof HSK_LISTEN !== "undefined" ? HSK_LISTEN : [];

// ---------- storage (hsk4-listen-v1) ----------
const KEY = "hsk4-listen-v1";
type Best = { s: number; n: number; d: string; m: string; k: number };
type Rec = { b: Record<string, Best>; tc: number; tn: number; h: { id: string; s: number; n: number; m: string; d: string }[]; mode: "p" | "e"; rate: number };
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function load(): Rec {
  const d: Rec = { b: {}, tc: 0, tn: 0, h: [], mode: "p", rate: 1 };
  try { const o = JSON.parse(window.localStorage.getItem(KEY) || "{}") || {}; return { ...d, ...o, b: o.b && typeof o.b === "object" ? o.b : {}, h: Array.isArray(o.h) ? o.h : [], mode: o.mode === "e" ? "e" : "p", rate: [0.75, 1, 1.2].includes(o.rate) ? o.rate : 1 }; } catch (e) { return d; }
}
function save(r: Rec) { try { window.localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { /* storage unavailable */ } }
export function listenStats(): { sets: number; pct: number; tn: number } { const r = load(); return { sets: Object.keys(r.b).length, pct: r.tn ? Math.round((r.tc / r.tn) * 100) : 0, tn: r.tn }; }

// ---------- audio ----------
let au: HTMLAudioElement | null = null;
let tok = 0;
let mp3Broken = false;
const subs = new Set<(m: string) => void>();
const warn = (m: string) => subs.forEach((f) => f(m));
export function stopListen() {
  tok++;
  if (au) { au.onended = null; au.onerror = null; try { au.pause(); } catch (e) { /* ignore */ } }
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  duckMusic(false);
}
function zhVoices(): SpeechSynthesisVoice[] {
  try { return (window.speechSynthesis ? window.speechSynthesis.getVoices() : []).filter((v) => /^(zh|cmn)[-_](CN|Hans)/i.test(v.lang) || /^zh$/i.test(v.lang)); } catch (e) { return []; }
}
const MALE = /yunxi|yunyang|yunjian|kangkang|li-?mu|male|男|yu-shu|xiaoyu-m/i;
const GOOD = /neural|natural|online|enhanced|premium|google|xiaoxiao|yunxi|tingting|ting-ting|meijia/i;
function pickVoice(who: "M" | "F" | "N"): { v?: SpeechSynthesisVoice; pitch: number } {
  const all = zhVoices(); if (!all.length) return { pitch: 1 };
  const rank = (v: SpeechSynthesisVoice) => (GOOD.test(v.name) ? 0 : 1) + (v.localService ? 0 : 0.5);
  const sorted = all.slice().sort((a, b) => rank(a) - rank(b));
  const males = sorted.filter((v) => MALE.test(v.name)); const females = sorted.filter((v) => !MALE.test(v.name));
  if (who === "M") return males.length ? { v: males[0], pitch: 1 } : { v: sorted[0], pitch: 0.72 };
  if (who === "N") return males.length > 1 ? { v: males[1], pitch: 1 } : females.length > 1 ? { v: females[1], pitch: 1 } : { v: sorted[0], pitch: 0.95 };
  return females.length ? { v: females[0], pitch: 1.08 } : { v: sorted[0], pitch: 1.3 };
}
export function hasZhVoice(): boolean { return zhVoices().length > 0; }
function ttsSay(text: string, who: "M" | "F" | "N", rate: number, t: number): Promise<void> {
  return new Promise((res) => {
    try {
      const s = window.speechSynthesis; if (!s || t !== tok) { res(); return; }
      const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; u.rate = 0.9 * rate;
      const pv = pickVoice(who); if (pv.v) u.voice = pv.v; u.pitch = pv.pitch;
      if (!zhVoices().length) warn("novoice");
      let done = false; const fin = () => { if (!done) { done = true; clearTimeout(guard); res(); } };
      const guard = setTimeout(fin, 2500 + text.length * 450 / rate);
      u.onend = fin; u.onerror = fin; s.speak(u);
    } catch (e) { res(); }
  });
}
function playOne(path: string, text: string, who: "M" | "F" | "N", rate: number, t: number): Promise<void> {
  if (t !== tok) return Promise.resolve();
  if (mp3Broken) return ttsSay(text, who, rate, t);
  return new Promise((res) => {
    if (!au) au = new Audio();
    const a = au; let done = false;
    const fin = () => { if (!done) { done = true; a.onended = null; a.onerror = null; res(); } };
    const fallback = () => { if (done) return; done = true; a.onended = null; a.onerror = null; if (t === tok) { mp3Broken = true; warn("tts"); ttsSay(text, who, rate, t).then(res); } else res(); };
    a.onended = fin; a.onerror = fallback;
    a.src = AUDIO_BASE + "audio/l/" + path; a.playbackRate = rate; a.defaultPlaybackRate = rate;
    try { (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true; } catch (e) { /* ignore */ }
    const p = a.play(); if (p && p.catch) p.catch((e: { name?: string }) => { if (e && e.name === "NotAllowedError") { fin(); warn("tap"); } else fallback(); });
  });
}
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Lines of one item, then its question(s) read by the announcer (part 2/3: "问：…"; part 1: the ★ statement). */
async function playItem(set: LSet, i: number, rate: number, t: number, intro: boolean) {
  const it = set.items[i];
  if (intro && it.p === 3) { await playOne(`${set.id}_${i}_i.mp3`, introText(set, i), "N", rate, t); if (t !== tok) return; await sleep(400); }
  for (let k = 0; k < it.segs.length; k++) { const g = it.segs[k]; await playOne(`${set.id}_${i}_${k}.mp3`, g.zh, g.s, rate, t); if (t !== tok) return; await sleep(it.p === 1 ? 250 : 350); }
  for (let k = 0; k < it.qs.length; k++) { await sleep(k ? 600 : 500); if (t !== tok) return; await playOne(`${set.id}_${i}_q${k}.mp3`, it.p === 1 ? it.qs[k].zh : "问：" + it.qs[k].zh, "N", rate, t); if (t !== tok) return; }
}
export function qNo(set: LSet, i: number): number { let n = 1; for (let j = 0; j < i; j++) n += set.items[j].qs.length; return n; }
export function introText(set: LSet, i: number): string { const a = qNo(set, i), b = a + set.items[i].qs.length - 1; const dlg = set.items[i].segs.some((g) => g.sp); return `第${a}到${b}题是根据下面一段${dlg ? "对话" : "话"}：`; }
/** Seconds to answer after the second play, close to the paper test pace. */
const answerTime = (it: Item) => (it.p === 1 ? 7 : it.p === 2 ? 9 : 8 * it.qs.length);

// ---------- UI helpers ----------
const card = { borderRadius: 20, padding: "14px", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.7)", boxShadow: "0 6px 18px rgba(var(--sh),0.08)" } as const;
const pill = (on = false) => ({ cursor: "pointer", border: on ? "none" : "1.5px solid rgba(var(--pr),0.3)", borderRadius: 9999, padding: "8px 14px", fontFamily: "inherit", fontSize: 14, fontWeight: 800, background: on ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)", color: on ? "#fff" : "var(--head)", boxShadow: on ? "0 3px 10px rgba(var(--pr),0.3)" : "none" } as const);
const PART = {
  1: ["第一部分 · 判断对错", "Phần 1 · Đúng hay sai", "Part 1 · True or false", "听一段话，判断 ★ 句子对不对。", "Nghe một đoạn, xét câu ★ đúng hay sai.", "Listen to a short passage and decide if the ★ sentence is true."],
  2: ["第二部分 · 短对话", "Phần 2 · Hội thoại ngắn", "Part 2 · Short dialogues", "听一男一女的对话和问题，选出正确答案。", "Nghe đoạn hội thoại nam – nữ và câu hỏi, chọn đáp án đúng.", "Listen to a man–woman dialogue and the question, then choose the answer."],
  3: ["第三部分 · 长对话 / 短文", "Phần 3 · Hội thoại dài / đoạn văn", "Part 3 · Long dialogue / passage", "听一段较长的对话或短文，回答几个问题。", "Nghe đoạn hội thoại dài hoặc đoạn văn, trả lời vài câu hỏi.", "Listen to a longer dialogue or passage and answer several questions."],
} as const;
const LET = ["A", "B", "C", "D"];

export function ListenTab({ lang, lesson, onLesson, lessonOpts }: { lang: "vi" | "en"; lesson: string; onLesson: (v: string) => void; lessonOpts: { value: string; label: string }[] }) {
  const vi = lang === "vi";
  const tr = (zh: string, v: string, e: string) => `${zh} · ${vi ? v : e}`;
  const [rec, setRec] = useState<Rec>(() => load());
  const [sel, setSel] = useState<string | null>(null);
  const [ans, setAns] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const [st, setSt] = useState<{ idx: number; pass: number; wait: number; run: boolean; end: boolean }>({ idx: -1, pass: 0, wait: 0, run: false, end: false });
  const [playing, setPlaying] = useState(-1);
  const [msg, setMsg] = useState("");
  const [celeb, setCeleb] = useState<{ fx: FxKind; seq: number } | null>(null);
  const [result, setResult] = useState<{ s: number; n: number; best: boolean } | null>(null);
  const ansRef = useRef(ans); ansRef.current = ans;
  useEffect(() => { const f = (m: string) => setMsg(m); subs.add(f); return () => { subs.delete(f); stopListen(); }; }, []);
  useEffect(() => { try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch (e) { /* warm up voice list */ } }, []);
  const set = sel ? LSETS.find((s) => s.id === sel) || null : null;
  const mode = rec.mode; const rate = rec.rate;
  const upd = (p: Partial<Rec>) => { const r = { ...load(), ...p }; save(r); setRec(r); };
  const L = Number(lesson);
  const lsets = LSETS.filter((s) => s.l === L);
  const total = set ? set.items.reduce((a, it) => a + it.qs.length, 0) : 0;
  const answered = Object.keys(ans).length;

  const finish = (a: Record<string, number>) => {
    if (!set) return;
    stopListen(); setPlaying(-1); setSt((x) => ({ ...x, run: false, end: true }));
    let s = 0; set.items.forEach((it, i) => it.qs.forEach((q, k) => { if (a[`${i}-${k}`] === q.a) s++; }));
    const r = load(); const prev = r.b[set.id]; const best = !prev || s > prev.s;
    const nb = { ...r.b, [set.id]: best ? { s, n: total, d: day(), m: mode, k: (prev?.k || 0) + 1 } : { ...prev, k: (prev?.k || 0) + 1 } };
    const nr = { ...r, b: nb, tc: r.tc + s, tn: r.tn + total, h: [...r.h, { id: set.id, s, n: total, m: mode, d: day() }].slice(-200) };
    save(nr); setRec(nr); setDone(true); setResult({ s, n: total, best: best && !!prev });
    petEvent("lquiz", { key: set.id, lesson: set.l, score: s, n: total });
    if (s === total) setCeleb((c) => ({ fx: pickFx(), seq: (c?.seq || 0) + 1 }));
  };
  const open = (id: string, m?: "p" | "e") => { stopListen(); if (m) upd({ mode: m }); setSel(id); setAns({}); setDone(false); setResult(null); setCeleb(null); setPlaying(-1); setSt({ idx: -1, pass: 0, wait: 0, run: false, end: false }); setTimeout(() => { const e = document.getElementById("listen-top"); if (e && e.scrollIntoView) e.scrollIntoView({ block: "start" }); }, 30); };
  const back = () => { stopListen(); setSel(null); setPlaying(-1); setSt({ idx: -1, pass: 0, wait: 0, run: false, end: false }); };
  const pick = (i: number, k: number, o: number) => {
    if (done) return; const key = `${i}-${k}`;
    if (mode === "p") { if (ans[key] !== undefined) return; const a = { ...ans, [key]: o }; setAns(a); if (set && set.items[i].qs[k].a === o) setTimeout(() => loveCheer("last"), 60); if (Object.keys(a).length === total) setTimeout(() => finish(a), 400); }
    else setAns({ ...ans, [key]: o });
  };
  const playPractice = async (i: number) => {
    if (!set) return;
    if (playing === i) { stopListen(); setPlaying(-1); return; }
    stopListen(); stopSpeech(); const t = ++tok; duckMusic(true); setPlaying(i); setMsg((m) => (m === "tap" ? "" : m));
    await playItem(set, i, rate, t, false);
    if (t === tok) { duckMusic(false); setPlaying(-1); }
  };
  const runExam = async () => {
    if (!set) return;
    stopListen(); stopSpeech(); const t = ++tok; duckMusic(true); setMsg((m) => (m === "tap" ? "" : m));
    for (let i = 0; i < set.items.length; i++) {
      for (let pass = 1; pass <= 2; pass++) {
        if (t !== tok) return;
        setSt({ idx: i, pass, wait: 0, run: true, end: false });
        if (pass === 1) setTimeout(() => { const e = document.getElementById(`li-${i}`); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
        await playItem(set, i, rate, t, pass === 1);
        if (t !== tok) return;
        if (pass === 1) await sleep(1500);
      }
      for (let w = answerTime(set.items[i]); w > 0; w--) { if (t !== tok) return; setSt({ idx: i, pass: 2, wait: w, run: true, end: false }); await sleep(1000); }
    }
    if (t !== tok) return;
    duckMusic(false); setSt({ idx: -1, pass: 0, wait: 0, run: false, end: true });
    finish(ansRef.current);
  };
  const stopExam = () => { stopListen(); setSt((x) => ({ ...x, run: false })); };

  const controls = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <div role="group" aria-label="mode" style={{ display: "flex", gap: 6 }}>
        <button className="lmode-p" aria-pressed={mode === "p"} disabled={!!set && (st.run || (answered > 0 && !done))} onClick={() => upd({ mode: "p" })} style={{ ...pill(mode === "p"), display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="listen" size={16} active={mode === "p"} /><span>{vi ? "练习 · Luyện tập" : "练习 · Practice"}</span></button>
        <button className="lmode-e" aria-pressed={mode === "e"} disabled={!!set && (st.run || (answered > 0 && !done))} onClick={() => upd({ mode: "e" })} style={{ ...pill(mode === "e"), display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="timer" size={16} active={mode === "e"} /><span>{vi ? "考试 · Thi thử" : "考试 · Exam"}</span></button>
      </div>
      <div role="group" aria-label="speed" style={{ display: "flex", gap: 4, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 700 }}>{vi ? "语速 · Tốc độ" : "语速 · Speed"}</span>
        {[0.75, 1, 1.2].map((r) => <button key={r} className={`lrate-${r}`} aria-pressed={rate === r} disabled={st.run} onClick={() => upd({ rate: r })} style={{ ...pill(rate === r), padding: "6px 10px", fontSize: 13 }}>{r}x</button>)}
      </div>
    </div>
  );
  const note = msg === "novoice" ? (vi ? "Máy này không có giọng đọc tiếng Trung và không tải được file âm thanh. Hãy kiểm tra mạng, hoặc cài giọng «Tiếng Trung (Trung Quốc)» trong Cài đặt → Trợ năng → Nội dung được đọc (iPhone) / Chuyển văn bản thành giọng nói (Android)." : "No Chinese speech voice on this device and the audio files could not load. Check your connection, or install a “Chinese (China)” voice in Settings → Accessibility → Spoken Content (iPhone) / Text-to-speech (Android).")
    : msg === "tts" ? (vi ? "Không tải được file âm thanh, đang dùng giọng đọc của máy (có thể kém tự nhiên hơn)." : "Audio files could not load; using the device's speech voice instead (may sound less natural).")
    : msg === "tap" ? (vi ? "Trình duyệt chặn tự phát âm thanh. Hãy bấm nút phát lần nữa." : "The browser blocked autoplay. Tap play again.") : "";

  if (!set) {
    const all = Object.keys(rec.b).length;
    return (
      <section id="listen-top" className="listen" style={{ display: "flex", flexDirection: "column", gap: 12, fontFamily: `"Nunito", ${ZH_FONT}` }}>
        <div style={{ ...card, background: "var(--hero)" }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: "var(--head)", display: "flex", alignItems: "center", gap: 9 }} lang="zh-Hans"><span className="sec-icon-badge"><NavIcon name="listen" size={18} active /></span><span>听力练习 · {vi ? "Luyện nghe" : "Listening practice"}</span></div>
          <div style={{ fontSize: 13.5, color: "var(--ink-c)", lineHeight: "20px", marginTop: 6 }}>{vi ? "Mỗi bài có 3 đề, mỗi đề 10 câu theo đúng 3 phần của đề nghe HSK 4: đúng/sai, hội thoại ngắn, hội thoại dài/đoạn văn. Nội dung tự soạn, dùng từ mới của bài. «Luyện tập»: nghe lại bao nhiêu lần cũng được. «Thi thử»: mỗi câu phát đúng 2 lần, tự chuyển câu như khi thi thật." : "Each lesson has 3 sets of 10 questions in the three parts of the HSK 4 listening paper: true/false, short dialogues, long dialogues/passages. Original content using the lesson's words. Practice: replay as often as you like. Exam: each item plays exactly twice and moves on automatically, like the real test."}</div>
          <div className="listen-summary" style={{ fontSize: 13, color: "var(--head)", fontWeight: 800, marginTop: 8 }}>{vi ? `Đã làm ${all}/${LSETS.length} đề` : `Done ${all}/${LSETS.length} sets`}{rec.tn ? (vi ? ` · Tỉ lệ đúng ${Math.round((rec.tc / rec.tn) * 100)}%` : ` · Accuracy ${Math.round((rec.tc / rec.tn) * 100)}%`) : ""}</div>
        </div>
        <Select label={vi ? "选择课 · Chọn bài" : "选择课 · Choose a lesson"} options={lessonOpts} value={lesson} onChange={(v: string) => onLesson(v)} />
        {controls}
        {note ? <div className="listen-note" style={{ fontSize: 13, color: "var(--ink-c)", background: "var(--warm)", borderRadius: 14, padding: "8px 12px" }}>{note}</div> : null}
        <div className="listen-sets" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {lsets.map((s) => { const b = rec.b[s.id]; return (
            <div key={s.id} className="listen-set" style={{ ...card, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 44, height: 44, flex: "0 0 auto", borderRadius: 14, background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.n}</div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div lang="zh-Hans" style={{ fontWeight: 800, color: "var(--head)", fontSize: 16, fontFamily: ZH_FONT }}>第{s.n}套 · {s.t[0]}</div>
                  <div style={{ fontSize: 13, color: "var(--muted)" }}>{vi ? `Đề ${s.n}: ${s.t[1]}` : `Set ${s.n}: ${s.t[2]}`}</div>
                </div>
                <div className="listen-best" style={{ textAlign: "right", flex: "0 0 auto" }}>
                  {b ? <><div style={{ fontWeight: 800, fontSize: 18, color: b.s === b.n ? "var(--ok)" : "var(--head)" }}>{b.s === b.n ? " " : b.s >= 8 ? " " : ""}{b.s}/{b.n}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>{vi ? "最佳 · Cao nhất" : "最佳 · Best"}</div></> : <div style={{ fontSize: 12, color: "var(--muted)" }}>{vi ? "未做 · Chưa làm" : "未做 · Not yet"}</div>}
                </div>
              </div>
              <div lang="zh-Hans" style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{s.w.slice(0, 10).map((w) => <span key={w} style={{ fontSize: 12, fontFamily: ZH_FONT, padding: "2px 8px", borderRadius: 9999, background: "rgba(var(--chip),0.8)", color: "var(--head)" }}>{w}</span>)}{s.w.length > 10 ? <span style={{ fontSize: 12, color: "var(--muted)" }}>+{s.w.length - 10}</span> : null}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="listen-open" onClick={() => open(s.id, "p")} style={{ ...pill(true), display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="listen" size={16} active /><span>{vi ? "练习 · Luyện tập" : "练习 · Practice"}</span></button>
                <button className="listen-exam" onClick={() => open(s.id, "e")} style={{ ...pill(false), display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="timer" size={16} /><span>{vi ? "考试 · Thi thử" : "考试 · Exam"}</span></button>
              </div>
            </div>); })}
          {!lsets.length ? <div style={{ ...card, fontSize: 14 }}>{vi ? "Bài này chưa có đề nghe." : "No listening sets for this lesson yet."}</div> : null}
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: "18px" }}>{vi ? "Điểm và kết quả chỉ lưu trên máy này. ≥8/10 được +1 +1, mỗi câu đúng +2 XP (mỗi đề 1 lần/ngày, tính trong giới hạn XP học mỗi ngày)." : "Scores are saved on this device only. ≥8/10 earns +1 +1, +2 XP per correct answer (once per set per day, within the daily study XP cap)."}</div>
      </section>
    );
  }

  let qn = 0;
  const exam = mode === "e";
  return (
    <section id="listen-top" className="listen listen-run" style={{ display: "flex", flexDirection: "column", gap: 12, fontFamily: `"Nunito", ${ZH_FONT}` }}>
      {celeb ? <QuizCelebrate fx={celeb.fx} seq={celeb.seq} vi={vi} onDone={() => setCeleb(null)} /> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button className="listen-back" onClick={back} style={pill(false)}>← {vi ? "返回 · Quay lại" : "返回 · Back"}</button>
        <div style={{ minWidth: 0 }}>
          <div lang="zh-Hans" style={{ fontWeight: 800, color: "var(--head)", fontSize: 17, fontFamily: ZH_FONT }}>第{set.l}课 · 第{set.n}套 · {set.t[0]}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{vi ? `Bài ${set.l} · Đề ${set.n}: ${set.t[1]}` : `Lesson ${set.l} · Set ${set.n}: ${set.t[2]}`}</div>
        </div>
      </div>
      {controls}
      {note ? <div className="listen-note" style={{ fontSize: 13, color: "var(--ink-c)", background: "var(--warm)", borderRadius: 14, padding: "8px 12px" }}>{note}</div> : null}
      {exam && !done ? (
        <div className="listen-exambar" style={{ ...card, padding: "10px 12px", position: "sticky", top: 6, zIndex: 5, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {!st.run ? <button className="listen-start" onClick={runExam} style={{ ...pill(true), display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="play" size={15} active /> {st.idx >= 0 ? (vi ? "从头再来 · Bắt đầu lại" : "从头再来 · Restart") : (vi ? "开始考试 · Bắt đầu" : "开始考试 · Start")}</button> : <button onClick={stopExam} style={pill(false)}>■ {vi ? "停止 · Dừng" : "停止 · Stop"}</button>}
          <div className="listen-status" style={{ fontSize: 13.5, color: "var(--ink-c)", fontWeight: 700 }}>
            {st.run ? (st.wait ? <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="timer" size={15} />{vi ? "Thời gian làm bài" : "Answer time"}: {st.wait}s</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="speaker" size={15} />{vi ? `Câu ${qNo(set, st.idx)} · lần ${st.pass}/2` : `Question ${qNo(set, st.idx)} · play ${st.pass}/2`}</span>) : (vi ? "Mỗi câu phát 2 lần rồi tự chuyển. Nghe xong sẽ tự nộp bài." : "Each item plays twice, then moves on. Submits automatically at the end.")}
          </div>
          <button className="listen-submit" onClick={() => finish(ans)} style={{ ...pill(false), marginLeft: "auto", padding: "6px 12px", fontSize: 13 }}>{vi ? "交卷 · Nộp bài" : "交卷 · Submit"} ({answered}/{total})</button>
        </div>
      ) : null}
      {[1, 2, 3].map((p) => { const items = set.items.map((it, i) => ({ it, i })).filter((x) => x.it.p === p); if (!items.length) return null; const P = PART[p as 1 | 2 | 3]; return (
        <div key={p} className={`listen-part listen-part-${p}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ padding: "4px 2px" }}>
            <div lang="zh-Hans" style={{ fontWeight: 800, color: "var(--head)", fontSize: 16, fontFamily: ZH_FONT }}>{P[0]} · {vi ? P[1].split(" · ")[1] : P[2].split(" · ")[1]}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{P[3]} {vi ? P[4] : P[5]}</div>
          </div>
          {items.map(({ it, i }) => {
            const first = qn + 1; qn += it.qs.length;
            const allAns = it.qs.every((_, k) => ans[`${i}-${k}`] !== undefined);
            const reveal = done || (!exam && allAns);
            const cur = exam && st.run && st.idx === i;
            return (
              <div key={i} id={`li-${i}`} className={`listen-item q-card${reveal ? " revealed" : ""}`} style={{ marginBottom: 0, scrollMarginTop: exam && !done ? 150 : 12, outline: cur ? "3px solid rgba(var(--pr),0.55)" : "none", display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {!exam || done ? <button className="listen-play" aria-label="play" onClick={() => playPractice(i)} style={{ ...pill(playing === i), width: 44, height: 44, padding: 0, flex: "0 0 auto", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><NavIcon name={playing === i ? "pause" : "play"} size={18} active={playing === i} /></button> : <div style={{ width: 44, height: 44, flex: "0 0 auto", borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: cur ? "linear-gradient(135deg,var(--g1),var(--g2))" : "rgba(var(--chip),0.8)", color: cur ? "#fff" : "var(--muted)", fontSize: 18 }}>{cur ? <NavIcon name="speaker" size={18} active /> : <NavIcon name="listen" size={18} />}</div>}
                  <div style={{ fontWeight: 800, color: "var(--head)", fontSize: 14 }}>{it.qs.length > 1 ? `${first}–${first + it.qs.length - 1}` : first}{it.p === 3 ? <span style={{ fontWeight: 600, color: "var(--muted)", marginLeft: 6 }} lang="zh-Hans">{vi ? (it.segs.some((g) => g.sp) ? "对话 · hội thoại" : "短文 · đoạn văn") : (it.segs.some((g) => g.sp) ? "对话 · dialogue" : "短文 · passage")}</span> : null}</div>
                </div>
                {it.qs.map((q, k) => {
                  const key = `${i}-${k}`; const c = ans[key]; const qDone = done || (!exam && c !== undefined);
                  return (
                    <div key={k} className="listen-q" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {it.p === 1 ? <div lang="zh-Hans" style={{ fontSize: 17, fontFamily: ZH_FONT, color: "var(--ink-c)", fontWeight: 700 }}>★ {q.zh}</div> : it.qs.length > 1 ? <div style={{ fontSize: 13, color: "var(--muted)", fontWeight: 800 }}>{first + k}.</div> : null}
                      <div className="q-opts" style={it.p === 1 ? { gridTemplateColumns: "1fr 1fr" } : undefined}>
                        {q.o.map((o, j) => {
                          const right = qDone && j === q.a; const wrong = qDone && c === j && j !== q.a; const chosen = c === j;
                          const stateCls = right ? (chosen ? " q-opt-right" : " q-opt-missed") : wrong ? " q-opt-wrong" : chosen ? " q-opt-sel" : "";
                          const badge = it.p === 1 ? (j === 0 ? "✓" : "✗") : LET[j];
                          const label = it.p === 1 ? (j === 0 ? (vi ? "对 · Đúng" : "对 · True") : (vi ? "错 · Sai" : "错 · False")) : o;
                          return <button key={j} type="button" className={`listen-opt q-opt${stateCls}${right ? " right" : ""}${wrong ? " wrong" : ""}${chosen ? " chosen" : ""}`} onClick={() => pick(i, k, j)} lang="zh-Hans" style={{ cursor: qDone ? "default" : "pointer", fontFamily: ZH_FONT, fontSize: 15.5 }}>
                            <span className="q-badge">{badge}</span>
                            <span className="q-opt-txt">{label}{right ? <span style={{ marginLeft: 5, fontWeight: 800 }}>✓</span> : wrong ? <span style={{ marginLeft: 5, fontWeight: 800 }}>✗</span> : null}</span>
                          </button>;
                        })}
                      </div>
                    </div>
                  );
                })}
                {reveal ? (
                  <div className="listen-tx" style={{ borderRadius: 16, padding: "10px 12px", background: "var(--sf2)", border: "1.5px dashed rgba(var(--bd),0.9)", display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="read" size={14} /> {vi ? "原文 · Lời thoại" : "原文 · Transcript"}</div>
                    {it.segs.map((g, k) => (
                      <div key={k} style={{ display: "flex", gap: 8 }}>
                        {g.sp ? <span lang="zh-Hans" style={{ flex: "0 0 auto", fontSize: 12, fontWeight: 800, color: "#fff", background: g.s === "M" ? "#4f8fe0" : "#e06aa5", borderRadius: 9999, padding: "2px 8px", height: 20, lineHeight: "16px", marginTop: 2 }}>{g.s === "M" ? (vi ? "男 Nam" : "男 M") : (vi ? "女 Nữ" : "女 W")}</span> : null}
                        <div style={{ minWidth: 0 }}>
                          <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 16.5, lineHeight: "25px", color: "var(--ink-c)" }}>{g.zh}</div>
                          <div className="listen-py" style={{ fontSize: 13, lineHeight: "19px", color: "var(--muted)" }}>{g.py}</div>
                          <div className="listen-tr" style={{ fontSize: 13.5, lineHeight: "20px", color: "var(--ink-c)", opacity: 0.88 }}>{vi ? g.vi : g.en}</div>
                        </div>
                      </div>
                    ))}
                    {it.qs.map((q, k) => (
                      <div key={"q" + k} style={{ borderTop: "1px solid var(--track)", paddingTop: 6 }}>
                        <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 15.5, color: "var(--head)", fontWeight: 700 }}>{it.p === 1 ? "★ " : `${first + k}. 问：`}{q.zh} <span style={{ color: "var(--ok)" }}>→ {it.p === 1 ? (q.a === 0 ? "√" : "×") : `${LET[q.a]} ${q.o[q.a]}`}</span></div>
                        <div style={{ fontSize: 13, color: "var(--muted)" }}>{q.py}</div>
                        <div style={{ fontSize: 13.5, color: "var(--ink-c)", opacity: 0.88 }}>{vi ? q.vi : q.en}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>); })}
      {!exam && !done ? <div style={{ fontSize: 13, color: "var(--muted)" }}>{vi ? `Đã trả lời ${answered}/${total}. Mỗi câu chỉ chọn 1 lần; trả lời xong sẽ hiện lời thoại.` : `Answered ${answered}/${total}. One try per question; the transcript appears once you answer.`}</div> : null}
      {done && result ? (
        <div className="listen-result" style={{ ...card, background: "var(--hero)", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--head)", display: "inline-flex", alignItems: "center", gap: 8 }}><NavIcon name={result.s >= 8 ? "trophy" : "star"} size={22} /> {vi ? "得分 · Điểm" : "得分 · Score"}: {result.s} / {result.n}{result.best ? (vi ? " · Kỷ lục mới!" : " · New best!") : ""}</div>
          <div style={{ fontSize: 13.5, color: "var(--ink-c)" }}>{result.s >= 8 ? (vi ? "Giỏi lắm! Tai nghe tiếng Trung của cậu ngày càng tốt." : "Great job! Your listening is getting better and better.") : (vi ? "Mở lời thoại ra đọc, rồi bật 0.75x nghe lại những câu sai nhé." : "Read the transcripts, then replay the missed items at 0.75x.")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="listen-retry" onClick={() => open(set.id)} style={pill(true)}>↻ {vi ? "重做 · Làm lại" : "重做 · Try again"}</button>
            {(() => { const i = LSETS.findIndex((s) => s.id === set.id); const nx = LSETS[i + 1]; return nx ? <button className="listen-next" onClick={() => { if (String(nx.l) !== lesson) onLesson(String(nx.l)); open(nx.id); }} style={pill(false)}>{vi ? `下一套 · Đề tiếp (Bài ${nx.l}-${nx.n})` : `下一套 · Next set (L${nx.l}-${nx.n})`} →</button> : null; })()}
            <button onClick={back} style={pill(false)}>{vi ? "选别的 · Chọn đề khác" : "选别的 · Other sets"}</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
