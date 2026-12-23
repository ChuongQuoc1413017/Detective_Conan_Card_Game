"""Draws the course videos: scenes made of cards, texts and shapes that move in time with a spoken script.

A scene is a list of spoken lines (beats). Everything on screen is placed relative to a beat, so the same scene fits the
English and the Vietnamese voice although their lines have different lengths. Only frames in which something moves are drawn.
Needs macOS (for the encoder in encode.swift) and Python 3 with Pillow and numpy. The voices of voices.py are needed only for
new or changed lines: to draw a lesson again with the same words, its recorded sound is taken from the finished video.
"""
import os, re, json, shutil, struct, subprocess, wave, math, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WORK = os.environ.get("COURSE_WORK", "/tmp/conan-course")
W, H, FPS, SR = 1280, 720, 30, 44100
AVENIR = "/System/Library/Fonts/Avenir Next.ttc"
FACE = {"bold": 0, "demi": 2, "medium": 5, "heavy": 0}
PAPER, GOLD, CREAM, INK = "#f8f2e8", "#ffc56b", "#fff4e2", "#21140c"
BLUE, RED, GREEN = "#58c4ff", "#ff8a66", "#7be3a8"

_fonts, _cards = {}, {}


def font(size, weight="demi"):
    k = (size, weight)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(AVENIR, size, index=FACE[weight])
    return _fonts[k]


def rgba(c, a=255):
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def rounded(size, r, fill, outline=None, width=0):
    s = 3
    im = Image.new("RGBA", (size[0] * s, size[1] * s))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, size[0] * s - 1, size[1] * s - 1], r * s, fill=fill, outline=outline, width=width * s)
    return im.resize(size, Image.LANCZOS)


# ---------------------------------------------------------------- backgrounds
def wall():
    """lamplight on a brick wall, as on the site's home page"""
    im = Image.new("RGB", (W, H), "#2a160b")
    d = ImageDraw.Draw(im)
    for row in range(H // 30 + 1):
        for col in range(-1, W // 60 + 1):
            x, y = col * 60 + (30 if row % 2 else 0), row * 30
            d.rounded_rectangle([x + 2, y + 2, x + 57, y + 27], 3, fill=("#472817", "#402313", "#4d2d1a")[(row * 7 + col * 3) % 3])
    yy, xx = np.mgrid[0:H, 0:W]
    a = np.asarray(im).astype(float)
    lamp = np.exp(-(((xx - 930) / 520) ** 2 + ((yy - 300) / 380) ** 2))[..., None]
    a = a * (0.42 + 0.75 * lamp) + np.array([70, 38, 10]) * lamp * 0.55
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


def felt():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / 760) ** 2 + ((yy - 325) / 430) ** 2)[..., None]
    a = np.array([44, 117, 101]) * np.clip(1 - r, 0, 1) + np.array([12, 32, 41]) * np.clip(r, 0, 1)
    t = np.clip((yy / H), 0, 1)[..., None]
    a = a + np.array([52, 6, 0]) * np.clip(0.45 - t, 0, 1) + np.array([0, 14, 46]) * np.clip(t - 0.5, 0, 1)
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


