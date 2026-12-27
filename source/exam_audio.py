"""Generate combined MP3s for HSK 4 mock exam listening -> ../audio/exam/ (edge-tts + ffmpeg, mono 24k 32kbps).
F = zh-CN-XiaoxiaoNeural, M = zh-CN-YunxiNeural, N = zh-CN-YunyangNeural."""
import asyncio, json, os, hashlib, tempfile, edge_tts

os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = {"F": "zh-CN-XiaoxiaoNeural", "M": "zh-CN-YunxiNeural", "N": "zh-CN-YunyangNeural"}
papers = json.load(open("exam.json", encoding="utf-8"))
OUT = "../audio/exam"
CACHE = "/workspace/hsk4/tts/exam_cache"
os.makedirs(OUT, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)
stamp_f = "/workspace/hsk4/tts/exam_stamp.json"
stamp = json.load(open(stamp_f, encoding="utf-8")) if os.path.exists(stamp_f) else {}

# Build jobs: each job -> (output_name, [(voice, text, pause_after_sec), ...])
jobs = []
for p in papers:
    for it in p["l1"]:
        parts = []
        for g in it["segs"]:
            parts.append((g["sp"], g["zh"], 0.45))
        parts.append(("N", "问：" + it["q"], 0.3))
        jobs.append((it["audio"], parts))
    for b in p["l2"]:
        a = b["qs"][0]["id"]
        c = b["qs"][-1]["id"]
        intro = f"第{a}到{c}题是根据下面一段{'对话' if b['kind'] == 'dialogue' else '话'}："
        parts = [("N", intro, 0.55)]
        for g in b["segs"]:
            parts.append((g["sp"], g["zh"], 0.45 if b["kind"] == "dialogue" else 0.5))
        for q in b["qs"]:
            parts.append(("N", f"第{q['id']}题：{q['q']}", 0.85))
        jobs.append((b["audio"], parts))

sem = asyncio.Semaphore(6)

async def synth_seg(voice, text):
    h = hashlib.sha1((voice + "|" + text).encode("utf-8")).hexdigest()[:16]
    raw = os.path.join(CACHE, f"{h}.mp3")
    wav = os.path.join(CACHE, f"{h}.wav")
    if not os.path.exists(wav):
        async with sem:
            if not os.path.exists(raw):
                for a in range(5):
                    try:
                        await edge_tts.Communicate(text, V[voice], rate="-6%").save(raw)
                        break
                    except Exception:
                        await asyncio.sleep(2 + a * 2)
            proc = await asyncio.create_subprocess_exec(
                "ffmpeg", "-y", "-loglevel", "error", "-i", raw,
                "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                "-ac", "1", "-ar", "24000", wav
            )
            await proc.wait()
    return wav

async def make_silence(sec):
    s_path = os.path.join(CACHE, f"sil_{int(sec*1000)}.wav")
    if not os.path.exists(s_path):
        proc = await asyncio.create_subprocess_exec(
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "lavfi", "-i", f"anullsrc=r=24000:cl=mono",
            "-t", str(sec), s_path
        )
        await proc.wait()
    return s_path

async def build_one(name, parts):
    sig = hashlib.sha1(json.dumps(parts, ensure_ascii=False).encode("utf-8")).hexdigest()
    out_path = os.path.join(OUT, name)
    if os.path.exists(out_path) and stamp.get(name) == sig:
        return
    wavs = []
    for voice, text, pause in parts:
        wavs.append(await synth_seg(voice, text))
        if pause > 0:
            wavs.append(await make_silence(pause))
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as tf:
        for w in wavs:
            tf.write(f"file '{w}'\n")
        list_path = tf.name
    try:
        proc = await asyncio.create_subprocess_exec(
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", list_path,
            "-ac", "1", "-ar", "24000", "-b:a", "32k", out_path
        )
        await proc.wait()
    finally:
        os.unlink(list_path)
    if os.path.exists(out_path):
        stamp[name] = sig

async def main():
    await asyncio.gather(*[build_one(n, pts) for n, pts in jobs])

asyncio.run(main())
json.dump(stamp, open(stamp_f, "w", encoding="utf-8"), ensure_ascii=False)
miss = [n for n, _ in jobs if not os.path.exists(os.path.join(OUT, n))]
total_kb = sum(os.path.getsize(os.path.join(OUT, n)) for n, _ in jobs if os.path.exists(os.path.join(OUT, n))) // 1024
print(f"exam audio ok: {len(jobs)} files, missing {len(miss)}, total {total_kb} KB")
