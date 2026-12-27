import { NavIcon } from "./uiicons";
import { useEffect, useRef, useState, ZH_FONT } from "./kit";
import { PetSvg, stageOf, usePet } from "./pet";
import { isSpeechMuted, speakText, stopSpeech, useSpeaking } from "./audio";
import { IS_EN, L, LT, LESSON_TITLES, lessonShortLabel, meaningOf, wordsForLesson, type SiteWord } from "./vocab";
import { MODES, cannedRefuse, cuteError, hasAi, parseReply, streamChat, systemPrompt, stripPinyin, type ChatMode, type ChatGenOpts } from "./gemini";
import { CHAT_DAILY_CAP, canSendChat, chatHistory, chatLeft, claimChatXp, clearChat, pushChat, turnsForSend, type ChatMsg } from "./chat";

const SENT_KEY = "hsk4-chat-sent-v1";
type SentSess = { lesson: number | null; used: string[]; current: string | null };

function loadSent(): SentSess {
  try {
    const r = JSON.parse(localStorage.getItem(SENT_KEY) || "{}");
    const lesson = Number(r.lesson) || null;
    const used = Array.isArray(r.used) ? r.used.filter((x: unknown) => typeof x === "string") : [];
    const current = typeof r.current === "string" ? r.current : null;
    return { lesson: lesson && lesson >= 1 && lesson <= 20 ? lesson : null, used, current };
  } catch { return { lesson: null, used: [], current: null }; }
}
function saveSent(s: SentSess) { try { localStorage.setItem(SENT_KEY, JSON.stringify(s)); } catch { /* */ } }

/** Keep the chat sheet inside the visual viewport, lock page scroll, and close on back / Esc. */
function useChatFrame(onClose: () => void, histKey: string) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const popped = useRef(false);
  const close = () => {
    try {
      if (history.state && history.state[histKey]) { history.back(); return; }
    } catch { /* */ }
    onCloseRef.current();
  };
  useEffect(() => {
    popped.current = false;
    try { history.pushState({ ...(history.state && typeof history.state === "object" ? history.state : {}), [histKey]: 1 }, "", location.href); } catch { /* */ }
    const onPop = () => { popped.current = true; onCloseRef.current(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const prev = { overflow: body.style.overflow, position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width, htmlOv: html.style.overflow };
    html.classList.add("hsk-chat-lock");
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    const el = rootRef.current;
    const apply = () => {
      if (!el) return;
      const vv = window.visualViewport;
      if (!vv) { el.style.top = "0px"; el.style.left = "0px"; el.style.width = "100%"; el.style.height = ""; el.style.right = ""; el.style.bottom = ""; return; }
      el.style.top = `${vv.offsetTop}px`;
      el.style.left = `${vv.offsetLeft}px`;
      el.style.width = `${vv.width}px`;
      el.style.height = `${vv.height}px`;
      el.style.right = "auto";
      el.style.bottom = "auto";
    };
    apply();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", apply);
    vv?.addEventListener("scroll", apply);
    window.addEventListener("resize", apply);
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
      vv?.removeEventListener("resize", apply);
      vv?.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      html.classList.remove("hsk-chat-lock");
      body.style.overflow = prev.overflow;
      html.style.overflow = prev.htmlOv;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      window.scrollTo(0, scrollY);
      try { if (!popped.current && history.state && history.state[histKey]) history.back(); } catch { /* */ }
    };
  }, [histKey]);
  return { rootRef, close };
}


function TypingDots({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", gap: 5, padding: "8px 4px", alignItems: "center" }} aria-live="polite" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 7, height: 7, borderRadius: 99, background: "var(--acc)",
          animation: `hsk-dot 1s ease-in-out ${i * 0.16}s infinite`,
        }} />
      ))}
      <style>{`@keyframes hsk-dot{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-4px);opacity:1}}`}</style>
    </div>
  );
}