def brick(dark=0.0):
    """the Play table's blue brick wall; dark: how far the lights are down (they go down in the solution phase)"""
    im = Image.new("RGB", (W, H), "#0c2f72")
    d = ImageDraw.Draw(im)
    for row in range(H // 22 + 1):
        for col in range(-1, W // 44 + 1):
            x, y = col * 44 + (22 if row % 2 else 0), row * 22
            d.rectangle([x + 1, y + 1, x + 42, y + 20], fill=("#0f3680", "#0d3278", "#113a87")[(row * 5 + col * 3) % 3])
    yy, xx = np.mgrid[0:H, 0:W]
    glow = np.exp(-(((xx - W / 2) / 560) ** 2 + ((yy - 330) / 330) ** 2))[..., None]
    a = np.asarray(im).astype(float) * (0.5 + 0.5 * glow) + np.array([10, 34, 78]) * glow * 0.5
    a = a * (1 - 0.55 * dark)
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


_bg = {}


def background(name):
    if name not in _bg:
        _bg[name] = {"wall": wall, "felt": brick, "night": lambda: brick(1.0)}[name]()
    return _bg[name]


# ---------------------------------------------------------------- pictures
def _finish(im, r, shadow=True):
    """rounded corners and a soft shadow; the picture stays centred"""
    w, h = im.size
    m = Image.new("L", (w * 3, h * 3), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 3 - 1, h * 3 - 1], r * 3, fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    pad = max(6, w // 8) if shadow else 0
    out = Image.new("RGBA", (w + 2 * pad, h + 2 * pad))
    if shadow:
        sh = Image.new("L", out.size, 0)
        sh.paste(m.point(lambda v: v * 6 // 10), (pad, pad + pad // 3))
        out.putalpha(sh.filter(ImageFilter.GaussianBlur(pad / 2.6)))
    out.paste(im, (pad, pad), m)
    return out


def card(name, w):
    """a card picture `w` pixels wide; "back" is the card back"""
    k = (name, w)
    if k not in _cards:
        p = "assets/card-back.webp" if name == "back" else "Card_List/CT-%s/%s.webp" % (name[:3], name)
        im = Image.open(os.path.join(ROOT, p)).convert("RGB")
        im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS)
        _cards[k] = _finish(im, max(3, round(min(im.size) * 0.05)))
    return _cards[k]


def text(s, size, weight="demi", color=CREAM, maxw=None, align="left", gap=1.28, box=None, pad=(18, 10), r=14, shadow=False):
    """text on a transparent surface, wrapped to maxw; `box` draws a panel behind it"""
    f = font(size, weight)
    lines = []
    for para in s.split("\n"):
        cur = ""
        for word in para.split(" "):
            t = (cur + " " + word).strip()
            if maxw and cur and f.getlength(t) > maxw:
                lines.append(cur)
                cur = word
            else:
                cur = t
        lines.append(cur)
    lh = round(size * gap)
    w = math.ceil(max(f.getlength(l) for l in lines)) + 2
    h = lh * len(lines) + round(size * 0.14)
    px, py = pad if box else (4, 4)
    im = rounded((w + 2 * px, h + 2 * py), r, box) if box else Image.new("RGBA", (w + 2 * px, h + 2 * py))
    lay = Image.new("RGBA", im.size)
    d = ImageDraw.Draw(lay)
    for i, l in enumerate(lines):
        x = px + {"left": 0, "center": (w - f.getlength(l)) / 2}[align]
        d.text((x, py + i * lh), l, font=f, fill=rgba(color))
    if shadow:
        g = Image.new("RGBA", im.size)
        g.putalpha(lay.getchannel("A").filter(ImageFilter.GaussianBlur(4)).point(lambda v: min(255, int(v * 0.9))))
        im = Image.alpha_composite(im, g)
    return Image.alpha_composite(im, lay)


def ring(w, h, color=GOLD, r=12):
    im = rounded((w + 24, h + 24), r + 6, None, rgba(color), 5)
    g = im.filter(ImageFilter.GaussianBlur(7))
    return Image.alpha_composite(g, im)


def panel(w, h, fill=(8, 18, 24, 150), r=16, line=None):
    return rounded((w, h), r, fill, line, 2 if line else 0)


def mat(w, h, tape=False):
    """a dark zone of the table; tape: police tape in two corners, as in a Scene"""
    im = panel(w, h, (9, 10, 13, 176), 13, (255, 255, 255, 30))
    if tape:
        d = ImageDraw.Draw(im)
        for x0, y0 in ((13, 0), (w - 13 - 120, h - 9)):
            strip = Image.new("RGBA", (120, 9), (12, 12, 12, 230)); sd = ImageDraw.Draw(strip)
            for i in range(-1, 9):
                sd.polygon([(i * 24, 9), (i * 24 + 12, 9), (i * 24 + 21, 0), (i * 24 + 9, 0)], fill=(224, 186, 34, 215))
            im.paste(strip, (x0, y0), strip)
    return im


def place(w, h):
    """a faint place for a card that is still missing"""
    return rounded((w, h), 5, (255, 255, 255, 16), (255, 255, 255, 64), 1)


def arrow(x0, y0, x1, y1, color="#ff6248", bend=0.18):
    s = 2
    im = Image.new("RGBA", (W * s, H * s))
    d = ImageDraw.Draw(im)
    mx, my = (x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend
    P = [((1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1) for t in np.linspace(0, 0.93, 40)]
    d.line([(x * s, y * s) for x, y in P], fill=rgba(color), width=9 * s, joint="curve")
    a = math.atan2(y1 - P[-1][1], x1 - P[-1][0])
    d.polygon([(s * (x1 + q * math.cos(a + o)), s * (y1 + q * math.sin(a + o))) for q, o in ((0, 0), (-30, 0.5), (-30, -0.5))], fill=rgba(color))
    return im.resize((W, H), Image.LANCZOS)


# ---------------------------------------------------------------- things on screen
def ease(t):
    return 1 - (1 - t) ** 3


class El:
    def __init__(self, scene, make, x, y, z, order):
        self.scene, self.make, self.z, self.order = scene, make, z, order
        self.base = dict(x=x, y=y, s=1.0, r=0.0, a=1.0)
        self.keys, self.cache = [], {}

    def key(self, at, off=0.0, dur=0.45, **to):
        self.keys.append((at, off, dur, to))
        return self

    def move(self, at, off=0.0, dur=0.6, **to):
        return self.key(at, off, dur, **to)

    def out(self, at, off=0.0, dur=0.3):
        return self.key(at, off, dur, a=0.0)

    def resolve(self, t0, squeeze):
        """beats -> seconds; squeeze: per beat, how much its movements are drawn together to fit a quickly spoken line"""
        self.tl = sorted(((t0[at] + off * squeeze[at], dur, to) for at, off, dur, to in self.keys), key=lambda k: k[0])

    def state(self, t):
        v = dict(self.base)
        for t0, dur, to in self.tl:
            if t < t0:
                break
            k = 1.0 if t >= t0 + dur or dur <= 0 else ease((t - t0) / dur)
            for p, q in to.items():
                v[p] = v[p] + (q - v[p]) * k
        return v

    def picture(self, lang, s, r):
        k = (round(s, 3), round(r, 1) % 360)
        if k not in self.cache:
            im = self.surface(lang)
            if k[0] != 1:
                im = im.resize((max(1, round(im.size[0] * k[0])), max(1, round(im.size[1] * k[0]))), Image.BICUBIC)
            if k[1]:
                im = im.rotate(-k[1], expand=True, resample=Image.BICUBIC)
            if len(self.cache) > 40:
                self.cache.clear()
            self.cache[k] = im
        return self.cache[k]

    def surface(self, lang):
        if not hasattr(self, "_s"):
            self._s = self.make(lang)
        return self._s


class Scene:
    def __init__(self, bg="wall"):
        self.bg, self.beats, self.els = bg, [], []

    def say(self, en, vi, pause=0.5):
        self.beats.append(dict(en=en, vi=vi, pause=pause))
        return len(self.beats) - 1

    @property
    def now(self):
        return max(0, len(self.beats) - 1)

    def add(self, make, x, y, at=None, off=0.0, anim="up", z=0, dur=0.45, **base):
        """anim: up, left, pop, deal, fade, none (there from the start of the beat)"""
        e = El(self, make if callable(make) else (lambda lang, m=make: m), x, y, z, len(self.els))
        e.base.update(base)
        at = self.now if at is None else at
        if anim == "none" and at == 0 and off == 0:
            pass
        else:
            end = dict(a=e.base["a"])
            e.base["a"] = 0.0
            if anim == "up":
                e.base["y"] += 26; end["y"] = y
            elif anim == "left":
                e.base["x"] -= 40; end["x"] = x
            elif anim == "pop":
                end["s"] = e.base["s"]; e.base["s"] *= 0.7
            elif anim == "deal":
                end.update(x=x, y=y, r=e.base["r"]); e.base["y"] -= 130; e.base["r"] -= 10
            e.key(at, off, 0.01 if anim == "none" else dur, **end)
        self.els.append(e)
        return e

    # shorthands
    def card(self, name, w, x, y, **k):
        k.setdefault("anim", "deal")
        return self.add(lambda l: card(name, w), x, y, **k)

    def text(self, en, vi, x, y, size=30, anchor="center", **k):
        st = {q: k.pop(q) for q in ("weight", "color", "maxw", "align", "box", "pad", "r", "shadow", "gap") if q in k}
        e = self.add(lambda l: text(en if l == "en" else vi, size, **st), x, y, **k)
        e.anchor = anchor
        return e

    def pill(self, en, vi, x, y, size=24, color=INK, box=GOLD, **k):
        k.setdefault("anim", "pop")
        k.setdefault("z", 8)
        return self.text(en, vi, x, y, size, weight="bold", color=color, box=box, pad=(16, 7), r=22, align="center", **k)

    def heading(self, en, vi, **k):
        k.setdefault("anim", "left")
        return self.text(en, vi, 72, 58, 46, "left", weight="heavy", color="#ffffff", shadow=True, **k)

    def bullets(self, items, x=78, y=190, step=74, size=29, maxw=560):
        """items: (beat, en, vi)"""
        for i, (at, en, vi) in enumerate(items):
            self.add(lambda l: rounded((10, 34), 5, rgba(GOLD)), x, y + i * step, at=at, anim="fade")
            self.text(en, vi, x + 22, y + i * step, size, "left", maxw=maxw, at=at, anim="left", shadow=True)

    def ring(self, w, h, x, y, color=GOLD, **k):
        k.setdefault("anim", "pop"); k.setdefault("z", 6)
        return self.add(lambda l: ring(w, h, color), x, y, **k)

    def arrow(self, x0, y0, x1, y1, color="#ff6248", bend=0.18, **k):
        k.setdefault("z", 7)
        return self.add(lambda l: arrow(x0, y0, x1, y1, color, bend), W / 2, H / 2, anim="fade", **k)


# ---------------------------------------------------------------- sound
VOICE_VERSION = "2"                                             # change this to have every line spoken again


def voice_file(line, lang):
    d = os.path.join(WORK, "voice"); os.makedirs(d, exist_ok=True)
    return os.path.join(d, hashlib.md5(("%s|%s|%s" % (VOICE_VERSION, lang, line)).encode()).hexdigest() + ".wav")


def speak_all(lines):
    """lines: [(line, lang)]. Lines already spoken are kept, so a small change does not speak everything again."""
    home = os.environ.get("COURSE_VOICES")
    todo = {l: sorted({x for x, q in lines if q == l and not os.path.exists(voice_file(x, l))}) for l in ("en", "vi")}
    if not any(todo.values()):
        return
    if not home:
        raise SystemExit("Set COURSE_VOICES to the folder with the voice models: see voices.py")
    runs = []
    for l, xs in todo.items():
        if xs:
            p = os.path.join(WORK, "jobs-%s.json" % l)
            json.dump([[x, voice_file(x, l)] for x in xs], open(p, "w", encoding="utf8"), ensure_ascii=False)
            runs.append(subprocess.Popen([os.path.join(home, "env/bin/python"), os.path.join(os.path.dirname(__file__), "voices.py"), l, p], stderr=subprocess.DEVNULL))
    if any([r.wait() for r in runs]):
        raise SystemExit("the voices stopped with an error")


def speech(line, lang):
    """-> samples of one spoken line"""
    with wave.open(voice_file(line, lang)) as f:
        x = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype(float) / 32768
    loud = np.flatnonzero(np.abs(x) > 0.006)
    if not len(loud):
        raise RuntimeError("the voice said nothing: " + line)
    x = x[max(0, loud[0] - 900):loud[-1] + 3500]
    x = x * np.minimum(1, np.minimum(np.arange(len(x)) / 300, (len(x) - np.arange(len(x))) / 2500))
    x = x * (0.13 / np.sqrt(np.mean(x ** 2)))
    over = np.abs(x) > 0.5                                      # round off the loudest syllables instead of letting them crackle
    return np.where(over, np.sign(x) * (0.5 + 0.28 * np.tanh((np.abs(x) - 0.5) / 0.28)), x)


def recorded(lesson, lang, folder):
    """The sound of a video made earlier, so its pictures can be drawn again without the voice models: -> (seconds of every spoken
    line, samples) or None. The subtitles say when each line is spoken; if a line has changed since, this gives up."""
    base = os.path.join(folder, "%s-%s" % (lesson["id"], lang))
    if not (os.path.exists(base + ".vtt") and os.path.exists(base + ".mp4")):
        return None
    sec = lambda s: sum(float(x) * k for x, k in zip(s.split(":"), (3600, 60, 1)))
    cues = [(sec(a), sec(b), t) for a, b, t in re.findall(r"(\S+) --> (\S+)\n(.+)", open(base + ".vtt", encoding="utf8").read())]
    lens, i = [], 0
    for sc in lesson["scenes"]:
        for b in sc.beats:
            cs = captions(b[lang])
            if [c[2] for c in cues[i:i + len(cs)]] != cs:
                return None
            lens.append(cues[i + len(cs) - 1][1] - cues[i][0]); i += len(cs)
    wav = os.path.join(WORK, "recorded-%s-%s.wav" % (lesson["id"], lang))
    if not os.path.exists(wav):                                 # kept, so drawing several times does not wear the sound down
        subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@44100", "-c", "1", base + ".mp4", wav], check=True)
    with wave.open(wav) as f:
        return lens, np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype(float) / 32768


def has_voice(lesson, lang):
    return all(os.path.exists(voice_file(b[lang], lang)) for sc in lesson["scenes"] for b in sc.beats)


def lengths(lesson, lang, folder):
    """-> (seconds of every spoken line, the finished sound of the old video or None)"""
    if not has_voice(lesson, lang):
        old = recorded(lesson, lang, folder)
        if old:
            return old
    return [len(speech(b[lang], lang)) / SR for sc in lesson["scenes"] for b in sc.beats], None


def music(seconds):
    """a quiet minor-key loop, made here from sine waves (so there is nothing to license)"""
    n = int(seconds * SR)
    out = np.zeros(n + SR * 4)
    beat = 60 / 84
    chords = [(45, 52, 57, 60, 64), (41, 48, 57, 60, 65), (38, 50, 57, 62, 65), (40, 52, 56, 59, 64)]
    f = lambda m: 440 * 2 ** ((m - 69) / 12)
    bar, t = 0, 0.0
    order = (0, 2, 3, 4, 3, 2, 3, 1)
    while t < seconds:
        c = chords[bar % 4]
        L = int(beat * 4.3 * SR); q = np.arange(L) / SR
        env = np.minimum(1, q / 1.2) * np.minimum(1, (L / SR - q) / 0.9)
        pad = sum(np.sin(2 * np.pi * f(m) * q + i) for i, m in enumerate(c[1:4])) * env * 0.05
        i0 = int(t * SR); out[i0:i0 + L] += pad[:max(0, len(out) - i0)]
        for k, idx in enumerate(order):
            i1 = int((t + k * beat / 2) * SR); M = int(1.4 * SR); p = np.arange(M) / SR
            note = (np.sin(2 * np.pi * f(c[idx] + 12) * p) + 0.35 * np.sin(4 * np.pi * f(c[idx] + 12) * p)) * np.exp(-p * 4.2) * (0.075 if k % 4 else 0.1)
            out[i1:i1 + M] += note[:max(0, len(out) - i1)]
        t += beat * 4; bar += 1
    out = out[:n]
    fade = np.minimum(1, np.minimum(np.arange(n) / (1.5 * SR), (n - np.arange(n)) / (2.5 * SR)))
    return out * fade


def swish():
    n = int(0.16 * SR)
    rng = np.random.default_rng(3)
    x = np.convolve(rng.normal(0, 1, n), np.ones(9) / 9, "same")
    return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.055


# ---------------------------------------------------------------- making one video
def tag(lesson, lang, title):
    s = ("Lesson %d · %s" if lang == "en" else "Bài %d · %s") % (lesson, title)
    return text(s, 17, "demi", "#e4d0b2")


def stamp(t):
    return "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)


def captions(line):
    """long lines become several subtitles, broken at the pauses where possible"""
    bits = []
    for part in re.findall(r"[^,.!?:]+[,.!?:]*\s*", line):
        while len(part) > 84:                                  # a long stretch without a pause: break near the middle
            k = part.rfind(" ", 0, len(part) // 2 + 8)
            bits.append(part[:k + 1]); part = part[k + 1:]
        bits.append(part)
    out = [""]
    for part in bits:
        if out[-1] and (len(out[-1]) + len(part) > 84 or (len(out[-1]) > 30 and out[-1].strip()[-1] in ".!?")):
            out.append("")
        out[-1] += part
    if len(out) > 1 and len(out[-1]) < 16 and len(out[-2]) < 90:
        last = out.pop(); out[-1] += last
    return [c.strip() for c in out]


def build(lesson, lang, outdir, stills=None, rate=300000, folder=None):
    """lesson: dict(n, id, title=(en, vi), scenes). Returns the length in seconds. stills: only draw these moments (for review)."""
    title = lesson["title"][0 if lang == "en" else 1]
    said, sound = lengths(lesson, lang, folder or outdir); said = iter(said)
    t, plan, track, vtt = 0.0, [], [], ["WEBVTT", ""]
    for sc in lesson["scenes"]:
        t0, lens = [], []; start = t; u = t + 0.5
        for b in sc.beats:
            d = next(said); t0.append(u - start); lens.append(d)
            if sound is None:
                track.append((u, speech(b[lang], lang)))
            cs = captions(b[lang]); total = sum(len(c) for c in cs); c0 = u
            for c in cs:
                c1 = c0 + d * len(c) / total
                vtt += [stamp(c0) + " --> " + stamp(c1), c, ""]; c0 = c1
            u += d + b["pause"]
        t = u + 0.35
        far = [max([off for e in sc.els for at, off, dur, to in e.keys if at == i] or [0]) for i in range(len(lens))]
        squeeze = [min(1.0, 0.86 * d / m) if m else 1.0 for d, m in zip(lens, far)]
        for e in sc.els:
            e.cache, e.tl = {}, []; e.__dict__.pop("_s", None); e.resolve(t0, squeeze)
        plan.append((sc, start, t))
    total = t + 0.6
    small = tag(lesson["n"], lang, title)

    def frame(tt):
        i = max(k for k, p in enumerate(plan) if p[1] <= tt) if tt > 0 else 0
        sc, a, b = plan[i]
        im = paint(sc, tt - a)
        if i and tt - a < 0.4:                                     # the scenes melt into each other
            im = Image.blend(paint(plan[i - 1][0], plan[i - 1][2] - plan[i - 1][1]), im, ease((tt - a) / 0.4))
        if tt < 0.5:
            im = Image.blend(Image.new("RGB", im.size), im, tt / 0.5)
        if tt > total - 0.6:
            im = Image.blend(im, Image.new("RGB", im.size), min(1, (tt - total + 0.6) / 0.6))
        return im

    def paint(sc, tt):
        im = background(sc.bg).copy()
        for e in sorted(sc.els, key=lambda e: (e.z, e.order)):
            v = e.state(tt)
            if v["a"] < 0.01:
                continue
            p = e.picture(lang, v["s"], v["r"])
            x = v["x"] - (p.size[0] / 2 if getattr(e, "anchor", "center") == "center" else 0)
            y = v["y"] - p.size[1] / 2
            m = p.getchannel("A")
            if v["a"] < 0.99:
                m = m.point(lambda q, k=v["a"]: int(q * k))
            im.paste(p.convert("RGB") if p.mode != "RGB" else p, (round(x), round(y)), m)
        im.paste(small, (W - small.size[0] - 18, 8 if sc.bg == "wall" else H - small.size[1] - 10), small)
        return im

    if stills is not None:
        return [frame(q * total if q <= 1 else q) for q in stills], total

    # when does something move?
    busy = np.zeros(int(total * FPS) + 2, bool)
    def mark(a, b):
        busy[max(0, int(a * FPS) - 1):int(math.ceil(b * FPS)) + 2] = True
    mark(0, 0.5); mark(total - 0.6, total)
    hits = []
    for sc, a, b in plan:
        mark(a, a + 0.4)
        for e in sc.els:
            for at, dur, to in e.tl:
                mark(a + at, a + at + dur)
                if "x" in to or "y" in to:
                    hits.append(a + at)
    n = int(math.ceil(total * SR))
    mix = music(total) * 0.42 if sound is None else sound[:n]
    sw = swish(); last = -1
    for h in sorted(hits) if sound is None else ():
        if h - last > 0.12:
            i = int(h * SR); mix[i:i + len(sw)] += sw[:max(0, len(mix) - i)]; last = h
    mix = np.pad(mix, (0, max(0, n - len(mix))))
    for at, x in track:
        i = int(at * SR); mix[i:i + len(x)] += x[:max(0, len(mix) - i)]
    peak = np.abs(mix).max()
    mix = np.tanh(mix * 1.15) if peak > 0.8 and sound is None else mix
    os.makedirs(outdir, exist_ok=True)
    base = os.path.join(outdir, "%s-%s" % (lesson["id"], lang))
    wav = os.path.join(WORK, "%s-%s.wav" % (lesson["id"], lang))
    with wave.open(wav, "w") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32700).astype("<i2").tobytes())
    enc = subprocess.Popen([os.path.join(WORK, "encode"), wav[:-4] + ".mp4", str(W), str(H), wav, str(rate)], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    prev = None
    for k in range(int(total * FPS)):
        if not busy[k] and k and not busy[k - 1] and k % (FPS * 2):  # a still picture is repeated every 2 seconds so seeking stays quick
            continue
        if busy[k] or prev is None or busy[k - 1]:
            prev = frame(k / FPS).tobytes("raw", "BGRX")
        enc.stdin.write(struct.pack("<i", round(k * 1000 / FPS))); enc.stdin.write(prev)
    enc.stdin.write(struct.pack("<i", -round(total * 1000))); enc.stdin.close()
    msg = enc.stdout.read().decode()
    if enc.wait():
        raise RuntimeError(msg)
    shutil.move(wav[:-4] + ".mp4", base + ".mp4")
    frame(plan[0][2] - plan[0][1] - 0.5).resize((960, 540), Image.LANCZOS).save(base + ".webp", quality=80, method=6)
    open(base + ".vtt", "w", encoding="utf8").write("\n".join(vtt))
    os.remove(wav)
    return total
