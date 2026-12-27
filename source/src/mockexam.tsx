import { NavIcon } from "./uiicons";
import React from "react";
import { useState, useEffect, useMemo, useRef, Section, Button, Callout, ZH_FONT } from "./kit";
import { ExamScene } from "./examart";
import { streamChat, hasAi } from "./gemini";
import { QuizCelebrate, pickFx, type FxKind } from "./celebrate";
import { LOVE_ON } from "./love";
import { petEvent } from "./pet";

declare const __EXAM_PV__: boolean | undefined;

type L1Item = { id: number; audio: string; segs: { sp: "F" | "M"; zh: string }[]; q: string; o: string[]; a: number; vi: string };
type L2Block = { id: string; kind: "dialogue" | "passage"; audio: string; segs: { sp: "F" | "M" | "N"; zh: string }[]; qs: { id: number; q: string; o: string[]; a: number; vi: string }[] };
type R1Group = { id: string; bank: { key: string; word: string; py: string; vi: string }[]; qs: { id: number; text: string; a: number; vi: string }[] };
type R2Item = { id: number; passage: string; q: string; o: string[]; a: number; vi: string };
type R3Block = { id: string; title: string; passage: string; qs: { id: number; q: string; o: string[]; a: number; vi: string }[] };
type W1Item = { id: number; scene: string; sceneZh: string; sceneVi: string; word: string; py: string; wordVi: string; models: [string, string]; tipVi: string };
type W2Item = { id: number; promptZh: string; promptVi: string; keywords: string[]; minChars: number; modelZh: string; modelVi: string; rubricVi: string };

export type ExamPaper = {
  id: string; titleZh: string; titleVi: string; titleEn: string;
  descZh: string; descVi: string; descEn: string;
  l1: L1Item[]; l2: L2Block[];
  r1: R1Group[]; r2: R2Item[]; r3: R3Block[];
  w1: W1Item[]; w2: W2Item;
};

type Sec = "L" | "R" | "W";

type Attempt = {
  paperId: string;
  startedAt: number;
  timed: boolean;
  remainSec: number;
  sec: Sec;
  ans: Record<number, number>;
  wAns: Record<number, string>;
  plays: Record<string, number>;
  done: boolean;
  finishedAt?: number;
  wScoreW1?: Record<number, number>;
  wScoreW2?: { content: number; grammar: number; length: number };
  wSource?: "auto" | "self" | "ai";
  aiReview?: { text: string; at: number };
};

type Store = {
  activeId: string | null;
  attempts: Record<string, Attempt>;
};

const STORE_KEY = (typeof __EXAM_PV__ !== "undefined" && __EXAM_PV__) ? "hsk4exam-mock-v1" : "hsk4-mock-v1";
const EXAM_SECS = 80 * 60;
const LETTERS = ["A", "B", "C", "D", "E"];

let curAudio: HTMLAudioElement | null = null;
let curStopCb: (() => void) | null = null;
export function stopExamAudio() {
  if (curAudio) {
    try { curAudio.pause(); } catch { /* */ }
    curAudio = null;
  }
  if (curStopCb) {
    const cb = curStopCb;
    curStopCb = null;
    cb();
  }
}

function examAudioUrl(file: string): string {
  const w = window as unknown as { HSK_EXAM_AUDIO_BASE?: string; HSK_BASE?: string };
  if (typeof w.HSK_EXAM_AUDIO_BASE === "string") return w.HSK_EXAM_AUDIO_BASE + file;
  return (w.HSK_BASE || "") + "audio/exam/" + file;
}

function getPapers(): ExamPaper[] {
  const w = window as unknown as { HSK_EXAM?: ExamPaper[] };
  return Array.isArray(w.HSK_EXAM) ? w.HSK_EXAM : [];
}

function loadStore(): Store {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Store;
      if (p && typeof p === "object" && p.attempts) return p;
    }
  } catch { /* ignore */ }
  return { activeId: null, attempts: {} };
}

function saveStore(st: Store) {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch { /* ignore */ }
}

export function countCjk(s: string): number {
  const m = (s || "").match(/[\u4e00-\u9fff]/g);
  return m ? m.length : 0;
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
}

function autoScoreW1Item(item: W1Item, text: string): number {
  const t = (text || "").trim();
  const cjk = countCjk(t);
  if (cjk === 0) return 0;
  const hasWord = t.includes(item.word);
  if (hasWord && cjk >= 8) return 9;
  if (hasWord && cjk >= 5) return 7;
  if (hasWord) return 5;
  if (cjk >= 6) return 4;
  return 2;
}

function autoScoreW2(item: W2Item, text: string): { content: number; grammar: number; length: number } {
  const t = (text || "").trim();
  const cjk = countCjk(t);
  if (cjk === 0) return { content: 0, grammar: 0, length: 0 };
  const kwUsed = item.keywords.filter((k) => t.includes(k)).length;
  const length = cjk >= item.minChars ? 10 : Math.min(9, Math.round((cjk / item.minChars) * 9));
  const content = Math.min(18, Math.round((Math.min(cjk, item.minChars) / item.minChars) * 10 + Math.min(kwUsed, 4) * 2));
  const grammar = cjk >= 60 ? 15 : cjk >= 30 ? 10 : 5;
  return { content, grammar, length };
}

function computeScores(paper: ExamPaper, att: Attempt) {
  let lRight = 0;
  for (const q of paper.l1) if (att.ans[q.id] === q.a) lRight++;
  for (const b of paper.l2) for (const q of b.qs) if (att.ans[q.id] === q.a) lRight++;
  let rRight = 0;
  for (const g of paper.r1) for (const q of g.qs) if (att.ans[q.id] === q.a) rRight++;
  for (const q of paper.r2) if (att.ans[q.id] === q.a) rRight++;
  for (const b of paper.r3) for (const q of b.qs) if (att.ans[q.id] === q.a) rRight++;

  const lScore = Math.round((lRight / 32) * 100);
  const rScore = Math.round((rRight / 32) * 100);

  let w1Total = 0;
  for (const q of paper.w1) {
    const manual = att.wScoreW1?.[q.id];
    w1Total += typeof manual === "number" ? manual : autoScoreW1Item(q, att.wAns[q.id] || "");
  }
  const w2Obj = att.wScoreW2 || autoScoreW2(paper.w2, att.wAns[paper.w2.id] || "");
  const w2Total = w2Obj.content + w2Obj.grammar + w2Obj.length;
  const wScore = Math.min(100, Math.round(w1Total + w2Total));
  const total = lScore + rScore + wScore;
  return { lRight, rRight, lScore, rScore, w1Total, w2Total, w2Obj, wScore, total, pass: total >= 180 };
}

function countAnswered(paper: ExamPaper, att: Attempt): { l: number; r: number; w: number; total: number } {
  let l = 0, r = 0, w = 0;
  for (let i = 1; i <= 32; i++) if (att.ans[i] !== undefined) l++;
  for (let i = 33; i <= 64; i++) if (att.ans[i] !== undefined) r++;
  for (const q of paper.w1) if ((att.wAns[q.id] || "").trim().length > 0) w++;
  if ((att.wAns[paper.w2.id] || "").trim().length > 0) w++;
  return { l, r, w, total: l + r + w };
}

