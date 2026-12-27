import React from "react";

export type UiGlyph =
  | "plan" | "read" | "lessons" | "quiz" | "listen" | "mock" | "test" | "exam" | "pet"
  | "theme" | "music" | "edit" | "speaker" | "paw" | "timer" | "trophy" | "chart" | "bulb"
  | "write" | "leaf" | "bookBlue" | "bookAmber" | "sparkle" | "heart" | "fire" | "mic"
  | "search" | "play" | "pause" | "image" | "camera" | "trash" | "lock" | "warn"
  | "info" | "star" | "download" | "share" | "copy" | "grad" | "card" | "bag";

export function NavIcon({ name, size = 18, active = false }: { name: UiGlyph; size?: number; active?: boolean }) {
  const s = { width: size, height: size, flex: "0 0 auto", display: "inline-block", verticalAlign: "middle", filter: active ? "drop-shadow(0 1px 2px rgba(0,0,0,0.22))" : "drop-shadow(0 1px 2px rgba(100,45,75,0.16))" } as React.CSSProperties;
  const id = `ui-${name}-${active ? "a" : "i"}`;
  switch (name) {
    case "plan":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff85b3"}/><stop offset="100%" stopColor={active ? "#ffe0ee" : "#e84a8a"}/></linearGradient></defs>
          <rect x="3" y="4.5" width="18" height="16.5" rx="4.5" fill={`url(#${id})`} />
          <rect x="3" y="4.5" width="18" height="5.5" rx="3" fill={active ? "rgba(255,255,255,0.5)" : "#c93572"} />
          <circle cx="8" cy="4.5" r="1.4" fill="#fff"/><circle cx="16" cy="4.5" r="1.4" fill="#fff"/>
          <path d="M8.5 14.5l2.3 2.3 4.8-4.8" fill="none" stroke={active ? "#d93d7d" : "#fff"} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "read":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#7cc6ff"}/><stop offset="100%" stopColor={active ? "#dff2ff" : "#448ef6"}/></linearGradient></defs>
          <path d="M3.5 6.5C3.5 5.1 4.6 4 6 4h4.5c1 0 1.5.6 1.5 1.5v13.5c-1.4-1-3.2-1.5-5.5-1.5H5c-.8 0-1.5-.7-1.5-1.5V6.5z" fill={`url(#${id})`} />
          <path d="M20.5 6.5C20.5 5.1 19.4 4 18 4h-4.5c-1 0-1.5.6-1.5 1.5v13.5c1.4-1 3.2-1.5 5.5-1.5H19c.8 0 1.5-.7 1.5-1.5V6.5z" fill={`url(#${id})`} opacity="0.88" />
          <path d="M6.5 8.5h3M6.5 11.5h3M14.5 8.5h3M14.5 11.5h3" stroke={active ? "#3c7ce0" : "#fff"} strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
      );
    case "lessons":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#b388ff"}/><stop offset="100%" stopColor={active ? "#ece2ff" : "#7c4dff"}/></linearGradient></defs>
          <path d="M12 3.5L2.5 8.5 12 13.5l9.5-5L12 3.5z" fill={`url(#${id})`} />
          <path d="M6 11v5.2c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3V11l-6 3.2L6 11z" fill={`url(#${id})`} opacity="0.85" />
          <path d="M20 9.5v5.5" stroke={active ? "#fff" : "#ffb74d"} strokeWidth="2" strokeLinecap="round"/>
          <circle cx="20" cy="15.8" r="1.4" fill={active ? "#ffe082" : "#ffb74d"}/>
        </svg>
      );
    case "quiz":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#5ce1b8"}/><stop offset="100%" stopColor={active ? "#d9fff3" : "#1fb68c"}/></linearGradient></defs>
          <rect x="4" y="3.5" width="16" height="17" rx="4.5" fill={`url(#${id})`} />
          <path d="M8.5 9.5h7M8.5 13h4.5" stroke={active ? "#189974" : "#fff"} strokeWidth="1.9" strokeLinecap="round"/>
          <circle cx="16.5" cy="16.5" r="4" fill={active ? "#fff" : "#ffb84d"} />
          <path d="M15 16.6l1.1 1.1 2.2-2.2" fill="none" stroke={active ? "#1fb68c" : "#fff"} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "listen":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff8ab8"}/><stop offset="100%" stopColor={active ? "#ffe2f0" : "#e64980"}/></linearGradient></defs>
          <path d="M4.5 13.5a7.5 7.5 0 0 1 15 0" fill="none" stroke={`url(#${id})`} strokeWidth="2.6" strokeLinecap="round"/>
          <rect x="3" y="12.5" width="4.5" height="7" rx="2.2" fill={`url(#${id})`} />
          <rect x="16.5" y="12.5" width="4.5" height="7" rx="2.2" fill={`url(#${id})`} />
          <path d="M9.5 16.5c1 1.2 4 1.2 5 0" fill="none" stroke={active ? "rgba(255,255,255,0.8)" : "#ffb84d"} strokeWidth="1.7" strokeLinecap="round"/>
        </svg>
      );
    case "mock":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ffae5c"}/><stop offset="100%" stopColor={active ? "#ffebd6" : "#f06543"}/></linearGradient></defs>
          <rect x="4" y="3" width="16" height="18" rx="4" fill={`url(#${id})`} />
          <path d="M8 8.5h8M8 12h8M8 15.5h5" stroke={active ? "#e05535" : "#fff"} strokeWidth="1.9" strokeLinecap="round"/>
          <path d="M16.5 14.5l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill={active ? "#ffe082" : "#fff3b0"}/>
        </svg>
      );
    case "test":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ffd166"}/><stop offset="100%" stopColor={active ? "#fff4cc" : "#f79d1e"}/></linearGradient></defs>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill={`url(#${id})`} />
          <circle cx="8.5" cy="8.5" r="1.6" fill={active ? "#e08400" : "#fff"}/>
          <circle cx="15.5" cy="8.5" r="1.6" fill={active ? "#e08400" : "#fff"}/>
          <circle cx="12" cy="12" r="1.6" fill={active ? "#e08400" : "#fff"}/>
          <circle cx="8.5" cy="15.5" r="1.6" fill={active ? "#e08400" : "#fff"}/>
          <circle cx="15.5" cy="15.5" r="1.6" fill={active ? "#e08400" : "#fff"}/>
        </svg>
      );
    case "exam":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#6ed4ff"}/><stop offset="100%" stopColor={active ? "#e0f6ff" : "#3a86ff"}/></linearGradient></defs>
          <circle cx="12" cy="12" r="9" fill={`url(#${id})`} />
          <circle cx="12" cy="8" r="1.4" fill={active ? "#2f74e8" : "#fff"}/>
          <path d="M12 11.2v5.3" stroke={active ? "#2f74e8" : "#fff"} strokeWidth="2.3" strokeLinecap="round"/>
        </svg>
      );
    case "pet":
    case "paw":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff7aa8"}/><stop offset="100%" stopColor={active ? "#ffe0ec" : "#e63973"}/></linearGradient></defs>
          <circle cx="6.5" cy="10" r="2.3" fill={`url(#${id})`} />
          <circle cx="10.2" cy="6.8" r="2.3" fill={`url(#${id})`} />
          <circle cx="14.2" cy="6.8" r="2.3" fill={`url(#${id})`} />
          <circle cx="17.8" cy="10" r="2.3" fill={`url(#${id})`} />
          <path d="M12 11.2c-3.4 0-5.8 2.3-5.8 4.8 0 2.1 1.6 3.5 3.6 3.5 1 0 1.6-.4 2.2-.4s1.2.4 2.2.4c2 0 3.6-1.4 3.6-3.5 0-2.5-2.4-4.8-5.8-4.8z" fill={`url(#${id})`} />
        </svg>
      );
    case "theme":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff94be"/><stop offset="50%" stopColor="#b983ff"/><stop offset="100%" stopColor="#66c7ff"/></linearGradient></defs>
          <path d="M12 3C7 3 3 6.8 3 11.6c0 4.8 4 8.4 8.8 8.4 1.4 0 2.4-.9 2.4-2.1 0-.6-.2-1.1-.5-1.5-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8h2.2c2.1 0 3.8-1.6 3.8-3.6C21 5.8 17 3 12 3z" fill={`url(#${id})`} />
          <circle cx="8" cy="10" r="1.5" fill="#fff"/><circle cx="11.5" cy="7.5" r="1.5" fill="#ffe082"/><circle cx="15.5" cy="9" r="1.5" fill="#a8ffdb"/><circle cx="9.2" cy="14.5" r="1.5" fill="#ffd1dc"/>
        </svg>
      );
    case "music":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff85b3"}/><stop offset="100%" stopColor={active ? "#ffe0ee" : "#d63384"}/></linearGradient></defs>
          <path d="M10 17.5V6.8l9-2.3v10.2" fill="none" stroke={`url(#${id})`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="7.5" cy="17.5" r="3" fill={`url(#${id})`} />
          <circle cx="16.5" cy="15.2" r="3" fill={`url(#${id})`} />
        </svg>
      );
    case "edit":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffb86c"/><stop offset="100%" stopColor="#f06595"/></linearGradient></defs>
          <path d="M4 20l4.2-1.1 9.8-9.8-3.1-3.1-9.8 9.8L4 20z" fill={`url(#${id})`} />
          <path d="M16.2 4.7l3.1 3.1 1.1-1.1a1.5 1.5 0 0 0 0-2.1l-1-1a1.5 1.5 0 0 0-2.1 0l-1.1 1.1z" fill="#b983ff" />
        </svg>
      );
    case "speaker":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff7aa8"}/><stop offset="100%" stopColor={active ? "#ffe0ec" : "#e64980"}/></linearGradient></defs>
          <path d="M4 9.5v5h4l5 4V5.5l-5 4H4z" fill={`url(#${id})`} />
          <path d="M16.5 8.8a4.5 4.5 0 0 1 0 6.4M19 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke={`url(#${id})`} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case "timer":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff9a62"}/><stop offset="100%" stopColor={active ? "#ffe5d6" : "#f05a5b"}/></linearGradient></defs>
          <path d="M9 3h6" stroke={`url(#${id})`} strokeWidth="2.2" strokeLinecap="round"/>
          <circle cx="12" cy="13.5" r="7.5" fill={`url(#${id})`} />
          <path d="M12 9.5v4l2.8 1.8" fill="none" stroke={active ? "#e04a4b" : "#fff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "trophy":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe066"/><stop offset="100%" stopColor="#f59f00"/></linearGradient></defs>
          <path d="M7 4h10v5.5a5 5 0 0 1-10 0V4z" fill={`url(#${id})`} />
          <path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17" fill="none" stroke="#f59f00" strokeWidth="2" strokeLinecap="round"/>
          <path d="M12 14.5v4M8.5 19.5h7" stroke="#e67700" strokeWidth="2.2" strokeLinecap="round"/>
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#7cc6ff"/><stop offset="100%" stopColor="#7c4dff"/></linearGradient></defs>
          <rect x="4" y="12" width="4" height="8" rx="1.8" fill="#ff85b3" />
          <rect x="10" y="7" width="4" height="13" rx="1.8" fill={`url(#${id})`} />
          <rect x="16" y="4" width="4" height="16" rx="1.8" fill="#5ce1b8" />
        </svg>
      );
    case "bulb":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff07c"/><stop offset="100%" stopColor="#ffa94d"/></linearGradient></defs>
          <path d="M12 3a6.5 6.5 0 0 0-4 11.6c.7.6 1.1 1.4 1.2 2.4h5.6c.1-1 .5-1.8 1.2-2.4A6.5 6.5 0 0 0 12 3z" fill={`url(#${id})`} />
          <path d="M9.5 19.5h5M10.5 21.5h3" stroke="#e67700" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case "write":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff94b8"}/><stop offset="100%" stopColor={active ? "#ffe0ee" : "#e84a8a"}/></linearGradient></defs>
          <path d="M16.8 3.6a2.3 2.3 0 0 1 3.3 3.3L9.5 17.5l-4.7 1.3 1.3-4.7L16.8 3.6z" fill={`url(#${id})`} />
          <path d="M14.6 5.8l3.6 3.6" stroke={active ? "#e84a8a" : "#fff"} strokeWidth="1.6" strokeLinecap="round"/>
          <path d="M4.5 20.5h15" stroke={active ? "#fff" : "#c94378"} strokeWidth="1.8" strokeLinecap="round" opacity="0.65"/>
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#6ee7b7"}/><stop offset="100%" stopColor={active ? "#d9fff0" : "#10b981"}/></linearGradient></defs>
          <path d="M19.5 4.5C13 4.5 6.5 8 5.2 15.5c-.2 1.2.4 2.2 1.5 2.6 5.8 1.9 12.6-2.4 13.3-11.9.1-.9-.1-1.7-.5-1.7z" fill={`url(#${id})`} />
          <path d="M5.5 19.5c2.2-3.2 5.4-6.2 9.5-8.5" stroke={active ? "#10b981" : "#fff"} strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      );
    case "bookBlue":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#69b3ff"/><stop offset="100%" stopColor="#3c7ce0"/></linearGradient></defs>
          <rect x="4.5" y="3" width="15" height="18" rx="3.2" fill={`url(#${id})`} />
          <path d="M8 3v18" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6"/>
          <path d="M10.5 8.5h6M10.5 12h4.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round"/>
        </svg>
      );
    case "bookAmber":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffc56e"/><stop offset="100%" stopColor="#f07830"/></linearGradient></defs>
          <rect x="4.5" y="3" width="15" height="18" rx="3.2" fill={`url(#${id})`} />
          <path d="M8 3v18" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6"/>
          <path d="M10.5 8.5h6M10.5 12h4.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round"/>
        </svg>
      );
    case "sparkle":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ffe07d"}/><stop offset="100%" stopColor={active ? "#fff3c4" : "#ff9b3d"}/></linearGradient></defs>
          <path d="M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2z" fill={`url(#${id})`} />
          <circle cx="18.5" cy="5.5" r="1.6" fill={active ? "#fff" : "#ffb84d"} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff85ad"}/><stop offset="100%" stopColor={active ? "#ffdbe8" : "#e63973"}/></linearGradient></defs>
          <path d="M12 20.8S3.2 15 3.2 9A4.8 4.8 0 0 1 12 6.2 4.8 4.8 0 0 1 20.8 9c0 6-8.8 11.8-8.8 11.8z" fill={`url(#${id})`} />
        </svg>
      );
    case "fire":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffd166"/><stop offset="55%" stopColor="#ff7b3d"/><stop offset="100%" stopColor="#e63956"/></linearGradient></defs>
          <path d="M12.5 2.5c.6 3.5-2.2 5.2-2.2 8 0 1.4 1 2.4 2.2 2.4 1.5 0 2.5-1.3 2.5-3.3 2.4 1.7 3.8 4.2 3.8 6.9 0 3.7-3 6.5-6.8 6.5S5.2 20.2 5.2 16.4c0-3.3 2.1-6.5 4.8-9.5 1-1.2 1.8-2.6 2.5-4.4z" fill={`url(#${id})`} />
        </svg>
      );
    case "mic":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <rect x="8.5" y="3" width="7" height="11.5" rx="3.5" fill={active ? "#fff" : "var(--pri)"} />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M9 21.5h6" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <circle cx="10.8" cy="10.8" r="6.4" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2.3"/>
          <path d="M15.7 15.7L20.5 20.5" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      );
    case "play":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M7.5 5.2c0-1.1 1.2-1.8 2.2-1.2l10 6.8c.8.6.8 1.8 0 2.4l-10 6.8c-1 .6-2.2-.1-2.2-1.2V5.2z" fill={active ? "#fff" : "var(--pri)"} />
        </svg>
      );
    case "pause":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <rect x="6.5" y="4.5" width="4" height="15" rx="1.6" fill={active ? "#fff" : "var(--pri)"} />
          <rect x="13.5" y="4.5" width="4" height="15" rx="1.6" fill={active ? "#fff" : "var(--pri)"} />
        </svg>
      );
    case "image":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#90c8ff"/><stop offset="100%" stopColor="#b388ff"/></linearGradient></defs>
          <rect x="3" y="4.5" width="18" height="15" rx="3.5" fill={`url(#${id})`} />
          <circle cx="8.5" cy="9.5" r="1.8" fill="#fff" />
          <path d="M5 17.5l4.8-5 3.4 3.2 2.4-2.4 3.4 4.2H5z" fill="#fff" fillOpacity="0.88" />
        </svg>
      );
    case "camera":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M7.5 6.5L9 4.5h6l1.5 2H19a2.5 2.5 0 0 1 2.5 2.5v8.5A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5V9A2.5 2.5 0 0 1 5 6.5h2.5z" fill={active ? "#fff" : "var(--pri)"} />
          <circle cx="12" cy="13" r="3.4" fill={active ? "var(--pri)" : "#fff"} />
        </svg>
      );
    case "trash":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M5.5 7h13M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2m-7 0l.8 12.2a1.8 1.8 0 0 0 1.8 1.8h4.8a1.8 1.8 0 0 0 1.8-1.8L17.5 7" fill="none" stroke={active ? "#fff" : "#d9486b"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "lock":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <rect x="5" y="10.5" width="14" height="10" rx="3" fill={active ? "#fff" : "#a88299"} />
          <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke={active ? "#fff" : "#a88299"} strokeWidth="2.1" strokeLinecap="round"/>
        </svg>
      );
    case "warn":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M12 3.2L21.2 19a1.5 1.5 0 0 1-1.3 2.2H4.1A1.5 1.5 0 0 1 2.8 19L12 3.2z" fill="#ffb74d" />
          <path d="M12 9.5v4.8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
          <circle cx="12" cy="17.2" r="1.3" fill="#fff"/>
        </svg>
      );
    case "info":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <circle cx="12" cy="12" r="9" fill="#5da9ff" />
          <path d="M12 11v5.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
          <circle cx="12" cy="7.8" r="1.3" fill="#fff"/>
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ffe066"}/><stop offset="100%" stopColor={active ? "#fff2b3" : "#f59f00"}/></linearGradient></defs>
          <path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6-4.8-4.6 6.6-.9L12 2.6z" fill={`url(#${id})`} />
        </svg>
      );
    case "download":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19.5h14" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "share":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <path d="M12 15V4m0 0l-4 4m4-4l4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case "copy":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <rect x="8" y="8" width="11" height="12" rx="2.5" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2"/>
          <path d="M16 8V6a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 6.5V15a2 2 0 0 0 2 2h2" fill="none" stroke={active ? "#fff" : "var(--pri)"} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case "grad":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#b388ff"}/><stop offset="100%" stopColor={active ? "#ece2ff" : "#7c4dff"}/></linearGradient></defs>
          <path d="M12 3.5L2.5 8.5 12 13.5l9.5-5L12 3.5z" fill={`url(#${id})`} />
          <path d="M6 11v5.2c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3V11l-6 3.2L6 11z" fill={`url(#${id})`} opacity="0.85" />
        </svg>
      );
    case "card":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff94c2"/><stop offset="100%" stopColor="#b388ff"/></linearGradient></defs>
          <rect x="3" y="4.5" width="18" height="15" rx="3.5" fill={`url(#${id})`} />
          <path d="M7 9.5h6M7 13h10M7 16h7" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      );
    case "bag":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={active ? "#fff" : "#ff85b3"}/><stop offset="100%" stopColor={active ? "#ffdbe9" : "#e84a8a"}/></linearGradient></defs>
          <path d="M6 8.5h12l1.2 11a2 2 0 0 1-2 2.2H6.8a2 2 0 0 1-2-2.2L6 8.5z" fill={`url(#${id})`} />
          <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" fill="none" stroke={active ? "#fff" : "#c94378"} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" style={s}>
          <circle cx="12" cy="12" r="7" fill={active ? "#fff" : "var(--pri)"} />
        </svg>
      );
  }
}
