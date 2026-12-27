import { NavIcon } from "./uiicons";
// Theme picker + device-only custom background (IndexedDB, fallback localStorage).
import { useEffect, useRef, useState } from "react";

declare const __THEME_KEY__: string;
declare const __LOVE_DEFAULT__: boolean;
export const THEMES = [
  { id: "love", zh: "爱意满满", vi: "Ngập tràn yêu thương", en: "Full of Love", sw: "radial-gradient(circle at 30% 35%,#fff8 0 3px,transparent 4px),linear-gradient(135deg,#ff6f8f,#ffa38a 70%,#ffd0a8)", meta: "#ffe0e6" },
  { id: "sakura", zh: "樱花粉", vi: "Hồng anh đào", en: "Sakura Pink", sw: "linear-gradient(135deg,#ff9cc6,#c58bff)", meta: "#ffd6e8" },
  { id: "mint", zh: "薄荷绿", vi: "Vườn bạc hà", en: "Mint Garden", sw: "linear-gradient(135deg,#5fd6ad,#3aa6c9)", meta: "#d4f3e4" },
  { id: "starry", zh: "星空紫", vi: "Bầu trời sao", en: "Starry Night", sw: "radial-gradient(circle at 70% 30%,#fff6 0 2px,transparent 3px),linear-gradient(135deg,#2b1f5c,#8b6cff 70%,#d966c8)", meta: "#1a1538" },
  { id: "ocean", zh: "海洋蓝", vi: "Gió biển", en: "Ocean Breeze", sw: "linear-gradient(135deg,#5ab4ff,#22b5b8)", meta: "#d6ebfc" },
  { id: "milktea", zh: "奶茶", vi: "Trà sữa", en: "Milk Tea", sw: "linear-gradient(135deg,#e8c39a,#a8704e)", meta: "#f3e2cc" },
] as const;
type TId = (typeof THEMES)[number]["id"];
const KEY: string = typeof __THEME_KEY__ === "string" ? __THEME_KEY__ : "hsk4-theme-v1";
const DEF: TId = typeof __LOVE_DEFAULT__ === "boolean" && __LOVE_DEFAULT__ ? "love" : "sakura";
const LSBG = "hsk4-theme-bg-v1";
type Cfg = { id: TId; veil: 0 | 1 | 2; bg: boolean };
function load(): Cfg {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); return { id: THEMES.some((t) => t.id === s.id) ? s.id : DEF, veil: s.veil === 0 || s.veil === 2 ? s.veil : 1, bg: !!s.bg }; } catch { return { id: DEF, veil: 1, bg: false }; }
}
function save(c: Cfg) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ } }
function apply(c: Cfg) {
  const d = document.documentElement;
  d.setAttribute("data-theme", c.id); d.setAttribute("data-veil", String(c.veil)); d.classList.toggle("has-cbg", c.bg);
  const m = document.querySelector('meta[name="theme-color"]'); const th = THEMES.find((t) => t.id === c.id); if (m && th) m.setAttribute("content", th.meta);
}

// ---- IndexedDB helpers ----
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => { try { const r = indexedDB.open("hsk4-theme", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
}
async function idbPut(v: Blob | null): Promise<void> {
  const db = await idb();
  await new Promise<void>((res, rej) => { const tx = db.transaction("kv", "readwrite"); if (v) tx.objectStore("kv").put(v, "bg"); else tx.objectStore("kv").delete("bg"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
  db.close();
}
async function idbGet(): Promise<Blob | null> {
  const db = await idb();
  const v = await new Promise<Blob | null>((res, rej) => { const tx = db.transaction("kv", "readonly"); const r = tx.objectStore("kv").get("bg"); r.onsuccess = () => res((r.result as Blob) || null); r.onerror = () => rej(r.error); });
  db.close(); return v;
}
function blobToDataUrl(b: Blob): Promise<string> { return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(fr.error); fr.readAsDataURL(b); }); }

async function shrink(file: File, max: number, q: number): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("decode")); i.src = url; });
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d")!; c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", q));
  } finally { URL.revokeObjectURL(url); }
}

let curUrl = "";
function showBg(src: string | null) {
  const el = document.querySelector("#custom-bg .cbg-img") as HTMLElement | null; if (!el) return;
  if (curUrl.startsWith("blob:")) URL.revokeObjectURL(curUrl);
  curUrl = src || "";
  el.style.backgroundImage = src ? `url("${src}")` : "none";
}
async function restoreBg(): Promise<string | null> {
  try { const b = await idbGet(); if (b) { const u = URL.createObjectURL(b); showBg(u); return u; } } catch { /* fall through */ }
  try { const d = localStorage.getItem(LSBG); if (d) { showBg(d); return d; } } catch { /* ignore */ }
  return null;
}

