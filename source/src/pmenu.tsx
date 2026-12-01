import { useEffect, useMemo, useRef, useState, ZH_FONT } from "./kit";
import { SpeakBtn, wordAudio, isSpeechMuted, speakSeq } from "./audio";
import { checkIn, ciCur, usePet } from "./pet";
import { ChatSheet } from "./chatui";
import { goTab, lastView, setDock, useDockState } from "./dock";
import { IS_EN, L, LT, meaningOf, searchWords, wordOfDay } from "./vocab";
import { LSETS, type LSet } from "./listen";

export type Panel = "menu" | "chat" | "today" | "word" | "quiz" | "listen" | "lookup" | "checkin" | "settings";

type MenuId = Panel | "pet" | "continue" | "shop";
const ITEMS: { id: MenuId; zh: string; vi: string; en: string; dVi: string; dEn: string }[] = [
  { id: "chat", zh: "和我聊天", vi: "Trò chuyện với mình", en: "Chat with me", dVi: "Luyện nói tiếng Trung đơn giản với thú cưng.", dEn: "Practise simple spoken Chinese with your pet." },
  { id: "pet", zh: "进入宠物页面", vi: "Vào trang thú cưng", en: "Go to pet page", dVi: "Cho ăn, đổi trang phục và xem bạn lớn lên.", dEn: "Feed, dress up, and see your pet grow." },
  { id: "today", zh: "今日任务", vi: "Nhiệm vụ hôm nay", en: "Today's tasks", dVi: "Xem hôm nay còn những bài nào nên làm.", dEn: "See what you can still practise today." },
  { id: "continue", zh: "继续上次学习", vi: "Học tiếp lần trước", en: "Continue last study", dVi: "Quay lại chỗ bạn vừa học dở.", dEn: "Pick up where you left off." },
  { id: "word", zh: "每日一词", vi: "Từ của ngày", en: "Word of the day", dVi: "Mỗi ngày một từ HSK4, có pinyin và nghĩa.", dEn: "One HSK4 word a day, with pinyin and meaning." },
  { id: "quiz", zh: "快速复习小测验", vi: "Ôn nhanh", en: "Quick review quiz", dVi: "Làm một câu ngắn để ôn nhanh.", dEn: "A short question to revise quickly." },
  { id: "listen", zh: "听力一题", vi: "Một câu nghe", en: "One listening question", dVi: "Nghe một đoạn ngắn và trả lời một câu.", dEn: "Listen to a short clip and answer one question." },
  { id: "lookup", zh: "查词", vi: "Tra từ", en: "Look up a word", dVi: "Tra chữ Hán hoặc pinyin trong từ vựng trang này.", dEn: "Look up a character or pinyin in the site vocab." },
  { id: "checkin", zh: "打卡 / 连续天数", vi: "Điểm danh / chuỗi ngày", en: "Check-in / streak", dVi: "Điểm danh hôm nay và xem chuỗi ngày học.", dEn: "Check in today and see your study streak." },
  { id: "shop", zh: "商店", vi: "Cửa hàng", en: "Shop", dVi: "Dùng sao đổi phụ kiện và trang phục.", dEn: "Spend stars on accessories and outfits." },
  { id: "settings", zh: "设置", vi: "Cài đặt", en: "Settings", dVi: "Tắt tiếng, thu gọn hoặc ẩn thú cưng ở góc phải.", dEn: "Mute, minimise, or hide the pet in the corner." },
];

function lab(it: { zh: string; vi: string; en: string }) { return IS_EN ? `${it.zh} · ${it.en}` : `${it.zh} · ${it.vi}`; }
function desc(it: { dVi: string; dEn: string }) { return IS_EN ? it.dEn : it.dVi; }

const ICON_BG: Record<string, [string, string]> = {
  chat: ["#ff8ec8", "#c989ff"],
  pet: ["#ffb3d0", "#ffd27a"],
  today: ["#7ed9a8", "#7ec8f0"],
  continue: ["#8bb7ff", "#c9a6ff"],
  word: ["#7ed9c2", "#8fd46a"],
  quiz: ["#ffb36a", "#ff8ec8"],
  listen: ["#7ec8f0", "#9aa8ff"],
  lookup: ["#c9a6ff", "#ff9fd0"],
  checkin: ["#ff9a7a", "#ffd27a"],
  shop: ["#ff8ec8", "#ffb36a"],
  settings: ["#a8b0c8", "#8bb7ff"],
};

