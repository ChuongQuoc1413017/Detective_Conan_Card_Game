"""Speaks the lines of the course with two free voice models (both Apache 2.0), on this computer, without the internet:
  English     Kokoro 82M, a blend of three of its voices, https://github.com/thewh1teagle/kokoro-onnx
  Vietnamese  VieNeu-TTS v3 Turbo, voice "Trúc Ly", https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo
make.py runs this with the Python of COURSE_VOICES, a folder made like this (about 1.5 GB):
  uv venv --python 3.12 env && uv pip install --python env/bin/python kokoro-onnx vieneu soundfile "tokenizers<0.23"
  and, from the kokoro-onnx release "model-files-v1.0": kokoro-v1.0.onnx and voices-v1.0.bin
usage: env/bin/python voices.py en|vi jobs.json      jobs.json: [[text, file.wav], ...]"""
import sys, re, json, os
import numpy as np, librosa, soundfile as sf

HOME = os.environ["COURSE_VOICES"]
# names and letters the models would get wrong: "Shy-nishi", "High-ji", "uh P"
NAMES = {"Conan": "kˈoʊnən", "Shinichi": "ʃˈɪnɪtʃi", "Kudo": "kˈuːdoʊ", "Edogawa": "ˌɛdəɡˈɑːwə", "Kogoro": "kˈoʊɡəɹoʊ", "Agasa": "ɑːɡˈɑːsə", "Heiji": "hˈeɪdʒi",
         "Hattori": "hətˈɔːɹi", "Shuichi": "ʃˈuːɪtʃi", "Akai": "əkˈaɪ", "Toru": "tˈɔːɹuː", "Amuro": "əmˈʊɹoʊ", "Gosho": "ɡˈoʊʃoʊ", "Aoyama": "aʊjˈɑːmə",
         "Takara": "təkˈɑːɹə", "Ayumi": "ɑːjˈuːmi", "Osaka": "oʊsˈɑːkə", "Shonen": "ʃˈoʊnən"}
SPELL = {"AP": "ˌeɪpˈiː", "LP": "ˌɛlpˈiː"}


def save(a, sr, faster, path):
    """played a little faster than spoken, so pitch and voice colour rise together: younger, and without artefacts"""
    a = librosa.resample(np.asarray(a, dtype=np.float32), orig_sr=int(sr * faster), target_sr=44100)
    sf.write(path + ".part.wav", np.clip(a, -1, 1), 44100, subtype="PCM_16"); os.replace(path + ".part.wav", path)
    return len(a) / 44100


def english():
    from kokoro_onnx import Kokoro
    k = Kokoro(HOME + "/kokoro-v1.0.onnx", HOME + "/voices-v1.0.bin")
    voice = k.get_voice_style("af_heart") * .45 + k.get_voice_style("af_jessica") * .35 + k.get_voice_style("af_bella") * .2
    fix = dict(NAMES, **SPELL)

    def sounds(text):
        out = ""
        for part in re.split(r"\b(" + "|".join(fix) + r")\b", text.replace("FILE", "file")):
            if part in fix:
                out += fix[part]
            elif part.strip():
                out += (" " if part[0] == " " and out else "") + k.tokenizer.phonemize(part, "en-us").strip() + (" " if part[-1] == " " else "")
            else:
                out += part
        return out
    return lambda text, take, path: save(*k.create(sounds(text), voice=voice, speed=1.0 / 1.2, lang="en-us", is_phonemes=True), 1.2, path)


def vietnamese():
    from vieneu import Vieneu
    t = Vieneu()

    def speak(text, take, path):
        for a, b in (("FILE", "file"), ("AP", "ây pi"), ("LP", "eo pi"), ("Cut-in", "cut in"), ("Vodka", "vốt ca")):
            text = re.sub(r"\b" + a + r"\b", b, text)
        np.random.seed(take)
        return save(t.infer(text, voice="Trúc Ly", temperature=0.7, phoneme_dict=NAMES), 48000, 1.03, path)
    return speak


if __name__ == "__main__":
    lang, jobs = sys.argv[1], json.load(open(sys.argv[2], encoding="utf8"))
    speak = english() if lang == "en" else vietnamese()
    pace = lambda text, s: s / (len(re.sub(r"\W", "", text)) + 4 * len(re.findall(r"[.!?:,]", text)))
    got = [pace(t, speak(t, 1, p)) for t, p in jobs]
    usual = float(np.median(got))
    # a line far from the usual pace may have a word missing or said twice: say it again and keep the most usual one
    for i, (t, p) in enumerate(jobs):
        best = got[i]
        for take in range(2, 7):
            if abs(best / usual - 1) < 0.22 or lang == "en":
                break
            q = p + ".take.wav"; g = pace(t, speak(t, take, q))
            if abs(g / usual - 1) < abs(best / usual - 1):
                os.replace(q, p); best = g
            else:
                os.remove(q)
        if abs(best / usual - 1) >= 0.22:
            print("check by ear (%.2f of the usual pace): %s" % (best / usual, t), flush=True)
    print(lang, len(jobs), "lines spoken")