function labMode(id: ChatMode) { const m = MODES.find((x) => x.id === id); if (!m) return id; return IS_EN ? `${m.zh} · ${m.en}` : `${m.zh} · ${m.vi}`; }
function hintMode(id: ChatMode) { const m = MODES.find((x) => x.id === id); if (!m) return ""; return IS_EN ? m.hintEn : m.hintVi; }

const ZH_LINE = { fontFamily: ZH_FONT, fontSize: 16, fontWeight: 800, color: "var(--head)", lineHeight: "22px" } as const;

/** Chinese to read aloud: main line, then a Chinese follow-up tip if present. Never includes Vietnamese. */
export function spokenChatZh(zh: string, tip?: string): string {
  const a = (zh || "").trim();
  const b = (tip || "").trim();
  if (b && /[\u4e00-\u9fff]/.test(b)) return a ? a + "\n" + b : b;
  return a;
}

function Bubble({ text, pending }: { text: string; pending?: boolean }) {
  const p = parseReply(text);
  const has = p.zh || p.tr;
  const fixNone = !p.fix || /^(无|無|none)$/i.test(p.fix);
  const noteNone = !p.note || /^(无|無|none)$/i.test(p.note);
  const speaking = useSpeaking();
  const zh = p.zh || (!has ? stripPinyin(text) : "");
  return (
    <div className="hsk-chat-bubble" style={{ background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.8)", borderRadius: 18, padding: "10px 12px", maxWidth: "100%" }}>
      {zh ? <div lang="zh-Hans" className="hsk-chat-zh" style={ZH_LINE}>{zh}{pending ? "…" : ""}</div> : (pending ? <div style={{ color: "var(--muted)" }}>…</div> : null)}
      {p.tr ? <div style={{ fontSize: 13, color: "var(--ink-c)", marginTop: 4, lineHeight: "19px" }}>{p.tr}</div> : null}
      {!fixNone ? <div style={{ fontSize: 12.5, marginTop: 8, padding: "6px 8px", borderRadius: 12, background: "var(--soft1)", color: "var(--head)", lineHeight: "18px", whiteSpace: "pre-wrap" }}><span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="edit" size={14} /><span>{p.fix}</span></span></div> : null}
      {!noteNone ? <div style={{ fontSize: 12.5, marginTop: 8, padding: "6px 8px", borderRadius: 12, background: "var(--soft1)", color: "var(--head)", lineHeight: "18px", whiteSpace: "pre-wrap" }}>{p.note}</div> : null}
      {p.tip ? <div lang="zh-Hans" className="hsk-chat-tip" style={{ ...ZH_LINE, marginTop: 6 }}>{p.tip}</div> : null}
      {zh && !pending ? (
        <button type="button" className="hsk-chat-tts" aria-label="播放" onClick={() => { const said = spokenChatZh(zh, p.tip); if (speaking === "chat:" + said) stopSpeech(); else speakText(said, "chat:" + said); }}
          style={{ marginTop: 8, cursor: "pointer", border: "1.5px solid rgba(var(--pr),0.3)", background: speaking.startsWith("chat:") ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf2)", color: speaking.startsWith("chat:") ? "#fff" : "var(--acc)", borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 800, fontFamily: "inherit" }}><NavIcon name="speaker" size={14} active={speaking.startsWith("chat:")} /></button>
      ) : null}
    </div>
  );
}

function wordByHanzi(lesson: number, h: string): SiteWord | undefined {
  return wordsForLesson(lesson).find((w) => w.h === h);
}

function pickWord(lesson: number, used: string[]): SiteWord | null {
  const pool = wordsForLesson(lesson).filter((w) => !used.includes(w.h));
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function wordPromptText(w: SiteWord, left: number): string {
  const mean = meaningOf(w);
  const more = IS_EN
    ? (left > 0 ? `${left} word${left === 1 ? "" : "s"} left in this lesson.` : "This is the last word in this lesson.")
    : (left > 0 ? `Bài này còn ${left} từ nữa.` : "Đây là từ cuối của bài này.");
  return IS_EN
    ? `ZH: 请用「${w.h}」写一个句子。\nEN: Please make a sentence with 「${w.h}」${mean ? ` (${mean})` : ""}. ${more}\nFIX: 无\nTIP:`
    : `ZH: 请用「${w.h}」写一个句子。\nVI: Hãy đặt một câu với 「${w.h}」${mean ? ` (${mean})` : ""}. ${more}\nFIX: 无\nTIP:`;
}

function exhaustedText(): string {
  return IS_EN
    ? "ZH: 这一课的生词都练习过一遍了。你可以换一课，或者再练一次这一课。\nEN: You have practised every word in this lesson. Pick another lesson, or practise this one again.\nFIX: 无\nTIP:"
    : "ZH: 这一课的生词都练习过一遍了。你可以换一课，或者再练一次这一课。\nVI: Bạn đã luyện hết từ mới của bài này. Có thể đổi bài, hoặc luyện lại bài này.\nFIX: 无\nTIP:";
}

function introCopy(mode: ChatMode): { zh: string; tr: string } | null {
  if (mode === "sent") {
    return IS_EN
      ? { zh: "这是「生词造句」练习。先点下面一课，我会从这一课的生词表里抽出一个词（不会临时编词）。请用这个词写一句中文发给我。我会告诉你对不对，帮你改得更自然，再用英文简单说明，然后给你下一个词。随时可以换课。", tr: "This is “Make a sentence”. First pick a lesson below. I will randomly choose a word from that lesson’s word list (not one I invent). Write a Chinese sentence with it and send it; I will say if it is right, suggest a better version, briefly explain in English, then give you another word. You can change lessons any time." }
      : { zh: "这是「生词造句」练习。先点下面一课，我会从这一课的生词表里抽出一个词（不会临时编词）。请用这个词写一句中文发给我。我会告诉你对不对，帮你改得更自然，再用越南语简单说明，然后给你下一个词。随时可以换课。", tr: "Đây là phần «Đặt câu từ mới». Hãy chọn một bài bên dưới. Mình sẽ lấy ngẫu nhiên một từ trong danh sách từ mới của bài đó (không bịa từ). Bạn đặt một câu tiếng Trung rồi gửi; mình nhận xét đúng sai, sửa cho tự nhiên hơn, giải thích ngắn bằng tiếng Việt, rồi đưa từ tiếp theo. Bạn có thể đổi bài bất cứ lúc nào." };
  }
  if (mode === "write") {
    return IS_EN
      ? { zh: "这是「写作练习」。你可以把已经写好的短文或长文直接粘贴到下面。我会给出总的意见、改正后的版本，并列出主要修改和英文说明。", tr: "This is “Writing practice”. Paste a short or long essay below. I will give an overall comment, a corrected version, and a list of key changes with short English explanations." }
      : { zh: "这是「写作练习」。你可以把已经写好的短文或长文直接粘贴到下面。我会给出总的意见、改正后的版本，并列出主要修改和越南语说明。", tr: "Đây là phần «Luyện viết». Bạn có thể dán đoạn văn ngắn hoặc bài viết dài vào ô bên dưới. Mình sẽ nhận xét chung, đưa bản đã sửa, và liệt kê những chỗ sửa chính kèm giải thích tiếng Việt." };
  }
  return null;
}

function genOpts(mode: ChatMode): ChatGenOpts | undefined {
  if (mode === "write") return { firstMs: 20_000, totalMs: 80_000, maxOutputTokens: 3072 };
  if (mode === "sent") return { firstMs: 12_000, totalMs: 50_000, maxOutputTokens: 1024 };
  return undefined;
}

export function ChatSheet({ onClose }: { onClose: () => void }) {
  const s = usePet();
  const name = s.pet ? s.name : (IS_EN ? "Buddy" : "Bạn nhỏ");
  const [mode, setMode] = useState<ChatMode>("free");
  const [msgs, setMsgs] = useState(() => chatHistory("pet", "free"));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [left, setLeft] = useState(() => chatLeft());
  const [stream, setStream] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [sent, setSent] = useState<SentSess>(() => loadSent());
  const [picking, setPicking] = useState(() => !loadSent().lesson);
  const box = useRef<HTMLDivElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const recRef = useRef<any>(null);
  const [listening, setListening] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const lastUser = useRef("");
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const sentRef = useRef(sent);
  sentRef.current = sent;

  const refresh = (m = mode) => setMsgs(chatHistory("pet", m));

  useEffect(() => {
    if (!box.current) return;
    if (mode === "sent" && (picking || !sent.lesson)) { box.current.scrollTop = 0; return; }
    box.current.scrollTop = box.current.scrollHeight;
  }, [msgs, stream, busy, picking, sent.lesson, sent.current, mode]);
  useEffect(() => () => { abort.current?.abort(); stopSpeech(); try { recRef.current?.stop(); } catch { /* */ } }, []);

  const resizeTa = () => {
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    const min = mode === "write" ? 108 : 44;
    const cap = Math.floor((window.visualViewport?.height || window.innerHeight) * (mode === "write" ? 0.42 : 0.28));
    el.style.height = Math.min(Math.max(el.scrollHeight, min), Math.max(min, cap)) + "px";
  };
  useEffect(() => { resizeTa(); }, [draft, mode]);

  const hasMic = typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const presentWord = (sess: SentSess, word: SiteWord | null, usedAfter: string[]) => {
    const poolN = wordsForLesson(sess.lesson || 0).length;
    if (!word) {
      const next: SentSess = { ...sess, used: usedAfter, current: null };
      setSent(next); saveSent(next);
      pushChat("pet", { role: "model", text: exhaustedText(), at: Date.now(), mode: "sent" });
      refresh("sent");
      return;
    }
    const next: SentSess = { ...sess, used: usedAfter, current: word.h };
    setSent(next); saveSent(next);
    const leftN = Math.max(0, poolN - usedAfter.length - 1);
    pushChat("pet", { role: "model", text: wordPromptText(word, leftN), at: Date.now(), mode: "sent" });
    refresh("sent");
  };

  const chooseLesson = (n: number) => {
    const w = pickWord(n, []);
    const next: SentSess = { lesson: n, used: [], current: w ? w.h : null };
    setSent(next); saveSent(next);
    setPicking(false);
    setErr("");
    if (w) presentWord(next, w, []);
    else presentWord(next, null, []);
  };

  const changeLesson = () => {
    setPicking(true);
    setErr("");
  };

  const redoLesson = () => {
    if (!sent.lesson) { setPicking(true); return; }
    chooseLesson(sent.lesson);
  };

  const switchMode = (id: ChatMode) => {
    if (id === mode) return;
    abort.current?.abort();
    setBusy(false);
    setStream("");
    setErr("");
    setCanRetry(false);
    setDraft("");
    setMode(id);
    setMsgs(chatHistory("pet", id));
    if (id === "sent") setPicking(!loadSent().lesson);
  };

  const send = async (text: string, opts?: { reuseUser?: boolean }) => {
    const t = text.trim();
    if (!t || busy) return;
    setErr("");
    setCanRetry(false);
    if (!hasAi()) { setErr(cuteError(0, "no-key")); return; }
    if (mode === "sent" && (picking || !sent.lesson || !sent.current)) {
      setErr(IS_EN ? "Please pick a lesson first." : "Hãy chọn một bài trước đã nhé.");
      setPicking(true);
      return;
    }
    if (!opts?.reuseUser) {
      if (!canSendChat()) { setErr(IS_EN ? `Today's chat limit (${CHAT_DAILY_CAP}) is reached. See you tomorrow!` : `Hôm nay đã đủ ${CHAT_DAILY_CAP} lượt trò chuyện. Mai mình nói tiếp nhé!`); return; }
      const user: ChatMsg = { role: "user", text: t, at: Date.now(), mode };
      pushChat("pet", user);
      refresh();
      setDraft("");
    }
    lastUser.current = t;
    setBusy(true);
    setStream("");
    const ac = new AbortController();
    abort.current = ac;
    const cur = sentRef.current;
    const extra = mode === "sent" && cur.current
      ? { word: cur.current, meaning: meaningOf(wordByHanzi(cur.lesson || 0, cur.current) || { h: cur.current, p: "", pos: "", vi: "", en: "", hv: "", l: 0 }), lesson: cur.lesson || undefined }
      : undefined;
    const sys = systemPrompt(mode, undefined, name, s.pet, extra);
    const turnLimit = mode === "write" ? 4 : mode === "sent" ? 16 : 24;
    const turns = turnsForSend("pet", mode, turnLimit);
    if (mode === "sent" && extra?.word) {
      const last = turns[turns.length - 1];
      if (last && last.role === "user") {
        last.text = `请直接评审下面这句造句（指定词：${extra.word}）。这一句就是学员的答案，不要再让学员写一遍。\n${last.text}`;
      }
    }
    try {
      const { text: raw } = await streamChat(sys, turns, (all) => setStream(all), ac.signal, genOpts(mode));
      const out = raw && raw.trim() ? raw : cannedRefuse();
      const usedMode = modeRef.current;
      pushChat("pet", { role: "model", text: out, at: Date.now(), mode: usedMode });
      refresh(usedMode);
      const got = claimChatXp();
      if (got && !isSpeechMuted()) {
        const parsed = parseReply(out);
        const said = spokenChatZh(parsed.zh, parsed.tip);
        if (said) speakText(said, "chat:" + said);
      }
      const refused = /这个话题我们先不聊/.test(out);
      if (usedMode === "sent" && !refused) {
        const sess = sentRef.current;
        const used = sess.current && !sess.used.includes(sess.current) ? [...sess.used, sess.current] : sess.used.slice();
        const nxt = sess.lesson ? pickWord(sess.lesson, used) : null;
        presentWord({ ...sess, used, current: null }, nxt, used);
      }
    } catch (e: any) {
      if (e?.message === "abort") {
        /* user stopped or left */
      } else if (e?.code === 451 || e?.message === "safety") {
        const out = cannedRefuse();
        pushChat("pet", { role: "model", text: out, at: Date.now(), mode: modeRef.current });
        refresh(modeRef.current);
      } else {
        setErr(cuteError(e?.code, e?.message));
        setCanRetry(true);
      }
    } finally {
      setStream("");
      setBusy(false);
      setLeft(chatLeft());
      abort.current = null;
    }
  };

  const toggleMic = () => {
    if (listening) { try { recRef.current?.stop(); } catch { /* */ } setListening(false); return; }
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "zh-CN"; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (ev: any) => { const t = ev.results?.[0]?.[0]?.transcript; if (t) setDraft((d) => (d ? d + " " : "") + t); };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    try { rec.start(); setListening(true); } catch { setListening(false); }
  };

  const { rootRef, close } = useChatFrame(onClose, "hsk4Chat");
  const st = stageOf(s);
  const intro = introCopy(mode);
  const showPicker = mode === "sent" && (picking || !sent.lesson);
  const showIntro = !!intro && (mode === "sent" ? showPicker : msgs.length === 0);
  const ph = mode === "write"
    ? LT("Dán hoặc viết bài của bạn vào đây…", "Paste or type your writing here…")
    : mode === "sent"
      ? LT("Dùng từ này đặt một câu tiếng Trung…", "Write a Chinese sentence with this word…")
      : LT("Nhập tiếng Trung…", "Type in Chinese…");

  return (
    <div className="hsk-chat-sheet" ref={rootRef} role="dialog" aria-modal="true" aria-label={L("和我聊天", "Trò chuyện với mình", "Chat with me")}>
      <div className="hsk-chat-panel">
        <header className="hsk-chat-head">
          <button type="button" className="hsk-chat-back" onClick={close} aria-label={L("返回", "Quay lại", "Back")}>
            <span aria-hidden="true">←</span>
            <span>{L("返回", "Quay lại", "Back")}</span>
          </button>
          <div className="hsk-chat-who">
            <div className="hsk-chat-av" aria-hidden="true">{s.pet ? <PetSvg kind={s.pet} stage={st} equip={s.equip} size={36} lite /> : <NavIcon name="paw" size={20} />}</div>
            <div className="hsk-chat-who-text">
              <div className="hsk-chat-name">{name}</div>
              <div className="hsk-chat-left">{IS_EN ? `${left} left today` : `Còn ${left} lượt`}</div>
            </div>
          </div>
          <button type="button" className="hsk-chat-clear" onClick={() => {
            if (confirm(LT("Xóa lịch sử trò chuyện?", "Clear chat history?"))) {
              clearChat("pet");
              setMsgs([]);
              const blank: SentSess = { lesson: null, used: [], current: null };
              setSent(blank); saveSent(blank);
              if (mode === "sent") setPicking(true);
            }
          }}>{LT("Xóa", "Clear")}</button>
          <button type="button" className="hsk-chat-x" onClick={close} aria-label={LT("Đóng", "Close")}>×</button>
        </header>
        <div className="hsk-chat-modes" role="tablist" aria-label={L("聊天模式", "Chế độ trò chuyện", "Chat modes")}>
          {MODES.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} className={"hsk-chat-mode" + (mode === m.id ? " on" : "")} onClick={() => switchMode(m.id)}>
              <span className="hsk-chat-mode-zh">{m.zh}</span>
              <span className="hsk-chat-mode-vi">{IS_EN ? m.en : m.vi}</span>
            </button>
          ))}
        </div>
        <div className="hsk-chat-hint">{hintMode(mode)}</div>
        {mode === "sent" && sent.lesson && !showPicker ? (
          <div className="hsk-chat-lessonbar">
            <span className="hsk-chat-lessonname">{lessonShortLabel(sent.lesson)}{!IS_EN && LESSON_TITLES[sent.lesson - 1] ? ` · ${LESSON_TITLES[sent.lesson - 1].vi}` : ""}</span>
            <button type="button" onClick={changeLesson}>{LT("换一课 · Đổi bài", "Change lesson")}</button>
            {!sent.current && sent.used.length > 0 ? <button type="button" onClick={redoLesson}>{LT("再练一遍 · Luyện lại", "Practise again")}</button> : null}
          </div>
        ) : null}
        {showIntro ? (
          <div className="hsk-chat-intro" style={{ margin: "0 12px 8px", flex: "0 0 auto" }}>
            <div lang="zh-Hans" style={ZH_LINE}>{intro.zh}</div>
            <div style={{ fontSize: 13, color: "var(--ink-c)", marginTop: 6, lineHeight: "19px" }}>{intro.tr}</div>
          </div>
        ) : null}
        <div className="hsk-chat-log" ref={box} style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "8px 12px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
          {!intro && msgs.length === 0 && !stream ? (
            <div className="hsk-chat-empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "18px 8px 8px", gap: 4 }}>
              <div style={{ width: 132, height: 132, filter: "drop-shadow(0 8px 14px rgba(var(--dp),0.18))" }}>
                {s.pet ? <PetSvg kind={s.pet} stage={Math.max(1, st)} equip={s.equip} size={132} /> : <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}><NavIcon name="paw" size={56} /></div>}
              </div>
              <div style={{ position: "relative", maxWidth: 320, background: "linear-gradient(135deg,var(--sf-c),var(--soft1))", border: "1.5px solid rgba(var(--bd),0.95)", borderRadius: 20, padding: "12px 16px", boxShadow: "0 8px 22px rgba(var(--dp),0.14)", fontSize: 13.5, color: "var(--ink-c)", lineHeight: "20px", textAlign: "center" }}>
                <span aria-hidden style={{ position: "absolute", top: -8, left: "50%", width: 14, height: 14, transform: "translateX(-50%) rotate(45deg)", background: "var(--sf-c)", borderLeft: "1.5px solid rgba(var(--bd),0.95)", borderTop: "1.5px solid rgba(var(--bd),0.95)" }} />
                <div lang="zh-Hans" style={{ fontFamily: ZH_FONT, fontSize: 16, fontWeight: 800, color: "var(--head)", marginBottom: 4 }}>你好！我是{s.pet && s.name ? s.name : "你的小伙伴"}</div>
                <div>{LT("Xin chào! Gửi một câu tiếng Trung, mình sẽ trả lời ngắn, có nghĩa tiếng Việt, đồng thời sửa nhẹ giúp bạn.", "Hi! Send a Chinese sentence and I’ll reply in short Chinese with an English translation, and gently correct you.")}</div>
              </div>
            </div>
          ) : null}
          {showPicker ? (
            <div className="hsk-chat-picker" role="list">
              {LESSON_TITLES.map((tt, i) => {
                const n = i + 1;
                return (
                  <button key={n} type="button" role="listitem" className="hsk-chat-pick" onClick={() => chooseLesson(n)}>
                    <b>第{n}课</b>
                    <span className="hsk-chat-pick-zh">{tt.zh}</span>
                    <span className="hsk-chat-pick-vi">{IS_EN ? tt.en : tt.vi}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
          {msgs.map((m, i) => m.role === "user"
            ? <div key={i} style={{ alignSelf: "flex-end", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", borderRadius: 16, padding: "8px 12px", maxWidth: "85%", fontSize: 14, lineHeight: "20px", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{m.text}</div>
            : <div key={i} style={{ alignSelf: "flex-start", maxWidth: "92%" }}><Bubble text={m.text} /></div>
          )}
          {busy && stream ? <div style={{ alignSelf: "flex-start", maxWidth: "92%" }}><Bubble text={stream} pending /></div> : null}
          {busy && !stream ? <TypingDots label={LT("Đang nghĩ…", "Thinking…")} /> : null}
        </div>
        {err ? (
          <div style={{ margin: "0 12px 8px", padding: "8px 10px", borderRadius: 12, background: "var(--soft1)", color: "var(--head)", fontSize: 13, display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ flex: 1 }}>{err}</span>
            {canRetry ? (
              <button type="button" onClick={() => send(lastUser.current, { reuseUser: true })} style={{ cursor: "pointer", flex: "0 0 auto", border: "none", borderRadius: 999, padding: "6px 10px", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit", fontSize: 12 }}>
                {LT("重试 · Thử lại", "Retry")}
              </button>
            ) : null}
          </div>
        ) : null}
        <form className="hsk-chat-input" onSubmit={(e) => { e.preventDefault(); send(draft); }} style={{ display: "flex", gap: 6, padding: "8px 10px calc(10px + env(safe-area-inset-bottom, 0px))", borderTop: "1px solid rgba(var(--bd),0.6)", alignItems: "flex-end", flex: "0 0 auto" }}>
          {hasMic ? (
            <button type="button" onClick={toggleMic} aria-label="mic" style={{ cursor: "pointer", width: 40, height: 40, borderRadius: 999, border: "1.5px solid rgba(var(--bd),0.8)", background: listening ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)", color: listening ? "#fff" : "var(--head)", flex: "0 0 auto", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><NavIcon name="mic" size={18} active={listening} /></button>
          ) : null}
          <textarea ref={ta} value={draft} onChange={(e) => setDraft(e.target.value)} rows={mode === "write" ? 5 : 2} disabled={busy}
            placeholder={ph}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              if (mode === "write") {
                if (e.ctrlKey || e.metaKey) { e.preventDefault(); send(draft); }
                return;
              }
              if (!e.shiftKey) { e.preventDefault(); send(draft); }
            }}
            style={{ flex: 1, resize: "none", overflowY: "auto", borderRadius: 14, border: "1.5px solid rgba(var(--bd),0.8)", background: "var(--sf-c)", color: "var(--ink-c)", padding: "8px 10px", fontFamily: "inherit", fontSize: 15, lineHeight: "20px", minHeight: mode === "write" ? 108 : 44, maxHeight: mode === "write" ? "42vh" : "28vh" }} />
          <button type="submit" disabled={busy || !draft.trim()} style={{ cursor: "pointer", height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit", opacity: busy || !draft.trim() ? 0.5 : 1 }}>{LT("Gửi", "Send")}</button>
        </form>
      </div>
    </div>
  );
}