function MenuIcon({ id, size = 48 }: { id: string; size?: number }) {
  const g = "mi-" + id;
  const [a, b] = ICON_BG[id] || ["#ff8ec8", "#c989ff"];
  const shine = <circle cx="14" cy="13" r="6.5" fill="rgba(255,255,255,0.38)" />;
  const tile = (
    <>
      <defs>
        <linearGradient id={g} x1="8" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x="1.2" y="1.2" width="45.6" height="45.6" rx="14" fill={`url(#${g})`} stroke="rgba(255,255,255,0.7)" strokeWidth="1.6" />
      {shine}
    </>
  );
  let art: any = null;
  if (id === "chat") art = (
    <>
      <path d="M13 19c0-4.2 3.6-7.5 9.2-7.5h6.6c5.6 0 9.2 3.3 9.2 7.5v6.2c0 4.2-3.6 7.5-9.2 7.5h-3.2l-5.6 4.6v-4.6H22.2C16.6 32.7 13 29.4 13 25.2z" fill="#fff" />
      <path d="M22.5 21.2c.7-1.1 2.2-1.1 2.9 0l.3.5.3-.5c.7-1.1 2.2-1.1 2.9 0 .8 1.2-.2 2.7-3.2 4.7-3-2-4-3.5-3.2-4.7z" fill="#ff6aa3" />
    </>
  );
  else if (id === "pet") art = (
    <>
      <path d="M14 24.5 L24 15.5 L34 24.5 V34.2 A3 3 0 0 1 31 37 H17 A3 3 0 0 1 14 34.2 Z" fill="#fff" />
      <path d="M20.5 37 V29.2 A3.3 3.3 0 0 1 23.8 26 h1.4 A3.3 3.3 0 0 1 28.5 29.2 V37" fill={a} opacity="0.85" />
      <circle cx="19" cy="18.5" r="3.1" fill="#fff" />
      <circle cx="29" cy="18.5" r="3.1" fill="#fff" />
      <circle cx="18.4" cy="18.1" r="0.85" fill="#5a3a4a" />
      <circle cx="28.4" cy="18.1" r="0.85" fill="#5a3a4a" />
    </>
  );
  else if (id === "today") art = (
    <>
      <rect x="14" y="15" width="20" height="20" rx="5" fill="#fff" />
      <path d="M18 25.2 l4 4.2 8.2-9" stroke={a} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="32.5" cy="16.5" r="5.2" fill="#ffe08a" stroke="#fff" strokeWidth="1.4" />
      <path d="M32.5 14.2 l.7 1.6 1.7.1-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.1z" fill="#fff" />
    </>
  );
  else if (id === "continue") art = (
    <>
      <circle cx="24" cy="24" r="12.5" fill="#fff" />
      <path d="M21 17.8 L31 24 L21 30.2 Z" fill={b} />
    </>
  );
  else if (id === "word") art = (
    <>
      <path d="M13.5 16.5c3.2-1.2 6.8-1.2 10.5 0 V35 c-3.7-1.4-7.3-1.4-10.5 0 Z" fill="#fff" />
      <path d="M24 16.5c3.7-1.2 7.3-1.2 10.5 0 V35 c-3.2-1.4-6.8-1.4-10.5 0 Z" fill="#fff8ee" />
      <path d="M24 16.8 V35" stroke={b} strokeWidth="1.3" fill="none" />
      <path d="M16.6 22.2 h5.2 M16.6 26.2 h4.2" stroke={a} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M27.4 22.2 h5.2 M27.4 26.2 h4.2" stroke={a} strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
  else if (id === "quiz") art = (
    <>
      <rect x="13.5" y="14.5" width="16.5" height="21" rx="3.5" fill="#fff" />
      <path d="M17 20 h9 M17 24.5 h7 M17 29 h8" stroke={a} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M27 27 l4.2-9.5 2.4 1-4.2 9.5-3.1.6z" fill="#fff" stroke="#ff8a5c" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M30.4 19.2 l2.2 1" stroke="#ff8a5c" strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
  else if (id === "listen") art = (
    <>
      <path d="M14.5 24 a9.5 9.5 0 0 1 19 0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="12.2" y="23.2" width="6.2" height="10.2" rx="3.1" fill="#fff" />
      <rect x="29.6" y="23.2" width="6.2" height="10.2" rx="3.1" fill="#fff" />
      <path d="M31.2 16.5 c1.6 1.2 2.5 2.8 2.6 4.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="34.4" cy="15.2" r="2.1" fill="#ffe08a" />
    </>
  );
  else if (id === "lookup") art = (
    <>
      <circle cx="22" cy="22" r="8.6" fill="#fff" />
      <circle cx="22" cy="22" r="5.2" fill="none" stroke={b} strokeWidth="2" />
      <path d="M28.2 28.2 L35 35" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M22 18.6l1.15 2.4 2.6.2-2.1 1.75.7 2.5L22 24.2l-2.35 1.25.7-2.5-2.1-1.75 2.6-.2z" fill={b} />
    </>
  );
  else if (id === "checkin") art = (
    <>
      <rect x="13.5" y="15.5" width="21" height="20" rx="4" fill="#fff" />
      <rect x="13.5" y="15.5" width="21" height="6.2" rx="4" fill="#ff7a6a" />
      <rect x="13.5" y="18.8" width="21" height="3" fill="#ff7a6a" />
      <circle cx="18.2" cy="18.4" r="1.15" fill="#fff" />
      <circle cx="29.8" cy="18.4" r="1.15" fill="#fff" />
      <path d="M19.2 29.2 l3.2 3.1 7-7.4" stroke={a} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
  else if (id === "shop") art = (
    <>
      <path d="M16 21.5 h16 l-1.2 13.2 A3 3 0 0 1 27.9 37.4 H20.1 A3 3 0 0 1 17.2 34.7 Z" fill="#fff" />
      <path d="M20 21.2 C20 16.8 22 14.6 24 14.6 S28 16.8 28 21.2" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M24 14.2 C21.2 14.2 20.2 17.4 22.6 18.6 C24 15.8 26.8 14.2 24 14.2 Z" fill="#ff6aa3" />
    </>
  );
  else if (id === "settings") art = (
    <>
      <circle cx="24" cy="24" r="7.2" fill="#fff" />
      <circle cx="24" cy="24" r="3.1" fill={b} />
      {Array.from({ length: 8 }, (_, i) => {
        const a0 = (i * Math.PI) / 4;
        const x = 24 + Math.cos(a0) * 11.2;
        const y = 24 + Math.sin(a0) * 11.2;
        return <circle key={i} cx={x} cy={y} r="2.35" fill="#fff" />;
      })}
    </>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "0 0 auto", display: "block", filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.12))" }}>
      {tile}{art}
    </svg>
  );
}

function MenuHome({ onAct }: { onAct: (id: MenuId) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ top: 0, h: 48, can: false });
  const drag = useRef<{ startY: number; startTop: number } | null>(null);

  const sync = () => {
    const el = scroller.current, tr = track.current;
    if (!el || !tr) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const trackH = tr.clientHeight || clientHeight;
    const can = scrollHeight > clientHeight + 2;
    const h = Math.max(36, Math.min(trackH, (clientHeight / Math.max(scrollHeight, 1)) * trackH));
    const max = Math.max(0, trackH - h);
    const top = can ? (scrollTop / Math.max(1, scrollHeight - clientHeight)) * max : 0;
    setThumb({ top, h: can ? h : trackH, can });
  };

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(() => sync());
    ro.observe(el);
    if (track.current) ro.observe(track.current);
    return () => { el.removeEventListener("scroll", sync); ro.disconnect(); };
  }, []);

  const setFromY = (clientY: number) => {
    const el = scroller.current, tr = track.current;
    if (!el || !tr) return;
    const rect = tr.getBoundingClientRect();
    const trackH = rect.height;
    const h = thumb.h;
    const max = Math.max(0, trackH - h);
    const y = Math.min(max, Math.max(0, clientY - rect.top - h / 2));
    const range = Math.max(1, el.scrollHeight - el.clientHeight);
    el.scrollTop = (y / Math.max(1, max)) * range;
  };

  const onThumbDown = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget as HTMLElement;
    try { el.setPointerCapture(e.pointerId); } catch { /* */ }
    drag.current = { startY: e.clientY, startTop: thumb.top };
  };
  const onThumbMove = (e: any) => {
    if (!drag.current) return;
    e.preventDefault();
    const el = scroller.current, tr = track.current;
    if (!el || !tr) return;
    const max = Math.max(0, tr.clientHeight - thumb.h);
    const y = Math.min(max, Math.max(0, drag.current.startTop + (e.clientY - drag.current.startY)));
    const range = Math.max(1, el.scrollHeight - el.clientHeight);
    el.scrollTop = (y / Math.max(1, max)) * range;
  };
  const onThumbUp = () => { drag.current = null; };

  return (
    <div className="hsk-dock-menu" style={{ width: "min(calc(100vw - 24px), 348px)", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.9)", borderRadius: 24, boxShadow: "0 12px 36px rgba(var(--dp),0.22)", padding: "10px 6px 10px 10px", height: "min(62vh, calc(100dvh - 150px - env(safe-area-inset-bottom, 0px)), 560px)", maxHeight: "min(62vh, calc(100dvh - 150px - env(safe-area-inset-bottom, 0px)), 560px)", display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
      <div style={{ display: "flex", gap: 8, minHeight: 0, flex: 1 }}>
        <div ref={scroller} className="hsk-dock-scroller" tabIndex={0} style={{ flex: 1, minWidth: 0, overflowY: "auto", overscrollBehavior: "contain", paddingRight: 4, outline: "none" }}>
          {ITEMS.map((it, i) => (
            <button key={it.id} type="button" className={"hsk-dock-item" + (i === 0 ? " hsk-dock-pri" : "")} onClick={() => onAct(it.id)}>
              <MenuIcon id={it.id} size={48} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                <span className="hsk-dock-title">{lab(it)}</span>
                <span className="hsk-dock-desc">{desc(it)}</span>
              </span>
            </button>
          ))}
        </div>
        <div ref={track} className="hsk-dock-track" aria-hidden="true" onPointerDown={(e) => { if (e.target === e.currentTarget) setFromY(e.clientY); }}>
          <div className="hsk-dock-thumb" role="scrollbar" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={thumb.can ? Math.round((thumb.top / Math.max(1, (track.current?.clientHeight || 1) - thumb.h)) * 100) : 100}
            style={{ top: thumb.top, height: thumb.h }}
            onPointerDown={onThumbDown} onPointerMove={onThumbMove} onPointerUp={onThumbUp} onPointerCancel={onThumbUp} />
        </div>
      </div>
    </div>
  );
}

