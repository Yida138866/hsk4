"""Parse listen_src/L*.txt -> listen.json (with pinyin), validate, list audio jobs.
Line formats (fields split by ' | '; multi-line text split by '／'):
  # n | theme zh | theme vi | theme en
  J | passage | vi | en | statement | vi | en | √/×
  D | 男：…／女：… | vi | en | question | vi | en | A／B／C／D | A-D
  L | text | vi | en          (followed by 2-3 Q lines)
  Q | question | vi | en | A／B／C／D | A-D
Optional leading '@男' / '@女' in a J/L passage picks the narration voice (default 女).
"""
import json, re, os, sys, glob, logging
import jieba
from pypinyin import pinyin, Style
jieba.setLogLevel(logging.ERROR)
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for w in ["一点儿", "来得及", "来不及", "没什么", "怎么样", "差不多", "不得不", "了不起", "有点儿", "一会儿", "好玩儿", "哪儿", "那儿", "这儿"]: jieba.add_word(w)
jieba.add_word("不得了")
for w in ["爸爸妈妈", "不太熟悉", "不太好", "真让人", "说话人", "很多", "常做"]: jieba.del_word(w)
PUN = set("，。！？、；：“”‘’（）《》…—,.!?;:")
FIX = {"不得了": "bùdéliǎo", "一点儿": "yìdiǎnr", "有点儿": "yǒudiǎnr", "一会儿": "yíhuìr", "哪儿": "nǎr", "那儿": "nàr", "这儿": "zhèr", "好玩儿": "hǎowánr", "玩儿": "wánr", "差不多": "chàbuduō", "觉得": "juéde", "得意": "déyì", "得到": "dédào", "获得": "huòdé", "取得": "qǔdé", "值得": "zhídé", "不得不": "bùdébù", "来得及": "láidejí", "来不及": "láibují", "记得": "jìde", "什么": "shénme", "怎么": "zěnme", "地方": "dìfang", "东西": "dōngxi", "朋友": "péngyou", "时候": "shíhou", "这么": "zhème", "那么": "nàme", "多少": "duōshao", "便宜": "piányi", "认识": "rènshi", "喜欢": "xǐhuan", "衣服": "yīfu", "漂亮": "piàoliang", "告诉": "gàosu", "休息": "xiūxi", "知道": "zhīdào", "明白": "míngbai", "关系": "guānxi", "麻烦": "máfan", "舒服": "shūfu", "脑子": "nǎozi", "孩子": "háizi", "妈妈": "māma", "爸爸": "bàba", "哥哥": "gēge", "姐姐": "jiějie", "弟弟": "dìdi", "妹妹": "mèimei", "爷爷": "yéye", "奶奶": "nǎinai", "姥姥": "lǎolao", "先生": "xiānsheng", "意思": "yìsi", "事情": "shìqing", "客气": "kèqi", "清楚": "qīngchu", "热闹": "rènao", "师傅": "shīfu", "亲戚": "qīnqi", "葡萄": "pútao", "脾气": "píqi", "眼睛": "yǎnjing", "耳朵": "ěrduo", "头发": "tóufa", "肚子": "dùzi", "力气": "lìqi", "暖和": "nuǎnhuo", "凉快": "liángkuai", "打扮": "dǎban", "收拾": "shōushi", "钥匙": "yàoshi", "笑话": "xiàohua", "饺子": "jiǎozi", "包子": "bāozi", "胳膊": "gēbo", "功夫": "gōngfu", "厉害": "lìhai", "马虎": "mǎhu", "骆驼": "luòtuo", "窗户": "chuānghu", "商量": "shāngliang", "活泼": "huópō", "咱们": "zánmen", "我们": "wǒmen", "你们": "nǐmen", "他们": "tāmen", "她们": "tāmen", "它们": "tāmen", "小伙子": "xiǎohuǒzi", "男朋友": "nánpéngyou", "女朋友": "nǚpéngyou", "好朋友": "hǎo péngyou", "老朋友": "lǎo péngyou", "小朋友": "xiǎopéngyǒu", "一个": "yí gè", "这个": "zhège", "那个": "nàge", "哪个": "nǎge", "每个": "měi gè", "两个": "liǎng gè", "几个": "jǐ gè", "看看": "kànkan", "想想": "xiǎngxiang", "试试": "shìshi", "听听": "tīngting", "谢谢": "xièxie", "太太": "tàitai", "叔叔": "shūshu", "阿姨": "āyí", "宝宝": "bǎobao", "星星": "xīngxing", "说说": "shuōshuo", "聊聊": "liáoliao", "走走": "zǒuzou", "尝尝": "chángchang", "休息休息": "xiūxi xiūxi", "行李": "xíngli", "名字": "míngzi", "部分": "bùfen", "大夫": "dàifu", "护士": "hùshi", "豆腐": "dòufu", "早上": "zǎoshang", "晚上": "wǎnshang", "身上": "shēnshang", "家里": "jiāli", "心里": "xīnli", "里面": "lǐmiàn", "外面": "wàimiàn"}
ONE = {"的": "de", "了": "le", "着": "zhe", "吗": "ma", "呢": "ne", "吧": "ba", "啊": "a", "呀": "ya", "得": "de", "过": "guo", "地": "de", "弹": "tán"}
def tone_bu_yi(syls, chars):
    # 一 / 不 sandhi as printed in HSK textbooks
    V = "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ"
    def tone(s):
        for ch in s:
            i = V.find(ch)
            if i >= 0: return i % 4 + 1
        return 5
    out = syls[:]
    for i, c in enumerate(chars):
        if i + 1 >= len(chars): break
        nt = tone(out[i + 1])
        if c == "不" and out[i] == "bù" and nt == 4: out[i] = "bú"
        if c == "一" and i > 0 and chars[i - 1] == "第": out[i] = "yī"; continue
        if c == "一" and out[i] in ("yī",):
            if nt == 4 or nt == 5: out[i] = "yí"
            elif nt in (1, 2, 3): out[i] = "yì"
    return out
