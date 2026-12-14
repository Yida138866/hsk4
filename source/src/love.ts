// Love theme touches: daily sweet note + tiny heart bursts on correct answers.
// Everything here is a no-op unless <html data-theme="love">.
export const LOVE_ON = (): boolean => typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "love";

const NOTES: [string, string][] = [
  ["加油，宝贝！今天也一起进步一点点。", "Cố lên nhé, em yêu! Hôm nay mình cùng tiến bộ thêm một chút."],
  ["慢慢来，不着急，我一直陪着你。", "Cứ từ từ, đừng vội, anh luôn ở bên em."],
  ["你比自己想象的更棒。", "Em giỏi hơn em nghĩ nhiều đấy."],
  ["学累了就休息一下，喝杯热茶吧。", "Mệt thì nghỉ một chút, uống tách trà nóng nhé."],
  ["每认识一个新词，我们就离彼此更近一点。", "Mỗi từ mới là một bước nhỏ để mình gần nhau hơn."],
  ["我为你的努力感到骄傲。", "Anh tự hào về sự cố gắng của em."],
  ["今天的你，也很可爱。", "Hôm nay em cũng thật đáng yêu."],
];
export function loveNote(): [string, string] {
  const d = new Date();
  const n = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  return NOTES[n % NOTES.length];
}

const CHEERS: [string, string][] = [
  ["答对啦，宝贝！", "Đúng rồi, em yêu!"],
  ["好棒！继续加油～", "Giỏi quá! Cố lên nhé~"],
  ["太聪明了！", "Em thông minh quá!"],
  ["你真厉害，爱你哦", "Em giỏi ghê, thương em nhiều"],
  ["又进步一点点啦", "Lại tiến bộ thêm một chút rồi"],
];
let last = 0, ci = 0;
// remember where the learner last tapped a button so the hearts rise from the tapped answer
let lastRect: DOMRect | null = null, lastT = 0;
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const b = (e.target as Element | null)?.closest?.("button");
    if (b) { lastRect = b.getBoundingClientRect(); lastT = Date.now(); }
  }, true);
}

/** Small floating hearts + a short bilingual pill, centred on `anchor` (or the lower middle of the screen). */
export function loveCheer(anchor?: Element | "last" | null, kind: "ok" | "great" = "ok"): void {
  if (!LOVE_ON() || typeof document === "undefined") return;
  const now = Date.now();
  if (now - last < 700) return;
  last = now;
  const r = anchor === "last" ? (Date.now() - lastT < 3000 ? lastRect : null) : anchor && (anchor as HTMLElement).getBoundingClientRect ? anchor.getBoundingClientRect() : null;
  const cx = r ? r.left + r.width / 2 : window.innerWidth / 2;
  const cy = r ? Math.max(70, r.top + r.height / 2) : window.innerHeight * 0.6;
  const host = document.createElement("div");
  host.className = "love-cheer";
  host.setAttribute("aria-hidden", "true");
  host.style.left = cx + "px";
  host.style.top = cy + "px";
  const m = kind === "great" ? ["满分！宝贝太棒了", "Tuyệt vời, em yêu!"] : CHEERS[ci++ % CHEERS.length];
  const pill = document.createElement("div");
  pill.className = "love-cheer-pill";
  pill.innerHTML = `<b lang="zh-Hans"></b><small></small>`;
  (pill.querySelector("b") as HTMLElement).textContent = "💗 " + m[0];
  (pill.querySelector("small") as HTMLElement).textContent = m[1];
  document.body.appendChild(pill);
  window.setTimeout(() => { try { pill.remove(); } catch { /* */ } }, 1900);
  const n = kind === "great" ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const h = document.createElement("i");
    const ang = (-90 + (i - (n - 1) / 2) * (150 / n)) * Math.PI / 180;
    const dist = 46 + (i % 3) * 20;
    h.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
    h.style.setProperty("--dy", Math.round(Math.sin(ang) * dist - 14) + "px");
    h.style.setProperty("--s", 15 + (i % 3) * 6 + "px");
    h.style.animationDelay = (i * 0.04).toFixed(2) + "s";
    host.appendChild(h);
  }
  document.body.appendChild(host);
  window.setTimeout(() => { try { host.remove(); } catch { /* */ } }, 1900);
}