type BItem = { id: string; l: number; ty: string; stem: string; opts: string[]; ex?: string; passage?: string };
declare const HSK_BANK: BItem[] | undefined;
const bank = (): BItem[] => (typeof HSK_BANK !== "undefined" && Array.isArray(HSK_BANK) ? HSK_BANK : []);
const rnd = (n: number) => Math.floor(Math.random() * n);
function shuf<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); const x = b[i]; b[i] = b[j]; b[j] = x; } return b; }

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function sheet(children: any, title: string, onBack: () => void) {
  return (
    <div className="hsk-dock-sheet" style={{ width: "min(92vw, 360px)", maxHeight: "min(70vh, 520px)", overflow: "auto", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.9)", borderRadius: 22, boxShadow: "0 12px 36px rgba(var(--dp),0.22)", padding: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <button type="button" onClick={onBack} style={{ cursor: "pointer", border: "none", background: "transparent", color: "var(--acc)", fontWeight: 800, fontFamily: "inherit", fontSize: 13 }}>{LT("← Menu", "← Menu")}</button>
        <div style={{ flex: 1, fontWeight: 800, color: "var(--head)", fontSize: 14 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

function WordPanel({ onBack }: { onBack: () => void }) {
  const w = useMemo(() => wordOfDay(), []);
  if (!w) return sheet(<div>{LT("Chưa có từ.", "No words yet.")}</div>, L("每日一词", "Từ của ngày", "Word of the day"), onBack);
  return sheet(
    <div style={{ textAlign: "center", padding: "8px 4px 4px" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}><SpeakBtn items={wordAudio(w.h)} k={"wod:" + w.h} size={40} /></div>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 32, fontWeight: 800, color: "var(--head)" }}>{w.h}</div>
      <div style={{ fontSize: 16, color: "var(--acc)", marginTop: 4 }}>{w.p}</div>
      {w.pos ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{w.pos}</div> : null}
      <div style={{ fontSize: 15, color: "var(--ink-c)", marginTop: 10, lineHeight: "22px" }}>{meaningOf(w)}</div>
      {w.hv ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>{w.hv}</div> : null}
      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 10 }}>{LT(`Bài ${w.l}`, `Lesson ${w.l}`)}</div>
    </div>,
    L("每日一词", "Từ của ngày", "Word of the day"),
    onBack,
  );
}

function LookupPanel({ onBack }: { onBack: () => void }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => searchWords(q), [q]);
  return sheet(
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={LT("Nhập chữ Hán, pinyin hoặc nghĩa…", "Type a character, pinyin or meaning…")}
        style={{ width: "100%", boxSizing: "border-box", borderRadius: 14, border: "1.5px solid rgba(var(--bd),0.8)", background: "var(--page)", color: "var(--ink-c)", padding: "8px 10px", fontFamily: "inherit", fontSize: 15, marginBottom: 8 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {hits.map((w) => (
          <div key={w.h + w.p + w.l} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 4px", borderBottom: "1px solid rgba(var(--bd),0.4)" }}>
            <SpeakBtn items={wordAudio(w.h)} k={"lu:" + w.h} size={28} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div><span lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontWeight: 800, color: "var(--head)" }}>{w.h}</span> <span style={{ color: "var(--acc)", fontSize: 13 }}>{w.p}</span></div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{meaningOf(w)} · {LT(`Bài ${w.l}`, `L${w.l}`)}</div>
            </div>
          </div>
        ))}
        {q.trim() && !hits.length ? <div style={{ fontSize: 13, color: "var(--muted)" }}>{LT("Không tìm thấy trong từ vựng trang này.", "Not found in this site’s vocabulary.")}</div> : null}
      </div>
    </div>,
    L("查词", "Tra từ", "Look up a word"),
    onBack,
  );
}

function QuizPanel({ onBack }: { onBack: () => void }) {
  const [item, setItem] = useState<{ it: BItem; perm: number[] } | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const draw = () => {
    const pool = bank().filter((x) => !x.passage && x.opts && x.opts.length >= 2);
    const it = pool[rnd(pool.length)];
    setItem(it ? { it, perm: shuf(it.opts.map((_, i) => i)) } : null);
    setPick(null);
  };
  useEffect(() => { draw(); }, []);
  if (!item) return sheet(<div>{LT("Chưa có câu hỏi.", "No quiz items yet.")}</div>, L("快速复习小测验", "Ôn nhanh", "Quick review quiz"), onBack);
  const { it, perm } = item;
  return sheet(
    <div>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 16, fontWeight: 700, color: "var(--head)", lineHeight: "22px", marginBottom: 10 }}>{it.stem}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {perm.map((oi) => {
          const ok = pick != null && oi === 0;
          const bad = pick === oi && oi !== 0;
          return (
            <button key={oi} type="button" disabled={pick != null} onClick={() => setPick(oi)}
              style={{ cursor: "pointer", textAlign: "left", borderRadius: 14, padding: "8px 10px", fontFamily: "inherit", fontSize: 14, border: "1.5px solid " + (ok ? "var(--ok)" : bad ? "var(--t-danger)" : "rgba(var(--bd),0.7)"), background: ok ? "var(--okbg)" : "var(--sf2)", color: "var(--ink-c)" }}>{it.opts[oi]}</button>
          );
        })}
      </div>
      {pick != null ? (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 13, color: pick === 0 ? "var(--ok)" : "var(--t-danger)", fontWeight: 800 }}>{pick === 0 ? LT("Đúng rồi!", "That's right!") : LT("Chưa đúng. Đáp án đúng ở trên (nền xanh).", "Not quite. The correct answer is highlighted.")}</div>
          {it.ex ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>{it.ex}</div> : null}
          <button type="button" onClick={draw} style={{ marginTop: 10, cursor: "pointer", border: "none", borderRadius: 999, padding: "7px 14px", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit" }}>{LT("Câu tiếp", "Next")}</button>
        </div>
      ) : null}
    </div>,
    L("快速复习小测验", "Ôn nhanh", "Quick review quiz"),
    onBack,
  );
}

