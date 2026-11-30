"""Make MP3s for listening practice from listen.json -> ../audio/l/ (edge-tts, mono 24k 32kbps).
F = zh-CN-XiaoxiaoNeural, M = zh-CN-YunxiNeural, announcer (questions, part intros) = zh-CN-YunyangNeural."""
import asyncio, json, os, sys, edge_tts
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = {"F": "zh-CN-XiaoxiaoNeural", "M": "zh-CN-YunxiNeural", "N": "zh-CN-YunyangNeural"}
sets = json.load(open("listen.json", encoding="utf-8"))
def intro(s, i):
    a = 1 + sum(len(s["items"][j]["qs"]) for j in range(i)); b = a + len(s["items"][i]["qs"]) - 1
    return f"第{a}到{b}题是根据下面一段{'对话' if any(g['sp'] for g in s['items'][i]['segs']) else '话'}："
jobs = []
for s in sets:
    for i, it in enumerate(s["items"]):
        if it["p"] == 3: jobs.append((intro(s, i), "N", f"{s['id']}_{i}_i.mp3"))
        for k, g in enumerate(it["segs"]): jobs.append((g["zh"], g["s"], f"{s['id']}_{i}_{k}.mp3"))
        for k, q in enumerate(it["qs"]): jobs.append((q["zh"] if it["p"] == 1 else "问：" + q["zh"], "N", f"{s['id']}_{i}_q{k}.mp3"))
RAW = "/workspace/hsk4/tts/raw/l"; OUT = "../audio/l"
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
# text stamp so edited lines get re-made
stamp_f = "/workspace/hsk4/tts/listen_stamp.json"
stamp = json.load(open(stamp_f)) if os.path.exists(stamp_f) else {}
sem = asyncio.Semaphore(6)
async def one(text, v, name):
    key = v + "|" + text
    if os.path.exists(f"{OUT}/{name}") and stamp.get(name) == key: return
    async with sem:
        for a in range(5):
            try:
                await edge_tts.Communicate(text, V[v], rate="-8%").save(f"{RAW}/{name}"); break
            except Exception:
                await asyncio.sleep(2 + a * 3)
        p = await asyncio.create_subprocess_exec("ffmpeg", "-y", "-loglevel", "error", "-i", f"{RAW}/{name}", "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.15", "-ac", "1", "-ar", "24000", "-b:a", "32k", f"{OUT}/{name}")
        await p.wait()
        if os.path.exists(f"{OUT}/{name}"): stamp[name] = key
async def main(): await asyncio.gather(*[one(*j) for j in jobs])
asyncio.run(main())
json.dump(stamp, open(stamp_f, "w"), ensure_ascii=False)
names = {j[2] for j in jobs}
for f in os.listdir(OUT):
    if f not in names: os.remove(f"{OUT}/{f}")
miss = [j[2] for j in jobs if not os.path.exists(f"{OUT}/{j[2]}")]
print(len(jobs), "files, missing", len(miss), miss[:5])
