// Minimal standalone re-implementation of the page kit used by the HSK 4 pages.
import React, { createContext, useContext, useEffect, useLayoutEffect, useState, useMemo, useRef, useCallback, useReducer, Fragment } from "react";
import { loveNote } from "./love";
import type { ReactNode, CSSProperties } from "react";
export { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback, useReducer, Fragment };
export type { ReactNode, CSSProperties };

type TS = { fontSize: string; lineHeight: string; letterSpacing: string };
const ts = (s: number, l: number): TS => ({ fontSize: `${s}px`, lineHeight: `${l}px`, letterSpacing: "0px" });
const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", "Quicksand", "Varela Round", "Segoe UI", system-ui, -apple-system, Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", sans-serif`;
export const ZH_FONT = `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "Heiti SC", sans-serif`;
function mk(_dark: boolean) {
  const a = (p: number) => `rgba(var(--ink),${p})`;
  return {
    kind: "light",
    bg: { base: "var(--page)", subtle: "var(--sf2)", elevated: "var(--sf-c)" },
    text: { primary: "var(--ink-c)", secondary: "rgba(var(--ink),0.74)", tertiary: "rgba(var(--ink),0.56)", onColor: "#ffffff", onPrimary: "#ffffff", accent: "var(--pri2)", success: "var(--t-success)", warning: "var(--t-warning)", danger: "var(--t-danger)", accentDeep: "var(--head)", successDeep: "var(--t-successD)", warningDeep: "var(--t-warningD)", dangerDeep: "var(--t-dangerD)" },
    fill: { primary: "var(--pri)", primaryHover: "var(--pri2)", secondary: "rgba(var(--pr),0.10)", secondaryHover: "rgba(var(--pr),0.18)", hover: "rgba(var(--pr),0.06)", pressed: "rgba(var(--pr),0.14)", accent: "var(--pri)", controlChecked: "var(--pri)", accentSubtle: "rgba(var(--pr),0.12)", successSubtle: "rgba(64,190,150,0.16)", warningSubtle: "rgba(255,170,90,0.2)", dangerSubtle: "rgba(232,70,110,0.14)" },
    border: { subtle: a(0.08), weak: a(0.12), default: "rgba(var(--sh),0.28)", strong: "rgba(var(--sh),0.5)", focus: "rgba(var(--pr),0.6)" },
    font: { family: FONT, mono: "ui-monospace, SFMono-Regular, Menlo, monospace", heading1: ts(28, 36), heading2: ts(21, 28), heading3: ts(17, 24), body1: ts(16, 25), subtext: ts(15, 23), table: ts(14, 20), metric: ts(28, 34), body2: ts(15, 22), label: ts(13, 18), caption: ts(12, 16), code: ts(13, 20) },
    weight: { regular: 400, medium: 500, semibold: 700 },
    radius: { sm: 8, md: 12, lg: 18, xl: 24, full: 9999 },
    motion: { hover: "160ms", easing: "ease" },
    dataviz: { categorical: ["var(--pri)", "#a78bfa", "#ffa877"], other: "#c4b5c9", negative: "#e5484d", singleSeriesRest: "#f8c6dd", areaAlpha: "29", bandAlpha: "40", blueTint: "#e8559a29", blue5: "#8f2160", sequential: ["#fde3ef", "#f8b8d6", "#f087ba", "#e8559a", "#b8306f"], diverging: ["#e5484d", "#eee", "#a78bfa"] },
    chart: ["#e8559a", "#a78bfa", "#ffa877", "#c4b5c9"],
  };
}
export type GrokTheme = ReturnType<typeof mk>;
const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const ThemeCtx = createContext<GrokTheme>(mk(false));
export function ThemeRoot({ children }: { children?: ReactNode }) {
  const t = useMemo(() => mk(false), []);
  useEffect(() => { void mq; document.body.style.color = t.text.primary; }, [t]);
  return <ThemeCtx.Provider value={t}>{children}</ThemeCtx.Provider>;
}
export function useGrokTheme(): GrokTheme { return useContext(ThemeCtx); }

const Depth = createContext<number>(0);
const GAP = 20;
const stack: CSSProperties = { display: "flex", flexDirection: "column", gap: GAP, minWidth: 0 };

export function Mascot({ size = 92 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" style={{ flex: "0 0 auto", display: "block" }}>
      <defs>
        <radialGradient id="mBody" cx="50%" cy="40%" r="60%"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ffe6f1" /></radialGradient>
        <linearGradient id="mHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8cc0" /><stop offset="1" stopColor="#e8559a" /></linearGradient>
      </defs>
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="#e8559a" opacity="0.12" />
      <ellipse cx="43" cy="30" rx="10" ry="26" transform="rotate(-12 43 30)" fill="url(#mBody)" stroke="#f3a7c9" strokeWidth="2.5" />
      <ellipse cx="43" cy="32" rx="4.5" ry="17" transform="rotate(-12 43 32)" fill="#ffc2dc" />
      <ellipse cx="77" cy="30" rx="10" ry="26" transform="rotate(12 77 30)" fill="url(#mBody)" stroke="#f3a7c9" strokeWidth="2.5" />
      <ellipse cx="77" cy="32" rx="4.5" ry="17" transform="rotate(12 77 32)" fill="#ffc2dc" />
      <path d="M86 26 l4 -7 l4 7 l-4 7z" fill="#c4a7ff" />
      <circle cx="90" cy="26" r="2" fill="#fff" />
      <ellipse cx="60" cy="76" rx="36" ry="33" fill="url(#mBody)" stroke="#f3a7c9" strokeWidth="2.5" />
      <ellipse cx="46" cy="72" rx="4" ry="5" fill="#4a2a52" />
      <ellipse cx="74" cy="72" rx="4" ry="5" fill="#4a2a52" />
      <circle cx="47.5" cy="70" r="1.5" fill="#fff" /><circle cx="75.5" cy="70" r="1.5" fill="#fff" />
      <ellipse cx="38" cy="82" rx="6" ry="3.5" fill="#ffb3d1" opacity="0.8" />
      <ellipse cx="82" cy="82" rx="6" ry="3.5" fill="#ffb3d1" opacity="0.8" />
      <path d="M55 81 q5 5 10 0" fill="none" stroke="#4a2a52" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M60 104 c-9 -7 -15 -11 -15 -17 a6.5 6.5 0 0 1 15 -3 a6.5 6.5 0 0 1 15 3 c0 6 -6 10 -15 17z" fill="url(#mHeart)" />
      <text x="60" y="97" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="ui-rounded, sans-serif">4</text>
      <path d="M14 46 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#ffc46b" />
      <path d="M104 58 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5z" fill="#c4a7ff" />
    </svg>
  );
}

export function Sparkle({ color = "#ffb84d", size = 14 }: { color?: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" style={{ display: "inline-block", verticalAlign: "-2px" }}><path d="M10 0 l2.4 7.6 l7.6 2.4 l-7.6 2.4 l-2.4 7.6 l-2.4 -7.6 l-7.6 -2.4 l7.6 -2.4z" fill={color} /></svg>;
}

export function Page({ title, summary, width, lang, children }: { title: string; summary?: string; width?: "column" | "wide" | "full"; lang?: string; children?: ReactNode }) {
  const t = useGrokTheme();
  useEffect(() => { document.title = title; if (lang) document.documentElement.lang = lang; }, [title, lang]);
  const max = width === "full" ? 1600 : width === "wide" ? 1280 : 700;
  return (
    <main lang={lang} style={{ maxWidth: max, margin: "0 auto", padding: "14px 14px calc(128px + env(safe-area-inset-bottom, 0px))", fontFamily: t.font.family, color: t.text.primary }}>
      <header className="hero" style={{ position: "relative", marginBottom: 20, padding: "22px 20px 20px", borderRadius: 30, background: "var(--hero)", boxShadow: "0 12px 32px rgba(var(--sh),0.18), inset 0 0 0 2px rgba(var(--hl),0.35)", overflow: "hidden" }}>
        <span aria-hidden style={{ position: "absolute", right: -40, top: -50, width: 170, height: 170, borderRadius: "50%", background: "radial-gradient(circle, rgba(var(--hl),var(--glow)), rgba(var(--hl),0) 70%)", pointerEvents: "none" }} />
        <span aria-hidden style={{ position: "absolute", left: -30, bottom: -60, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(var(--pr),0.16), rgba(var(--pr),0) 70%)", pointerEvents: "none" }} />
        <span aria-hidden className="hero-deco" style={{ position: "absolute", right: 16, top: 12, fontSize: 17, color: "var(--acc)", opacity: 0.75, letterSpacing: 6 }}>♡ ✿ ♡</span>
        <svg aria-hidden className="love-art" viewBox="0 0 120 84" width="118" height="83"><defs><linearGradient id="lah1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7f9d"/><stop offset="1" stopColor="#e23e69"/></linearGradient><linearGradient id="lah2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc09a"/><stop offset="1" stopColor="#ff8f86"/></linearGradient></defs><path d="M18 76C48 66 74 70 108 52" fill="none" stroke="#f6a3b3" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round"/><path className="lh1" d="M42 70C42 70 14 51 14 30A15 15 0 0 1 42 22 15 15 0 0 1 70 30C70 51 42 70 42 70Z" fill="url(#lah1)"/><path d="M26 28a9 9 0 0 1 8-8" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round"/><path className="lh2" d="M88 54C88 54 68 41 68 27A10.5 10.5 0 0 1 88 21.5 10.5 10.5 0 0 1 108 27C108 41 88 54 88 54Z" fill="url(#lah2)"/><path d="M96 8l1.6 4.4 4.4 1.6-4.4 1.6L96 20l-1.6-4.4L90 14l4.4-1.6z" fill="#ffd27a"/><path d="M62 10l1 2.8 2.8 1-2.8 1L62 17.6l-1-2.8-2.8-1 2.8-1z" fill="#ffb7a0"/><circle cx="112" cy="40" r="2" fill="#ffc9a8"/><circle cx="8" cy="12" r="2.4" fill="#f6a3b3"/></svg>
        <div style={{ position: "relative", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <Mascot />
          <div style={{ flex: "1 1 260px", minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: t.font.heading1.fontSize, lineHeight: t.font.heading1.lineHeight, fontWeight: 800, color: "var(--head)", letterSpacing: "0.3px" }}><Sparkle color="#ffb84d" size={18} /> {title}</h1>
            {summary ? <p style={{ margin: "10px 0 0", fontSize: t.font.subtext.fontSize, lineHeight: t.font.subtext.lineHeight, color: t.text.secondary }}>{summary}</p> : null}
          </div>
        </div>
        <div className="love-note" style={{ position: "relative" }}>
          <svg aria-hidden className="ln-h" viewBox="0 0 24 24"><path d="M12 21.2C12 21.2 3 15.2 3 8.8A4.9 4.9 0 0 1 12 6.1 4.9 4.9 0 0 1 21 8.8C21 15.2 12 21.2 12 21.2Z" fill="#e23e69"/></svg>
          <div><b lang="zh-Hans">{loveNote()[0]}</b><small>{loveNote()[1]}</small></div>
        </div>
      </header>
      <div style={stack}>{children}</div>
      <div className="love-foot"><span lang="zh-Hans">学累了就休息一下，我一直在你身边 💗</span><span>Mệt thì nghỉ chút nhé, anh luôn ở bên em</span></div>
    </main>
  );
}

export function Section({ heading, caption, id, children }: { heading?: string; caption?: string; id?: string; children?: ReactNode }) {
  const t = useGrokTheme();
  const d = useContext(Depth);
  const hs = d === 0 ? t.font.heading2 : t.font.heading3;
  const H = (d === 0 ? "h2" : "h3") as "h2" | "h3";
  return (
    <section id={id} className={d === 0 ? "card" : undefined} style={d === 0 ? { ...stack, gap: 14, padding: "20px 18px", borderRadius: 26, background: "rgba(var(--sf),0.94)", boxShadow: "0 10px 28px rgba(var(--sh),0.12), 0 1px 0 rgba(var(--hl),0.5) inset", border: "1.5px solid rgba(var(--bd),0.6)" } : { ...stack, gap: 14, marginTop: 6 }}>
      {heading || caption ? (
        <div>
          {heading ? <H style={{ margin: 0, fontSize: hs.fontSize, lineHeight: hs.lineHeight, fontWeight: 800, color: d === 0 ? "var(--head)" : t.text.primary, display: d === 0 ? "flex" : undefined, alignItems: "flex-start", gap: 8 }}>{d === 0 ? <span aria-hidden style={{ flex: "0 0 auto", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, marginTop: 1, borderRadius: 9999, background: "linear-gradient(135deg, var(--g1), var(--g2))", color: "#fff", fontSize: 14, lineHeight: "14px", boxShadow: "0 3px 8px rgba(var(--pr),0.3)" }}>✿</span> : null}<span style={{ minWidth: 0 }}>{heading}</span></H> : null}
          {caption ? <div style={{ marginTop: 4, fontSize: t.font.label.fontSize, lineHeight: t.font.label.lineHeight, color: t.text.secondary }}>{caption}</div> : null}
        </div>
      ) : null}
      <Depth.Provider value={d + 1}>{children}</Depth.Provider>
    </section>
  );
}

export function Text({ children }: { children?: ReactNode }) {
  const t = useGrokTheme();
  return <p style={{ margin: 0, fontSize: t.font.body1.fontSize, lineHeight: t.font.body1.lineHeight, color: t.text.primary }}>{children}</p>;
}

type SegOpt<T extends string> = T | { value: T; label: string; count?: number };
export function Segmented<T extends string = string>({ options, value, onChange }: { options: SegOpt<T>[]; value: T; onChange: (v: T) => void }) {
  const t = useGrokTheme();
  return (
    <div role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 6, borderRadius: 22, background: "rgba(var(--sf),0.82)", boxShadow: "0 4px 16px rgba(var(--sh),0.12)", border: "1.5px solid rgba(var(--bd),0.6)", alignSelf: "flex-start", maxWidth: "100%" }}>
      {options.map((o) => {
        const v = (typeof o === "string" ? o : o.value) as T;
        const label = typeof o === "string" ? o : o.label;
        const count = typeof o === "string" ? undefined : o.count;
        const on = v === value;
        return (
          <button key={v} role="tab" className="kbtn" aria-selected={on} onClick={() => onChange(v)} style={{ border: "none", cursor: "pointer", padding: "8px 14px", borderRadius: 9999, background: on ? "linear-gradient(135deg, var(--g1), var(--g2))" : "rgba(var(--chip),0.75)", boxShadow: on ? "0 4px 12px rgba(var(--pr),0.3)" : "none", color: on ? "#ffffff" : "var(--head)", fontFamily: t.font.family, fontSize: t.font.label.fontSize, lineHeight: t.font.label.lineHeight, fontWeight: on ? t.weight.semibold : t.weight.medium, textAlign: "left" }}>
            {label}{count !== undefined ? <span style={{ marginLeft: 6, opacity: 0.75 }}>{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

type SelOpt<T extends string> = T | { value: T; label: string };
export function Select<T extends string = string>({ label, options, value, onChange, disabled }: { label?: string; options: SelOpt<T>[]; value: T; onChange: (v: T) => void; placeholder?: string; disabled?: boolean }) {
  const t = useGrokTheme();
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 420 }}>
      {label ? <span style={{ fontSize: t.font.label.fontSize, color: t.text.secondary }}>{label}</span> : null}
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as T)} style={{ padding: "10px 14px", borderRadius: 16, border: `1.5px solid ${t.border.default}`, background: "var(--sf-c)", color: t.text.primary, fontFamily: t.font.family, fontSize: t.font.body2.fontSize, maxWidth: "100%" }}>
        {options.map((o) => { const v = typeof o === "string" ? o : o.value; const l = typeof o === "string" ? o : o.label; return <option key={v} value={v}>{l}</option>; })}
      </select>
    </label>
  );
}

export function Button({ label, onClick, variant, disabled }: { label: string; onClick: () => void; variant?: "primary" | "quiet"; disabled?: boolean }) {
  const t = useGrokTheme();
  const p = variant === "primary";
  return (
    <button className="kbtn" onClick={onClick} disabled={disabled} style={{ cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1, padding: "9px 16px", borderRadius: 9999, border: p ? "none" : "1.5px solid rgba(var(--pr),0.28)", background: p ? "linear-gradient(135deg, var(--g1), var(--pri))" : "var(--sf2)", boxShadow: p ? "0 4px 12px rgba(var(--pr),0.3)" : "0 1px 0 rgba(var(--hl),0.4) inset", color: p ? "#ffffff" : "var(--head)", fontFamily: t.font.family, fontSize: t.font.label.fontSize, lineHeight: t.font.label.lineHeight, fontWeight: t.weight.semibold, maxWidth: "100%", textAlign: "center" }}>{label}</button>
  );
}

export function Callout({ lead, tone, children }: { lead?: string; tone?: "info" | "success" | "warning" | "danger"; children?: ReactNode }) {
  const t = useGrokTheme();
  const map = { info: [t.fill.accentSubtle, t.text.accent, t.text.accentDeep, "ℹ"], success: [t.fill.successSubtle, t.text.success, t.text.successDeep, "✓"], warning: [t.fill.warningSubtle, t.text.warning, t.text.warningDeep, "!"], danger: [t.fill.dangerSubtle, t.text.danger, t.text.dangerDeep, "!"] } as const;
  const m = tone ? map[tone] : null;
  return (
    <div style={{ display: "flex", gap: 10, padding: "14px 16px", borderRadius: 18, background: m ? m[0] : t.fill.secondary }}>
      {m ? <span aria-hidden style={{ flex: "0 0 auto", width: 20, height: 20, borderRadius: 9999, border: `1.5px solid ${m[1]}`, color: m[1], fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 2 }}>{m[3]}</span> : null}
      <div style={{ minWidth: 0 }}>
        {lead ? <div style={{ fontWeight: t.weight.semibold, color: m ? m[1] : t.text.primary, fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight, marginBottom: 4 }}>{lead}</div> : null}
        <div style={{ color: m ? m[2] : t.text.primary, fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight }}>{children}</div>
      </div>
    </div>
  );
}

type Cell = string | { text: string; tone?: "success" | "warning" | "danger" } | ReactNode;
export function Table({ columns, rows, align }: { columns: string[]; rows: Cell[][]; emphasis?: number; align?: ("auto" | "start" | "end")[] }) {
  const t = useGrokTheme();
  const isNum = (c: Cell) => typeof c === "string" && /^[\d\s.,/%+\-—约]+$/.test(c) && c.trim() !== "";
  const colNum = columns.map((_, j) => rows.length > 0 && rows.every((r) => r[j] === "" || r[j] === undefined || isNum(r[j])) && rows.some((r) => isNum(r[j])));
  const al = (j: number) => { const a = align?.[j]; if (a === "start") return "left"; if (a === "end") return "right"; return j > 0 && colNum[j] ? "right" : "left"; };
  const show = (c: Cell): ReactNode => { if (c && typeof c === "object" && "text" in (c as object) && !React.isValidElement(c)) { const o = c as { text: string; tone?: "success" | "warning" | "danger" }; return <span style={{ color: o.tone ? t.text[o.tone] : undefined }}>{o.text}</span>; } return c as ReactNode; };
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", maxWidth: "100%" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", fontSize: t.font.table.fontSize, lineHeight: t.font.table.lineHeight }}>
        <thead><tr>{columns.map((c, j) => <th key={j} style={{ textAlign: al(j) as "left" | "right", padding: "8px 10px", color: t.text.secondary, fontWeight: t.weight.medium, borderBottom: `1px solid ${t.border.default}`, verticalAlign: "bottom" }}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ textAlign: al(j) as "left" | "right", padding: "8px 10px", borderBottom: `1px solid ${t.border.subtle}`, color: j === 0 ? t.text.primary : t.text.primary, verticalAlign: "top" }}>{show(c)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Properties({ items }: { items: { label: string; value: ReactNode }[] }) {
  const t = useGrokTheme();
  return (
    <div>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", padding: "10px 0", borderTop: i ? `1px solid ${t.border.subtle}` : "none" }}>
          <div style={{ flex: "0 0 180px", maxWidth: "100%", color: t.text.secondary, fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight }}>{it.label}</div>
          <div style={{ flex: "1 1 240px", minWidth: 0, color: t.text.primary, fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight }}>{it.value}</div>
        </div>
      ))}
    </div>
  );
}

export function Rows({ rows }: { rows: { lead?: string; title: string; detail?: string; meta?: string }[] }) {
  const t = useGrokTheme();
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} style={{ padding: "12px 0", borderTop: i ? `1px solid ${t.border.subtle}` : "none" }}>
          {r.lead ? <div style={{ color: t.text.tertiary, fontSize: t.font.label.fontSize, lineHeight: t.font.label.lineHeight }}>{r.lead}</div> : null}
          <div style={{ color: t.text.primary, fontSize: t.font.body1.fontSize, lineHeight: t.font.body1.lineHeight, fontWeight: t.weight.medium }}>{r.title}</div>
          {r.detail ? <div style={{ color: t.text.secondary, fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight, marginTop: 2 }}>{r.detail}</div> : null}
          {r.meta ? <div style={{ color: t.text.tertiary, fontSize: t.font.label.fontSize, marginTop: 2 }}>{r.meta}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function LinkCards({ links }: { links: { title: string; site?: string; date?: string; href: string }[]; numbered?: boolean }) {
  const t = useGrokTheme();
  return (
    <div style={{ border: `1.5px solid ${t.border.default}`, borderRadius: 20, overflow: "hidden", background: "var(--sf-c)" }}>
      {links.map((l, i) => (
        <a key={i} href={l.href} target="_blank" rel="noopener noreferrer" style={{ display: "block", padding: "12px 16px", textDecoration: "none", borderTop: i ? `1px solid ${t.border.subtle}` : "none", color: t.text.primary }}>
          <div style={{ fontSize: t.font.body2.fontSize, lineHeight: t.font.body2.lineHeight, fontWeight: t.weight.medium, wordBreak: "break-word" }}>{l.title} <span aria-hidden style={{ color: t.text.tertiary }}>↗</span></div>
          {l.site ? <div style={{ fontSize: t.font.label.fontSize, color: t.text.tertiary }}>{l.site}{l.date ? ` · ${l.date}` : ""}</div> : null}
        </a>
      ))}
    </div>
  );
}