function pickListen(): { set: LSet; i: number; q: number } | null {
  const sets = LSETS.filter((s) => s.items && s.items.length);
  if (!sets.length) return null;
  const set = sets[rnd(sets.length)];
  const i = rnd(set.items.length);
  const q = rnd(set.items[i].qs.length);
  return { set, i, q };
}

function ListenPanel({ onBack }: { onBack: () => void }) {
  const [cur, setCur] = useState(() => pickListen());
  const [pick, setPick] = useState<number | null>(null);
  const play = () => {
    if (!cur) return;
    const it = cur.set.items[cur.i];
    const items: [string, string, string][] = [];
    it.segs.forEach((g, k) => items.push([`l/${cur.set.id}_${cur.i}_${k}.mp3`, g.zh, `ls:${k}`]));
    const qq = it.qs[cur.q];
    items.push([`l/${cur.set.id}_${cur.i}_q${cur.q}.mp3`, it.p === 1 ? qq.zh : "问：" + qq.zh, "lq"]);
    speakSeq(items);
  };
  if (!cur) return sheet(<div>{LT("Chưa có câu nghe.", "No listening items yet.")}</div>, L("听力一题", "Một câu nghe", "One listening question"), onBack);
  const qq = cur.set.items[cur.i].qs[cur.q];
  const next = () => { setCur(pickListen()); setPick(null); };
  return sheet(
    <div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>{LT(`Bài ${cur.set.l} · bộ ${cur.set.n}`, `Lesson ${cur.set.l} · set ${cur.set.n}`)}</div>
      <button type="button" onClick={play} style={{ cursor: "pointer", border: "none", borderRadius: 999, padding: "8px 14px", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit", marginBottom: 10 }}>▶ {LT("Nghe", "Listen")}</button>
      <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 15, fontWeight: 700, color: "var(--head)", marginBottom: 8 }}>{qq.zh}</div>
      <div style={{ fontSize: 12, color: "var(--acc)", marginBottom: 8 }}>{qq.py}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {qq.o.map((opt, i) => {
          const ok = pick != null && i === qq.a;
          const bad = pick === i && i !== qq.a;
          return (
            <button key={i} type="button" disabled={pick != null} onClick={() => setPick(i)}
              style={{ cursor: "pointer", textAlign: "left", borderRadius: 14, padding: "8px 10px", fontFamily: "inherit", fontSize: 14, border: "1.5px solid " + (ok ? "var(--ok)" : bad ? "var(--t-danger)" : "rgba(var(--bd),0.7)"), background: ok ? "var(--okbg)" : "var(--sf2)", color: "var(--ink-c)" }}>{opt}</button>
          );
        })}
      </div>
      {pick != null ? (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: pick === qq.a ? "var(--ok)" : "var(--t-danger)" }}>{pick === qq.a ? LT("Đúng rồi!", "That's right!") : LT("Chưa đúng.", "Not quite.")}</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{IS_EN ? qq.en : qq.vi}</div>
          <button type="button" onClick={next} style={{ marginTop: 10, cursor: "pointer", border: "none", borderRadius: 999, padding: "7px 14px", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit" }}>{LT("Câu tiếp", "Next")}</button>
        </div>
      ) : null}
    </div>,
    L("听力一题", "Một câu nghe", "One listening question"),
    onBack,
  );
}

