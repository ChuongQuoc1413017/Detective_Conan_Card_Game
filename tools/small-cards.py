"""Makes small copies of the card pictures for phones (Card_List/small), which need far less memory than the full pictures.
Needs Pillow:  python3 tools/small-cards.py      Run it again after adding pictures to Card_List; only new ones are made."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "Card_List"
OUT, SIDE = ROOT / "small", 300          # the shorter side, in pixels
made = 0
for f in sorted(ROOT.rglob("*.webp")):
    if OUT in f.parents:
        continue
    to = OUT / f.relative_to(ROOT)
    if to.exists() and to.stat().st_mtime >= f.stat().st_mtime:
        continue
    im = Image.open(f).convert("RGB")
    k = SIDE / min(im.size)
    to.parent.mkdir(parents=True, exist_ok=True)
    im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(to, "WEBP", quality=80, method=6)
    made += 1
print(made, "small pictures made in", OUT)