def py(text: str) -> str:
    words = list(jieba.cut(text, HMM=False)); res = []; flat_s = []; flat_c = []; spans = []
    for w in words:
        if all(c in PUN or c.isspace() for c in w): spans.append(("p", w)); continue
        if w in FIX: spans.append(("f", w, FIX[w])); continue
        if w in ONE: s = [ONE[w]]
        else:
            s = [x[0] for x in pinyin(w, style=Style.TONE, errors=lambda c: list(c))]
            if len(w) > 1 and w.endswith("儿") and s[-1] in ("ér", "er"): s = s[:-1]; s[-1] += "r"; w2 = w[:-1]
            else: w2 = w
            if len(w2) > 1:
                s = [("de" if (c == "得" and j > 0) else x) for j, (c, x) in enumerate(zip(w2, s))]
            w = w2
        spans.append(("w", w, s))
    # sandhi over the whole sentence
    chars = []; syls = []
    for sp in spans:
        if sp[0] == "w": chars += list(sp[1]); syls += sp[2]
    for j, c in enumerate(chars):
        if c == "场": syls[j] = "chǎng"
        if c == "弹": syls[j] = "tán"
        if c == "和" and chars[j + 1:j + 2] == ["面"] and chars[j + 2:j + 3] != ["包"]: syls[j] = "huó"
        if c == "得" and j + 1 < len(chars) and chars[j + 1] == "了" and syls[j] == "de" and j + 2 < len(chars) and chars[j + 2] in "第一二三": syls[j] = "dé"
    syls2 = tone_bu_yi(syls, chars); k = 0
    for sp in spans:
        if sp[0] == "p": res.append(sp[1].replace("，", ",").replace("。", ".").replace("！", "!").replace("？", "?").replace("：", ":").replace("、", ",").replace("；", ";").replace("“", "\"").replace("”", "\""))
        elif sp[0] == "f": res.append(" " + sp[2])
        else: n = len(sp[2]); res.append(" " + "".join(syls2[k:k + n])); k += n
    out = "".join(res).strip()
    out = re.sub(r"\s+", " ", out)
    out = re.sub(r"(^|[.!?]\"? )([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])", lambda m: m.group(1) + m.group(2).upper(), out)
    return out
SPK = {"男": "M", "女": "F"}
def segs(zh, vi, en, where):
    voice = "F"
    m = re.match(r"^@([男女])\s*", zh)
    if m: voice = SPK[m.group(1)]; zh = zh[m.end():]
    Z = [x.strip() for x in zh.split("／")]; V = [x.strip() for x in vi.split("／")]; E = [x.strip() for x in en.split("／")]
    if not (len(Z) == len(V) == len(E)): err(f"{where}: line count zh {len(Z)} vi {len(V)} en {len(E)}")
    out = []
    for i, z in enumerate(Z):
        s = voice; mm = re.match(r"^([男女])：", z)
        if mm: s = SPK[mm.group(1)]; z = z[mm.end():]
        out.append({"s": s, "sp": 1 if mm else 0, "zh": z, "py": py(z), "vi": V[i] if i < len(V) else "", "en": E[i] if i < len(E) else ""})
    return out
ERR = []
def err(m): ERR.append(m)
LET = "ABCD"
def opts(o, where):
    a = [x.strip() for x in o.split("／")]
    if len(a) != 4: err(f"{where}: {len(a)} options")
    if len(set(a)) != len(a): err(f"{where}: duplicate options {a}")
    if any(not x for x in a): err(f"{where}: empty option")
    return a