function CheckinPanel({ onBack }: { onBack: () => void }) {
  const s = usePet();
  const done = !!s.pet && s.ciLast === todayStr();
  const streak = ciCur(s);
  return sheet(
    <div style={{ textAlign: "center", padding: "6px 4px" }}>
      {!s.pet ? <div style={{ fontSize: 13, color: "var(--muted)" }}>{LT("Hãy nhận nuôi thú cưng trước đã nhé.", "Adopt a pet first, then you can check in.")}</div> : null}
      <div style={{ fontSize: 28, fontWeight: 800, color: "var(--head)" }}>🔥 {streak}</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>{LT("ngày liên tiếp", "day streak")}{s.ciMax ? ` · ${LT("kỷ lục", "best")} ${s.ciMax}` : ""}</div>
      <button type="button" disabled={!s.pet || done} onClick={() => checkIn()}
        style={{ cursor: !s.pet || done ? "default" : "pointer", border: "none", borderRadius: 999, padding: "8px 16px", background: done ? "var(--track)" : "linear-gradient(135deg,var(--g1),var(--g2))", color: done ? "var(--muted)" : "#fff", fontWeight: 800, fontFamily: "inherit" }}>
        {done ? LT("Hôm nay đã điểm danh", "Already checked in today") : L("今日打卡", "Điểm danh hôm nay", "Check in today")}
      </button>
    </div>,
    L("打卡 / 连续天数", "Điểm danh / chuỗi ngày", "Check-in / streak"),
    onBack,
  );
}

