"""Independent answer-key check: re-reads listen_src/*.txt and compares every key with assets/listen.js (what the site serves)."""
import json, re, glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
js = open("../assets/listen.js", encoding="utf-8").read()
data = json.loads(js[js.index("=") + 1:].strip().rstrip(";"))
served = {s["id"]: s for s in data}
bad = 0; n = 0; sets = 0
for fn in sorted(glob.glob("listen_src/L*.txt")):
    L = int(re.search(r"L(\d+)", fn).group(1)); keys = {}; cur = None
    for raw in open(fn, encoding="utf-8"):
        f = [x.strip() for x in raw.strip().split(" | ")]
        if not f[0]: continue
        if f[0].startswith("#"): cur = f"{L}-{f[0][1:].strip()}"; keys[cur] = []
        elif f[0] == "J": keys[cur].append((f[4], ["√", "×"], 0 if f[7] == "√" else 1))
        elif f[0] == "D": keys[cur].append((f[4], f[7].split("／"), "ABCD".index(f[8])))
        elif f[0] == "Q": keys[cur].append((f[1], f[4].split("／"), "ABCD".index(f[5])))
    for sid, ks in keys.items():
        sets += 1; s = served.get(sid) or served.get("L-" + sid)
        qs = [q for it in s["items"] for q in it["qs"]] if s else []
        if len(qs) != len(ks): print("count mismatch", sid, len(qs), len(ks)); bad += 1; continue
        for i, ((qz, opts, a), q) in enumerate(zip(ks, qs)):
            n += 1
            right = q["o"][q["a"]] if q.get("o") else None
            if q["zh"] != qz or q["a"] != a or right != opts[a] or q["o"] != opts:
                bad += 1; print("MISMATCH", sid, i + 1, qz, q["zh"], a, q["a"])
print(f"{sets} sets, {n} keys checked, {bad} problems")
raise SystemExit(1 if bad or sets != 60 or n != 600 else 0)
