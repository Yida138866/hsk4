// Headless check of 听力练习: node listentest.js http://127.0.0.1:8765/ /workspace/hsk4_listening
const puppeteer = require("puppeteer-core");
const base = process.argv[2]; const out = process.argv[3] || "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  let fail = 0; const ok = (t, c, x = "") => { console.log(`${t}: ${c ? "PASS" : "FAIL"} ${x}`); if (!c) fail++; };
  for (const path of ["", "en/"]) {
    const L = path ? "en" : "vi";
    const page = await browser.newPage(); await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errs = []; const au = [];
    page.on("pageerror", (e) => errs.push("pageerror " + e.message)); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    page.on("response", (r) => { if (/audio\/l\//.test(r.url())) au.push(r.status()); if (r.status() >= 400) errs.push("http " + r.status() + " " + r.url()); });
    const snap = async (n) => { if (out) await page.screenshot({ path: `${out}/${L}_${n}.png` }); };
    const tab = async () => { await page.evaluate(() => { const b = [...document.querySelectorAll("[role=tab]")].find((x) => x.textContent.includes("听力练习")); b && b.click(); }); await sleep(400); };
    await page.goto(base + path, { waitUntil: "networkidle0" });
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("hsk4-plan-vi-v1", JSON.stringify({ "0-0": true })); });
    // adopt a pet so rewards can be checked
    await page.goto(base + path, { waitUntil: "networkidle0" });
    await page.click(".pet-widget"); await sleep(600);
    await page.evaluate(() => document.querySelectorAll(".adopt button")[0].click()); await page.type("#pet-top input", "Bông"); await page.click(".adopt-go"); await sleep(500);
    await page.goto(base + path, { waitUntil: "networkidle0" });
    await tab();
    ok(`${L} tab opens`, await page.$(".listen-sets") !== null);
    const nsets = await page.$$eval(".listen-set", (e) => e.length); ok(`${L} 3 sets for lesson 1`, nsets === 3, String(nsets));
    await page.evaluate(() => window.scrollTo(0, 0)); await page.evaluate(() => { const e = document.getElementById("listen-top"); e && e.scrollIntoView(); }); await sleep(300); await snap("1_setlist");
    // open set 1 practice
    await page.evaluate(() => document.querySelector(".listen-open").click()); await sleep(500);
    ok(`${L} question screen`, await page.$$eval(".listen-item", (e) => e.length) === 8);
    ok(`${L} transcript hidden before answering`, await page.$$eval(".listen-tx", (e) => e.length) === 0);
    // play first item
    await page.evaluate(() => document.querySelector(".listen-play").click()); await sleep(2500);
    ok(`${L} mp3 audio loads`, au.length > 0 && au.every((s) => s === 200 || s === 206 || s === 304), au.join(","));
    await page.evaluate(() => document.querySelector(".listen-play").click()); await sleep(200);
    await page.evaluate(() => { const e = document.getElementById("li-4"); e && e.scrollIntoView(); window.scrollBy(0, -60); }); await sleep(300); await snap("2_question");
    // answer: data-driven — answer all correctly except question 1 and 6
    const key = await page.evaluate(() => (window.HSK_LISTEN.find((s) => s.id === "1-1").items.flatMap((it) => it.qs.map((q) => q.a))));
    const wrong = new Set([0, 5]);
    for (let q = 0; q < key.length; q++) {
      await page.evaluate((q, pickIdx) => { const qs = [...document.querySelectorAll(".listen-q")]; const b = qs[q].querySelectorAll(".listen-opt")[pickIdx]; b.click(); }, q, wrong.has(q) ? (key[q] + 1) % (q < 4 ? 2 : 4) : key[q]);
      await sleep(80);
    }
    await sleep(900);
    ok(`${L} transcripts shown after answering`, await page.$$eval(".listen-tx", (e) => e.length) === 8);
    const py = await page.$eval(".listen-py", (e) => e.textContent); ok(`${L} pinyin shown`, /[āáǎàēéěèīíǐìōóǒòūúǔù]/.test(py), py.slice(0, 40));
    const trn = await page.$eval(".listen-tr", (e) => e.textContent); ok(`${L} translation in ${L}`, L === "vi" ? /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(trn) : /^[\x00-\x7F’—–…]+$/.test(trn), trn.slice(0, 50));
    const res = await page.$eval(".listen-result", (e) => e.textContent); ok(`${L} score 8/10`, /8 \/ 10/.test(res), res.slice(0, 40));
    ok(`${L} right/wrong highlight`, (await page.$$eval(".listen-opt.right", (e) => e.length)) === 10 && (await page.$$eval(".listen-opt.wrong", (e) => e.length)) === 2);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem("hsk4-listen-v1")));
    ok(`${L} best saved`, st.b["1-1"].s === 8 && st.tc === 8 && st.tn === 10);
    const pet = await page.evaluate(() => JSON.parse(localStorage.getItem("hsk4-pet-v1")));
    ok(`${L} pet reward (XP, star, heart, claim)`, pet.xp >= 16 && pet.stars >= 1 && pet.hearts >= 1 && !!pet.claims["lq:1-1"], `xp ${pet.xp} stars ${pet.stars} hearts ${pet.hearts}`);
    ok(`${L} other localStorage kept`, await page.evaluate(() => !!localStorage.getItem("hsk4-plan-vi-v1")));
    await page.evaluate(() => { const e = document.getElementById("li-7"); e && e.scrollIntoView(); }); await sleep(300); await snap("3_transcript");
    // redo same set the same day: score saved, no second reward
    const xp1 = pet.xp;
    await page.evaluate(() => document.querySelector(".listen-retry").click()); await sleep(400);
    for (let q = 0; q < key.length; q++) { await page.evaluate((q, a) => { [...document.querySelectorAll(".listen-q")][q].querySelectorAll(".listen-opt")[a].click(); }, q, key[q]); await sleep(60); }
    await sleep(1200);
    const res2 = await page.$eval(".listen-result", (e) => e.textContent); ok(`${L} perfect 10/10 + new best`, /10 \/ 10/.test(res2), res2.slice(0, 50));
    ok(`${L} celebration shown`, await page.evaluate(() => !!document.querySelector(".qcele, [class*=celeb], canvas")));
    const pet2 = await page.evaluate(() => JSON.parse(localStorage.getItem("hsk4-pet-v1"))); ok(`${L} no double XP same day`, pet2.xp === xp1, `${xp1} -> ${pet2.xp}`);
    const st2 = await page.evaluate(() => JSON.parse(localStorage.getItem("hsk4-listen-v1"))); ok(`${L} best updated to 10`, st2.b["1-1"].s === 10 && st2.tn === 20);
    await sleep(3500);
    // back to list shows best
    await page.evaluate(() => document.querySelector(".listen-back").click()); await sleep(300);
    const best = await page.$eval(".listen-best", (e) => e.textContent); ok(`${L} best shown on list`, /10\/10/.test(best), best);
    // exam mode: starts, auto status, plays twice; speed 1.2
    await page.evaluate(() => document.querySelectorAll(".listen-exam")[1].click()); await sleep(400);
    await page.evaluate(() => document.querySelector(".lrate-1\\.2").click()); await sleep(100);
    ok(`${L} exam hides per-item play`, (await page.$$eval(".listen-play", (e) => e.length)) === 0);
    au.length = 0;
    await page.evaluate(() => document.querySelector(".listen-start").click());
    let seen2 = false, seenWait = false; const t0 = Date.now();
    while (Date.now() - t0 < 30000 && !(seen2 && seenWait)) { const s = await page.$eval(".listen-status", (e) => e.textContent); if (/2\/2/.test(s)) seen2 = true; if (/s$/.test(s.trim()) && /⏳/.test(s)) seenWait = true; await sleep(300); }
    ok(`${L} exam plays twice then countdown`, seen2 && seenWait);
    const rate = await page.evaluate(() => { const a = [...document.querySelectorAll("audio")]; return a.length; });
    void rate;
    await page.evaluate(() => { const q = document.querySelector(".listen-q"); q.querySelectorAll(".listen-opt")[0].click(); }); await sleep(100);
    ok(`${L} exam answers not revealed`, (await page.$$eval(".listen-tx", (e) => e.length)) === 0);
    await page.evaluate(() => document.querySelector(".listen-exambar")?.scrollIntoView()); await snap("4_exam");
    await page.evaluate(() => document.querySelector(".listen-submit").click()); await sleep(500);
    ok(`${L} exam submit reveals all`, (await page.$$eval(".listen-tx", (e) => e.length)) === 8);
    // dark theme
    await page.evaluate(() => localStorage.setItem("hsk4-theme-v1", JSON.stringify({ id: "starry" })));
    await page.goto(base + path, { waitUntil: "networkidle0" }); await tab();
    await page.evaluate(() => document.querySelectorAll(".listen-open")[0].click()); await sleep(500);
    await page.evaluate(() => { [...document.querySelectorAll(".listen-q")].forEach((q, i) => { if (i < 7) q.querySelectorAll(".listen-opt")[i % 2].click(); }); }); await sleep(400);
    const col = await page.evaluate(() => { const e = document.querySelector(".listen-tx div[lang]"); const c = getComputedStyle(e).color; const b = getComputedStyle(document.querySelector(".listen-tx")).backgroundColor; return c + " on " + b; });
    ok(`${L} dark theme transcript colours`, /rgb\(241, 235, 255\)/.test(col), col);
    await page.evaluate(() => { const e = document.getElementById("li-4"); e && e.scrollIntoView(); }); await sleep(300); await snap("5_dark");
    ok(`${L} no page errors`, errs.length === 0, errs.slice(0, 3).join(" | "));
    await page.close();
  }
  // teacher view parses C3 code with listening column
  const page = await browser.newPage(); await page.setViewport({ width: 390, height: 844 });
  await page.goto(base, { waitUntil: "networkidle0" });
  const SALT = "hsk4|阿玲&小雪|card";
  const fnv = (str) => { let h = 0x811c9dc5; for (const ch of str) { h ^= ch.codePointAt(0) || 0; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  const b64e = (x) => Buffer.from(x, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const core = ["阿玲", "4A", "k", "猫", "小花", 1, "宝宝", 5, 8, 10, 3, "🌸", 2, "2026-12-01"];
  const mk = (v, arr) => { const j = JSON.stringify(arr); return `HSK4C${v}.${b64e(j)}.${fnv(SALT + j)}`; };
  const codes = [mk(3, [...core, "", "16/20/2"]), mk(2, [...core.map((x, i) => (i === 0 ? "小雪" : x)), ""]), mk(3, [...core.map((x, i) => (i === 0 ? "小美" : x)), "", ""])].join("\n");
  await page.goto(base + "?teacher=1", { waitUntil: "networkidle0" }); await sleep(500);
  await page.evaluate((t) => { const el = document.querySelector(".teacher-in"); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set; set.call(el, t); el.dispatchEvent(new Event("input", { bubbles: true })); }, codes); await sleep(500);
  const cells = await page.$$eval(".teacher-listen", (e) => e.map((x) => x.textContent));
  ok("teacher C3 listening column", cells.length === 3 && cells.some((c) => /^80% · 2套$/.test(c)) && cells.includes("无数据") && cells.includes("未练习"), JSON.stringify(cells));
  await page.evaluate(() => document.querySelector(".teacher-table")?.scrollIntoView()); await page.screenshot({ path: out + "/teacher_view.png" });
  await browser.close();
  console.log(fail ? `${fail} FAILED` : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