export function ThemePicker({ lang }: { lang: "vi" | "en" }) {
  const VI = lang === "vi";
  const [cfg, setCfg] = useState<Cfg>(load);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [thumb, setThumb] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const upd = (p: Partial<Cfg>) => setCfg((c) => { const n = { ...c, ...p }; save(n); apply(n); return n; });
  useEffect(() => { apply(cfg); if (cfg.bg) restoreBg().then((u) => { if (u) setThumb(u); else upd({ bg: false }); }); }, []); // eslint-disable-line
  useEffect(() => {
    if (!open) return;
    const h = (e: Event) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  const T = (zh: string, vi: string, en: string) => `${zh} · ${VI ? vi : en}`;
  const onFile = async (f: File | undefined) => {
    setMsg("");
    if (!f) return;
    if (!/^image\//.test(f.type)) { setMsg(T("请选择图片文件", "Hãy chọn một tệp ảnh nhé", "Please choose an image file")); return; }
    setBusy(true);
    try {
      let b = await shrink(f, 1600, 0.8);
      if (b.size > 1_200_000) b = await shrink(f, 1280, 0.72);
      let stored = false;
      try { await idbPut(b); try { localStorage.removeItem(LSBG); } catch { /* */ } stored = true; } catch { /* try localStorage */ }
      let src: string;
      if (stored) src = URL.createObjectURL(b);
      else {
        if (b.size > 700_000) b = await shrink(f, 1024, 0.65);
        src = await blobToDataUrl(b);
        try { localStorage.setItem(LSBG, src); } catch {
          setMsg(T("手机空间不够，存不下这张图。换一张小一点的图片试试吧！", "Bộ nhớ trình duyệt đầy, không lưu được ảnh này. Thử ảnh nhỏ hơn nhé!", "Not enough browser storage for this picture. Try a smaller one!"));
          setBusy(false); return;
        }
      }
      showBg(src); setThumb(src); upd({ bg: true });
      setMsg(T("背景换好啦！", "Đã đổi ảnh nền!", "Background set!"));
    } catch {
      setMsg(T("这张图片打不开，换一张试试吧", "Không mở được ảnh này, thử ảnh khác nhé", "Couldn't open this picture — try another one"));
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  const removeBg = async () => {
    try { await idbPut(null); } catch { /* */ }
    try { localStorage.removeItem(LSBG); } catch { /* */ }
    showBg(null); setThumb(null); upd({ bg: false });
    setMsg(T("已移除自定义背景", "Đã xoá ảnh nền riêng", "Custom background removed"));
  };
  const cur = THEMES.find((t) => t.id === cfg.id)!;
  return (
    <div ref={wrap} style={{ position: "relative" }}>
      <button type="button" className="tp-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} title={T("更换主题", "Đổi giao diện", "Change theme")}>
        <NavIcon name="theme" size={16} /><span className="tp-dot" aria-hidden style={{ background: cur.sw }} /><span className="tp-lbl">{T("主题", "Chủ đề", "Theme")}</span>
      </button>
      {open ? (
        <div className="tp-panel" role="dialog" aria-label={T("主题", "Chủ đề", "Theme")}>
          <div className="tp-h"><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><NavIcon name="theme" size={17} /> {T("选择主题", "Chọn giao diện", "Pick a theme")}</span><button type="button" className="tp-chip" onClick={() => setOpen(false)} aria-label="close" style={{ padding: "2px 9px" }}>✕</button></div>
          <div className="tp-grid" role="radiogroup">
            {THEMES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={cfg.id === t.id} className="tp-sw" data-theme-id={t.id} onClick={() => upd({ id: t.id })}>
                <i style={{ background: t.sw }} /><b lang="zh-Hans">{t.zh}</b><small>{VI ? t.vi : t.en}</small>
              </button>
            ))}
          </div>
          <div className="tp-sec">
            <div className="tp-h"><span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name="image" size={15} /> {T("自定义背景", "Ảnh nền riêng", "Custom background")}</span>{thumb && cfg.bg ? <span className="tp-thumb" style={{ backgroundImage: `url("${thumb}")` }} /> : null}</div>
            <div className="tp-row">
              <label className="tp-chip pri" style={{ opacity: busy ? 0.6 : 1 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><NavIcon name={busy ? "timer" : "camera"} size={14} active /> {busy ? "…" : T("上传图片", "Tải ảnh lên", "Upload picture")}</span>
                <input ref={fileRef} type="file" accept="image/*" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }} />
              </label>
              {cfg.bg ? <button type="button" className="tp-chip cbg-remove" onClick={removeBg}><span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><NavIcon name="trash" size={13} /> {T("移除", "Xoá", "Remove")}</span></button> : null}
            </div>
            {cfg.bg ? (
              <div className="tp-row" style={{ marginTop: 8 }}>
                <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{T("柔化", "Làm mờ", "Soften")}:</span>
                {([0, 1, 2] as const).map((v) => <button key={v} type="button" className="tp-chip" aria-pressed={cfg.veil === v} onClick={() => upd({ veil: v })}>{[T("无", "Không", "None"), T("轻", "Nhẹ", "Light"), T("强", "Đậm", "Strong")][v]}</button>)}
              </div>
            ) : null}
            {msg ? <div className="tp-msg" role="status">{msg}</div> : null}
            <div className="tp-note" style={{ display: "flex", alignItems: "flex-start", gap: 5 }}><NavIcon name="lock" size={13} /><span>{T("图片只保存在这台设备上，不会上传。", "Ảnh chỉ lưu trên máy này, không tải lên đâu cả.", "The picture stays on this device and is never uploaded.")}</span></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
