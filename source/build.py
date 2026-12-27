import re, json, os, shutil, subprocess, hashlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
# The pet system is part of the official site. PREVIEW=1 is ignored (no badge, no
# [预览] title, no hsk4pv- storage rewrite). Output always goes to dist/.
if os.environ.get("PREVIEW") == "1":
    print("note: PREVIEW=1 is ignored; pets are in the official build", flush=True)
# LOVE_PV=1 builds the isolated preview of the love theme into dist_love/ (to be copied to
# /preview-love/): own theme storage key, own SW cache name (not hsk4-*), noindex, and
# HSK_BASE pointing at the repo-root audio/ + music/. Without it this is the normal build.
LOVE_PV = os.environ.get("LOVE_PV") == "1"
PET_PV = os.environ.get("PET_PV") == "1"
EXAM_PV = os.environ.get("EXAM_PV") == "1"
ART_PV = os.environ.get("ART_PV") == "1"
IS_PV = LOVE_PV or PET_PV
PV_ANY = LOVE_PV or PET_PV or EXAM_PV or ART_PV
THEME_KEY = "hsk4artpv-theme-v1" if ART_PV else ("hsk4petpv-theme-v1" if PET_PV else ("hsk4love-theme-v1" if LOVE_PV else ("hsk4exam-theme-v1" if EXAM_PV else "hsk4-theme-v1")))
PET_KEY = "hsk4artpv-pet-v1" if ART_PV else ("hsk4petpv-pet-v1" if PET_PV else "hsk4-pet-v1")
# Sakura stays the default for students; love is opt-in via ?theme=love unless LOVE_DEFAULT=1.
LOVE_DEFAULT = os.environ.get("LOVE_DEFAULT", "0") == "1"
out = "dist_art" if ART_PV else ("dist_pet" if PET_PV else ("dist_love" if LOVE_PV else ("dist_exam" if EXAM_PV else "dist")))
shutil.rmtree(out, ignore_errors=True)
os.makedirs(out + "/en/assets", exist_ok=True); os.makedirs(out + "/assets", exist_ok=True); os.makedirs(out + "/data", exist_ok=True)

def write_ai_cfg():
    import base64
    key = os.environ.get("GEMINI_API_KEY") or ""
    raw = base64.b64encode(key.encode("utf-8")).decode("ascii")
    n = 7
    if not raw:
        chunks = [""] * n
    else:
        size = (len(raw) + n - 1) // n
        chunks = [raw[i:i + size] for i in range(0, len(raw), size)]
        while len(chunks) < n:
            chunks.append("")
        chunks = chunks[:n]
    open("src/_cfg.gen.ts", "w").write("export const HSK_AI_PACK = " + json.dumps(chunks) + ";\n")

