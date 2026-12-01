import { useEffect, useMemo, useState, ZH_FONT } from "./kit";
import { SpeakBtn, wordAudio, isSpeechMuted, speakSeq } from "./audio";
import { checkIn, ciCur, usePet } from "./pet";
import { ChatSheet } from "./chatui";
import { goTab, lastView, setDock, useDockState } from "./dock";
import { IS_EN, L, LT, meaningOf, searchWords, wordOfDay } from "./vocab";
import { LSETS, type LSet } from "./listen";

export type Panel = "menu" | "chat" | "today" | "word" | "quiz" | "listen" | "lookup" | "checkin" | "settings";

const ITEMS: { id: Panel | "pet" | "continue" | "shop"; icon: string; zh: string; vi: string; en: string }[] = [
  { id: "chat", icon: "💬", zh: "和我聊天", vi: "Trò chuyện với mình", en: "Chat with me" },
  { id: "pet", icon: "🏡", zh: "进入宠物页面", vi: "Vào trang thú cưng", en: "Go to pet page" },
  { id: "today", icon: "🎯", zh: "今日任务", vi: "Nhiệm vụ hôm nay", en: "Today's tasks" },
  { id: "continue", icon: "▶️", zh: "继续上次学习", vi: "Học tiếp lần trước", en: "Continue last study" },
  { id: "word", icon: "📗", zh: "每日一词", vi: "Từ của ngày", en: "Word of the day" },
  { id: "quiz", icon: "✏️", zh: "快速复习小测验", vi: "Ôn nhanh", en: "Quick review quiz" },
  { id: "listen", icon: "🎧", zh: "听力一题", vi: "Một câu nghe", en: "One listening question" },
  { id: "lookup", icon: "🔍", zh: "查词", vi: "Tra từ", en: "Look up a word" },
  { id: "checkin", icon: "📅", zh: "打卡 / 连续天数", vi: "Điểm danh / chuỗi ngày", en: "Check-in / streak" },
  { id: "shop", icon: "🛍️", zh: "商店", vi: "Cửa hàng", en: "Shop" },
  { id: "settings", icon: "⚙️", zh: "设置", vi: "Cài đặt", en: "Settings" },
];

function lab(it: { zh: string; vi: string; en: string }) { return IS_EN ? `${it.zh} · ${it.en}` : `${it.zh} · ${it.vi}`; }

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
    : (
      <div className="hsk-dock-menu" style={{ width: "min(92vw, 300px)", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.9)", borderRadius: 22, boxShadow: "0 12px 36px rgba(var(--dp),0.22)", padding: 8, maxHeight: "min(62vh, 520px)", overflow: "auto" }}>
        {ITEMS.map((it, i) => (
          <button key={it.id} type="button" className={i === 0 ? "hsk-dock-pri" : undefined} onClick={() => act(it.id)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, textAlign: "left", cursor: "pointer", border: "none", background: i === 0 ? "linear-gradient(135deg,var(--g1),var(--g2))" : "transparent", color: i === 0 ? "#fff" : "var(--ink-c)", borderRadius: 14, padding: "9px 10px", fontFamily: "inherit", fontSize: 13.5, fontWeight: i === 0 ? 800 : 650, marginBottom: 2 }}>
            <span style={{ width: 22, textAlign: "center" }}>{it.icon}</span>
            <span>{lab(it)}</span>
          </button>
        ))}
      </div>
    );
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

