import { NavIcon } from "./uiicons";
import { ZH_FONT } from "./kit";
import { checkIn, ciCur, usePet } from "./pet";
import { ChatSheet } from "./chatui";
import { goTab, setDock, useDockState } from "./dock";
import { IS_EN, L, LT } from "./vocab";

export type Panel = "menu" | "chat" | "checkin";
type MenuId = "chat" | "pet" | "checkin";

const ITEMS: { id: MenuId; zh: string; vi: string; en: string; dVi: string; dEn: string }[] = [
  { id: "chat", zh: "和我聊天", vi: "Trò chuyện với mình", en: "Chat with me", dVi: "Luyện nói tiếng Trung đơn giản với thú cưng.", dEn: "Practise simple spoken Chinese with your pet." },
  { id: "pet", zh: "进入宠物页面", vi: "Vào trang thú cưng", en: "Go to pet page", dVi: "Cho ăn, đổi trang phục và xem bạn lớn lên.", dEn: "Feed, dress up, and see your pet grow." },
  { id: "checkin", zh: "打卡", vi: "Điểm danh", en: "Check-in", dVi: "Điểm danh hôm nay và xem chuỗi ngày học.", dEn: "Check in today and see your study streak." },
];

function lab(it: { zh: string; vi: string; en: string }) { return IS_EN ? `${it.zh} · ${it.en}` : `${it.zh} · ${it.vi}`; }
function desc(it: { dVi: string; dEn: string }) { return IS_EN ? it.dEn : it.dVi; }

const ICON_BG: Record<string, [string, string]> = {
  chat: ["#ff8ec8", "#c989ff"],
  pet: ["#ffb3d0", "#ffd27a"],
  checkin: ["#ff9a7a", "#ffd27a"],
};