function TodayPanel({ onOpen, onBack }: { onOpen: (p: Panel | "pet" | "continue") => void; onBack: () => void }) {
  const s = usePet();
  const done = !!s.pet && s.ciLast === todayStr();
  const last = lastView();
  return sheet(
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {!s.pet ? <button type="button" onClick={() => onOpen("pet")} style={taskBtn()}>🥚 {LT("Nhận nuôi thú cưng", "Adopt a pet")}</button> : null}
      <button type="button" onClick={() => onOpen("checkin")} style={taskBtn()}>{done ? "✅" : "📅"} {done ? LT("Đã điểm danh hôm nay", "Checked in today") : LT("Điểm danh hôm nay", "Check in today")}</button>
      <button type="button" onClick={() => onOpen("continue")} style={taskBtn()}>▶️ {LT(`Học tiếp: ${tabName(last.tab)}`, `Continue: ${tabName(last.tab)}`)}</button>
      <button type="button" onClick={() => onOpen("word")} style={taskBtn()}>📗 {L("每日一词", "Từ của ngày", "Word of the day")}</button>
      <button type="button" onClick={() => onOpen("quiz")} style={taskBtn()}>✏️ {L("快速复习", "Ôn nhanh", "Quick review")}</button>
      <button type="button" onClick={() => onOpen("listen")} style={taskBtn()}>🎧 {L("听力一题", "Một câu nghe", "One listening question")}</button>
    </div>,
    L("今日任务", "Nhiệm vụ hôm nay", "Today's tasks"),
    onBack,
  );
}

