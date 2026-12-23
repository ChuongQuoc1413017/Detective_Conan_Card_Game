"""Makes the course videos in assets/course (macOS only; see engine.py).
python3 tools/course/make.py                    all lessons, both languages
python3 tools/course/make.py 3 5 --lang=vi      only these
python3 tools/course/make.py 3 --look=OUT       no video: a sheet of pictures at every spoken line, to check the layout"""
import os, sys, subprocess, json
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
import engine as E
from lessons import COURSE

OUT = os.path.join(E.ROOT, "assets", "course")


def one(job):
    n, lang, look = job
    L = dict(COURSE[n - 1]); L["scenes"] = L["make"]()
    if not look:
        return n, lang, E.build(L, lang, OUT)
    t, at = 0.0, []; said = iter(E.lengths(L, lang, OUT)[0])
    for sc in L["scenes"]:                      # the last moment of every spoken line, when everything of it is on screen
        u = t + 0.5
        for b in sc.beats:
            u += next(said); at.append(u); u += b["pause"]
        t = u + 0.35
    pics, total = E.build(L, lang, None, stills=[max(1.01, q) for q in at], folder=OUT)
    w, h = 480, 270; cols = 4
    sheet = E.Image.new("RGB", (cols * w, -(-len(pics) // cols) * h))
    for i, p in enumerate(pics):
        sheet.paste(p.resize((w, h), E.Image.LANCZOS), (i % cols * w, i // cols * h))
    os.makedirs(look, exist_ok=True); sheet.save(os.path.join(look, "%s-%s.jpg" % (L["id"], lang)), quality=88)
    return n, lang, total


if __name__ == "__main__":
    opt = {a[2:].split("=")[0]: a.split("=")[1] for a in sys.argv[1:] if a.startswith("--")}
    nums = [int(a) for a in sys.argv[1:] if not a.startswith("--")] or [L["n"] for L in COURSE]
    langs = [opt["lang"]] if "lang" in opt else ["en", "vi"]
    os.makedirs(E.WORK, exist_ok=True)
    enc = os.path.join(E.WORK, "encode"); src = os.path.join(os.path.dirname(__file__), "encode.swift")
    if not os.path.exists(enc) or os.path.getmtime(enc) < os.path.getmtime(src):
        subprocess.run(["swiftc", "-O", src, "-o", enc], check=True, stderr=subprocess.DEVNULL)
    jobs = [(n, l, opt.get("look")) for n in nums for l in langs]
    speak = []
    for n in nums:
        L = dict(COURSE[n - 1]); L["scenes"] = L["make"]()
        for l in langs:
            if E.has_voice(L, l) or not E.recorded(L, l, OUT):  # with the same words as before, the old recording is used
                speak += [(b[l], l) for sc in L["scenes"] for b in sc.beats]
    E.speak_all(speak)
    secs = {}
    with ProcessPoolExecutor(5) as pool:
        for n, l, s in pool.map(one, jobs):
            secs[n, l] = round(s)
            print("lesson %d %s  %d:%02d" % (n, l, s // 60, s % 60), flush=True)
    if len(secs) == 2 * len(COURSE) and "look" not in opt:      # the page's list of lessons, with their lengths
        rows = [dict(id=L["id"], title=L["title"], secs=[secs[L["n"], "en"], secs[L["n"], "vi"]]) for L in COURSE]
        with open(os.path.join(OUT, "list.js"), "w", encoding="utf8") as f:
            f.write("/* written by tools/course/make.py */\nwindow.CONAN_COURSE=" + json.dumps(rows, ensure_ascii=False) + ";\n")