function AudioClip({ file, plays, onPlay, vi, label }: { file: string; plays: number; onPlay: () => void; vi: boolean; label: string }) {
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const [dur, setDur] = useState(0);
  const [rate, setRate] = useState<1 | 0.85>(1);
  const [err, setErr] = useState(false);
  const aRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (aRef.current && curAudio === aRef.current) stopExamAudio();
    };
  }, []);

  const toggle = () => {
    setErr(false);
    if (playing && aRef.current) {
      aRef.current.pause();
      setPlaying(false);
      return;
    }
    stopExamAudio();
    let el = aRef.current;
    if (!el) {
      el = new Audio(examAudioUrl(file));
      el.preload = "none";
      el.ontimeupdate = () => {
        if (el && el.duration) { setProg(el.currentTime); setDur(el.duration); }
      };
      el.onloadedmetadata = () => { if (el && el.duration) setDur(el.duration); };
      el.onended = () => { setPlaying(false); setProg(0); if (curAudio === el) { curAudio = null; curStopCb = null; } };
      el.onerror = () => { setPlaying(false); setErr(true); };
      aRef.current = el;
    }
    el.playbackRate = rate;
    curAudio = el;
    curStopCb = () => setPlaying(false);
    el.play().then(() => {
      setPlaying(true);
      if (el!.currentTime < 0.5) onPlay();
    }).catch(() => { setPlaying(false); setErr(true); });
  };

  const flipRate = () => {
    const next: 1 | 0.85 = rate === 1 ? 0.85 : 1;
    setRate(next);
    if (aRef.current) aRef.current.playbackRate = next;
  };

  const pct = dur > 0 ? Math.min(100, (prog / dur) * 100) : 0;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 12, background: "var(--sf2)", border: "1px solid var(--bd)", marginBottom: 10 }}>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        style={{
          cursor: "pointer", minHeight: 38, padding: "6px 14px", borderRadius: 999,
          border: "none", fontWeight: 800, fontSize: 13, fontFamily: "inherit",
          color: "#fff", background: playing ? "var(--pri2)" : "linear-gradient(135deg,var(--g1),var(--g2))",
          boxShadow: "0 2px 8px rgba(var(--pr),.24)", flex: "0 0 auto"
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name={playing ? "pause" : "play"} size={14} active />{playing ? (vi ? "暂停 · Tạm dừng" : "Pause") : (vi ? "播放音频 · Nghe" : "Play")}</span>
      </button>
      <div style={{ flex: "1 1 110px", minWidth: 90 }}>
        <div style={{ height: 6, borderRadius: 999, background: "rgba(var(--ink),.12)", overflow: "hidden" }}>
          <div style={{ width: pct + "%", height: "100%", background: "var(--pri)", transition: "width .15s linear" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
          <span>{dur > 0 ? fmtTime(prog) + " / " + fmtTime(dur) : label}</span>
          <span>{vi ? "已听 " + plays + " 次" : "Played " + plays + "×"}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={flipRate}
        style={{
          cursor: "pointer", padding: "5px 9px", borderRadius: 999, fontSize: 11.5, fontWeight: 700,
          border: "1px solid var(--bd)", background: "var(--sf-c)", color: "var(--head)", fontFamily: "inherit"
        }}
      >
        {rate === 1 ? "1.0×" : "0.85×"}
      </button>
      {err ? <span style={{ width: "100%", fontSize: 11.5, color: "var(--t-danger)" }}>{vi ? "音频加载失败，请检查网络后重试 · Lỗi tải âm thanh, vui lòng thử lại." : "Audio load error, please retry."}</span> : null}
    </div>
  );
}

export function MockExamTab({ lang }: { lang: "vi" | "en" }) {
  const vi = lang === "vi";
  const papers = useMemo(() => getPapers(), []);
  const [store, setStore] = useState<Store>(() => loadStore());
  const [timedPick, setTimedPick] = useState(true);
  const [paused, setPaused] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"wrong" | "all">("wrong");
  const [reviewSec, setReviewSec] = useState<"all" | "L" | "R">("all");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState("");
  const [celeb, setCeleb] = useState<{ fx: FxKind; seq: number } | null>(null);

  const activePaper = useMemo(() => papers.find((p) => p.id === store.activeId) || null, [papers, store.activeId]);
  const attempt = activePaper ? store.attempts[activePaper.id] || null : null;

  const persist = (next: Store) => {
    setStore(next);
    saveStore(next);
  };

  const updateAttempt = (paperId: string, fn: (a: Attempt) => Attempt) => {
    setStore((prev) => {
      const cur = prev.attempts[paperId];
      if (!cur) return prev;
      const next: Store = { ...prev, attempts: { ...prev.attempts, [paperId]: fn(cur) } };
      saveStore(next);
      return next;
    });
  };

  useEffect(() => {
    if (!activePaper || !attempt || attempt.done || !attempt.timed || paused) return;
    const id = window.setInterval(() => {
      setStore((prev) => {
        const cur = prev.attempts[activePaper.id];
        if (!cur || cur.done || !cur.timed) return prev;
        const rem = Math.max(0, cur.remainSec - 1);
        const upd: Attempt = rem === 0 ? { ...cur, remainSec: 0, done: true, finishedAt: Date.now(), wSource: cur.wSource || "auto" } : { ...cur, remainSec: rem };
        const next: Store = { ...prev, attempts: { ...prev.attempts, [activePaper.id]: upd } };
        if (rem === 0 || rem % 10 === 0) saveStore(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePaper?.id, attempt?.done, attempt?.timed, paused]);

  useEffect(() => () => stopExamAudio(), []);

  if (!papers.length) {
    return (
      <Section icon="mock" heading={vi ? "HSK 4 全真模拟考 · Thi thử HSK 4" : "HSK 4 Mock Exam"}>
        <Callout tone="warning" lead={vi ? "题库未加载 · Chưa tải được đề thi" : "Exam data not loaded"}>
          {vi ? "请刷新页面重试。· Vui lòng tải lại trang." : "Please refresh the page."}
        </Callout>
      </Section>
    );
  }

  const startPaper = (p: ExamPaper, resume: boolean) => {
    stopExamAudio();
    setConfirmSubmit(false);
    setShowMap(false);
    setPaused(false);
    setAiErr("");
    const existing = store.attempts[p.id];
    if (resume && existing) {
      persist({ ...store, activeId: p.id });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const fresh: Attempt = {
      paperId: p.id,
      startedAt: Date.now(),
      timed: timedPick,
      remainSec: EXAM_SECS,
      sec: "L",
      ans: {},
      wAns: {},
      plays: {},
      done: false,
      wSource: "auto",
    };
    persist({ activeId: p.id, attempts: { ...store.attempts, [p.id]: fresh } });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToLobby = () => {
    stopExamAudio();
    setConfirmSubmit(false);
    setShowMap(false);
    persist({ ...store, activeId: null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitExam = () => {
    if (!activePaper || !attempt) return;
    stopExamAudio();
    setConfirmSubmit(false);
    setShowMap(false);
    const doneAtt: Attempt = { ...attempt, done: true, finishedAt: Date.now(), wSource: attempt.wSource || "auto" };
    const next: Store = { ...store, attempts: { ...store.attempts, [activePaper.id]: doneAtt } };
    persist(next);
    const sc = computeScores(activePaper, doneAtt);
    setReviewFilter(sc.lRight + sc.rRight < 64 ? "wrong" : "all");
    if (sc.pass) {
      setCeleb({ fx: pickFx(), seq: Date.now() });
    }
    try {
      petEvent("rtest", { score: Math.min(30, Math.round((sc.lRight + sc.rRight) / 2)), n: 30 });
    } catch { /* ignore */ }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const runAiWritingReview = async () => {
    if (!activePaper || !attempt || aiBusy) return;
    setAiErr("");
    if (!hasAi()) {
      setAiErr(vi ? "当前环境未配置 AI 密钥，请使用下方评分标准自评。· Chưa có khóa AI, hãy tự chấm theo thang điểm bên dưới." : "AI key not configured; please use the self-check rubric below.");
      return;
    }
    setAiBusy(true);
    try {
      const w1Lines = activePaper.w1.map((q) =>
        "Q" + q.id + " [词:" + q.word + " | 图:" + q.sceneZh + "] 学生答: " + (attempt.wAns[q.id] || "(未作答)").trim()
      ).join("\n");
      const w2Text = (attempt.wAns[activePaper.w2.id] || "(未作答)").trim();
      const sys = [
        "你是专业的 HSK 4 中文写作批改老师，面向成年越南学习者。",
        "请一次批改全部 6 道写作题（Q65–Q69 每题 0-10 分，Q70 短文 0-50 分，共 100 分）。",
        "第一行必须严格输出 JSON 分数，格式：SCORES:{\"65\":8,\"66\":7,\"67\":9,\"68\":8,\"69\":8,\"content\":16,\"grammar\":15,\"length\":9}",
        "其中 content(0-20)、grammar(0-20)、length(0-10) 合计为 Q70 得分。",
        "空行后用简洁的越南语+中文逐题点评：指出错字或语病并给出一句更自然的改写，总字数控制在 350 字以内，鼓励为主。",
      ].join("\n");
      const prompt = "以下是学生的 HSK 4 模拟考写作答卷：\n" + w1Lines + "\n\nQ70 [题目:" + activePaper.w2.promptZh + "]\n学生答(" + countCjk(w2Text) + "字): " + w2Text;
      const res = await streamChat(sys, [{ role: "user", text: prompt }], () => {}, undefined, { maxOutputTokens: 900, totalMs: 35000 });
      const raw = res.text.trim();
      let parsedW1: Record<number, number> | undefined;
      let parsedW2: { content: number; grammar: number; length: number } | undefined;
      const m = raw.match(/SCORES:\s*(\{[^\n}]+\})/);
      let display = raw;
      if (m) {
        try {
          const obj = JSON.parse(m[1]) as Record<string, number>;
          parsedW1 = {};
          for (const q of activePaper.w1) {
            const v = Number(obj[String(q.id)]);
            if (!Number.isNaN(v)) parsedW1[q.id] = Math.max(0, Math.min(10, Math.round(v)));
          }
          const c = Number(obj.content), g = Number(obj.grammar), l = Number(obj.length);
          if (!Number.isNaN(c) && !Number.isNaN(g) && !Number.isNaN(l)) {
            parsedW2 = {
              content: Math.max(0, Math.min(20, Math.round(c))),
              grammar: Math.max(0, Math.min(20, Math.round(g))),
              length: Math.max(0, Math.min(10, Math.round(l))),
            };
          }
        } catch { /* keep auto scores */ }
        display = raw.replace(m[0], "").trim();
      }
      updateAttempt(activePaper.id, (cur) => ({
        ...cur,
        wScoreW1: parsedW1 ? { ...(cur.wScoreW1 || {}), ...parsedW1 } : cur.wScoreW1,
        wScoreW2: parsedW2 || cur.wScoreW2,
        wSource: "ai",
        aiReview: { text: display || raw, at: Date.now() },
      }));
    } catch {
      setAiErr(vi ? "AI 批改暂时忙碌或额度受限，请先用下方评分标准自评。· AI đang bận hoặc hết lượt miễn phí, bạn hãy tự chấm theo thang điểm bên dưới nhé." : "AI review unavailable right now; please use the self-check rubric below.");
    } finally {
      setAiBusy(false);
    }
  };

  // ==================== 1. LOBBY VIEW ====================
  if (!activePaper || !attempt) {
    return (
      <Section
        icon="mock" heading={vi ? "HSK 4 全真模拟考 · Thi thử HSK 4 (Chuẩn 3.0)" : "HSK 4 Full Mock Exam (3.0 Format)"}
        caption={vi
          ? "按照官网 HSK 3.0 四级题型编制：听力 32 题 + 阅读 32 题 + 写作 6 题 = 70 题，80 分钟，满分 300 分（180 分合格）。作答进度自动保存，刷新不丢失。"
          : "Follows the HSK 3.0 Level 4 format: 32 Listening + 32 Reading + 6 Writing = 70 items, 80 min, 300 pts max (180 to pass). Progress auto-saves."}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 8, marginBottom: 14 }}>
          {[
            { icon: <NavIcon name="listen" size={22} />, zh: "听力 · Nghe", sub: vi ? "32 题 · 约 20 分钟" : "32 Qs · ~20 min" },
            { icon: <NavIcon name="read" size={22} />, zh: "阅读 · Đọc", sub: vi ? "32 题 · 30 分钟" : "32 Qs · 30 min" },
            { icon: <NavIcon name="write" size={22} />, zh: "写作 · Viết", sub: vi ? "6 题 · 25 分钟" : "6 Qs · 25 min" },
            { icon: <NavIcon name="trophy" size={22} />, zh: "满分 / 合格", sub: vi ? "300 分 · 180 分过关" : "300 pts · Pass 180" },
          ].map((c) => (
            <div key={c.zh} style={{ padding: "10px 12px", borderRadius: 14, background: "var(--sf-c)", border: "1.5px solid var(--bd)", textAlign: "center" }}>
              <div style={{ fontSize: 20 }}>{c.icon}</div>
              <div style={{ fontWeight: 800, fontSize: 13, color: "var(--head)", marginTop: 2 }}>{c.zh}</div>
              <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{c.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ padding: "12px 14px", borderRadius: 14, background: "var(--sf2)", border: "1.5px solid var(--bd)", marginBottom: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 13.5, color: "var(--head)", marginBottom: 8 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="timer" size={17} /> {vi ? "选择计时模式 · Chọn chế độ thời gian" : "Timer mode"}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button
              type="button"
              onClick={() => setTimedPick(true)}
              aria-pressed={timedPick}
              style={{
                cursor: "pointer", padding: "8px 14px", borderRadius: 999, fontFamily: "inherit", fontWeight: 800, fontSize: 13,
                border: timedPick ? "none" : "1.5px solid var(--bd)",
                background: timedPick ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)",
                color: timedPick ? "#fff" : "var(--head)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="timer" size={15} /> {vi ? "计时模式（80分钟）· Bấm giờ 80 phút" : "Timed (80 min)"}</span>
            </button>
            <button
              type="button"
              onClick={() => setTimedPick(false)}
              aria-pressed={!timedPick}
              style={{
                cursor: "pointer", padding: "8px 14px", borderRadius: 999, fontFamily: "inherit", fontWeight: 800, fontSize: 13,
                border: !timedPick ? "none" : "1.5px solid var(--bd)",
                background: !timedPick ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)",
                color: !timedPick ? "#fff" : "var(--head)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="leaf" size={16} active={!timedPick} /> {vi ? "自由练习（不限时）· Tự do không giới hạn" : "Untimed practice"}</span>
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {papers.map((p, idx) => {
            const att = store.attempts[p.id];
            const prog = att ? countAnswered(p, att) : null;
            const sc = att && att.done ? computeScores(p, att) : null;
            return (
              <div key={p.id} style={{ padding: "16px", borderRadius: 18, background: "var(--sf-c)", border: "1.5px solid var(--bd)", boxShadow: "0 4px 16px rgba(var(--pr),.08)" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div style={{ fontWeight: 800, fontSize: 16, color: "var(--head)" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><NavIcon name={idx === 0 ? "bookBlue" : "bookAmber"} size={20} /> {p.titleZh}</span>
                  </div>
                  {sc ? (
                    <span style={{
                      padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800,
                      background: sc.pass ? "rgba(34,197,94,.14)" : "rgba(245,158,11,.16)",
                      color: sc.pass ? "var(--t-successD)" : "var(--t-warningD)"
                    }}>
                      {sc.total}/300 · {sc.pass ? (vi ? "通过 · ĐẠT" : "PASS") : (vi ? "未达标 · CHƯA ĐẠT" : "KEEP GOING")}
                    </span>
                  ) : prog && prog.total > 0 ? (
                    <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800, background: "rgba(var(--pr),.12)", color: "var(--pri2)" }}>
                      {vi ? "进行中 " + prog.total + "/70 · Đang làm" : "In progress " + prog.total + "/70"}
                    </span>
                  ) : (
                    <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: "var(--sf2)", color: "var(--muted)" }}>
                      {vi ? "全新试卷 · Mới" : "New"}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--pri2)", marginTop: 3 }}>
                  {vi ? p.titleVi : p.titleEn}
                </div>
                <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: "19px", marginTop: 6 }}>
                  {vi ? p.descVi : p.descEn}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  {att && !att.done ? (
                    <>
                      <Button label={vi ? "继续作答 (" + prog!.total + "/70) · Tiếp tục" : "Resume (" + prog!.total + "/70)"} variant="primary" onClick={() => startPaper(p, true)} />
                      <Button label={vi ? "重新开始 · Làm lại từ đầu" : "Restart"} onClick={() => startPaper(p, false)} />
                    </>
                  ) : att && att.done ? (
                    <>
                      <Button label={vi ? "查看成绩与解析 · Xem điểm & giải thích" : "View results & review"} variant="primary" onClick={() => startPaper(p, true)} />
                      <Button label={vi ? "再考一次 · Thi lại" : "Retake"} onClick={() => startPaper(p, false)} />
                    </>
                  ) : (
                    <Button label={vi ? "开始模拟考 · Bắt đầu thi thử" : "Start Mock Exam"} variant="primary" onClick={() => startPaper(p, false)} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    );
  }

  // ==================== 2. RESULTS & REVIEW VIEW ====================
  if (attempt.done) {
    const sc = computeScores(activePaper, attempt);
    const isLove = LOVE_ON();

    type ObjReview = { id: number; sec: "L" | "R"; partLabel: string; stem: string; audio?: string; transcript?: { sp: string; zh: string }[]; q: string; opts: string[]; a: number; chosen?: number; vi: string };
    const allObj: ObjReview[] = [];
    for (const q of activePaper.l1) {
      allObj.push({ id: q.id, sec: "L", partLabel: vi ? "听力一 · Nghe P1" : "Listening P1", stem: "", audio: q.audio, transcript: q.segs, q: q.q, opts: q.o, a: q.a, chosen: attempt.ans[q.id], vi: q.vi });
    }
    for (const b of activePaper.l2) {
      for (const q of b.qs) {
        allObj.push({ id: q.id, sec: "L", partLabel: vi ? "听力二 · Nghe P2" : "Listening P2", stem: "", audio: b.audio, transcript: b.segs, q: q.q, opts: q.o, a: q.a, chosen: attempt.ans[q.id], vi: q.vi });
      }
    }
    for (const g of activePaper.r1) {
      const bankLabels = g.bank.map((x) => x.key + ". " + x.word + " (" + x.vi + ")");
      for (const q of g.qs) {
        allObj.push({ id: q.id, sec: "R", partLabel: vi ? "阅读一 · Đọc P1" : "Reading P1", stem: q.text, q: vi ? "选择最恰当的词语 · Chọn từ phù hợp nhất" : "Choose the best word", opts: bankLabels, a: q.a, chosen: attempt.ans[q.id], vi: q.vi });
      }
    }
    for (const q of activePaper.r2) {
      allObj.push({ id: q.id, sec: "R", partLabel: vi ? "阅读二 · Đọc P2" : "Reading P2", stem: q.passage, q: q.q, opts: q.o, a: q.a, chosen: attempt.ans[q.id], vi: q.vi });
    }
    for (const b of activePaper.r3) {
      for (const q of b.qs) {
        allObj.push({ id: q.id, sec: "R", partLabel: vi ? "阅读三 · Đọc P3 (" + b.title + ")" : "Reading P3 (" + b.title + ")", stem: b.passage, q: q.q, opts: q.o, a: q.a, chosen: attempt.ans[q.id], vi: q.vi });
      }
    }

    const wrongCount = allObj.filter((x) => x.chosen !== x.a).length;
    const shownObj = allObj.filter((x) => {
      if (reviewSec !== "all" && x.sec !== reviewSec) return false;
      if (reviewFilter === "wrong" && x.chosen === x.a) return false;
      return true;
    });

    const setW1Self = (qid: number, pts: number) => {
      updateAttempt(activePaper.id, (cur) => ({
        ...cur,
        wScoreW1: { ...(cur.wScoreW1 || {}), [qid]: pts },
        wSource: cur.wSource === "ai" ? "ai" : "self",
      }));
    };

    const setW2Self = (field: "content" | "grammar" | "length", pts: number) => {
      updateAttempt(activePaper.id, (cur) => {
        const base = cur.wScoreW2 || autoScoreW2(activePaper.w2, cur.wAns[activePaper.w2.id] || "");
        return { ...cur, wScoreW2: { ...base, [field]: pts }, wSource: cur.wSource === "ai" ? "ai" : "self" };
      });
    };

    return (
      <Section icon="chart" heading={vi ? "成绩单 · Kết quả — " + activePaper.titleZh : "Score Report — " + activePaper.titleEn}>
        {celeb ? <QuizCelebrate fx={celeb.fx} seq={celeb.seq} vi={vi} onDone={() => setCeleb(null)} /> : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <Button label={vi ? "← 返回试卷列表 · Danh sách đề" : "← Back to papers"} onClick={backToLobby} />
          <Button label={vi ? "再考一次 · Thi lại đề này" : "Retake paper"} onClick={() => startPaper(activePaper, false)} />
        </div>

        <div style={{
          padding: "20px 16px", borderRadius: 20, marginBottom: 16,
          background: sc.pass ? "linear-gradient(135deg, rgba(34,197,94,.14), rgba(var(--pr),.12))" : "linear-gradient(135deg, rgba(245,158,11,.14), rgba(var(--pr),.10))",
          border: "2px solid " + (sc.pass ? "rgba(34,197,94,.45)" : "rgba(245,158,11,.45)"),
          textAlign: "center",
        }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: sc.pass ? "var(--t-successD)" : "var(--t-warningD)" }}>
            {sc.pass
              ? (vi ? "恭喜通过 HSK 4 合格线！· Chúc mừng bạn ĐẠT chuẩn HSK 4!" : "Congratulations — PASSED HSK 4!")
              : (vi ? "尚未达到 180 分合格线，查看错题继续加油！· Chưa đạt 180 điểm, xem lại câu sai nhé!" : "Below 180 passing mark — review mistakes and try again!")}
          </div>
          {sc.pass && isLove ? (
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--pri2)", marginTop: 4 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="heart" size={15} /> 宝贝太棒啦！我为你感到骄傲 · Em yêu giỏi quá! Anh rất tự hào về em!</span>
            </div>
          ) : null}
          <div style={{ fontSize: 44, fontWeight: 900, color: "var(--head)", lineHeight: "52px", marginTop: 6 }}>
            {sc.total} <span style={{ fontSize: 18, fontWeight: 700, color: "var(--muted)" }}>/ 300</span>
          </div>
          <div style={{ position: "relative", height: 10, borderRadius: 999, background: "rgba(var(--ink),.12)", margin: "12px auto 6px", maxWidth: 360, overflow: "hidden" }}>
            <div style={{ width: Math.min(100, (sc.total / 300) * 100) + "%", height: "100%", borderRadius: 999, background: sc.pass ? "#22c55e" : "#f59e0b" }} />
            <div title="180" style={{ position: "absolute", left: "60%", top: 0, bottom: 0, width: 2.5, background: "var(--head)" }} />
          </div>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
            {vi ? "合格线：180 / 300（60%）· Mức đạt: 180 / 300" : "Passing mark: 180 / 300 (60%)"}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginTop: 14 }}>
            {[
              { title: vi ? "听力 · Nghe" : "Listening", score: sc.lScore, sub: sc.lRight + "/32" },
              { title: vi ? "阅读 · Đọc" : "Reading", score: sc.rScore, sub: sc.rRight + "/32" },
              {
                title: vi ? "写作 · Viết" : "Writing",
                score: sc.wScore,
                sub: attempt.wSource === "ai" ? (vi ? "AI 批改" : "AI graded") : attempt.wSource === "self" ? (vi ? "自评 · Tự chấm" : "Self-checked") : (vi ? "自动初评 · Ước tính" : "Auto-est."),
              },
            ].map((b) => (
              <div key={b.title} style={{ padding: "10px 6px", borderRadius: 14, background: "var(--sf-c)", border: "1px solid var(--bd)" }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "var(--head)" }}>{b.title}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "var(--pri2)", marginTop: 2 }}>{b.score}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>/ 100 · {b.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 16, background: "var(--sf-c)", border: "1.5px solid var(--bd)", marginBottom: 18 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: "var(--head)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="write" size={17} /> {vi ? "写作复盘与评分 · Chấm & xem đáp án phần Viết" : "Writing Review & Rubric"}</span> ({sc.wScore}/100)
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                {vi ? "可对照参考范文与评分标准点击自评，或点击右侧按钮让 AI 一次性批改全部 6 题（仅用 1 次免费额度）。" : "Self-check against the rubric and model answers, or use optional 1-click AI review (1 API call)."}
              </div>
            </div>
            <Button
              label={aiBusy ? (vi ? "AI 批改中… · Đang chấm…" : "Grading…") : attempt.aiReview ? (vi ? "重新 AI 批改 · Chấm AI lại" : "Re-run AI Review") : (vi ? "AI 批改写作 (1次额度) · AI chấm phần Viết" : "Optional AI Review")}
              variant="primary"
              disabled={aiBusy}
              onClick={runAiWritingReview}
            />
          </div>

          {aiErr ? <Callout tone="warning">{aiErr}</Callout> : null}
          {attempt.aiReview ? (
            <div style={{ padding: "12px 14px", borderRadius: 12, background: "var(--sf2)", border: "1.5px solid rgba(var(--pr),.3)", marginBottom: 12, whiteSpace: "pre-wrap", fontSize: 13.5, lineHeight: "21px", color: "var(--ink-c)" }}>
              <div style={{ fontWeight: 800, color: "var(--pri2)", marginBottom: 4 }}>{vi ? "AI 老师写作点评 · Nhận xét từ giáo viên AI" : "AI Writing Feedback"}</div>
              {attempt.aiReview.text}
            </div>
          ) : null}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {activePaper.w1.map((q) => {
              const userText = (attempt.wAns[q.id] || "").trim();
              const curPts = typeof attempt.wScoreW1?.[q.id] === "number" ? attempt.wScoreW1[q.id] : autoScoreW1Item(q, userText);
              const usedWord = userText.includes(q.word);
              return (
                <div key={q.id} style={{ padding: "12px", borderRadius: 12, background: "var(--sf2)", border: "1px solid var(--bd)" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                    <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--head)" }}>
                      Q{q.id} · {q.word} ({q.py}) — {q.wordVi}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: usedWord ? "var(--t-successD)" : "var(--t-warningD)" }}>
                      {usedWord ? "✓ 已用目标词 · Đã dùng từ" : "⚠ 未含目标词 · Chưa có từ"} · {curPts}/10
                    </span>
                  </div>
                  <div style={{ fontSize: 13.5, fontFamily: ZH_FONT, color: "var(--ink-c)", marginTop: 6, padding: "6px 10px", borderRadius: 8, background: "var(--sf-c)" }}>
                    <strong>{vi ? "你的句子 · Câu của bạn：" : "Your answer: "}</strong>{userText || (vi ? "（未作答 · Chưa trả lời）" : "(Empty)")}
                  </div>
                  <div style={{ fontSize: 13, fontFamily: ZH_FONT, color: "var(--t-successD)", marginTop: 6 }}>
                    <strong>{vi ? "参考例句 · Câu mẫu：" : "Model: "}</strong>{q.models[0]} / {q.models[1]}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>{q.tipVi}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8 }}>
                    <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{vi ? "自评打分 · Tự chấm:" : "Self-score:"}</span>
                    {[0, 5, 8, 10].map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => setW1Self(q.id, pts)}
                        style={{
                          cursor: "pointer", padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800, fontFamily: "inherit",
                          border: curPts === pts ? "none" : "1px solid var(--bd)",
                          background: curPts === pts ? "var(--pri)" : "var(--sf-c)",
                          color: curPts === pts ? "#fff" : "var(--head)"
                        }}
                      >
                        {pts} {vi ? "分" : "pts"}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <div style={{ padding: "12px", borderRadius: 12, background: "var(--sf2)", border: "1px solid var(--bd)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 14, color: "var(--head)" }}>Q70 · {vi ? "短文写作（≥80字）· Đoạn văn ngắn" : "Short Essay (≥80 chars)"}</span>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: "var(--pri2)" }}>
                  {countCjk(attempt.wAns[70] || "")} / {activePaper.w2.minChars} 字 · {sc.w2Total}/50
                </span>
              </div>
              <div style={{ fontSize: 13.5, fontFamily: ZH_FONT, color: "var(--ink-c)", marginTop: 6, padding: "8px 10px", borderRadius: 8, background: "var(--sf-c)", whiteSpace: "pre-wrap", lineHeight: "22px" }}>
                {(attempt.wAns[70] || "").trim() || (vi ? "（未作答 · Chưa viết bài）" : "(Empty)")}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}>{activePaper.w2.rubricVi}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                {([
                  { key: "content" as const, label: vi ? "内容完整 · Nội dung (/20)" : "Content (/20)", opts: [0, 8, 14, 18, 20] },
                  { key: "grammar" as const, label: vi ? "语法用词 · Ngữ pháp (/20)" : "Grammar (/20)", opts: [0, 8, 14, 18, 20] },
                  { key: "length" as const, label: vi ? "篇幅连贯 · Độ dài & mạch lạc (/10)" : "Length & Flow (/10)", opts: [0, 4, 7, 10] },
                ]).map((dim) => (
                  <div key={dim.key} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--head)", minWidth: 165 }}>{dim.label}:</span>
                    {dim.opts.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setW2Self(dim.key, v)}
                        style={{
                          cursor: "pointer", padding: "3px 9px", borderRadius: 999, fontSize: 12, fontWeight: 800, fontFamily: "inherit",
                          border: sc.w2Obj[dim.key] === v ? "none" : "1px solid var(--bd)",
                          background: sc.w2Obj[dim.key] === v ? "var(--pri)" : "var(--sf-c)",
                          color: sc.w2Obj[dim.key] === v ? "#fff" : "var(--head)"
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <details style={{ marginTop: 10 }}>
                <summary style={{ cursor: "pointer", fontWeight: 800, fontSize: 13, color: "var(--pri2)" }}>
                  {vi ? "查看高分范文与越语翻译 · Xem bài văn mẫu & dịch tiếng Việt" : "View model essay"}
                </summary>
                <div style={{ marginTop: 8, padding: "10px 12px", borderRadius: 10, background: "var(--sf-c)", fontFamily: ZH_FONT, fontSize: 13.5, lineHeight: "22px", color: "var(--ink-c)" }}>
                  {activePaper.w2.modelZh}
                  <div style={{ marginTop: 8, fontSize: 12.5, color: "var(--muted)", fontFamily: "inherit", lineHeight: "19px" }}>{activePaper.w2.modelVi}</div>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 12, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: "var(--head)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="search" size={16} /> {vi ? "听力与阅读逐题解析 · Xem lại câu hỏi (错 " + wrongCount + " 题)" : "Objective Review (" + wrongCount + " wrong)"}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button type="button" onClick={() => setReviewFilter("wrong")} style={{ cursor: "pointer", padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 800, fontFamily: "inherit", border: reviewFilter === "wrong" ? "none" : "1px solid var(--bd)", background: reviewFilter === "wrong" ? "var(--pri)" : "var(--sf-c)", color: reviewFilter === "wrong" ? "#fff" : "var(--head)" }}>
              {vi ? "只看错题 (" + wrongCount + ") · Chỉ câu sai" : "Wrong only (" + wrongCount + ")"}
            </button>
            <button type="button" onClick={() => setReviewFilter("all")} style={{ cursor: "pointer", padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 800, fontFamily: "inherit", border: reviewFilter === "all" ? "none" : "1px solid var(--bd)", background: reviewFilter === "all" ? "var(--pri)" : "var(--sf-c)", color: reviewFilter === "all" ? "#fff" : "var(--head)" }}>
              {vi ? "全部 64 题 · Tất cả" : "All 64"}
            </button>
            {(["all", "L", "R"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setReviewSec(k)} style={{ cursor: "pointer", padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, fontFamily: "inherit", border: reviewSec === k ? "none" : "1px solid var(--bd)", background: reviewSec === k ? "var(--head)" : "var(--sf-c)", color: reviewSec === k ? "#fff" : "var(--muted)" }}>
                {k === "all" ? (vi ? "全部" : "All") : k === "L" ? (vi ? "听力" : "L") : (vi ? "阅读" : "R")}
              </button>
            ))}
          </div>
        </div>

        {shownObj.length === 0 ? (
          <Callout tone="success" lead={vi ? "全对啦！· Xuất sắc, không sai câu nào!" : "Perfect score in this filter!"}>
            {vi ? "你可以切换到「全部 64 题」回顾每道题的越语解析。" : "Switch to All 64 to review every explanation."}
          </Callout>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {shownObj.map((it) => {
              const ok = it.chosen === it.a;
              return (
                <div key={it.id} style={{ padding: "12px 14px", borderRadius: 14, background: "var(--sf-c)", border: "1.5px solid " + (ok ? "rgba(34,197,94,.4)" : "rgba(239,68,68,.38)") }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--muted)" }}>Q{it.id} · {it.partLabel}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: ok ? "var(--t-successD)" : "var(--t-dangerD)" }}>
                      {ok ? "✓ 正确 · Đúng" : it.chosen === undefined ? "— 未作答 · Bỏ trống" : "✕ 你选 " + LETTERS[it.chosen] + " · 正确 " + LETTERS[it.a]}
                    </span>
                  </div>
                  {it.audio ? (
                    <AudioClip file={it.audio} plays={attempt.plays[it.audio] || 0} onPlay={() => updateAttempt(activePaper.id, (c) => ({ ...c, plays: { ...c.plays, [it.audio!]: (c.plays[it.audio!] || 0) + 1 } }))} vi={vi} label={"Q" + it.id + " 音频"} />
                  ) : null}
                  {it.transcript ? (
                    <div style={{ fontSize: 12.5, fontFamily: ZH_FONT, color: "var(--muted)", background: "var(--sf2)", padding: "8px 10px", borderRadius: 10, marginBottom: 8, lineHeight: "19px" }}>
                      {it.transcript.map((s, idx) => (
                        <div key={idx}>{s.sp === "F" ? "女：" : s.sp === "M" ? "男：" : ""}{s.zh}</div>
                      ))}
                    </div>
                  ) : null}
                  {it.stem ? (
                    <div style={{ fontSize: 13.5, fontFamily: ZH_FONT, color: "var(--ink-c)", background: "var(--sf2)", padding: "8px 10px", borderRadius: 10, marginBottom: 8, lineHeight: "21px", whiteSpace: "pre-wrap" }}>
                      {it.stem}
                    </div>
                  ) : null}
                  <div style={{ fontWeight: 800, fontSize: 14, fontFamily: ZH_FONT, color: "var(--head)", marginBottom: 6 }}>{it.q}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 4, marginBottom: 8 }}>
                    {it.opts.map((opt, k) => {
                      const isAns = k === it.a;
                      const isUserWrong = k === it.chosen && k !== it.a;
                      return (
                        <div key={k} style={{
                          padding: "6px 10px", borderRadius: 8, fontSize: 13, fontFamily: ZH_FONT,
                          background: isAns ? "rgba(34,197,94,.14)" : isUserWrong ? "rgba(239,68,68,.12)" : "var(--sf2)",
                          color: isAns ? "var(--t-successD)" : isUserWrong ? "var(--t-dangerD)" : "var(--ink-c)",
                          fontWeight: isAns || isUserWrong ? 800 : 500,
                        }}>
                          {it.opts.length === 5 ? opt : LETTERS[k] + ". " + opt} {isAns ? "✓" : isUserWrong ? "✕" : ""}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: "19px", color: "var(--ink-c)", padding: "7px 10px", borderRadius: 8, background: "rgba(var(--pr),.07)" }}>
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><NavIcon name="bulb" size={15} /> Giải thích: </strong>{it.vi}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>
    );
  }

  // ==================== 3. ACTIVE EXAM VIEW ====================
  const prog = countAnswered(activePaper, attempt);
  const pickAns = (qid: number, idx: number) => {
    updateAttempt(activePaper.id, (cur) => ({ ...cur, ans: { ...cur.ans, [qid]: idx } }));
  };
  const setWriting = (qid: number, val: string) => {
    updateAttempt(activePaper.id, (cur) => ({ ...cur, wAns: { ...cur.wAns, [qid]: val } }));
  };
  const setSec = (s: Sec) => {
    if (s !== "L") stopExamAudio();
    updateAttempt(activePaper.id, (cur) => ({ ...cur, sec: s }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const incPlay = (file: string) => {
    updateAttempt(activePaper.id, (cur) => ({ ...cur, plays: { ...cur.plays, [file]: (cur.plays[file] || 0) + 1 } }));
  };

  const jumpTo = (qid: number) => {
    const targetSec: Sec = qid <= 32 ? "L" : qid <= 64 ? "R" : "W";
    if (attempt.sec !== targetSec) {
      if (targetSec !== "L") stopExamAudio();
      updateAttempt(activePaper.id, (cur) => ({ ...cur, sec: targetSec }));
    }
    setShowMap(false);
    window.setTimeout(() => {
      const el = document.getElementById("mock-q-" + qid);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const optBtn = (selected: boolean): React.CSSProperties => ({
    cursor: "pointer", width: "100%", textAlign: "left", padding: "10px 12px", minHeight: 44,
    borderRadius: 12, fontFamily: ZH_FONT, fontSize: 14, lineHeight: "20px", fontWeight: selected ? 800 : 500,
    border: selected ? "2px solid var(--pri)" : "1.5px solid var(--bd)",
    background: selected ? "rgba(var(--pr),.13)" : "var(--sf2)",
    color: selected ? "var(--head)" : "var(--ink-c)",
    display: "flex", alignItems: "center", gap: 8,
  });

  const lowTime = attempt.timed && attempt.remainSec <= 300;

  return (
    <Section heading={activePaper.titleZh} caption={vi ? activePaper.titleVi : activePaper.titleEn}>
      <div style={{
        position: "sticky", top: 6, zIndex: 30, padding: "10px 12px", borderRadius: 16,
        background: "var(--sf-c)", border: "1.5px solid var(--bd)", boxShadow: "0 6px 20px rgba(0,0,0,.09)",
        marginBottom: 14
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button type="button" onClick={backToLobby} style={{ cursor: "pointer", padding: "5px 10px", borderRadius: 999, border: "1px solid var(--bd)", background: "var(--sf2)", color: "var(--head)", fontWeight: 700, fontSize: 12, fontFamily: "inherit" }}>
              ← {vi ? "退出" : "Exit"}
            </button>
            <span style={{ fontSize: 12.5, fontWeight: 800, color: "var(--head)" }}>
              {vi ? "已答 " + prog.total + "/70" : prog.total + "/70"}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {attempt.timed ? (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                style={{
                  cursor: "pointer", padding: "5px 10px", borderRadius: 999, fontWeight: 800, fontSize: 12.5, fontFamily: "inherit",
                  border: "1px solid var(--bd)",
                  background: lowTime ? "rgba(239,68,68,.15)" : "var(--sf2)",
                  color: lowTime ? "var(--t-dangerD)" : "var(--head)"
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><NavIcon name={paused ? "play" : "timer"} size={15} /> {fmtTime(attempt.remainSec)}</span>
              </button>
            ) : (
              <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}><NavIcon name="leaf" size={14} /> {vi ? "不限时" : "Untimed"}</span>
            )}
            <button
              type="button"
              onClick={() => setShowMap((m) => !m)}
              style={{
                cursor: "pointer", padding: "5px 10px", borderRadius: 999, fontWeight: 800, fontSize: 12, fontFamily: "inherit",
                border: "1px solid var(--bd)", background: showMap ? "var(--pri)" : "var(--sf2)", color: showMap ? "#fff" : "var(--head)"
              }}
            >
              {vi ? "题卡 · Bảng" : "Map"}
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 6, marginTop: 8 }}>
          {([
            { id: "L" as Sec, label: vi ? "听力 " + prog.l + "/32" : "Listening " + prog.l + "/32" },
            { id: "R" as Sec, label: vi ? "阅读 " + prog.r + "/32" : "Reading " + prog.r + "/32" },
            { id: "W" as Sec, label: vi ? "写作 " + prog.w + "/6" : "Writing " + prog.w + "/6" },
          ]).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSec(s.id)}
              aria-pressed={attempt.sec === s.id}
              style={{
                cursor: "pointer", padding: "7px 4px", borderRadius: 10, fontWeight: 800, fontSize: 12.5, fontFamily: "inherit",
                border: attempt.sec === s.id ? "none" : "1px solid var(--bd)",
                background: attempt.sec === s.id ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf2)",
                color: attempt.sec === s.id ? "#fff" : "var(--head)"
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {showMap ? (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--bd)", maxHeight: 210, overflowY: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(10,minmax(0,1fr))", gap: 4 }}>
              {Array.from({ length: 70 }, (_, i) => i + 1).map((qid) => {
                const answered = qid <= 64 ? attempt.ans[qid] !== undefined : (attempt.wAns[qid] || "").trim().length > 0;
                return (
                  <button
                    key={qid}
                    type="button"
                    onClick={() => jumpTo(qid)}
                    style={{
                      cursor: "pointer", padding: "5px 0", borderRadius: 7, fontSize: 11.5, fontWeight: 800, fontFamily: "inherit",
                      border: answered ? "none" : "1px solid var(--bd)",
                      background: answered ? "var(--pri)" : "var(--sf2)",
                      color: answered ? "#fff" : "var(--muted)"
                    }}
                  >
                    {qid}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {attempt.sec === "L" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Callout tone="info" lead={vi ? "第一部分：短对话（第 1–14 题）· Phần 1: Hội thoại ngắn" : "Part 1: Short Dialogues (Q1–14)"}>
            {vi ? "点击播放音频，听完每段短对话和问题后选出正确答案。· Bấm nghe từng đoạn hội thoại ngắn và chọn đáp án đúng." : "Listen to each short dialogue and pick the correct answer."}
          </Callout>

          {activePaper.l1.map((q) => (
            <div key={q.id} id={"mock-q-" + q.id} className="q-card" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: "var(--head)", marginBottom: 8 }}>
                {vi ? "第 " + q.id + " 题 · Câu " + q.id : "Question " + q.id}
              </div>
              <AudioClip file={q.audio} plays={attempt.plays[q.audio] || 0} onPlay={() => incPlay(q.audio)} vi={vi} label={"Q" + q.id} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 7 }}>
                {q.o.map((opt, k) => (
                  <button key={k} type="button" onClick={() => pickAns(q.id, k)} className={"q-opt" + (attempt.ans[q.id] === k ? " q-opt-sel" : "")}>
      <span className="q-badge">{LETTERS[k]}</span>
      <span className="q-opt-txt">{opt}</span>
    </button>
                ))}
              </div>
            </div>
          ))}

          <Callout tone="info" lead={vi ? "第二部分：长对话与短文（第 15–32 题）· Phần 2: Hội thoại dài & Đoạn văn" : "Part 2: Long Dialogues & Passages (Q15–32)"}>
            {vi ? "每段录音对应 3 道选择题，可以先浏览选项再点击播放。· Mỗi đoạn nghe tương ứng 3 câu hỏi, hãy đọc lướt đáp án trước khi nghe." : "Each recording covers 3 questions. Preview options before playing."}
          </Callout>

          {activePaper.l2.map((b, bi) => (
            <div key={b.id} className="q-card" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: "var(--head)", marginBottom: 8 }}>
                {vi
                  ? "第 " + b.qs[0].id + "–" + b.qs[b.qs.length - 1].id + " 题（" + (b.kind === "dialogue" ? "长对话 · Hội thoại dài" : "短文 · Đoạn văn") + " " + (bi + 1) + "）"
                  : "Q" + b.qs[0].id + "–" + b.qs[b.qs.length - 1].id + " (" + b.kind + ")"}
              </div>
              <AudioClip file={b.audio} plays={attempt.plays[b.audio] || 0} onPlay={() => incPlay(b.audio)} vi={vi} label={"Q" + b.qs[0].id + "–" + b.qs[b.qs.length - 1].id} />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {b.qs.map((q) => (
                  <div key={q.id} id={"mock-q-" + q.id} style={{ paddingTop: 8, borderTop: "1px dashed var(--bd)" }}>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: "var(--head)", marginBottom: 6 }}>
                      {vi ? "第 " + q.id + " 题 · Câu " + q.id : "Question " + q.id}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
                      {q.o.map((opt, k) => (
                        <button key={k} type="button" onClick={() => pickAns(q.id, k)} className={"q-opt" + (attempt.ans[q.id] === k ? " q-opt-sel" : "")}>
      <span className="q-badge">{LETTERS[k]}</span>
      <span className="q-opt-txt">{opt}</span>
    </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
            <Button label={vi ? "下一部分：阅读 → · Phần tiếp theo: Đọc" : "Next: Reading →"} variant="primary" onClick={() => setSec("R")} />
          </div>
        </div>
      ) : null}

      {attempt.sec === "R" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Callout tone="info" lead={vi ? "第一部分：选词填空（第 33–42 题）· Phần 1: Chọn từ điền vào chỗ trống" : "Part 1: Word Bank Cloze (Q33–42)"}>
            {vi ? "每组 5 个词对应 5 个句子，选出最合适填入括号的词语。· Mỗi nhóm 5 từ ứng với 5 câu, chọn từ phù hợp nhất điền vào chỗ trống." : "Match each word from the bank to the blank."}
          </Callout>

          {activePaper.r1.map((g, gi) => {
            const usedIdx = new Set(g.qs.map((q) => attempt.ans[q.id]).filter((x) => x !== undefined));
            return (
              <div key={g.id} className="q-card" style={{ marginBottom: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: "var(--head)", marginBottom: 8 }}>
                  {vi ? "选词组 " + (gi + 1) + "（第 " + g.qs[0].id + "–" + g.qs[g.qs.length - 1].id + " 题）· Nhóm từ " + (gi + 1) : "Word Bank " + (gi + 1)}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "10px", borderRadius: 12, background: "var(--sf2)", marginBottom: 12 }}>
                  {g.bank.map((w, wi) => (
                    <span key={w.key} style={{
                      padding: "5px 10px", borderRadius: 999, fontSize: 13.5, fontFamily: ZH_FONT, fontWeight: 800,
                      background: usedIdx.has(wi) ? "rgba(var(--pr),.12)" : "var(--sf-c)",
                      border: "1px solid var(--bd)",
                      color: usedIdx.has(wi) ? "var(--muted)" : "var(--head)",
                      textDecoration: usedIdx.has(wi) ? "line-through" : "none",
                    }}>
                      {w.key}. {w.word}
                    </span>
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {g.qs.map((q) => (
                    <div key={q.id} id={"mock-q-" + q.id} style={{ paddingTop: 8, borderTop: "1px dashed var(--bd)" }}>
                      <div style={{ fontSize: 14.5, fontFamily: ZH_FONT, lineHeight: "23px", color: "var(--ink-c)", marginBottom: 8 }}>
                        <strong style={{ color: "var(--pri2)" }}>{q.id}. </strong>{q.text}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {g.bank.map((w, wi) => {
                          const sel = attempt.ans[q.id] === wi;
                          return (
                            <button
                              key={w.key}
                              type="button"
                              onClick={() => pickAns(q.id, wi)}
                              style={{
                                cursor: "pointer", minHeight: 38, padding: "6px 12px", borderRadius: 999,
                                fontFamily: ZH_FONT, fontSize: 13.5, fontWeight: 800,
                                border: sel ? "none" : "1.5px solid var(--bd)",
                                background: sel ? "var(--pri)" : "var(--sf2)",
                                color: sel ? "#fff" : "var(--head)"
                              }}
                            >
                              {w.key}. {w.word}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <Callout tone="info" lead={vi ? "第二部分：短文阅读与排序（第 43–57 题）· Phần 2: Đọc hiểu ngắn & Sắp xếp câu" : "Part 2: Short Reading & Ordering (Q43–57)"}>
            {vi ? "仔细阅读每段文字，选择最符合文意或排列最通顺的一项。· Đọc kỹ từng đoạn và chọn đáp án đúng nhất." : "Read each passage carefully and pick the best answer."}
          </Callout>

          {activePaper.r2.map((q) => (
            <div key={q.id} id={"mock-q-" + q.id} className="q-card" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: 14.5, fontFamily: ZH_FONT, lineHeight: "23px", color: "var(--ink-c)", padding: "10px 12px", borderRadius: 12, background: "var(--sf2)", whiteSpace: "pre-wrap", marginBottom: 10 }}>
                <strong style={{ color: "var(--pri2)" }}>{q.id}. </strong>{q.passage}
              </div>
              <div style={{ fontWeight: 800, fontSize: 14, fontFamily: ZH_FONT, color: "var(--head)", marginBottom: 8 }}>{q.q}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 7 }}>
                {q.o.map((opt, k) => (
                  <button key={k} type="button" onClick={() => pickAns(q.id, k)} className={"q-opt" + (attempt.ans[q.id] === k ? " q-opt-sel" : "")}>
      <span className="q-badge">{LETTERS[k]}</span>
      <span className="q-opt-txt">{opt}</span>
    </button>
                ))}
              </div>
            </div>
          ))}

          <Callout tone="info" lead={vi ? "第三部分：长文综合阅读（第 58–64 题）· Phần 3: Đọc hiểu đoạn văn dài" : "Part 3: Long Passages (Q58–64)"}>
            {vi ? "共两篇短文，请通读全文后回答后面的问题。· Gồm 2 bài đọc dài, đọc kỹ toàn bài rồi trả lời câu hỏi." : "Read both long passages and answer the questions."}
          </Callout>

          {activePaper.r3.map((b) => (
            <div key={b.id} className="q-card" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15.5, fontFamily: ZH_FONT, color: "var(--head)", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><NavIcon name="read" size={17} /><span>{b.title}</span></div>
              <div style={{ fontSize: 14.5, fontFamily: ZH_FONT, lineHeight: "24px", color: "var(--ink-c)", padding: "12px", borderRadius: 12, background: "var(--sf2)", whiteSpace: "pre-wrap", marginBottom: 12 }}>
                {b.passage}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {b.qs.map((q) => (
                  <div key={q.id} id={"mock-q-" + q.id} style={{ paddingTop: 8, borderTop: "1px dashed var(--bd)" }}>
                    <div style={{ fontWeight: 800, fontSize: 14, fontFamily: ZH_FONT, color: "var(--head)", marginBottom: 7 }}>
                      {q.id}. {q.q}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 6 }}>
                      {q.o.map((opt, k) => (
                        <button key={k} type="button" onClick={() => pickAns(q.id, k)} className={"q-opt" + (attempt.ans[q.id] === k ? " q-opt-sel" : "")}>
      <span className="q-badge">{LETTERS[k]}</span>
      <span className="q-opt-txt">{opt}</span>
    </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 6 }}>
            <Button label={vi ? "← 返回听力 · Quay lại Nghe" : "← Listening"} onClick={() => setSec("L")} />
            <Button label={vi ? "下一部分：写作 → · Phần tiếp theo: Viết" : "Next: Writing →"} variant="primary" onClick={() => setSec("W")} />
          </div>
        </div>
      ) : null}

      {attempt.sec === "W" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Callout tone="info" lead={vi ? "第一部分：看图用词造句（第 65–69 题，每题 10 分）· Phần 1: Nhìn tranh dùng từ đặt câu" : "Part 1: Picture + Word Sentence (Q65–69, 10 pts each)"}>
            {vi ? "结合图片场景，使用给出的中文词语写一句通顺完整的句子。· Quan sát tranh và dùng từ gợi ý viết một câu tiếng Trung hoàn chỉnh." : "Look at each scene and write a complete Chinese sentence using the given word."}
          </Callout>

          {activePaper.w1.map((q) => {
            const val = attempt.wAns[q.id] || "";
            const hasW = val.includes(q.word);
            const chars = countCjk(val);
            return (
              <div key={q.id} id={"mock-q-" + q.id} className="q-card" style={{ marginBottom: 0 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: "var(--head)" }}>{vi ? "第 " + q.id + " 题 · Câu " + q.id : "Question " + q.id}</span>
                  <span style={{ padding: "4px 12px", borderRadius: 999, background: "rgba(var(--pr),.14)", color: "var(--pri2)", fontWeight: 900, fontSize: 14, fontFamily: ZH_FONT }}>
                    {q.word} · {q.py}
                  </span>
                </div>
                <ExamScene id={q.scene} alt={vi ? q.sceneVi : q.sceneZh} />
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8, textAlign: "center" }}>
                  {vi ? q.sceneVi + "（" + q.word + " = " + q.wordVi + "）" : q.sceneZh}
                </div>
                <textarea
                  value={val}
                  onChange={(e) => setWriting(q.id, e.target.value)}
                  rows={2}
                  placeholder={vi ? "用「" + q.word + "」写一句中文…… · Dùng từ " + q.word + " viết 1 câu tiếng Trung..." : "Write a Chinese sentence using " + q.word + "..."}
                  style={{
                    width: "100%", padding: "10px 12px", borderRadius: 12, fontFamily: ZH_FONT, fontSize: 15, lineHeight: "22px",
                    border: "1.5px solid var(--bd)", background: "var(--sf2)", color: "var(--ink-c)", resize: "vertical"
                  }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 5 }}>
                  <span style={{ color: hasW ? "var(--t-successD)" : "var(--muted)", fontWeight: 700 }}>
                    {hasW ? "✓ 已包含「" + q.word + "」" : "提示：请包含「" + q.word + "」"}
                  </span>
                  <span style={{ color: "var(--muted)" }}>{chars} {vi ? "字" : "chars"}</span>
                </div>
              </div>
            );
          })}

          <Callout tone="info" lead={vi ? "第二部分：短文写作（第 70 题，50 分，不少于 80 字）· Phần 2: Viết đoạn văn ngắn (≥ 80 chữ)" : "Part 2: Short Essay (Q70, 50 pts, ≥80 chars)"}>
            {vi ? activePaper.w2.promptVi : activePaper.w2.promptZh}
          </Callout>

          <div id="mock-q-70" className="q-card" style={{ marginBottom: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 14.5, fontFamily: ZH_FONT, color: "var(--head)", lineHeight: "22px", marginBottom: 8 }}>
              70. {activePaper.w2.promptZh}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {activePaper.w2.keywords.map((kw) => {
                const used = (attempt.wAns[70] || "").includes(kw);
                return (
                  <span key={kw} style={{
                    padding: "4px 10px", borderRadius: 999, fontSize: 12.5, fontWeight: 800, fontFamily: ZH_FONT,
                    background: used ? "rgba(34,197,94,.16)" : "var(--sf2)",
                    color: used ? "var(--t-successD)" : "var(--head)",
                    border: "1px solid var(--bd)"
                  }}>
                    {used ? "✓ " : ""}{kw}
                  </span>
                );
              })}
            </div>
            <textarea
              value={attempt.wAns[70] || ""}
              onChange={(e) => setWriting(70, e.target.value)}
              rows={6}
              placeholder={vi ? "请在这里输入不少于 80 字的中文短文…… · Viết đoạn văn tiếng Trung ít nhất 80 chữ tại đây..." : "Write your Chinese essay (at least 80 characters)..."}
              style={{
                width: "100%", padding: "12px", borderRadius: 12, fontFamily: ZH_FONT, fontSize: 15, lineHeight: "24px",
                border: "1.5px solid var(--bd)", background: "var(--sf2)", color: "var(--ink-c)", resize: "vertical"
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginTop: 6 }}>
              <span style={{ fontWeight: 800, color: countCjk(attempt.wAns[70] || "") >= activePaper.w2.minChars ? "var(--t-successD)" : "var(--muted)" }}>
                {vi ? "已写 " + countCjk(attempt.wAns[70] || "") + " / " + activePaper.w2.minChars + " 汉字" : countCjk(attempt.wAns[70] || "") + " / " + activePaper.w2.minChars + " chars"}
                {countCjk(attempt.wAns[70] || "") >= activePaper.w2.minChars ? " ✓" : ""}
              </span>
              <span style={{ color: "var(--muted)" }}>{vi ? "自动保存中 · Tự động lưu" : "Auto-saved"}</span>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 8 }}>
            <Button label={vi ? "← 返回阅读 · Quay lại Đọc" : "← Reading"} onClick={() => setSec("R")} />
            {!confirmSubmit ? (
              <Button
                label={vi ? "交卷评分 (" + prog.total + "/70) · Nộp bài chấm điểm" : "Submit & Score (" + prog.total + "/70)"}
                variant="primary"
                onClick={() => prog.total < 70 ? setConfirmSubmit(true) : submitExam()}
              />
            ) : (
              <div style={{ width: "100%", padding: "12px 14px", borderRadius: 14, background: "rgba(245,158,11,.12)", border: "1.5px solid rgba(245,158,11,.45)" }}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--head)", marginBottom: 8 }}>
                  {vi
                    ? "还有 " + (70 - prog.total) + " 题未作答，确定现在交卷评分吗？· Còn " + (70 - prog.total) + " câu chưa làm, bạn chắc chắn muốn nộp bài chứ?"
                    : (70 - prog.total) + " questions unanswered. Submit now?"}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <Button label={vi ? "确认交卷 · Xác nhận nộp bài" : "Confirm Submit"} variant="primary" onClick={submitExam} />
                  <Button label={vi ? "继续检查 · Quay lại kiểm tra" : "Keep checking"} onClick={() => setConfirmSubmit(false)} />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Section>
  );
}