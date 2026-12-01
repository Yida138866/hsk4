import { useEffect, useRef, useState, ZH_FONT } from "./kit";
import { PetSvg, stageOf, usePet } from "./pet";
import { isSpeechMuted, speakText, stopSpeech, useSpeaking } from "./audio";
import { IS_EN, L, LT } from "./vocab";
import { MODES, SCENES, cannedRefuse, cuteError, hasAi, parseReply, streamChat, systemPrompt, stripPinyin, type ChatMode, type RoleScene } from "./gemini";
import { CHAT_DAILY_CAP, canSendChat, chatHistory, chatLeft, claimChatXp, clearChat, pushChat, turnsForSend } from "./chat";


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

function labMode(id: ChatMode) { const m = MODES.find((x) => x.id === id)!; return IS_EN ? `${m.zh} · ${m.en}` : `${m.zh} · ${m.vi}`; }
function hintMode(id: ChatMode) { const m = MODES.find((x) => x.id === id)!; return IS_EN ? m.hintEn : m.hintVi; }
function labScene(id: RoleScene) { const s = SCENES.find((x) => x.id === id)!; return IS_EN ? `${s.zh} · ${s.en}` : `${s.zh} · ${s.vi}`; }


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
  const speaking = useSpeaking();
  const zh = p.zh || (!has ? stripPinyin(text) : "");
  return (
    <div className="hsk-chat-bubble" style={{ background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.8)", borderRadius: 18, padding: "10px 12px", maxWidth: "100%" }}>
      {zh ? <div lang="zh-Hans" className="hsk-chat-zh" style={ZH_LINE}>{zh}{pending ? "…" : ""}</div> : (pending ? <div style={{ color: "var(--muted)" }}>…</div> : null)}
      {p.tr ? <div style={{ fontSize: 13, color: "var(--ink-c)", marginTop: 4, lineHeight: "19px" }}>{p.tr}</div> : null}
      {!fixNone ? <div style={{ fontSize: 12.5, marginTop: 8, padding: "6px 8px", borderRadius: 12, background: "var(--soft1)", color: "var(--head)", lineHeight: "18px" }}>✏️ {p.fix}</div> : null}
      {p.tip ? <div lang="zh-Hans" className="hsk-chat-tip" style={{ ...ZH_LINE, marginTop: 6 }}>{p.tip}</div> : null}
      {zh && !pending ? (
        <button type="button" className="hsk-chat-tts" aria-label="播放" onClick={() => { const said = spokenChatZh(zh, p.tip); if (speaking === "chat:" + said) stopSpeech(); else speakText(said, "chat:" + said); }}
          style={{ marginTop: 8, cursor: "pointer", border: "1.5px solid rgba(var(--pr),0.3)", background: speaking.startsWith("chat:") ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf2)", color: speaking.startsWith("chat:") ? "#fff" : "var(--acc)", borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 800, fontFamily: "inherit" }}>🔊</button>
      ) : null}
    </div>
  );
}

export function ChatSheet({ onClose }: { onClose: () => void }) {
  const s = usePet();
  const name = s.pet ? s.name : (IS_EN ? "Buddy" : "Bạn nhỏ");
  const [mode, setMode] = useState<ChatMode>("free");
  const [scene, setScene] = useState<RoleScene>("canteen");
  const [msgs, setMsgs] = useState(() => chatHistory("pet"));
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [left, setLeft] = useState(() => chatLeft());
  const [stream, setStream] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const recRef = useRef<any>(null);
  const [listening, setListening] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const lastUser = useRef("");

  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs, stream, busy]);
  useEffect(() => () => { abort.current?.abort(); stopSpeech(); try { recRef.current?.stop(); } catch { /* */ } }, []);

  const hasMic = typeof window !== "undefined" && !!( (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition );

  const send = async (text: string, opts?: { reuseUser?: boolean }) => {
    const t = text.trim();
    if (!t || busy) return;
    setErr("");
    setCanRetry(false);
    if (!hasAi()) { setErr(cuteError(0, "no-key")); return; }
    if (!opts?.reuseUser) {
      if (!canSendChat()) { setErr(IS_EN ? `Today's chat limit (${CHAT_DAILY_CAP}) is reached. See you tomorrow!` : `Hôm nay đã đủ ${CHAT_DAILY_CAP} lượt trò chuyện. Mai mình nói tiếp nhé!`); return; }
      const user: { role: "user"; text: string; at: number; mode: ChatMode } = { role: "user", text: t, at: Date.now(), mode };
      pushChat("pet", user);
      setMsgs(chatHistory("pet"));
      setDraft("");
    }
    lastUser.current = t;
    setBusy(true);
    setStream("");
    const ac = new AbortController();
    abort.current = ac;
    const sys = systemPrompt(mode, mode === "role" ? scene : undefined, name, s.pet);
    const turns = turnsForSend("pet");
    try {
      const { text: raw } = await streamChat(sys, turns, (all) => setStream(all), ac.signal);
      const out = raw && raw.trim() ? raw : cannedRefuse();
      pushChat("pet", { role: "model", text: out, at: Date.now(), mode });
      setMsgs(chatHistory("pet"));
      const got = claimChatXp();
      if (got && !isSpeechMuted()) {
        const parsed = parseReply(out);
        const said = spokenChatZh(parsed.zh, parsed.tip);
        if (said) speakText(said, "chat:" + said);
      }
    } catch (e: any) {
      if (e?.message === "abort") {
        /* user stopped or left */
      } else if (e?.code === 451 || e?.message === "safety") {
        const out = cannedRefuse();
        pushChat("pet", { role: "model", text: out, at: Date.now(), mode });
        setMsgs(chatHistory("pet"));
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

  return (
    <div className="hsk-chat-sheet" ref={rootRef} role="dialog" aria-modal="true" aria-label={L("和我聊天", "Trò chuyện với mình", "Chat with me")}>
      <div className="hsk-chat-panel">
        <header className="hsk-chat-head">
          <button type="button" className="hsk-chat-back" onClick={close} aria-label={L("返回", "Quay lại", "Back")}>
            <span aria-hidden="true">←</span>
            <span>{L("返回", "Quay lại", "Back")}</span>
          </button>
          <div className="hsk-chat-who">
            <div className="hsk-chat-av" aria-hidden="true">{s.pet ? <PetSvg kind={s.pet} stage={st} equip={s.equip} size={36} lite /> : <span>🐾</span>}</div>
            <div className="hsk-chat-who-text">
              <div className="hsk-chat-name">{name}</div>
              <div className="hsk-chat-left">{IS_EN ? `${left} left today` : `Hôm nay còn ${left} lượt`}</div>
            </div>
          </div>
          <button type="button" className="hsk-chat-clear" onClick={() => { if (confirm(LT("Xóa lịch sử trò chuyện?", "Clear chat history?"))) { clearChat("pet"); setMsgs([]); } }}>{LT("Xóa", "Clear")}</button>
          <button type="button" className="hsk-chat-x" onClick={close} aria-label={LT("Đóng", "Close")}>×</button>
        </header>
        <div className="hsk-chat-modes" style={{ display: "flex", gap: 6, padding: "8px 10px 4px", overflowX: "auto" }}>
          {MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)} style={{ cursor: "pointer", flex: "0 0 auto", borderRadius: 999, border: mode === m.id ? "none" : "1.5px solid rgba(var(--pr),0.3)", background: mode === m.id ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)", color: mode === m.id ? "#fff" : "var(--head)", padding: "6px 10px", fontSize: 12, fontWeight: 800, fontFamily: "inherit" }}>{labMode(m.id)}</button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: "var(--muted)", padding: "0 12px 6px" }}>{hintMode(mode)}</div>
        {mode === "role" ? (
          <div style={{ display: "flex", gap: 6, padding: "0 10px 8px", overflowX: "auto" }}>
            {SCENES.map((sc) => (
              <button key={sc.id} type="button" onClick={() => setScene(sc.id)} style={{ cursor: "pointer", flex: "0 0 auto", borderRadius: 999, border: scene === sc.id ? "none" : "1.5px solid rgba(var(--pr),0.25)", background: scene === sc.id ? "var(--soft1)" : "var(--sf-c)", color: "var(--head)", padding: "5px 10px", fontSize: 12, fontWeight: 700, fontFamily: "inherit" }}>{labScene(sc.id)}</button>
            ))}
          </div>
        ) : null}
        <div className="hsk-chat-log" ref={box} style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "8px 12px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
          {msgs.length === 0 && !stream ? (
            <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: "20px", padding: "8px 4px" }}>
              {LT("Xin chào! Gửi một câu tiếng Trung, mình sẽ trả lời ngắn, có nghĩa tiếng Việt, đồng thời sửa nhẹ giúp bạn.", "Hi! Send a Chinese sentence and I’ll reply in short Chinese with an English translation, and gently correct you.")}
            </div>
          ) : null}
          {msgs.map((m, i) => m.role === "user"
            ? <div key={i} style={{ alignSelf: "flex-end", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", borderRadius: 16, padding: "8px 12px", maxWidth: "85%", fontSize: 14, lineHeight: "20px" }}>{m.text}</div>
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
            <button type="button" onClick={toggleMic} aria-label="mic" style={{ cursor: "pointer", width: 40, height: 40, borderRadius: 999, border: "1.5px solid rgba(var(--bd),0.8)", background: listening ? "linear-gradient(135deg,var(--g1),var(--g2))" : "var(--sf-c)", color: listening ? "#fff" : "var(--head)", flex: "0 0 auto" }}>🎤</button>
          ) : null}
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} disabled={busy}
            placeholder={LT("Nhập tiếng Trung…", "Type in Chinese…")}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(draft); } }}
            style={{ flex: 1, resize: "none", borderRadius: 14, border: "1.5px solid rgba(var(--bd),0.8)", background: "var(--sf-c)", color: "var(--ink-c)", padding: "8px 10px", fontFamily: "inherit", fontSize: 15, lineHeight: "20px" }} />
          <button type="submit" disabled={busy || !draft.trim()} style={{ cursor: "pointer", height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: "linear-gradient(135deg,var(--g1),var(--g2))", color: "#fff", fontWeight: 800, fontFamily: "inherit", opacity: busy || !draft.trim() ? 0.5 : 1 }}>{LT("Gửi", "Send")}</button>
        </form>
      </div>
    </div>
  );
}
