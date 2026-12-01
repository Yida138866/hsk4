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

/** Official site titles for the 20 HSK4 lessons (zh · vi · en). */
export const LESSON_TITLES: { zh: string; vi: string; en: string }[] = [
  { zh: "简单的爱情", vi: "Tình yêu giản dị", en: "Simple love" },
  { zh: "真正的朋友", vi: "Người bạn thật sự", en: "A true friend" },
  { zh: "经理对我印象不错", vi: "Giám đốc có ấn tượng tốt về tôi", en: "I've made a good impression on the manager" },
  { zh: "不要太着急赚钱", vi: "Đừng quá vội kiếm tiền", en: "Don't be anxious to make money" },
  { zh: "只买对的，不买贵的", vi: "Chỉ mua cái phù hợp, không mua cái đắt", en: "Buy the right, not the expensive" },
  { zh: "一分钱一分货", vi: "Tiền nào của nấy", en: "The higher the price, the better the quality" },
  { zh: "最好的医生是自己", vi: "Bác sĩ giỏi nhất là chính mình", en: "The best doctor is yourself" },
  { zh: "生活中不缺少美", vi: "Cuộc sống không thiếu cái đẹp", en: "Beauty is not rare in life" },
  { zh: "阳光总在风雨后", vi: "Sau cơn mưa trời lại sáng", en: "The sun will shine again after the storm" },
  { zh: "幸福的标准", vi: "Tiêu chuẩn của hạnh phúc", en: "Standards of happiness" },
  { zh: "读书好，读好书，好读书", vi: "Đọc sách là tốt, đọc sách hay, thích đọc sách", en: "It's good to read; read good books and like reading" },
  { zh: "用心发现世界", vi: "Dùng trái tim khám phá thế giới", en: "Discover the world with your heart" },
  { zh: "喝着茶看京剧", vi: "Vừa uống trà vừa xem Kinh kịch", en: "Drink tea while watching Beijing opera" },
  { zh: "保护地球母亲", vi: "Bảo vệ Mẹ Trái Đất", en: "Protect our Mother Earth" },
  { zh: "教育孩子的艺术", vi: "Nghệ thuật dạy con", en: "The art of educating children" },
  { zh: "生活可以更美好", vi: "Cuộc sống có thể tốt đẹp hơn", en: "Life can be better" },
  { zh: "人与自然", vi: "Con người và thiên nhiên", en: "Humans and nature" },
  { zh: "科技与世界", vi: "Khoa học công nghệ và thế giới", en: "Science, technology and the world" },
  { zh: "生活的味道", vi: "Hương vị cuộc sống", en: "Taste of life" },
  { zh: "路上的风景", vi: "Phong cảnh trên đường", en: "The view along the way" },
];

export function lessonLabel(n: number): string {
  const t = LESSON_TITLES[n - 1];
  if (!t) return `第${n}课`;
  return IS_EN ? `第${n}课 ${t.zh}` : `第${n}课 ${t.zh} · Bài ${n}: ${t.vi}`;
}

export function lessonShortLabel(n: number): string {
  const t = LESSON_TITLES[n - 1];
  return t ? `第${n}课 ${t.zh}` : `第${n}课`;
}
