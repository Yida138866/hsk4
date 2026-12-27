// Custom-drawn glossy 2.5D chibi SVG icons for the pet page UI and shop items.
import type { ReactNode } from "./kit";

const wrap = (size: number, children: ReactNode) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0, filter: "drop-shadow(0 1.5px 2px rgba(90,30,60,0.16))" }}>
    {children}
  </svg>
);

export function UiIcon({ name, size = 24 }: { name: string; size?: number }) {
  switch (name) {
    // --- Stats ---
    case "star":
      return wrap(size, <>
        <path d="M16 2.5 L20.1 10.6 L29 11.9 L22.5 18.1 L24.1 27 L16 22.8 L7.9 27 L9.5 18.1 L3 11.9 L11.9 10.6 Z" fill="#ffcc33" stroke="#b86c08" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 4.4 L19.2 11 L26.4 12 L21.2 17 L16 14.5 Z" fill="#ffe678" opacity="0.85" />
        <ellipse cx="13.2" cy="12.5" rx="2.6" ry="1.5" transform="rotate(-24 13.2 12.5)" fill="#ffffff" opacity="0.85" />
      </>);
    case "heart":
      return wrap(size, <>
        <path d="M16 28.2 C16 28.2 3.5 20.2 3.5 11.4 A6.8 6.8 0 0 1 16 7.8 A6.8 6.8 0 0 1 28.5 11.4 C28.5 20.2 16 28.2 16 28.2 Z" fill="#ff4d88" stroke="#a81d4d" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6.2 12 C6.2 8.8 10.5 7.2 14.2 9.5 C11 11 9.5 15 9.2 18.5 C7.2 16.2 6.2 14.2 6.2 12 Z" fill="#ff8fb8" opacity="0.65" />
        <ellipse cx="10.4" cy="11.2" rx="3" ry="1.8" transform="rotate(-32 10.4 11.2)" fill="#ffffff" opacity="0.85" />
      </>);
    case "streak":
      return wrap(size, <>
        <path d="M16.8 2.6 C22.8 8.8 26.2 13.8 25.4 20.2 C24.6 25.4 20.8 28.8 15.8 28.8 C10.4 28.8 6.6 24.8 6.8 19.4 C7 14.8 10.2 12 11.4 9.2 C12.4 11.8 13.8 12.4 14.4 10.6 C15 7.8 15.6 5.2 16.8 2.6 Z" fill="#ff6b2b" stroke="#a8320e" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16.4 12.2 C20 16 21.4 19 20.5 22.6 C19.8 25.4 18 26.8 15.8 26.8 C13.2 26.8 11.4 24.8 11.6 21.8 C11.8 18.6 14.4 15.8 16.4 12.2 Z" fill="#ffd447" />
        <ellipse cx="15.8" cy="22.8" rx="2.6" ry="3.2" fill="#fff9d6" />
      </>);

    // --- Quick Wardrobe & Shop Categories (bold, colorful 2.5D sticker badges) ---
    case "acc":
      return wrap(size, <>
        <path d="M13.5 18.5 L8.2 27.6 M18.5 18.5 L23.8 27.6" stroke="#e0367a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M16 15 L4.8 8 C2.8 12 2.8 19.2 4.8 23.2 Z" fill="#ff5ca0" stroke="#a81d58" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 15 L27.2 8 C29.2 12 29.2 19.2 27.2 23.2 Z" fill="#ff5ca0" stroke="#a81d58" strokeWidth="1.6" strokeLinejoin="round" />
        <ellipse cx="9.2" cy="12.5" rx="3" ry="1.5" transform="rotate(-18 9.2 12.5)" fill="#ffcce2" opacity="0.85" />
        <ellipse cx="22.8" cy="12.5" rx="3" ry="1.5" transform="rotate(18 22.8 12.5)" fill="#ffcce2" opacity="0.85" />
        <circle cx="16" cy="15" r="4.4" fill="#ff9cc6" stroke="#a81d58" strokeWidth="1.6" />
        <circle cx="14.5" cy="13.6" r="1.4" fill="#ffffff" />
      </>);
    case "outfit":
      return wrap(size, <>
        <path d="M11 4.8 L16 8 L21 4.8 L24.6 10.6 L21.2 12.8 L26.8 27.4 Q16 30.4 5.2 27.4 L10.8 12.8 L7.4 10.6 Z" fill="#ff73ae" stroke="#a8235d" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M10.5 14 Q16 16.5 21.5 14" fill="none" stroke="#fff4f9" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M8.8 24.4 Q16 26.8 23.2 24.4" fill="none" stroke="#ffd4e8" strokeWidth="1.8" strokeDasharray="2.5 2" strokeLinecap="round" />
        <path d="M12.5 18 Q10.5 22 9.5 25" fill="none" stroke="#ffc6df" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        <circle cx="16" cy="15" r="2.1" fill="#ffe066" stroke="#b87614" strokeWidth="0.9" />
      </>);
    case "food":
      return wrap(size, <>
        <rect x="3.8" y="13" width="24.4" height="14.2" rx="4.5" fill="#fff3e0" stroke="#b86436" strokeWidth="1.6" />
        <path d="M4.8 13 C5.4 6.8 10.2 4.2 16 4.2 C21.8 4.2 26.6 6.8 27.2 13 Z" fill="#ff6e9f" stroke="#a82355" strokeWidth="1.6" />
        <ellipse cx="12" cy="8.2" rx="3.4" ry="1.4" transform="rotate(-14 12 8.2)" fill="#ffd4e5" opacity="0.8" />
        <circle cx="11.6" cy="20" r="3.4" fill="#ffcc44" stroke="#b87412" strokeWidth="1.2" />
        <circle cx="20.4" cy="20" r="3.4" fill="#58cc8e" stroke="#237a4c" strokeWidth="1.2" />
        <circle cx="16" cy="8.4" r="1.9" fill="#ffe680" />
      </>);
    case "furn":
      return wrap(size, <>
        <path d="M8 24 v4.2 M24 24 v4.2" stroke="#965d36" strokeWidth="3" strokeLinecap="round" />
        <rect x="5.2" y="9.5" width="21.6" height="10.5" rx="4.5" fill="#7ab8ff" stroke="#3666ad" strokeWidth="1.6" />
        <rect x="3.4" y="15.2" width="25.2" height="9.4" rx="3.8" fill="#549cff" stroke="#3666ad" strokeWidth="1.6" />
        <path d="M9.5 13 h13" stroke="#d8ebff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M7.5 19.5 h17" stroke="#9bc7ff" strokeWidth="1.6" strokeLinecap="round" />
      </>);
    case "room":
      return wrap(size, <>
        <rect x="6.5" y="13" width="19" height="14.6" rx="3" fill="#fff0df" stroke="#b86b3a" strokeWidth="1.6" />
        <path d="M3.5 14.5 L16 3.8 L28.5 14.5 Z" fill="#ff6699" stroke="#a82355" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="12.6" y="18.2" width="6.8" height="9.4" rx="2" fill="#ff8fb8" stroke="#a82355" strokeWidth="1.4" />
        <circle cx="16" cy="10.8" r="2.5" fill="#ffe066" stroke="#b87614" strokeWidth="1" />
      </>);
    case "limited":
      return wrap(size, <>
        <rect x="4.8" y="12.4" width="22.4" height="15.2" rx="3.5" fill="#ff476c" stroke="#9e1836" strokeWidth="1.6" />
        <rect x="3.5" y="8.8" width="25" height="5.4" rx="2.4" fill="#ff6b88" stroke="#9e1836" strokeWidth="1.6" />
        <rect x="13.6" y="8.8" width="4.8" height="18.8" fill="#ffd84d" />
        <path d="M16 8.8 C11.4 3.2 7.2 4.6 8.8 8.4 C10.4 9.8 13.8 9.2 16 8.8 C18.2 9.2 21.6 9.8 23.2 8.4 C24.8 4.6 20.6 3.2 16 8.8 Z" fill="#ffd84d" stroke="#b87412" strokeWidth="1.4" strokeLinejoin="round" />
      </>);
    case "action":
      return wrap(size, <>
        <circle cx="16" cy="16" r="12.5" fill="#ffe6f2" stroke="#d93872" strokeWidth="1.7" />
        <path d="M16 5.2 L18.4 12.6 L25.8 15 L18.4 17.4 L16 24.8 L13.6 17.4 L6.2 15 L13.6 12.6 Z" fill="#ffcc33" stroke="#b86c08" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="23.4" cy="8.8" r="2.2" fill="#ff5c93" />
        <circle cx="9.2" cy="22.8" r="1.8" fill="#5aa8ff" />
      </>);
    case "daily":
      return wrap(size, <>
        <rect x="4.5" y="6.2" width="23" height="21.4" rx="4.5" fill="#fff5fa" stroke="#c92e64" strokeWidth="1.7" />
        <path d="M4.5 12.6 h23" stroke="#c92e64" strokeWidth="1.7" />
        <rect x="5.2" y="7" width="21.6" height="5" rx="2.5" fill="#ff73a6" />
        <path d="M11 4.2 v4.5 M21 4.2 v4.5" stroke="#9e1c4a" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M16 14.8 L17.9 18.6 L22.1 19.2 L19 22.1 L19.8 26.2 L16 24.2 L12.2 26.2 L13 22.1 L9.9 19.2 L14.1 18.6 Z" fill="#ffcc33" stroke="#b86c08" strokeWidth="1.2" strokeLinejoin="round" />
      </>);
    case "shop":
      return wrap(size, <>
        <path d="M6.2 11.2 h19.6 l-1.8 16.4 h-16 z" fill="#ff6e9f" stroke="#a81d55" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M11.2 11.2 C11.2 5.8 20.8 5.8 20.8 11.2" fill="none" stroke="#a81d55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M16 23.6 l-4.2 -4 a2.6 2.6 0 0 1 4.2 -2.5 a2.6 2.6 0 0 1 4.2 2.5 z" fill="#ffffff" />
      </>);
    case "edit":
      return wrap(size, <>
        <path d="M6.5 25.5 L8.8 18.2 L20.8 6.2 C22.2 4.8 24.4 4.8 25.8 6.2 C27.2 7.6 27.2 9.8 25.8 11.2 L13.8 23.2 Z" fill="#ffd454" stroke="#b86c14" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M19.2 7.8 L24.2 12.8" stroke="#ff73a6" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M6.5 25.5 L10.2 24.2 L7.8 21.8 Z" fill="#5c364c" />
      </>);
    case "sound":
      return wrap(size, <>
        <path d="M5 12.5 h5.2 l6.8 -5.5 v18 l-6.8 -5.5 H5 a2 2 0 0 1 -2 -2 v-3 a2 2 0 0 1 2 -2 Z" fill="#ff73a6" stroke="#a82355" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M21 11.5 a6 6 0 0 1 0 9" fill="none" stroke="#ff73a6" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M24.5 8.5 a10.5 10.5 0 0 1 0 15" fill="none" stroke="#ffb3d1" strokeWidth="2.1" strokeLinecap="round" />
      </>);
    case "save":
      return wrap(size, <>
        <rect x="5" y="4.5" width="22" height="23" rx="4" fill="#8fb8ff" stroke="#3666ad" strokeWidth="1.6" />
        <rect x="9" y="5.2" width="14" height="8" rx="1.8" fill="#ffffff" />
        <rect x="9" y="17" width="14" height="9.5" rx="2" fill="#ffe680" stroke="#b87614" strokeWidth="1.2" />
        <rect x="18" y="7" width="3" height="4.5" rx="1" fill="#549cff" />
      </>);

    // --- Care & Foods ---
    case "rice":
      return wrap(size, <>
        <path d="M16 4.6 C22 4.6 27.4 16 27.4 21.8 C27.4 25.6 23.8 27.4 16 27.4 C8.2 27.4 4.6 25.6 4.6 21.8 C4.6 16 10 4.6 16 4.6 Z" fill="#ffffff" stroke="#a892a8" strokeWidth="1.7" strokeLinejoin="round" />
        <rect x="10.8" y="18.6" width="10.4" height="8.8" rx="2" fill="#3a3045" />
        <circle cx="12.8" cy="14" r="1.4" fill="#3e2249" /><circle cx="19.2" cy="14" r="1.4" fill="#3e2249" />
        <ellipse cx="10.2" cy="16" rx="1.8" ry="1.1" fill="#ff8ab5" /><ellipse cx="21.8" cy="16" rx="1.8" ry="1.1" fill="#ff8ab5" />
        <path d="M14.6 15.6 q1.4 1.6 2.8 0" fill="none" stroke="#3e2249" strokeWidth="1.3" strokeLinecap="round" />
      </>);
    case "milk":
      return wrap(size, <>
        <path d="M19.5 9 L24.2 3.2" stroke="#ff4d88" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="8.2" y="9.6" width="15.6" height="18" rx="4" fill="#ffc2dc" stroke="#b8346a" strokeWidth="1.6" />
        <rect x="8.2" y="15.4" width="15.6" height="6.8" fill="#ff73a6" opacity="0.75" />
        <path d="M16 21 l-3 -2.9 a1.8 1.8 0 0 1 3 -1.9 a1.8 1.8 0 0 1 3 1.9 z" fill="#ffffff" />
        <path d="M11 12 v12" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
      </>);
    case "cake":
      return wrap(size, <>
        <path d="M5.2 16 L25 11.4 L26.8 25.4 L5.2 25.4 Z" fill="#ffe9ad" stroke="#b87632" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M5.2 20 h21.6" stroke="#ff6699" strokeWidth="3" />
        <path d="M5.2 16 L25 11.4 C25 14.8 21.4 16.4 17 15.4 C12.8 17.6 8.6 16.6 5.2 16 Z" fill="#ffffff" stroke="#d9b2c4" strokeWidth="1.1" />
        <path d="M15.6 6 C19 6 20.6 10.6 16 13.6 C11.4 10.6 13 6 15.6 6 Z" fill="#ff3b6b" stroke="#9e1836" strokeWidth="1.3" />
        <path d="M13.6 6.8 q2.4 -2.2 4.8 0" fill="none" stroke="#45a860" strokeWidth="1.8" strokeLinecap="round" />
      </>);
    case "clean":
      return wrap(size, <>
        <path d="M23.5 4.8 L14.5 17.5" stroke="#a66838" strokeWidth="3" strokeLinecap="round" />
        <path d="M14.5 16.2 L6.8 25 Q12.5 28.4 19.2 24.8 L16.6 17 Z" fill="#ffcc44" stroke="#b87412" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M10.8 21 l-1.8 3.6 M14.2 21.6 l-0.6 3.6" stroke="#b87412" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M24.5 13 l1.2 2.6 l2.6 1.2 l-2.6 1.2 l-1.2 2.6 l-1.2 -2.6 l-2.6 -1.2 l2.6 -1.2 z" fill="#5aa8ff" />
      </>);
    case "bath":
      return wrap(size, <>
        <circle cx="11.2" cy="10" r="3.8" fill="#bceeff" stroke="#459bd6" strokeWidth="1.4" />
        <circle cx="18.6" cy="7.6" r="2.8" fill="#e0f7ff" stroke="#459bd6" strokeWidth="1.3" />
        <circle cx="23.6" cy="11.5" r="2.2" fill="#bceeff" stroke="#459bd6" strokeWidth="1.2" />
        <path d="M4.2 15.8 h23.6 v3.8 C27.8 24.2 24 27 16 27 C8 27 4.2 24.2 4.2 19.6 Z" fill="#ffffff" stroke="#5c9bc4" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M3.2 15.8 h25.6" stroke="#5c9bc4" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M9.2 26.8 v2.4 M22.8 26.8 v2.4" stroke="#5c9bc4" strokeWidth="2.4" strokeLinecap="round" />
      </>);
    case "bubbles":
      return wrap(size, <>
        <circle cx="12.2" cy="18.8" r="7.8" fill="rgba(140,224,255,0.75)" stroke="#3b9be0" strokeWidth="1.6" />
        <path d="M8.8 15.6 a4 4 0 0 1 4.6 -1.4" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22.6" cy="10.8" r="5.4" fill="rgba(255,180,226,0.8)" stroke="#d4569e" strokeWidth="1.5" />
        <circle cx="21.2" cy="9.2" r="1.4" fill="#ffffff" />
        <circle cx="23.8" cy="22.5" r="3.4" fill="rgba(175,235,255,0.85)" stroke="#3b9be0" strokeWidth="1.3" />
      </>);
    default:
      return wrap(size, <circle cx="16" cy="16" r="10.5" fill="#ff9cc6" />);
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