function tabName(tab: string) {
  const map: Record<string, [string, string]> = {
    plan: ["Kế hoạch học tập", "Study plan"],
    read: ["Bài khoá", "Texts"],
    lessons: ["Bài học", "Lessons"],
    quiz: ["Kiểm tra từng bài", "Lesson quiz"],
    listen: ["Luyện nghe", "Listening"],
    test: ["Kiểm tra ngẫu nhiên", "Random test"],
    exam: ["Thông tin kỳ thi", "Exam info"],
  };
  const x = map[tab] || [tab, tab];
  return IS_EN ? x[1] : x[0];
}
function taskBtn(): any {
  return { cursor: "pointer", textAlign: "left", borderRadius: 14, padding: "10px 12px", border: "1.5px solid rgba(var(--bd),0.7)", background: "var(--sf2)", color: "var(--ink-c)", fontFamily: "inherit", fontSize: 14, fontWeight: 700 };
}

function SettingsPanel({ onBack, onCloseAll }: { onBack: () => void; onCloseAll: () => void }) {
  const d = useDockState();
  return sheet(
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <button type="button" onClick={() => setDock({ muted: !d.muted })} style={taskBtn()}>{d.muted ? "🔇" : "🔊"} {d.muted ? LT("Đang tắt tiếng — chạm để bật", "Muted — tap to unmute") : LT("Tắt tiếng phát âm", "Mute speech")}</button>
      <button type="button" onClick={() => { setDock({ minimized: true, hidden: false }); onCloseAll(); }} style={taskBtn()}>⬇️ {LT("Thu gọn thú cưng", "Minimise the pet")}</button>
      <button type="button" onClick={() => { setDock({ hidden: true, minimized: false }); onCloseAll(); }} style={taskBtn()}>👁️ {LT("Ẩn thú cưng (còn nút nhỏ ở mép phải)", "Hide the pet (a small tab stays on the right)")}</button>
      <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: "16px" }}>{LT("Ẩn hoặc thu gọn không xoá dữ liệu thú cưng. Bạn luôn có thể mở lại.", "Hiding or minimising does not delete pet data. You can always bring it back.")}</div>
    </div>,
    L("设置", "Cài đặt", "Settings"),
    onBack,
  );
}

