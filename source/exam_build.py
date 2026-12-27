"""Validate exam_src/paper*.json and merge into exam.json."""
import json, os, glob

os.chdir(os.path.dirname(os.path.abspath(__file__)))
papers = []
for p in sorted(glob.glob("exam_src/paper*.json")):
    d = json.load(open(p, encoding="utf-8"))
    l1_n = len(d["l1"])
    l2_n = sum(len(b["qs"]) for b in d["l2"])
    r1_n = sum(len(g["qs"]) for g in d["r1"])
    r2_n = len(d["r2"])
    r3_n = sum(len(x["qs"]) for x in d["r3"])
    w1_n = len(d["w1"])
    assert l1_n == 14 and l2_n == 18, f"{p}: listening {l1_n}+{l2_n}"
    assert r1_n == 10 and r2_n == 15 and r3_n == 7, f"{p}: reading {r1_n}+{r2_n}+{r3_n}"
    assert w1_n == 5 and d["w2"]["minChars"] == 80, f"{p}: writing {w1_n}"
    ids = (
        [q["id"] for q in d["l1"]]
        + [q["id"] for b in d["l2"] for q in b["qs"]]
        + [q["id"] for g in d["r1"] for q in g["qs"]]
        + [q["id"] for q in d["r2"]]
        + [q["id"] for x in d["r3"] for q in x["qs"]]
        + [q["id"] for q in d["w1"]]
        + [d["w2"]["id"]]
    )
    assert ids == list(range(1, 71)), f"{p}: ids mismatch"
    for q in d["l1"]:
        assert 0 <= q["a"] < 4 and len(q["o"]) == 4 and q["vi"]
    for b in d["l2"]:
        for q in b["qs"]:
            assert 0 <= q["a"] < 4 and len(q["o"]) == 4 and q["vi"]
    for g in d["r1"]:
        assert len(g["bank"]) == 5
        for q in g["qs"]:
            assert 0 <= q["a"] < 5 and q["vi"]
    for q in d["r2"]:
        assert 0 <= q["a"] < 4 and len(q["o"]) == 4 and q["vi"]
    for x in d["r3"]:
        for q in x["qs"]:
            assert 0 <= q["a"] < 4 and len(q["o"]) == 4 and q["vi"]
    for q in d["w1"]:
        assert q["word"] and len(q["models"]) == 2 and q["tipVi"]
    papers.append(d)

open("exam.json", "w", encoding="utf-8").write(json.dumps(papers, ensure_ascii=False, separators=(",", ":")))
print(f"exam.json ok: {len(papers)} papers, {len(papers)*70} questions, {os.path.getsize('exam.json')} bytes")