write_ai_cfg()
NAMES = ["WRAW", "TRAW", "GRAW", "GQRAW", "CLRAW"]
cfg = {
 "vi": dict(dir=out, lang="vi", other_href="./en/", other_label="English version →", note="Tiếng Việt · 中文", title="HSK 4 系统学习 · Học HSK 4 có hệ thống (中文–Tiếng Việt)", desc="Giáo trình HSK 4 có hệ thống: kế hoạch 10 tuần, 602 từ mới, 100 điểm ngữ pháp, thẻ từ, kiểm tra trình độ và kiểm tra từng bài."),
 "en": dict(dir=out + "/en", lang="en", other_href="../", other_label="Phiên bản tiếng Việt →", note="English · 中文", title="HSK 4 系统学习：10 周计划 · 20 课 · 测试", desc="A structured HSK 4 course: 10-week plan, 602 words, 100 grammar points, flashcards, placement test and lesson quizzes."),
}
PV_CSS = """
.pet-bounce{animation:pb 2.6s ease-in-out infinite}
@keyframes pb{0%,100%{transform:translateY(0) scale(1,1)}45%{transform:translateY(-6px) scale(1.01,.99)}55%{transform:translateY(-6px)}80%{transform:translateY(0) scale(1.03,.97)}}
.pet-sad > .pet-bounce,.pet-sad .pet-bounce{animation:pbsad 4.4s ease-in-out infinite}
@keyframes pbsad{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.pet-wobble{animation:pw 3s ease-in-out infinite}
@keyframes pw{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-6deg)}90%{transform:rotate(6deg)}95%{transform:rotate(-3deg)}}
.pet-move,.pet-bounce,.pet-wobble{transform-box:view-box;transform-origin:100px 205px}
.pet-act-spin,.pet-act-roll{transform-origin:100px 128px}
.pet-eyes,.pet-ears,.pet-ears-front,.pet-tail,.pet-arm-r,.pet-arm-l,.pet-face{transform-box:fill-box}
.pet-busy > .pet-bounce,.pet-busy > .pet-wobble{animation:none}
.pet-act-jump,.pet-act-hop{animation:pjump .7s ease-out}
@keyframes pjump{0%,100%{transform:translateY(0)}28%{transform:translateY(-18px) scale(1.02,.96)}55%{transform:translateY(0) scale(1.05,.95)}78%{transform:translateY(-6px)}}
.pet-act-spin{animation:pspin .8s ease-in-out}
@keyframes pspin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.pet-act-wiggle,.pet-act-happy{animation:pwig .65s ease-in-out}
@keyframes pwig{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}75%{transform:rotate(-6deg)}}
.pet-act-dance{animation:pdance .9s ease-in-out}
@keyframes pdance{0%,100%{transform:translate(0,0) rotate(0)}20%{transform:translate(-5px,-8px) rotate(-8deg)}40%{transform:translate(5px,-3px) rotate(8deg)}60%{transform:translate(-4px,-10px) rotate(-6deg)}80%{transform:translate(4px,-2px) rotate(6deg)}}
.pet-act-roll{animation:proll .85s ease-in-out}
@keyframes proll{0%{transform:translateX(0) rotate(0)}50%{transform:translateX(8px) rotate(180deg)}100%{transform:translateX(0) rotate(360deg)}}
.pet-act-sway{animation:psway 1.15s ease-in-out}
@keyframes psway{0%,100%{transform:rotate(0)}30%{transform:rotate(-8deg)}70%{transform:rotate(8deg)}}
.pet-act-stretch{animation:pstretch .85s ease-in-out}
@keyframes pstretch{0%,100%{transform:scale(1,1)}40%{transform:scale(.96,1.08) translateY(-3px)}70%{transform:scale(1.05,.94)}}
.pet-act-eggshake{animation:pes .55s ease-in-out}
@keyframes pes{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(6deg)}}
.pet-act-eggbounce{animation:peb .6s ease-out}
@keyframes peb{0%,100%{transform:translateY(0)}35%{transform:translateY(-12px)}62%{transform:translateY(0) scale(1.05,.93)}}
.pet-act-blink .pet-eyes{animation:pblink .32s ease-in-out;transform-origin:50% 70%}
@keyframes pblink{0%,100%{transform:scaleY(1)}45%,55%{transform:scaleY(.08)}}
.pet-act-look .pet-face{animation:plook 1.1s ease-in-out;transform-origin:50% 50%}
@keyframes plook{0%,100%{transform:translateX(0)}28%{transform:translateX(-5px)}72%{transform:translateX(5px)}}
.pet-act-ears .pet-ears,.pet-act-ears .pet-ears-front{animation:pear .7s ease-in-out;transform-origin:50% 100%}
.pet-act-ears .pet-ears-front{transform-origin:50% 15%}
@keyframes pear{0%,100%{transform:rotate(0)}30%{transform:rotate(-14deg)}62%{transform:rotate(14deg)}}
.pet-act-ears .pet-tail,.pet-act-wiggle .pet-tail,.pet-act-hop .pet-tail{animation:ptail .55s ease-in-out;transform-origin:0 100%}
.pet-move:not(.pet-sad):not(.pet-lite):not(.pet-busy) .pet-tail{animation:ptailidle 3.6s ease-in-out infinite;transform-origin:0 100%}
@keyframes ptailidle{0%,100%{transform:rotate(0)}35%{transform:rotate(6deg)}70%{transform:rotate(-4deg)}}
@keyframes ptail{0%,100%{transform:rotate(0)}35%{transform:rotate(16deg)}70%{transform:rotate(-12deg)}}
.pet-act-wave .pet-arm-r{animation:pwave .7s ease-in-out;transform-origin:50% 20%}
@keyframes pwave{0%,100%{transform:rotate(0)}30%{transform:rotate(-42deg)}60%{transform:rotate(12deg)}}
.pet-yawn,.pet-blush-x{opacity:0}
.pet-act-yawn .pet-yawn{animation:pyawn .9s ease-in-out}
@keyframes pyawn{0%,100%{opacity:0;transform:scale(.6)}40%,65%{opacity:1;transform:scale(1)}}
.pet-act-shy .pet-blush-x{animation:pblush .8s ease-in-out}
@keyframes pblush{0%,100%{opacity:.15}40%{opacity:1}}
.pet-act-eat{animation:peat .95s ease-in-out}
@keyframes peat{0%,100%{transform:translateY(0) scale(1,1)}22%{transform:translateY(3px) scale(1.04,.95)}44%{transform:translateY(-5px) scale(.98,1.03)}66%{transform:translateY(2px) scale(1.03,.96)}84%{transform:translateY(-3px)}}
.pet-act-bath{animation:pbath 1s ease-in-out}
@keyframes pbath{0%,100%{transform:rotate(0) scale(1)}22%{transform:rotate(-9deg) translateY(-4px)}46%{transform:rotate(9deg) translateY(-2px)}70%{transform:rotate(-6deg) translateY(-4px)}}
.pet-fx{pointer-events:none}
.pet-fx-heart,.pet-fx-spark,.pet-fx-crumbs,.pet-fx-bubbles,.pet-fx-rbubbles,.pet-fx-hshower,.pet-fx-concert,.pet-fx-starmagic,.pet-fx-blossom,.pet-fx-fireworks{opacity:0}
.pet-act-act_bubbles{animation:pactbub 1.5s ease-in-out}
@keyframes pactbub{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-6px) scale(1.06,.95)}55%{transform:translateY(-10px) scale(.97,1.05)}80%{transform:translateY(-3px) scale(1.03,.98)}}
.pet-act-act_hearts{animation:pacthrt 1.5s ease-in-out}
@keyframes pacthrt{0%,100%{transform:translateY(0) rotate(0)}20%{transform:translateY(-14px) rotate(-10deg)}45%{transform:translateY(-4px) rotate(10deg)}70%{transform:translateY(-16px) rotate(-8deg)}}
.pet-act-act_music{animation:pactmus 1.5s ease-in-out}
@keyframes pactmus{0%,100%{transform:translate(0,0) rotate(0)}18%{transform:translate(-8px,-7px) rotate(-10deg)}36%{transform:translate(8px,-2px) rotate(10deg)}54%{transform:translate(-8px,-9px) rotate(-10deg)}74%{transform:translate(8px,-3px) rotate(10deg)}}
.pet-act-act_starmagic{animation:pactmag 1.55s ease-in-out}
@keyframes pactmag{0%,100%{transform:translateY(0) scale(1)}30%,70%{transform:translateY(-22px) scale(1.04)}50%{transform:translateY(-26px) scale(1.06) rotate(4deg)}}
.pet-act-act_blossom{animation:pactbls 1.5s ease-in-out;transform-box:fill-box;transform-origin:50% 100%}
@keyframes pactbls{0%,100%{transform:translateX(0) rotate(0) scaleX(1)}14%{transform:translateX(-6px) rotate(-7deg) scaleX(.94)}32%{transform:translateX(4px) rotate(5deg) scaleX(.78)}50%{transform:translateX(6px) rotate(7deg) scaleX(.96)}68%{transform:translateX(-4px) rotate(-5deg) scaleX(.78)}86%{transform:translateX(-3px) rotate(-3deg) scaleX(.97)}}
.pet-act-act_fireworks{animation:pactfw 1.55s ease-out}
@keyframes pactfw{0%,100%{transform:translateY(0) scale(1)}22%{transform:translateY(-24px) scale(1.05,.96)}44%{transform:translateY(0) scale(1.06,.94)}66%{transform:translateY(-18px) rotate(-8deg)}84%{transform:translateY(-6px) rotate(8deg)}}
.pet-act-act_bubbles .pet-fx-rbubbles,.pet-act-act_hearts .pet-fx-hshower,.pet-act-act_music .pet-fx-concert,.pet-act-act_starmagic .pet-fx-starmagic,.pet-act-act_blossom .pet-fx-blossom,.pet-act-act_fireworks .pet-fx-fireworks{opacity:1}
.pet-act-act_bubbles .pet-fx-rbubbles .pet-fx-bit{animation:prbub 1.45s ease-out both}
@keyframes prbub{0%{opacity:0;transform:translateY(16px) scale(.35)}25%{opacity:1}100%{opacity:0;transform:translateY(-44px) scale(1.25)}}
.pet-act-act_hearts .pet-fx-hshower .pet-fx-bit{animation:phshow 1.45s ease-out both}
@keyframes phshow{0%{opacity:0;transform:translateY(-18px) scale(.5)}22%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(38px) scale(.95)}}
.pet-act-act_music .pet-fx-concert .pet-fx-bit{animation:pconc 1.45s ease-out both}
@keyframes pconc{0%{opacity:0;transform:translate(0,12px) scale(.5) rotate(-14deg)}25%{opacity:1}100%{opacity:0;transform:translate(10px,-34px) scale(1.2) rotate(14deg)}}
.pet-act-act_starmagic .pet-fx-starmagic .pet-fx-ring{animation:pmagring 1.5s ease-in-out both;transform-origin:100px 192px}
@keyframes pmagring{0%{opacity:0;transform:scale(.4)}30%,75%{opacity:1;transform:scale(1.06)}100%{opacity:0;transform:scale(1.2)}}
.pet-act-act_starmagic .pet-fx-starmagic .pet-fx-bit{animation:pfx 1.45s ease-out both}
.pet-act-act_blossom .pet-fx-blossom .pet-fx-bit{animation:pblsp 1.45s ease-out both}
@keyframes pblsp{0%{opacity:0;transform:translate(-14px,-16px) scale(.4) rotate(0)}28%{opacity:1}100%{opacity:0;transform:translate(22px,30px) scale(1.15) rotate(120deg)}}
.pet-act-act_fireworks .pet-fx-fireworks .pet-fx-bit{animation:pfwpop 1.45s ease-out both;transform-box:fill-box;transform-origin:50% 50%}
@keyframes pfwpop{0%{opacity:0;transform:scale(.25)}25%{opacity:1;transform:scale(1.18)}78%{opacity:1;transform:scale(1.06)}100%{opacity:0;transform:scale(1.35)}}
.pet-25d-sway{animation:p25sway 4.4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 85%}
@keyframes p25sway{0%,100%{transform:translateY(0) scaleX(1) skewX(-.8deg)}50%{transform:translateY(-4px) scaleX(1.015) skewX(.8deg)}}
.pet-action-bar::-webkit-scrollbar{height:4px}
.pet-action-bar::-webkit-scrollbar-thumb{background:rgba(var(--pr),0.3);border-radius:99px}
.pet-act-heart .pet-fx-heart,.pet-act-sparkle .pet-fx-spark,.pet-act-eat .pet-fx-crumbs,.pet-act-bath .pet-fx-bubbles,.pet-act-bath .pet-fx-spark{opacity:1}
.pet-act-heart .pet-fx-heart .pet-fx-bit,.pet-act-sparkle .pet-fx-spark .pet-fx-bit,.pet-act-bath .pet-fx-spark .pet-fx-bit{animation:pfx .95s ease-out both}
.pet-act-eat .pet-fx-crumbs .pet-fx-bit{animation:pcrumb .9s ease-out both}
@keyframes pcrumb{0%{opacity:0;transform:translate(0,0) scale(.55)}22%{opacity:1}100%{opacity:0;transform:translate(8px,18px) scale(1.05) rotate(35deg)}}
.pet-act-eat .pet-fx-crumbs .pet-fx-bit:nth-child(odd){animation-name:pcrumbl}
@keyframes pcrumbl{0%{opacity:0;transform:translate(0,0) scale(.55)}22%{opacity:1}100%{opacity:0;transform:translate(-9px,18px) scale(1.05) rotate(-35deg)}}
.pet-act-bath .pet-fx-bubbles .pet-fx-bit{animation:pbub 1.05s ease-out both}
@keyframes pbub{0%{opacity:0;transform:translateY(10px) scale(.45)}24%{opacity:.95}100%{opacity:0;transform:translateY(-38px) scale(1.25)}}
.pet-stink{animation:pstink 1.8s ease-in-out infinite;transform-origin:50% 100%}
@keyframes pstink{0%,100%{opacity:.55;transform:translateY(0) skewX(-4deg)}50%{opacity:.95;transform:translateY(-3px) skewX(5deg)}}
.poop-pop{animation:pspark .6s ease-out forwards;pointer-events:none}
@keyframes pspark{0%{opacity:1;transform:scale(.5)}45%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:translateY(-16px) scale(1.35)}}
.widget-care{animation:pu 2s ease-in-out infinite}
.shop{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.quick-ward{min-width:0;max-width:100%;overflow:hidden;box-sizing:border-box}
.ward-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;width:100%;min-width:0}
.ward-tab{min-width:0;width:100%;max-width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1px;padding:5px 1px 4px;border-radius:14px;cursor:pointer;font-family:inherit;overflow:hidden}
.ward-tab .ward-ico{height:27px;display:flex;align-items:center;justify-content:center;margin-bottom:1px}
.ward-tab .ward-zh{font-size:10px;font-weight:800;line-height:13px;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ward-tab .ward-sublab{font-size:8px;font-weight:700;line-height:10px;opacity:.9;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ward-panel{min-width:0;max-width:100%;overflow:hidden;margin-top:7px}
.ward-strip{display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;padding:2px 2px 6px;scrollbar-width:thin;scrollbar-color:rgba(var(--pr),0.35) transparent;min-width:0;max-width:100%}
.ward-strip::-webkit-scrollbar{height:5px}
.ward-strip::-webkit-scrollbar-thumb{background:rgba(var(--pr),0.35);border-radius:99px}
html.hsk-chat-lock,html.hsk-chat-lock body{overflow:hidden;overscroll-behavior:none}
.hsk-chat-sheet{position:fixed;top:0;left:0;right:0;bottom:0;z-index:240;width:100%;height:100%;height:100vh;height:100dvh;max-height:100%;max-height:100vh;max-height:100dvh;box-sizing:border-box;display:flex;flex-direction:column;background:var(--page);padding-top:env(safe-area-inset-top,0px);overflow:hidden}
.hsk-chat-panel{flex:1;min-height:0;width:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;background:var(--page);overflow:hidden}
.hsk-chat-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(var(--bd),0.6);background:var(--page);position:relative;z-index:2}
.hsk-chat-back{cursor:pointer;flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 10px 0 8px;border-radius:999px;border:1.5px solid rgba(var(--bd),0.8);background:var(--sf-c);color:var(--head);font-weight:800;font-size:12.5px;font-family:inherit;line-height:1;white-space:nowrap}
.hsk-chat-who{flex:1;min-width:0;display:flex;align-items:center;gap:8px}
.hsk-chat-av{flex:0 0 36px;width:36px;height:36px;border-radius:999px;overflow:hidden;background:var(--sf2)}
.hsk-chat-who-text{min-width:0}
.hsk-chat-name{font-weight:800;color:var(--head);font-size:15px;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-left{font-size:11px;color:var(--muted);line-height:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-clear{cursor:pointer;border:none;background:transparent;color:var(--muted);font-size:12px;font-family:inherit;flex:0 0 auto}
.hsk-chat-x{cursor:pointer;flex:0 0 auto;width:36px;height:36px;border-radius:999px;border:1.5px solid rgba(var(--bd),0.8);background:var(--sf-c);color:var(--head);font-weight:800;font-family:inherit;font-size:20px;line-height:1}
.hsk-chat-log{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}
.hsk-chat-input{flex:0 0 auto;background:var(--page)}
.hsk-chat-modes{flex:0 0 auto;display:flex;gap:5px;padding:8px 8px 4px;overflow:hidden;width:100%;box-sizing:border-box}
.hsk-chat-mode{flex:1 1 0;min-width:0;max-width:100%;box-sizing:border-box;cursor:pointer;border-radius:14px;border:1.5px solid rgba(var(--pr),0.3);background:var(--sf-c);color:var(--head);padding:6px 4px 5px;font-family:inherit;text-align:center;white-space:normal;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.2}
.hsk-chat-mode.on{border:none;background:linear-gradient(135deg,var(--g1),var(--g2));color:#fff}
.hsk-chat-mode-zh{font-size:11px;font-weight:800;line-height:14px;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-mode-vi{font-size:9px;font-weight:700;line-height:12px;opacity:.92;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-hint{font-size:11px;color:var(--muted);padding:0 12px 6px;line-height:15px}
.hsk-chat-intro{background:var(--sf-c);border:1.5px solid rgba(var(--bd),0.8);border-radius:18px;padding:10px 12px}
.hsk-chat-picker{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.hsk-chat-pick{cursor:pointer;min-width:0;text-align:left;border-radius:14px;border:1.5px solid rgba(var(--pr),0.25);background:var(--sf-c);color:var(--head);padding:8px 8px 7px;font-family:inherit;display:flex;flex-direction:column;gap:1px}
.hsk-chat-pick b{font-size:11px;font-weight:800;color:var(--acc)}
.hsk-chat-pick-zh{font-size:12px;font-weight:800;line-height:16px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.hsk-chat-pick-vi{font-size:10px;line-height:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-lessonbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 10px 8px}
.hsk-chat-lessonname{flex:1 1 auto;min-width:0;font-size:12px;font-weight:800;color:var(--head);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hsk-chat-lessonbar button{cursor:pointer;flex:0 0 auto;border-radius:999px;border:1.5px solid rgba(var(--pr),0.3);background:var(--sf-c);color:var(--head);padding:4px 8px;font-size:11px;font-weight:800;font-family:inherit}
@media (min-width:640px){.shop{grid-template-columns:repeat(4,minmax(0,1fr))}}
.pet-fx-bit:nth-child(2){animation-delay:.08s}
.pet-fx-bit:nth-child(3){animation-delay:.16s}
@keyframes pfx{0%{opacity:0;transform:translateY(0) scale(.55)}22%{opacity:1}100%{opacity:0;transform:translateY(-36px) scale(1.15)}}
.pet-lite .pet-bounce{animation-duration:3.2s}
.pet-lite.pet-act-jump,.pet-lite.pet-act-hop{animation-name:pjumpl;animation-duration:.6s}
@keyframes pjumpl{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}
.pet-lite.pet-act-wiggle{animation-duration:.5s}
.pet-lite.pet-act-spin{animation-duration:.7s}
.hearts-pop{position:absolute;left:50%;top:40%;pointer-events:none;font-size:22px;animation:hp 1.2s ease-out forwards}
.hearts-pop span{position:absolute;left:-26px;top:10px;animation:hp 1.3s .1s ease-out forwards}
.hearts-pop span+span{left:24px;top:4px;animation-delay:.2s}
@keyframes hp{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-70px) scale(1.2)}}
.toast{animation:tin .35s ease-out}
.levelup{animation:lin .5s cubic-bezier(.2,1.4,.4,1)}
@keyframes tin{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes lin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.confetti{position:relative;height:0}
.confetti span{position:absolute;top:-120px;font-size:18px;animation:cf 1.8s ease-in infinite}
@keyframes cf{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(140px) rotate(200deg);opacity:0}}
.pulse{animation:pu 1.6s ease-in-out infinite}
@keyframes pu{0%,100%{transform:scale(1);box-shadow:0 4px 12px rgba(var(--pr),.28)}50%{transform:scale(1.05);box-shadow:0 6px 22px rgba(var(--pr),.5)}}
.flame{animation:fl 1.2s ease-in-out infinite;transform-origin:50% 90%}
@keyframes fl{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.12) rotate(3deg)}}
.ci-pop{animation:cip .6s cubic-bezier(.2,1.5,.4,1)}
@keyframes cip{0%{transform:scale(.94)}100%{transform:none}}
.celeb-overlay{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;animation:celeb-fade 3.7s ease-out forwards}
@keyframes celeb-fade{0%,78%{opacity:1}100%{opacity:0}}
.celeb-pill{position:fixed;top:18px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:6px;white-space:nowrap;max-width:92vw;padding:9px 18px;border-radius:9999px;background:linear-gradient(135deg,#fff5fa,#f3e8ff);border:2px solid #ff8cc0;box-shadow:0 10px 30px rgba(232,85,154,.32);color:#8f2160;font:800 15px/20px ui-rounded,"SF Pro Rounded","Nunito",system-ui,sans-serif;animation:celeb-pill-in .45s cubic-bezier(.2,1.5,.4,1) forwards}
@keyframes celeb-pill-in{0%{opacity:0;transform:translateX(-50%) scale(.75)}100%{opacity:1;transform:translateX(-50%) scale(1)}}
.celeb-burst{position:fixed;width:0;height:0;pointer-events:none}
.celeb-ring{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;border:3px solid #ff7eb6;opacity:0;animation:celeb-ring 1.25s ease-out forwards}
@keyframes celeb-ring{0%{transform:scale(.15);opacity:.95}65%{opacity:.6}100%{transform:scale(2.2);opacity:0}}
.celeb-core{position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:50%;box-shadow:0 0 18px rgba(255,100,170,.85);opacity:0;animation:celeb-core .7s ease-out forwards}
@keyframes celeb-core{0%{transform:scale(.3);opacity:1}40%{transform:scale(1.6);opacity:.95}100%{transform:scale(.1);opacity:0}}
.celeb-ray{position:absolute;left:-2.5px;top:-11px;width:5px;height:22px;border-radius:99px;box-shadow:0 0 8px currentColor;opacity:0;animation:celeb-ray 1.35s cubic-bezier(.15,.8,.3,1) forwards}
@keyframes celeb-ray{0%{transform:rotate(var(--deg)) translateY(0) scaleY(.4);opacity:0}12%{opacity:1}72%{opacity:.95}100%{transform:rotate(var(--deg)) translateY(calc(-1 * var(--dist))) scaleY(.25);opacity:0}}
.celeb-heart{position:fixed;bottom:-48px;opacity:0;filter:drop-shadow(0 4px 10px rgba(232,85,154,.28));animation-name:celeb-rise;animation-timing-function:ease-in-out;animation-fill-mode:forwards}
@keyframes celeb-rise{0%{transform:translate3d(0,0,0) rotate(0deg) scale(.65);opacity:0}12%{opacity:.95}80%{opacity:.88}100%{transform:translate3d(var(--sx),-115vh,0) rotate(var(--rot)) scale(1.1);opacity:0}}
.celeb-star{position:fixed;opacity:0;filter:drop-shadow(0 0 8px rgba(255,211,110,.65));animation-name:celeb-twinkle;animation-timing-function:ease-in-out;animation-iteration-count:2;animation-fill-mode:both}
@keyframes celeb-twinkle{0%{transform:scale(.2) rotate(0deg);opacity:0}35%{transform:scale(1.15) rotate(35deg);opacity:1}65%{transform:scale(.82) rotate(70deg);opacity:.85}100%{transform:scale(.25) rotate(110deg);opacity:0}}
@media (prefers-reduced-motion: reduce){
.celeb-overlay{animation:none!important;opacity:1}
.celeb-pill{animation:none!important;opacity:1}
.celeb-burst,.celeb-ring,.celeb-core,.celeb-ray{animation:none!important;opacity:0!important}
.celeb-heart{animation:none!important;bottom:auto!important;top:var(--st)!important;opacity:.55!important}
.celeb-star{animation:none!important;opacity:.75!important}
.pet-bounce,.pet-wobble,.confetti span,.pulse,.flame,.ci-pop,
.pet-act-jump,.pet-act-hop,.pet-act-spin,.pet-act-wiggle,.pet-act-happy,.pet-act-dance,.pet-act-roll,.pet-act-sway,.pet-act-stretch,.pet-act-eggshake,.pet-act-eggbounce,
.pet-act-blink .pet-eyes,.pet-act-look .pet-face,.pet-act-ears .pet-ears,.pet-act-ears .pet-ears-front,.pet-act-ears .pet-tail,.pet-act-wave .pet-arm-r,
.pet-act-eat,.pet-act-bath,.pet-stink,.poop-pop,.widget-care,
.pet-tail,.pet-ears,.pet-act-yawn .pet-yawn,.pet-act-shy .pet-blush-x,.pet-fx-bit,.hearts-pop,.hearts-pop span{animation:none!important}
.pet-fx,.pet-yawn,.pet-blush-x,.poop-pop{opacity:0!important}
}
"""
THEME_CSS = open("theme/themes.css").read()
BOOT = ('<script>(function(){var d=document.documentElement,T={"sakura":"#ffd6e8","mint":"#d4f3e4","starry":"#1a1538","ocean":"#d6ebfc","milktea":"#f3e2cc","love":"#ffe0e6"},K="%s",DF="%s",s={};try{s=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}try{var q=new URLSearchParams(location.search).get("theme");if(q&&T[q]){s.id=q;localStorage.setItem(K,JSON.stringify({id:q,veil:s.veil===0||s.veil===2?s.veil:1,bg:!!s.bg}))}}catch(e){}var t=T[s.id]?s.id:DF;d.setAttribute("data-theme",t);d.setAttribute("data-veil",String(s.veil===0||s.veil===2?s.veil:1));if(s.bg)d.className+=" has-cbg";var m=document.querySelector(\'meta[name="theme-color"]\');if(m)m.setAttribute("content",T[t]);})();</script>' % (THEME_KEY, "love" if LOVE_DEFAULT else "sakura"))
for k, c in cfg.items():
    _hb = ("../../" if k == "en" else "../") if PV_ANY else ("../" if k == "en" else "")
    _eab = (("../audio/exam/" if k == "en" else "./audio/exam/") if EXAM_PV else "")
    _ea_js = f"window.HSK_EXAM_AUDIO_BASE=\"{_eab}\";" if EXAM_PV else ""
    _artb = "../assets3d/" if k == "en" else "./assets3d/"
    PV_HEAD = "\n<script>window.HSK_BASE=\"" + _hb + "\";window.HSK_ART_BASE=\"" + _artb + "\";" + _ea_js + "</script>" + ('\n<meta name="robots" content="noindex,nofollow">' if PV_ANY else "")
    src = open(f"src/{k}.tsx").read()
    data = {}
    for n in NAMES:
        m = re.search(r"^const " + n + r" = `(.*?)`;", src, re.S | re.M)
        if not m: continue
        data[n] = m.group(1)
        src = src[:m.start()] + f"const {n}: string = HSK_DATA.{n};" + src[m.end():]
    src = re.sub(r'^import \{([^}]*)\} from "grok/canvas";', r'import {\1} from "./kit";', src, flags=re.M)
    src = re.sub(r'^import type \{([^}]*)\} from "grok/canvas";', r'import type {\1} from "./kit";', src, flags=re.M)
    src = src.replace('import("grok/canvas")', 'import("./kit")')
    src = 'declare const HSK_DATA: Record<string, string>;\n' + src
    open(f"src/build_{k}.tsx", "w").write(src)
    open(f"src/entry_{k}.tsx", "w").write(f'import {{ createRoot }} from "react-dom/client";\nimport {{ ThemeRoot }} from "./kit";\nimport App from "./build_{k}";\nimport {{ MusicBar }} from "./audio";\ncreateRoot(document.getElementById("root")!).render(<ThemeRoot><App /></ThemeRoot>);\nconst mr = document.getElementById("music-root"); if (mr) createRoot(mr).render(<MusicBar lang="{k}" />);\nimport {{ ThemePicker }} from "./theme";\nconst tr = document.getElementById("theme-root"); if (tr) createRoot(tr).render(<ThemePicker lang="{k}" />);\nimport {{ PetWidget }} from "./pet";\nconst pr = document.createElement("div"); pr.id = "pet-root"; document.body.appendChild(pr); createRoot(pr).render(<PetWidget />);\n')
    open(f"{c['dir']}/assets/texts.js", "w").write("window.HSK_TEXTS = " + open("texts.json").read() + ";\n")
    if k == "vi": open(f"{out}/assets/tracks.js", "w").write("window.HSK_TRACKS = " + open("tracks.json").read() + ";\n")
    if k == "vi": open(f"{out}/assets/listen.js", "w").write("window.HSK_LISTEN = " + open("listen.json", encoding="utf-8").read() + ";\n")
    if k == "vi" and os.path.exists("exam.json"): open(f"{out}/assets/exam.js", "w").write("window.HSK_EXAM = " + open("exam.json", encoding="utf-8").read() + ";\n")
    open(f"{c['dir']}/assets/bank.js", "w").write("window.HSK_BANK = " + open(f"bank_{k}.json").read() + ";\n")
    js = "window.HSK_DATA = " + json.dumps(data, ensure_ascii=False, indent=0) + ";\n"
    open(f"{c['dir']}/assets/data.js", "w").write(js)
    subprocess.run(["npx", "esbuild", f"src/entry_{k}.tsx", "--bundle", "--minify", "--jsx=automatic", "--define:process.env.NODE_ENV=\"production\"", "--target=es2018", "--define:__PET__=true", f"--define:__THEME_KEY__=\"{THEME_KEY}\"", f"--define:__PET_KEY__=\"{PET_KEY}\"", f"--define:__LOVE_DEFAULT__={'true' if LOVE_DEFAULT else 'false'}", f"--define:__EXAM_PV__={'true' if EXAM_PV else 'false'}", f"--outfile={c['dir']}/assets/app.js", "--log-level=warning"], check=True)
    app_v = hashlib.sha1(open(f"{c['dir']}/assets/app.js", "rb").read()).hexdigest()[:10]
    html = f"""<!doctype html>
<html lang="{c['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{c['title']}</title>
<meta name="description" content="{c['desc']}">
<meta name="color-scheme" content="light dark">{PV_HEAD}
<meta name="theme-color" content="#ffd6e8">
{BOOT}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Cdefs%3E%3ClinearGradient id=%22g%22 x1=%220%22 y1=%220%22 x2=%221%22 y2=%221%22%3E%3Cstop offset=%220%22 stop-color=%22%23ff8cc0%22/%3E%3Cstop offset=%221%22 stop-color=%22%23c58bff%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d=%22M32 58C14 45 4 36 4 22A14 14 0 0 1 32 14A14 14 0 0 1 60 22C60 36 50 45 32 58Z%22 fill=%22url(%23g)%22/%3E%3Ctext x=%2232%22 y=%2240%22 font-size=%2224%22 font-weight=%22800%22 text-anchor=%22middle%22 fill=%22white%22 font-family=%22sans-serif%22%3E4%3C/text%3E%3C/svg%3E">
<style>
html,body{{margin:0;padding:0;-webkit-text-size-adjust:100%;}}
{THEME_CSS}
*{{box-sizing:border-box}}
button,select{{-webkit-tap-highlight-color:transparent;transition:transform .12s ease, box-shadow .16s ease;}}
button:not(:disabled):active{{transform:scale(.97)}}
rt{{user-select:none}}
.langbar{{max-width:1280px;margin:0 auto;padding:12px 14px 0;display:flex;justify-content:flex-end;align-items:center;gap:10px;font:13px/18px ui-rounded,"SF Pro Rounded","Nunito",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;}}
.langbar a{{color:#fff;text-decoration:none;padding:6px 14px;border-radius:999px;background:linear-gradient(135deg,var(--g1),var(--g2));box-shadow:0 3px 10px rgba(var(--pr),.25);font-weight:700}}
.langbar>span{{color:var(--muted);padding:5px 0}}
#music-root{{margin-right:auto;min-width:0}}
.note-bounce{{display:inline-block;animation:nb 1s ease-in-out infinite}}
@keyframes nb{{0%,100%{{transform:translateY(0)}}50%{{transform:translateY(-3px) rotate(-8deg)}}}}
@media (max-width:520px){{.langbar{{flex-wrap:wrap}} .lnote{{display:none}} .mtitle{{max-width:90px}} .mpanel{{position:fixed!important;left:10px;right:10px!important;top:58px!important;width:auto!important}}}}
.deco{{position:fixed;pointer-events:none;z-index:0;opacity:.55}}
#root{{position:relative;z-index:1}}
@media (max-width:520px){{.deco{{display:none}} .hero-deco{{display:none}}}}
{PV_CSS}
noscript{{display:block;padding:24px;font-family:sans-serif}}
</style>
</head>
<body>
<div id="love-float" aria-hidden="true"><i style="--x:6%;--s:16px;--d:19s;--dl:-3s;--sw:18px"></i><i style="--x:19%;--s:11px;--d:24s;--dl:-11s;--sw:-22px"></i><i style="--x:33%;--s:20px;--d:21s;--dl:-7s;--sw:26px"></i><i style="--x:47%;--s:13px;--d:26s;--dl:-15s;--sw:-16px"></i><i style="--x:61%;--s:17px;--d:20s;--dl:-1s;--sw:22px"></i><i style="--x:74%;--s:12px;--d:25s;--dl:-9s;--sw:-26px"></i><i style="--x:86%;--s:18px;--d:22s;--dl:-13s;--sw:16px"></i><i style="--x:94%;--s:10px;--d:27s;--dl:-5s;--sw:-14px"></i></div>
<div id="custom-bg" aria-hidden="true"><div class="cbg-img"></div><div class="cbg-veil"></div></div>
<nav class="langbar" aria-label="Language"><div id="theme-root"></div><div id="music-root"></div><span class="lnote">{c['note']}</span><a href="{c['other_href']}" hreflang="{'en' if k=='vi' else 'vi'}">{c['other_label']}</a></nav>
<svg class="deco d1" aria-hidden="true" style="left:2%;top:140px" width="46" height="46" viewBox="0 0 20 20"><path d="M10 0l2.4 7.6 7.6 2.4-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z" fill="#ffc46b"/></svg>
<svg class="deco d2" aria-hidden="true" style="right:3%;top:320px" width="40" height="40" viewBox="0 0 32 32"><path d="M16 29C7 22 2 17 2 11a7 7 0 0 1 14-3 7 7 0 0 1 14 3c0 6-5 11-14 18z" fill="#f9a8cf"/></svg>
<svg class="deco d3" aria-hidden="true" style="left:3%;bottom:80px" width="44" height="44" viewBox="0 0 40 40"><g fill="#d9c2ff"><circle cx="20" cy="9" r="7"/><circle cx="31" cy="17" r="7"/><circle cx="27" cy="30" r="7"/><circle cx="13" cy="30" r="7"/><circle cx="9" cy="17" r="7"/></g><circle class="dc" cx="20" cy="21" r="5" fill="#ffd27a"/></svg>
<svg class="deco d4" aria-hidden="true" style="right:4%;bottom:140px" width="30" height="30" viewBox="0 0 20 20"><path d="M10 0l2.4 7.6 7.6 2.4-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z" fill="#c58bff"/></svg>
<div id="root"></div>
<noscript>This page needs JavaScript. · Trang này cần bật JavaScript.</noscript>
<script src="{c.get('texts_src','assets/texts.js')}"></script>
<script src="{'../' if k=='en' else ''}assets/tracks.js"></script>
<script src="{'../' if k=='en' else ''}assets/listen.js"></script>
<script src="{'../' if k=='en' else ''}assets/exam.js"></script>
<script src="assets/bank.js"></script>
<script src="assets/data.js"></script>
<script src="assets/app.js?v={app_v}"></script>
<script>if("serviceWorker" in navigator){{navigator.serviceWorker.register("./sw.js?v={app_v}").catch(function(){{}})}}</script>
</body>
</html>
"""
    open(f"{c['dir']}/index.html", "w").write(html)