export function PetMenu({ open, panel, setPanel, onClose }: { open: boolean; panel: Panel; setPanel: (p: Panel) => void; onClose: () => void }) {
  if (!open && panel !== "chat") return null;
  const act = (id: Panel | "pet" | "continue" | "shop") => {
    if (id === "pet") { goTab("pet", "pet-top"); onClose(); return; }
    if (id === "shop") { goTab("pet", "pet-shop"); onClose(); return; }
    if (id === "continue") { const v = lastView(); goTab(v.tab); onClose(); return; }
    setPanel(id);
  };
  if (panel === "chat") return <ChatSheet onClose={onClose} />;
  const body =
    panel === "today" ? <TodayPanel onOpen={act} onBack={() => setPanel("menu")} />
    : panel === "word" ? <WordPanel onBack={() => setPanel("menu")} />
    : panel === "quiz" ? <QuizPanel onBack={() => setPanel("menu")} />
    : panel === "listen" ? <ListenPanel onBack={() => setPanel("menu")} />
    : panel === "lookup" ? <LookupPanel onBack={() => setPanel("menu")} />
    : panel === "checkin" ? <CheckinPanel onBack={() => setPanel("menu")} />
    : panel === "settings" ? <SettingsPanel onBack={() => setPanel("menu")} onCloseAll={onClose} />
    : <MenuHome onAct={act} />;
  return (
    <div className="hsk-dock-pop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex: 90 }}>
      <div style={{ position: "absolute", right: 12, bottom: "calc(118px + env(safe-area-inset-bottom, 0px))" }}>{body}</div>
    </div>
  );
}

export function DockPeek({ kind }: { kind: "min" | "hide" }) {
  return (
    <button type="button" className="hsk-dock-peek" aria-label={LT("Hiện thú cưng", "Show pet")}
      onClick={() => setDock({ hidden: false, minimized: false })}
      style={kind === "hide"
        ? { position: "fixed", right: 0, bottom: 120, zIndex: 70, width: 28, height: 44, borderRadius: "10px 0 0 10px", border: "1.5px solid rgba(var(--bd),0.9)", borderRight: "none", background: "rgba(var(--sf),0.95)", boxShadow: "0 4px 12px rgba(var(--dp),0.18)", cursor: "pointer", fontSize: 16 }
        : { position: "fixed", right: 12, bottom: 12, zIndex: 70, width: 52, height: 52, borderRadius: 18, border: "2px solid rgba(var(--bd),0.95)", background: "rgba(var(--sf),0.95)", boxShadow: "0 8px 22px rgba(var(--dp),0.2)", cursor: "pointer", fontSize: 22 }}>
      🐾
    </button>
  );
}

