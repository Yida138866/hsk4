export type SiteWord = { h: string; p: string; pos: string; vi: string; en: string; hv: string; l: number };
declare const HSK_DATA: { WRAW?: string } | undefined;

export const UI_LANG: "vi" | "en" = (typeof location !== "undefined" && /\/en\/?/.test(location.pathname)) ? "en" : "vi";
export const IS_EN = UI_LANG === "en";

export function allWords(): SiteWord[] {
  const raw = (typeof HSK_DATA !== "undefined" && HSK_DATA && HSK_DATA.WRAW) || "";
  const out: SiteWord[] = [];
  raw.trim().split("\n").forEach((line) => {
    if (!line) return;
    const f = line.split("|");
    const h = (f[0] || "").trim(); if (!h) return;
    const p = (f[1] || "").trim();
    const pos = (f[2] || "").trim();
    if (IS_EN) {
      out.push({ h, p, pos, en: (f[3] || "").trim(), vi: "", hv: "", l: Number(f[4] || 0) });
    } else {
      out.push({ h, p, pos, vi: (f[3] || "").trim(), hv: (f[4] || "").trim(), en: "", l: Number(f[5] || 0) });
    }
  });
  return out;
}

export function meaningOf(w: SiteWord): string { return IS_EN ? (w.en || w.vi) : (w.vi || w.en); }

export function wordOfDay(words?: SiteWord[]): SiteWord | null {
  const list = words || allWords();
  if (!list.length) return null;
  const t = new Date();
  const n = t.getFullYear() * 400 + t.getMonth() * 32 + t.getDate();
  return list[n % list.length];
}

export function searchWords(q: string, limit = 20): SiteWord[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const list = allWords();
  const hit = list.filter((w) =>
    w.h.includes(s) ||
    w.p.toLowerCase().replace(/\s/g, "").includes(s.replace(/\s/g, "")) ||
    meaningOf(w).toLowerCase().includes(s) ||
    (w.hv && w.hv.toLowerCase().includes(s))
  );
  return hit.slice(0, limit);
}

export function wordsForLesson(n: number): SiteWord[] {
  return allWords().filter((w) => w.l === n);
}

export function L(zh: string, vi: string, en: string): string {
  return IS_EN ? `${zh} · ${en}` : `${zh} · ${vi}`;
}
export function LT(vi: string, en: string): string { return IS_EN ? en : vi; }