os.path.exists("../course_vi.json") and shutil.copy("../course_vi.json", out + "/data/course_vi.json")
os.path.exists("../course.json") and shutil.copy("../course.json", out + "/data/course.json")
open(out + "/.nojekyll", "w").write("")
_sw = open("sw.js").read()
if os.path.isdir("assets3d"):
    shutil.copytree("assets3d", out + "/assets3d", dirs_exist_ok=True)
if ART_PV:
    _sw = re.sub(r'const CACHE = "hsk4-v\d+"', 'const CACHE = "hskartpv-v1"', _sw).replace('k.startsWith("hsk4-")', 'k.startsWith("hskartpv-")')
    assert 'hskartpv-v1' in _sw and 'startsWith("hskartpv-")' in _sw
elif PET_PV:
    _sw = re.sub(r'const CACHE = "hsk4-v\d+"', 'const CACHE = "hskpetpv-v1"', _sw).replace('k.startsWith("hsk4-")', 'k.startsWith("hskpetpv-")')
    assert 'hskpetpv-v1' in _sw and 'startsWith("hskpetpv-")' in _sw
elif LOVE_PV:
    _sw = re.sub(r'const CACHE = "hsk4-v\d+"', 'const CACHE = "hsklove-v1"', _sw).replace('k.startsWith("hsk4-")', 'k.startsWith("hsklove-")')
    assert 'hsklove-v1' in _sw and 'startsWith("hsklove-")' in _sw
elif EXAM_PV:
    _sw = re.sub(r'const CACHE = "hsk4-v\d+"', 'const CACHE = "hskexam-v1"', _sw).replace('k.startsWith("hsk4-")', 'k.startsWith("hskexam-")')
    assert 'hskexam-v1' in _sw and 'startsWith("hskexam-")' in _sw
    if os.path.isdir("../audio/exam"): shutil.copytree("../audio/exam", out + "/audio/exam", dirs_exist_ok=True)
open(out + "/sw.js", "w").write(_sw)
open(out + "/en/sw.js", "w").write(_sw)
print("ok")
