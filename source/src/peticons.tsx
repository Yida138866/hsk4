// Custom-drawn chibi sticker SVG icons for the pet page UI and shop items.
import type { ReactNode } from "./kit";

const wrap = (size: number, children: ReactNode) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0 }}>
    {children}
  </svg>
);

export function UiIcon({ name, size = 22 }: { name: string; size?: number }) {
  switch (name) {
    // --- Stats ---
    case "star":
      return wrap(size, <>
        <path d="M16 3.2 L19.6 10.6 L27.8 11.7 L21.8 17.5 L23.3 25.6 L16 21.7 L8.7 25.6 L10.2 17.5 L4.2 11.7 L12.4 10.6 Z" fill="#ffd454" stroke="#d48a1e" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M16 6.2 L18.4 11.2 L23.8 12 L19.8 15.8" fill="none" stroke="#fff7cc" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        <circle cx="13.5" cy="13.2" r="1.5" fill="#fffbe6" />
      </>);
    case "heart":
      return wrap(size, <>
        <path d="M16 27.2 C16 27.2 4.5 19.8 4.5 11.5 A6.2 6.2 0 0 1 16 8.2 A6.2 6.2 0 0 1 27.5 11.5 C27.5 19.8 16 27.2 16 27.2 Z" fill="#ff6699" stroke="#c92e64" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9.2 11.2 A3.6 3.6 0 0 1 13.4 8.8" fill="none" stroke="#ffd4e5" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="11.2" cy="14.5" r="1.2" fill="#ffe6f0" />
      </>);
    case "streak":
      return wrap(size, <>
        <path d="M16.5 3.5 C22 9.2 25.2 13.8 24.4 19.6 C23.7 24.4 20.2 27.8 15.8 27.8 C10.8 27.8 7.4 24.2 7.6 19.2 C7.8 14.8 10.6 12.2 11.6 9.8 C12.4 12.2 13.8 12.8 14.2 11.2 C14.8 8.6 15.4 5.8 16.5 3.5 Z" fill="#ff844b" stroke="#c9461e" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M16.2 13.5 C19.4 16.8 20.6 19.4 19.8 22.4 C19.2 24.8 17.6 26.2 15.8 26.2 C13.5 26.2 12 24.4 12.2 21.8 C12.4 19 14.6 16.5 16.2 13.5 Z" fill="#ffe066" />
        <ellipse cx="15.8" cy="22.8" rx="2.1" ry="2.6" fill="#fff9d6" />
      </>);

    // --- Quick Wardrobe & Shop Categories ---
    case "acc":
      return wrap(size, <>
        <path d="M16 15.5 L6.2 9.2 C4.5 12.6 4.5 18.8 6.2 22.2 Z" fill="#ff7eb6" stroke="#c93675" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M16 15.5 L25.8 9.2 C27.5 12.6 27.5 18.8 25.8 22.2 Z" fill="#ff7eb6" stroke="#c93675" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M14 18.2 L9.5 26.5 M18 18.2 L22.5 26.5" stroke="#ff5fa2" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="16" cy="15.5" r="3.8" fill="#ffb8d9" stroke="#c93675" strokeWidth="1.4" />
        <circle cx="14.8" cy="14.4" r="1.1" fill="#fff" />
      </>);
    case "outfit":
      return wrap(size, <>
        <path d="M11.5 6 L16 8.6 L20.5 6 L23.5 11.2 L20.5 13 L25.5 26.5 Q16 29.2 6.5 26.5 L11.5 13 L8.5 11.2 Z" fill="#ff9cc6" stroke="#c93e7a" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M11.2 14.2 Q16 16.4 20.8 14.2" fill="none" stroke="#fff3f8" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10.5 23.4 Q16 25.4 21.5 23.4" fill="none" stroke="#ffe1ee" strokeWidth="1.4" strokeDasharray="2.2 2" strokeLinecap="round" />
        <circle cx="16" cy="15.2" r="1.6" fill="#ffe066" />
      </>);
    case "food":
      return wrap(size, <>
        <rect x="4.5" y="13" width="23" height="13.5" rx="4" fill="#fff6eb" stroke="#c87a4e" strokeWidth="1.5" />
        <path d="M5.5 13 C6 7.5 10.5 5 16 5 C21.5 5 26 7.5 26.5 13 Z" fill="#ff8fb8" stroke="#c93e7a" strokeWidth="1.4" />
        <circle cx="12" cy="19.5" r="3" fill="#ffd466" stroke="#d48a1e" strokeWidth="1" />
        <circle cx="20" cy="19.5" r="3" fill="#7ad8a8" stroke="#399a64" strokeWidth="1" />
        <circle cx="16" cy="8.5" r="1.7" fill="#fff3b0" />
      </>);
    case "furn":
      return wrap(size, <>
        <rect x="6" y="11" width="20" height="9" rx="4" fill="#9bc7ff" stroke="#4d7ec4" strokeWidth="1.4" />
        <rect x="4.2" y="15.5" width="23.6" height="8.5" rx="3.2" fill="#7eb4ff" stroke="#4d7ec4" strokeWidth="1.4" />
        <path d="M8.5 24 v3.5 M23.5 24 v3.5" stroke="#a66f46" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M10 14.2 h12" stroke="#dcebff" strokeWidth="1.5" strokeLinecap="round" />
      </>);
    case "room":
      return wrap(size, <>
        <path d="M4.5 14.5 L16 5 L27.5 14.5" fill="none" stroke="#e24b7c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="7" y="13.5" width="18" height="13.5" rx="2.5" fill="#fff3e8" stroke="#c87a4e" strokeWidth="1.4" />
        <rect x="13" y="18.5" width="6" height="8.5" rx="1.5" fill="#ff9cc6" stroke="#c93e7a" strokeWidth="1.2" />
        <circle cx="16" cy="11.8" r="2.1" fill="#ffd86b" />
      </>);
    case "limited":
      return wrap(size, <>
        <rect x="5.5" y="12.5" width="21" height="14.5" rx="3" fill="#ff5a7a" stroke="#b82344" strokeWidth="1.4" />
        <rect x="4.2" y="9.2" width="23.6" height="5" rx="2" fill="#ff748e" stroke="#b82344" strokeWidth="1.4" />
        <rect x="14" y="9.2" width="4" height="17.8" fill="#ffe066" />
        <path d="M16 9.2 C12 4.2 8.2 5.4 9.5 8.8 C11 10 14 9.6 16 9.2 C18 9.6 21 10 22.5 8.8 C23.8 5.4 20 4.2 16 9.2 Z" fill="#ffe066" stroke="#d48a1e" strokeWidth="1.2" strokeLinejoin="round" />
      </>);
    case "action":
      return wrap(size, <>
        <circle cx="16" cy="16" r="11.5" fill="#fff0f7" stroke="#e24b7c" strokeWidth="1.5" />
        <path d="M16 6.2 L18 12.6 L24.5 14.5 L18 16.5 L16 23 L14 16.5 L7.5 14.5 L14 12.6 Z" fill="#ffd454" stroke="#d48a1e" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="22.8" cy="9.2" r="1.8" fill="#ff7eb6" />
        <circle cx="9.6" cy="22.2" r="1.4" fill="#8fb8ff" />
      </>);
    case "daily":
      return wrap(size, <>
        <rect x="5" y="6.5" width="22" height="20.5" rx="4" fill="#fff7fb" stroke="#d93d69" strokeWidth="1.5" />
        <path d="M5 12.5 h22" stroke="#d93d69" strokeWidth="1.5" />
        <path d="M11 4.5 v4 M21 4.5 v4" stroke="#d93d69" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M16 15.2 L17.6 18.6 L21.4 19.1 L18.6 21.6 L19.3 25.2 L16 23.4 L12.7 25.2 L13.4 21.6 L10.6 19.1 L14.4 18.6 Z" fill="#ffd454" stroke="#d48a1e" strokeWidth="1" strokeLinejoin="round" />
      </>);
    case "shop":
      return wrap(size, <>
        <path d="M7 11.5 h18 l-1.5 15.5 h-15 z" fill="#ff8ab5" stroke="#c93675" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M11.5 11.5 C11.5 6.8 20.5 6.8 20.5 11.5" fill="none" stroke="#c93675" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 22.8 l-3.6 -3.4 a2.2 2.2 0 0 1 3.6 -2.2 a2.2 2.2 0 0 1 3.6 2.2 z" fill="#fff4f9" />
      </>);

    // --- Care & Foods ---
    case "rice":
      return wrap(size, <>
        <path d="M16 5.2 C21.5 5.2 26.8 16.2 26.8 21.6 C26.8 25.2 23.4 26.8 16 26.8 C8.6 26.8 5.2 25.2 5.2 21.6 C5.2 16.2 10.5 5.2 16 5.2 Z" fill="#ffffff" stroke="#b9a8b8" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="11.2" y="18.6" width="9.6" height="8.2" rx="1.8" fill="#3e3547" />
        <circle cx="13" cy="14" r="1.2" fill="#3e2249" /><circle cx="19" cy="14" r="1.2" fill="#3e2249" />
        <ellipse cx="10.5" cy="15.8" rx="1.5" ry="0.9" fill="#ff9cc6" /><ellipse cx="21.5" cy="15.8" rx="1.5" ry="0.9" fill="#ff9cc6" />
        <path d="M14.8 15.5 q1.2 1.4 2.4 0" fill="none" stroke="#3e2249" strokeWidth="1.1" strokeLinecap="round" />
      </>);
    case "milk":
      return wrap(size, <>
        <path d="M19 9 L23.5 3.5" stroke="#ff6b9d" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="9" y="10" width="14" height="17" rx="3.5" fill="#ffd4e5" stroke="#d4568a" strokeWidth="1.5" />
        <rect x="9" y="15.5" width="14" height="6.5" fill="#ff8fb8" opacity="0.65" />
        <path d="M16 20.8 l-2.6 -2.6 a1.6 1.6 0 0 1 2.6 -1.7 a1.6 1.6 0 0 1 2.6 1.7 z" fill="#fff" />
        <path d="M11.5 12.2 v11.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      </>);
    case "cake":
      return wrap(size, <>
        <path d="M6 16 L24.5 12 L26 24.5 L6 24.5 Z" fill="#fff4d6" stroke="#c88c4b" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6 19.5 h20" stroke="#ff7eb6" strokeWidth="2.6" />
        <path d="M6 16 L24.5 12 C24.5 15 21 16.5 17 15.5 C13 17.5 9 16.5 6 16 Z" fill="#ffffff" stroke="#e4c2d0" strokeWidth="1" />
        <path d="M15.5 7 C18.5 7 19.8 11 16 13.5 C12.2 11 13.5 7 15.5 7 Z" fill="#ff4d79" stroke="#b82344" strokeWidth="1.1" />
        <path d="M14 7.5 q2 -2 4 0" fill="none" stroke="#53b06b" strokeWidth="1.4" strokeLinecap="round" />
      </>);
    case "clean":
      return wrap(size, <>
        <path d="M22.5 5.5 L14.5 17.5" stroke="#b87a48" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M14.5 16.5 L7.5 24.5 Q12.5 27.5 18.5 24.2 L16.2 17.2 Z" fill="#ffd466" stroke="#c98a22" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M11 21 l-1.5 3 M14 21.5 l-0.5 3.2" stroke="#c98a22" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M24 14 l1 2.2 l2.2 1 l-2.2 1 l-1 2.2 l-1 -2.2 l-2.2 -1 l2.2 -1 z" fill="#8fd0ff" />
      </>);
    case "bath":
      return wrap(size, <>
        <circle cx="11.5" cy="10.5" r="3.4" fill="#d8f3ff" stroke="#6dbbe6" strokeWidth="1.2" />
        <circle cx="18.2" cy="8.2" r="2.4" fill="#eefaff" stroke="#6dbbe6" strokeWidth="1.1" />
        <circle cx="22.8" cy="11.8" r="1.9" fill="#d8f3ff" stroke="#6dbbe6" strokeWidth="1" />
        <path d="M5 16 h22 v3.2 C27 23.5 23.5 26.2 16 26.2 C8.5 26.2 5 23.5 5 19.2 Z" fill="#ffffff" stroke="#7fb4d8" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M4 16 h24" stroke="#7fb4d8" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M9.5 26 v2 M22.5 26 v2" stroke="#7fb4d8" strokeWidth="2" strokeLinecap="round" />
      </>);
    case "bubbles":
      return wrap(size, <>
        <circle cx="12.5" cy="18.5" r="7" fill="rgba(180,235,255,0.65)" stroke="#5bb3e6" strokeWidth="1.4" />
        <path d="M9.5 15.8 a3.5 3.5 0 0 1 4 -1.2" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="22.2" cy="11.2" r="4.8" fill="rgba(255,210,238,0.65)" stroke="#e07eb8" strokeWidth="1.3" />
        <circle cx="21" cy="9.8" r="1.2" fill="#fff" />
        <circle cx="23.5" cy="22" r="3" fill="rgba(210,245,255,0.75)" stroke="#5bb3e6" strokeWidth="1.1" />
      </>);
    default:
      return wrap(size, <circle cx="16" cy="16" r="10" fill="#ffd4e5" />);
  }
}

export const EXTRA_CUSTOM_ICONS = new Set([
  "ribbon_silk", "cherry_clip", "moon_tiara", "cat_headphones", "angel_wings", "pearl_beret", "crystal_crown", "lotus_pin",
  "aodai_pink", "aodai_gold", "lolita_dress", "hanfu_jade", "trench_coat", "sweater_heart", "princess_gown", "velvet_cape",
  "rosegarden", "teahouse", "bakery", "aurora", "palace",
  "fairylights", "bookshelf", "window_frame", "tea_table", "cushion_cloud", "musicbox", "chandelier",
  "ny_hairpin", "ny_aodai_2027", "ny_tangzhuang", "ny_fan_gold", "ny_peach_tree", "ny_lantern_pair", "ny_fireworks_room", "ny_crown_gold",
  "d_bunny_hood", "d_star_glasses", "d_butterfly_pin", "d_sailor_pink", "d_kimono_spring", "d_magic_cloak", "d_wand_star", "d_boba_plush", "d_bouquet_rose", "d_cat_bed", "d_cherry_arch", "d_sunset_room",
  "act_bubbles", "act_hearts", "act_music", "act_starmagic", "act_blossom", "act_fireworks",
]);

export function ExtraItemIcon({ id, size = 26 }: { id: string; size?: number }) {
  // Crowns & tiaras
  if (id === "crystal_crown" || id === "moon_tiara" || id === "ny_crown_gold") {
    const c1 = id === "crystal_crown" ? "#9be4ff" : id === "ny_crown_gold" ? "#ffd447" : "#d8c4ff";
    const c2 = id === "crystal_crown" ? "#4599d6" : id === "ny_crown_gold" ? "#c97a16" : "#7c58c4";
    const gem = id === "ny_crown_gold" ? "#ff4d6d" : "#ff7eb6";
    return wrap(size, <>
      <path d="M5 23 L7.5 11 L12.5 16 L16 8 L19.5 16 L24.5 11 L27 23 Z" fill={c1} stroke={c2} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="6" y="22.5" width="20" height="3.2" rx="1.4" fill={c2} />
      <circle cx="16" cy="18.2" r="2.2" fill={gem} stroke="#fff" strokeWidth="0.8" />
      <circle cx="16" cy="7.5" r="1.8" fill="#fff7cc" />
    </>);
  }
  // Ao dai icons
  if (id === "aodai_pink" || id === "aodai_gold" || id === "ny_aodai_2027") {
    const m = id === "aodai_pink" ? "#ff9ec4" : id === "aodai_gold" ? "#ffd454" : "#e8384f";
    const s = id === "aodai_pink" ? "#c94378" : id === "aodai_gold" ? "#b87a14" : "#9e1c30";
    const tr = id === "aodai_pink" ? "#fff4f9" : "#ffe680";
    return wrap(size, <>
      <path d="M11 6.5 Q16 9 21 6.5 L24 12 L20.5 13.5 L22.5 27.5 Q16 29.5 9.5 27.5 L11.5 13.5 L8 12 Z" fill={m} stroke={s} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M16 8.5 Q20 10.5 20.8 14" fill="none" stroke={tr} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15.5" cy="19.5" r="2.4" fill={tr} />
      <circle cx="15.5" cy="19.5" r="1" fill={s} />
    </>);
  }
  // Dresses & gowns & outfits
  if (id === "lolita_dress" || id === "princess_gown" || id === "hanfu_jade" || id === "trench_coat" || id === "sweater_heart" || id === "velvet_cape" || id === "ny_tangzhuang" || id === "d_sailor_pink" || id === "d_kimono_spring" || id === "d_magic_cloak") {
    const map: Record<string, [string, string, string]> = {
      lolita_dress: ["#ff8ab5", "#c93675", "#ffffff"],
      princess_gown: ["#c9b8ff", "#6e56c4", "#ffe680"],
      hanfu_jade: ["#8ce2cc", "#2f8f7b", "#fff3cc"],
      trench_coat: ["#e8c5a0", "#9e6b43", "#7a4e2d"],
      sweater_heart: ["#ff9eb8", "#c94375", "#ff4d79"],
      velvet_cape: ["#d93d69", "#8a1838", "#ffd875"],
      ny_tangzhuang: ["#e8384f", "#9e1c30", "#ffd447"],
      d_sailor_pink: ["#ffb6d4", "#c94378", "#ffffff"],
      d_kimono_spring: ["#ff8aa8", "#c4345c", "#ffe082"],
      d_magic_cloak: ["#6a52b8", "#3b2878", "#ffd86b"],
    };
    const [m, s, a] = map[id];
    return wrap(size, <>
      <path d="M11 6.5 L16 9.5 L21 6.5 L25 12 L21.5 14 L26 26.5 Q16 29 6 26.5 L10.5 14 L7 12 Z" fill={m} stroke={s} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M11 14.5 Q16 17 21 14.5" fill="none" stroke={a} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="18.5" r="2.2" fill={a} />
    </>);
  }
  // Accessories
  if (id === "ribbon_silk" || id === "cherry_clip" || id === "cat_headphones" || id === "angel_wings" || id === "pearl_beret" || id === "lotus_pin" || id === "ny_hairpin" || id === "d_bunny_hood" || id === "d_star_glasses" || id === "d_butterfly_pin") {
    if (id === "cherry_clip") return wrap(size, <>
      <path d="M16 6 C14 11 11.5 14 11 18 M16 6 C19 10 21 14 21 18" fill="none" stroke="#4ba868" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 6 q5 -2 7 2 q-4 3 -7 -2z" fill="#6ccf8a" />
      <circle cx="11" cy="21" r="5" fill="#e83858" stroke="#a61c38" strokeWidth="1.3" />
      <circle cx="21" cy="21" r="5" fill="#ff4d6d" stroke="#a61c38" strokeWidth="1.3" />
      <circle cx="9.6" cy="19.4" r="1.4" fill="#ffc4d4" /><circle cx="19.6" cy="19.4" r="1.4" fill="#ffc4d4" />
    </>);
    if (id === "cat_headphones" || id === "d_bunny_hood") return wrap(size, <>
      <path d="M7 18 A9 9 0 0 1 25 18" fill="none" stroke="#ff7eb6" strokeWidth="3" strokeLinecap="round" />
      <path d="M9 11 L11 6 L14 10 M23 11 L21 6 L18 10" fill="#ffb3d1" stroke="#c93675" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="4.5" y="16" width="5" height="9" rx="2.5" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.3" />
      <rect x="22.5" y="16" width="5" height="9" rx="2.5" fill="#ff6b9d" stroke="#c93675" strokeWidth="1.3" />
    </>);
    if (id === "d_star_glasses") return wrap(size, <>
      <circle cx="10.5" cy="16.5" r="5.5" fill="rgba(255,235,160,0.45)" stroke="#d48a1e" strokeWidth="1.8" />
      <circle cx="21.5" cy="16.5" r="5.5" fill="rgba(255,235,160,0.45)" stroke="#d48a1e" strokeWidth="1.8" />
      <path d="M16 16.5 h0.5" stroke="#d48a1e" strokeWidth="2" />
      <circle cx="9" cy="14.8" r="1.2" fill="#fff" /><circle cx="20" cy="14.8" r="1.2" fill="#fff" />
    </>);
    if (id === "angel_wings") return wrap(size, <>
      <ellipse cx="16" cy="14" rx="10" ry="3.8" fill="none" stroke="#ffd454" strokeWidth="2.6" />
      <ellipse cx="16" cy="14" rx="10" ry="3.8" fill="none" stroke="#fff7cc" strokeWidth="1" />
      <path d="M16 20 l1.5 3 l3 1.5 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 l3 -1.5 z" fill="#ffd454" />
    </>);
    return wrap(size, <>
      <path d="M16 16 L6.5 10 C4.8 14 5 18 7 21 Z M16 16 L25.5 10 C27.2 14 27 18 25 21 Z" fill={id === "d_butterfly_pin" ? "#c59bff" : id === "ny_hairpin" ? "#ff5268" : "#ff8ab5"} stroke="#b8346a" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3.4" fill="#ffe066" stroke="#b8346a" strokeWidth="1.2" />
    </>);
  }
  // Held props
  if (id === "ny_fan_gold" || id === "d_wand_star" || id === "d_boba_plush" || id === "d_bouquet_rose") {
    if (id === "ny_fan_gold") return wrap(size, <>
      <path d="M16 24 L5 13 A15 15 0 0 1 27 13 Z" fill="#e8384f" stroke="#b82035" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 14 A11 11 0 0 1 24 14" fill="none" stroke="#ffd447" strokeWidth="2.2" />
      <path d="M16 24 L11 11 M16 24 L16 9 M16 24 L21 11" stroke="#ffd447" strokeWidth="1" opacity="0.85" />
    </>);
    if (id === "d_wand_star") return wrap(size, <>
      <path d="M8 26 L18 14" stroke="#ff82b8" strokeWidth="3" strokeLinecap="round" />
      <path d="M19.5 5 L21.4 10 L26.8 10.6 L22.6 14 L23.8 19.2 L19.5 16.4 L15.2 19.2 L16.4 14 L12.2 10.6 L17.6 10 Z" fill="#ffd454" stroke="#d48a1e" strokeWidth="1.2" strokeLinejoin="round" />
    </>);
    if (id === "d_boba_plush") return wrap(size, <>
      <path d="M17 10 L20 4" stroke="#c94378" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9 11 h14 l-1.8 16 h-10.4 z" fill="#f3d4b5" stroke="#a66f46" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x="8" y="10" width="16" height="2.4" rx="1" fill="#ff9cc6" />
      <circle cx="13" cy="23.5" r="1.4" fill="#4a2e22" /><circle cx="16.5" cy="24.2" r="1.4" fill="#4a2e22" /><circle cx="19.5" cy="23" r="1.4" fill="#4a2e22" />
    </>);
    return wrap(size, <>
      <path d="M10 15 L16 28 L22 15 Z" fill="#ffc4dc" stroke="#c94378" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="12.5" cy="11.5" r="3.6" fill="#ff6b9d" /><circle cx="19.5" cy="11.5" r="3.6" fill="#ff8ab5" /><circle cx="16" cy="8.5" r="3.8" fill="#ff4d79" />
    </>);
  }
  // Rooms
  if (id === "rosegarden" || id === "teahouse" || id === "bakery" || id === "aurora" || id === "palace" || id === "ny_fireworks_room" || id === "d_sunset_room") {
    const bg: Record<string, [string, string, string]> = {
      rosegarden: ["#ffe3ee", "#ff7eb6", "#6ccf9a"],
      teahouse: ["#f6ead8", "#75b88a", "#c88a56"],
      bakery: ["#fff0e6", "#ff8ab5", "#ffd466"],
      aurora: ["#1e2756", "#58e8b8", "#b388ff"],
      palace: ["#e6e0ff", "#9b88ff", "#ffd86b"],
      ny_fireworks_room: ["#231d47", "#ff4d6d", "#ffd447"],
      d_sunset_room: ["#ff9a76", "#ff5e84", "#ffe082"],
    };
    const [b, c1, c2] = bg[id];
    return wrap(size, <>
      <rect x="4" y="5" width="24" height="22" rx="5" fill={b} stroke={c1} strokeWidth="1.5" />
      <circle cx="12" cy="13" r="3.5" fill={c2} />
      <path d="M18 11 l1.3 2.7 l2.7 1.3 l-2.7 1.3 l-1.3 2.7 l-1.3 -2.7 l-2.7 -1.3 l2.7 -1.3 z" fill={c1} />
      <path d="M5 22 q6 -4 11 0 t11 0 v4 h-22 z" fill={c1} opacity="0.4" />
    </>);
  }
  // Furniture
  if (id === "fairylights" || id === "bookshelf" || id === "window_frame" || id === "tea_table" || id === "cushion_cloud" || id === "musicbox" || id === "chandelier" || id === "ny_peach_tree" || id === "ny_lantern_pair" || id === "d_cat_bed" || id === "d_cherry_arch") {
    if (id === "fairylights" || id === "chandelier") return wrap(size, <>
      <path d="M4 10 Q16 20 28 10" fill="none" stroke="#c88a4b" strokeWidth="1.6" />
      <circle cx="9" cy="14" r="3" fill="#ffe066" stroke="#d48a1e" strokeWidth="1" />
      <circle cx="16" cy="16.5" r="3.4" fill="#ff9cc6" stroke="#c93e7a" strokeWidth="1" />
      <circle cx="23" cy="14" r="3" fill="#9be4ff" stroke="#4599d6" strokeWidth="1" />
    </>);
    if (id === "ny_lantern_pair") return wrap(size, <>
      <ellipse cx="11" cy="16" rx="5.5" ry="7" fill="#e8384f" stroke="#a61c30" strokeWidth="1.3" />
      <ellipse cx="21" cy="16" rx="5.5" ry="7" fill="#ff4d63" stroke="#a61c30" strokeWidth="1.3" />
      <rect x="8.5" y="8.5" width="5" height="2" fill="#ffd447" /><rect x="18.5" y="8.5" width="5" height="2" fill="#ffd447" />
      <path d="M11 23 v4 M21 23 v4" stroke="#ffd447" strokeWidth="1.6" strokeLinecap="round" />
    </>);
    if (id === "ny_peach_tree") return wrap(size, <>
      <path d="M10 26 h12 l-1.5 -6 h-9 z" fill="#d94e5a" stroke="#9e1c30" strokeWidth="1.3" />
      <path d="M16 20 v-11 M16 14 l-6 -4 M16 13 l6 -3" stroke="#8a5638" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="10" r="3" fill="#ff9cc6" /><circle cx="16" cy="7.5" r="3.2" fill="#ffb8d9" /><circle cx="22" cy="10" r="3" fill="#ff82b2" />
    </>);
    return wrap(size, <>
      <rect x="6" y="9" width="20" height="16" rx="4" fill="#ffe8f2" stroke="#c96b96" strokeWidth="1.5" />
      <path d="M6 16 h20 M16 9 v16" stroke="#e4a6c2" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="2.8" fill="#ffd454" />
    </>);
  }
  // Signature Actions
  if (id.startsWith("act_")) {
    if (id === "act_bubbles") return <UiIcon name="bubbles" size={size} />;
    if (id === "act_hearts") return <UiIcon name="heart" size={size} />;
    if (id === "act_music") return wrap(size, <>
      <circle cx="16" cy="16" r="12" fill="#fff0f7" stroke="#e24b7c" strokeWidth="1.4" />
      <path d="M13 21 V11 L22 9 V19" fill="none" stroke="#d93d69" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="11" cy="21" r="2.5" fill="#ff6b9d" /><circle cx="20" cy="19" r="2.5" fill="#ff6b9d" />
    </>);
    if (id === "act_starmagic") return <UiIcon name="action" size={size} />;
    if (id === "act_blossom") return wrap(size, <>
      <g transform="translate(16 16)" fill="#ff9cc6" stroke="#c94378" strokeWidth="0.9">
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6.2" rx="3.4" ry="5.2" transform={`rotate(${a})`} />)}
        <circle r="2.8" fill="#ffe066" stroke="none" />
      </g>
    </>);
    if (id === "act_fireworks") return wrap(size, <>
      <circle cx="16" cy="16" r="12" fill="#2b2152" stroke="#ffd447" strokeWidth="1.4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <path key={a} d="M16 16 L16 7" stroke={i % 2 ? "#ffd447" : "#ff6b9d"} strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="3" fill="#fff7cc" />
    </>);
  }
  return null;
}