function MenuIcon({ id, size = 48 }: { id: string; size?: number }) {
  const g = "mi-" + id;
  const [a, b] = ICON_BG[id] || ["#ff8ec8", "#c989ff"];
  let art: any = null;
  if (id === "chat") art = (
    <>
      <path d="M13 19c0-4.2 3.6-7.5 9.2-7.5h6.6c5.6 0 9.2 3.3 9.2 7.5v6.2c0 4.2-3.6 7.5-9.2 7.5h-3.2l-5.6 4.6v-4.6H22.2C16.6 32.7 13 29.4 13 25.2z" fill="#fff" />
      <path d="M22.5 21.2c.7-1.1 2.2-1.1 2.9 0l.3.5.3-.5c.7-1.1 2.2-1.1 2.9 0 .8 1.2-.2 2.7-3.2 4.7-3-2-4-3.5-3.2-4.7z" fill="#ff6aa3" />
    </>
  );
  else if (id === "pet") art = (
    <>
      <ellipse cx="24" cy="30" rx="8.2" ry="6.6" fill="#fff" />
      <ellipse cx="14.6" cy="23.2" rx="3.1" ry="3.8" fill="#fff" transform="rotate(-18 14.6 23.2)" />
      <ellipse cx="20.6" cy="17.6" rx="3" ry="3.8" fill="#fff" />
      <ellipse cx="27.4" cy="17.6" rx="3" ry="3.8" fill="#fff" />
      <ellipse cx="33.4" cy="23.2" rx="3.1" ry="3.8" fill="#fff" transform="rotate(18 33.4 23.2)" />
      <ellipse cx="24" cy="30.6" rx="4.2" ry="3.2" fill="#ff8fb8" opacity="0.55" />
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
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "0 0 auto", display: "block", filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.12))" }}>
      <defs>
        <linearGradient id={g} x1="8" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x="1.2" y="1.2" width="45.6" height="45.6" rx="14" fill={`url(#${g})`} stroke="rgba(255,255,255,0.7)" strokeWidth="1.6" />
      <circle cx="14" cy="13" r="6.5" fill="rgba(255,255,255,0.38)" />
      {art}
    </svg>
  );
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function sheet(children: any, title: string, onBack: () => void) {
  return (
    <div className="hsk-dock-sheet" style={{ width: "min(calc(100vw - 24px), 332px)", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.9)", borderRadius: 24, boxShadow: "0 12px 36px rgba(var(--dp),0.22)", padding: 12, boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <button type="button" onClick={onBack} style={{ cursor: "pointer", border: "none", background: "transparent", color: "var(--acc)", fontWeight: 800, fontFamily: "inherit", fontSize: 13 }}>{LT("← Menu", "← Menu")}</button>
        <div style={{ flex: 1, fontWeight: 800, color: "var(--head)", fontSize: 14 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

function CheckinPanel({ onBack }: { onBack: () => void }) {
  const s = usePet();
  const done = !!s.pet && s.ciLast === todayStr();
  const streak = ciCur(s);
  return sheet(
    <div style={{ textAlign: "center", padding: "6px 4px" }}>
      {!s.pet ? <div style={{ fontSize: 13, color: "var(--muted)" }}>{LT("Hãy nhận nuôi thú cưng trước đã nhé.", "Adopt a pet first, then you can check in.")}</div> : null}
      <div style={{ fontSize: 28, fontWeight: 800, color: "var(--head)", fontFamily: ZH_FONT }}><span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="fire" size={24} /> {streak}</span></div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>{LT("ngày liên tiếp", "day streak")}{s.ciMax ? ` · ${LT("kỷ lục", "best")} ${s.ciMax}` : ""}</div>
      <button type="button" disabled={!s.pet || done} onClick={() => checkIn()}
        style={{ cursor: !s.pet || done ? "default" : "pointer", border: "none", borderRadius: 999, padding: "8px 16px", background: done ? "var(--track)" : "linear-gradient(135deg,var(--g1),var(--g2))", color: done ? "var(--muted)" : "#fff", fontWeight: 800, fontFamily: "inherit" }}>
        {done ? LT("Hôm nay đã điểm danh", "Already checked in today") : L("今日打卡", "Điểm danh hôm nay", "Check in today")}
      </button>
    </div>,
    L("打卡", "Điểm danh", "Check-in"),
    onBack,
  );
}

function ToolBtn({ label, onClick, children }: { label: string; onClick: () => void; children: any }) {
  return (
    <button type="button" className="hsk-dock-tool" aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  );
}

function MenuHome({ onAct, onClose }: { onAct: (id: MenuId) => void; onClose: () => void }) {
  const d = useDockState();
  return (
    <div className="hsk-dock-menu" style={{ width: "min(calc(100vw - 24px), 332px)", background: "var(--sf-c)", border: "1.5px solid rgba(var(--bd),0.9)", borderRadius: 24, boxShadow: "0 12px 36px rgba(var(--dp),0.22)", padding: "8px 10px 10px", boxSizing: "border-box" }}>
      <div className="hsk-dock-head">
        <ToolBtn label={d.muted ? LT("Bật tiếng phát âm", "Unmute speech") : LT("Tắt tiếng phát âm", "Mute speech")} onClick={() => setDock({ muted: !d.muted })}>
          {d.muted ? (
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 10 l6 6 M22 10 l-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 9.5a4.5 4.5 0 0 1 0 5 M18.5 7a8 8 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          )}
        </ToolBtn>
        <ToolBtn label={LT("Thu gọn thú cưng", "Minimise the pet")} onClick={() => { setDock({ minimized: true, hidden: false }); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </ToolBtn>
        <ToolBtn label={LT("Ẩn thú cưng", "Hide the pet")} onClick={() => { setDock({ hidden: true, minimized: false }); onClose(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10 M17 7 L7 17" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" /></svg>
        </ToolBtn>
      </div>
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
  );
}

export function PetMenu({ open, panel, setPanel, onClose }: { open: boolean; panel: Panel; setPanel: (p: Panel) => void; onClose: () => void }) {
  if (!open && panel !== "chat") return null;
  const act = (id: MenuId) => {
    if (id === "pet") { goTab("pet", "pet-top"); onClose(); return; }
    setPanel(id);
  };
  if (panel === "chat") return <ChatSheet onClose={onClose} />;
  const body = panel === "checkin"
    ? <CheckinPanel onBack={() => setPanel("menu")} />
    : <MenuHome onAct={act} onClose={onClose} />;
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
      <NavIcon name="paw" size={22} />
    </button>
  );
}
