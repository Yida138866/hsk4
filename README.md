# HSK 4 系统学习 · Học HSK 4 có hệ thống

Static study site for HSK 4: a 10-week plan, 602 words, 100 grammar points, flashcards, a placement test, lesson quizzes, a study pet and rewards.

- `/` is the Chinese–Vietnamese version (中文–Tiếng Việt)
- `/en/` is the Chinese–English version
- `/preview/` and `/preview/en/` redirect to `/` and `/en/` (the preview QR still works). Query strings such as `?event=` and `?teacher=1` are kept.

Five colour themes (樱花粉 Sakura Pink, 薄荷绿 Mint Garden, 星空紫 Starry Night, 海洋蓝 Ocean Breeze, 奶茶 Milk Tea) are picked with the 🎨 button at the top and saved under `hsk4-theme-v1`. A custom background picture is resized in the browser and kept only on the device (IndexedDB `hsk4-theme`, with a localStorage fallback); it is never uploaded. Theme tokens live in `source/theme/themes.css`.

Plain static files with no server and no tracking. Progress is saved in the browser's localStorage under the `hsk4-` keys (study plan, quizzes, test history, settings and the pet).
Built from `source/` with `python3 source/build.py`, which needs Node, `react`, `react-dom` and `esbuild`.

## 听力练习 · Luyện nghe (listening practice)

The 🎧 tab (and the button on each lesson) has 60 original HSK 4–style listening sets: 3 for each of the 20 lessons, 10 questions each. Each set has 4 true/false items (Part 1), 3 short dialogues (Part 2) and 1 longer passage with 3 questions (Part 3).
- **Practice mode:** unlimited replays.
- **Exam mode:** each item plays twice with timed answer pauses, then the set submits automatically.
- After a question is answered, its transcript appears with pinyin and Vietnamese (English on `/en/`).

How the content is built:
- Content lives in `source/listen_src/L01.txt … L20.txt`. The format is documented at the top of `source/listen_build.py`.
- `python3 source/listen_build.py --report` checks every set (answer keys, 4 unique options, line counts, lesson-word coverage) and writes `source/listen.json`. `build.py` turns that into `assets/listen.js`.
- `python3 source/listen_audio.py` makes the MP3s in `audio/l/` with edge-tts: Xiaoxiao (female), Yunxi (male) and Yunyang (announcer). If a file can't play, the page falls back to the browser's speech synthesis.

Saved data:
- Scores are saved under `hsk4-listen-v1`: the best score per set, totals and recent answers.
- A set with 8 or more correct gives pet XP, hearts and a ⭐ once per set per day. This stays inside the pet's daily cap.
- Student cards now use code `HSK4C3`, which adds listening accuracy to the teacher table. Older C1/C2 codes still load.
- `node source/listentest.js http://127.0.0.1:8765/ <outdir>` runs the headless phone-size check.