sets = []
for fn in sorted(glob.glob("listen_src/L*.txt")):
    L = int(re.search(r"L(\d+)", fn).group(1)); cur = None
    for ln, raw in enumerate(open(fn, encoding="utf-8").read().split("\n"), 1):
        line = raw.strip()
        if not line: continue
        where = f"L{L}:{ln}"
        if line.endswith("|"): err(f"{where}: trailing |")
        f = [x.strip() for x in line.split(" | ")]
        if f[0].startswith("#"):
            n = int(f[0][1:].strip()); cur = {"id": f"{L}-{n}", "l": L, "n": n, "t": f[1:4], "items": []}; sets.append(cur); continue
        k = f[0]
        if k == "J":
            if len(f) != 8: err(f"{where}: J needs 8 fields, has {len(f)}"); continue
            if f[7] not in ("√", "×"): err(f"{where}: J answer {f[7]}")
            cur["items"].append({"p": 1, "segs": segs(f[1], f[2], f[3], where), "qs": [{"zh": f[4], "py": py(f[4]), "vi": f[5], "en": f[6], "o": ["√", "×"], "a": 0 if f[7] == "√" else 1}]})
        elif k == "D":
            if len(f) != 9: err(f"{where}: D needs 9 fields, has {len(f)}"); continue
            sg = segs(f[1], f[2], f[3], where)
            if len(sg) < 2 or not all(x["sp"] for x in sg): err(f"{where}: D needs speaker-tagged lines")
            if f[8] not in LET: err(f"{where}: answer {f[8]}")
            cur["items"].append({"p": 2, "segs": sg, "qs": [{"zh": f[4], "py": py(f[4]), "vi": f[5], "en": f[6], "o": opts(f[7], where), "a": LET.find(f[8])}]})
        elif k == "L":
            if len(f) != 4: err(f"{where}: L needs 4 fields, has {len(f)}"); continue
            cur["items"].append({"p": 3, "segs": segs(f[1], f[2], f[3], where), "qs": []})
        elif k == "Q":
            if len(f) != 6: err(f"{where}: Q needs 6 fields, has {len(f)}"); continue
            it = cur["items"][-1] if cur["items"] else None
            if not it or it["p"] != 3: err(f"{where}: Q without L"); continue
            if f[5] not in LET: err(f"{where}: answer {f[5]}")
            it["qs"].append({"zh": f[1], "py": py(f[1]), "vi": f[2], "en": f[3], "o": opts(f[4], where), "a": LET.find(f[5])})
        else: err(f"{where}: unknown line type {k!r}")
# set-level checks
for s in sets:
    ps = [it["p"] for it in s["items"]]; nq = sum(len(it["qs"]) for it in s["items"])
    if ps != sorted(ps): err(f"{s['id']}: parts out of order")
    if nq != 10: err(f"{s['id']}: {nq} questions")
    for p in (1, 2, 3):
        if p not in ps: err(f"{s['id']}: missing part {p}")
    for it in s["items"]:
        if it["p"] == 3 and not (2 <= len(it["qs"]) <= 3): err(f"{s['id']}: part 3 item has {len(it['qs'])} questions")
        for q in it["qs"]:
            if not (0 <= q["a"] < len(q["o"])): err(f"{s['id']}: bad answer index")
            for fld in ("zh", "vi", "en"):
                if not q[fld]: err(f"{s['id']}: empty {fld}")
        for g in it["segs"]:
            for fld in ("zh", "vi", "en"):
                if not g[fld]: err(f"{s['id']}: empty seg {fld}")
            if re.search(r"[A-Za-z]", g["zh"]): err(f"{s['id']}: latin in zh {g['zh']}")
            quoted = "".join(re.findall(r"「([^」]+)」", g["zh"]))
            if any(ch not in quoted for ch in re.findall(r"[\u4e00-\u9fff]", g["vi"] + g["en"])): err(f"{s['id']}: hanzi in translation {g['vi'][:30]}")
ids = [s["id"] for s in sets]
if len(set(ids)) != len(ids): err("duplicate set ids")
# vocabulary coverage per set
src = open("src/vi.tsx", encoding="utf-8").read()
W = {}
for l in re.search(r"const WRAW = `(.*?)`;", src, re.S).group(1).strip().split("\n"):
    c = l.split("|"); W.setdefault(int(c[5]), []).append(c[0])
cov = {}
for s in sets:
    txt = "".join(g["zh"] for it in s["items"] for g in it["segs"]) + "".join(q["zh"] + "".join(q["o"]) for it in s["items"] for q in it["qs"])
    used = [w for w in W.get(s["l"], []) if w in txt]; cov[s["id"]] = used
    s["w"] = used
    if len(used) < 6: err(f"{s['id']}: only {len(used)} lesson words: {used}")
# answer balance report
from collections import Counter
bal = Counter(); jb = Counter()
for s in sets:
    for it in s["items"]:
        for q in it["qs"]:
            (jb if it["p"] == 1 else bal)[q["a"]] += 1
if "--report" in sys.argv:
    print("sets", len(sets), "questions", sum(len(it["qs"]) for s in sets for it in s["items"]))
    print("ABCD", dict(bal), "√×", dict(jb))
    for k, v in cov.items(): print(k, len(v), " ".join(v))
json.dump(sets, open("listen.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
if ERR:
    print("\n".join(ERR)); print(f"{len(ERR)} errors"); sys.exit(1)
print(f"ok: {len(sets)} sets, {sum(len(it['qs']) for s in sets for it in s['items'])} questions")
