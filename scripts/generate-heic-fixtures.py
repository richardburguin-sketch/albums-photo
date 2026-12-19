#!/usr/bin/env python3
"""HEIC test photos (J4.5, EV-04), synthetic only (CLAUDE.md rule 2).

Generated once and committed in tests/fixtures/heic/: the HEVC encoder is not available to the
Node fixture script. Needs `pip install pillow-heif`.
    python3 scripts/generate-heic-fixtures.py
"""
import json
from pathlib import Path

import pillow_heif
from PIL import Image, ImageDraw

pillow_heif.register_heif_opener()
OUT = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "heic"
OUT.mkdir(parents=True, exist_ok=True)

PHOTOS = [
    # name, size, colours, EXIF date, camera
    ("IMG_9001.HEIC", (800, 600), ((232, 163, 61), (122, 74, 30)), "2025:07:14 10:30:00", "Apple"),
    ("IMG_9002.heic", (600, 800), ((90, 140, 200), (30, 60, 110)), "2025:08:02 18:05:00", "Apple"),
    ("vacances.heif", (640, 480), ((120, 190, 120), (40, 90, 50)), None, None),
]

manifest = []
for name, (w, h), (c1, c2), date, make in PHOTOS:
    image = Image.new("RGB", (w, h), c1)
    draw = ImageDraw.Draw(image)
    for i in range(0, max(w, h), 40):
        draw.line([(i, 0), (0, i)], fill=c2, width=12)
    draw.rectangle([w // 4, h // 4, w // 2, h // 2], fill=(253, 253, 252))
    exif = Image.Exif()
    if date:
        exif[0x8769] = {0x9003: date}  # DateTimeOriginal in the EXIF IFD
    if make:
        exif[0x010F] = make
        exif[0x0110] = "iPhone 15"
    image.save(OUT / name, quality=70, exif=exif.tobytes())
    manifest.append({"file": name, "width": w, "height": h, "takenAt": date})

# A portrait taken phone in hand: landscape pixels, a quarter turn in the file (irot, from EXIF
# orientation 6), and a red corner at the top left of the stored pixels
image = Image.new("RGB", (800, 600), (240, 240, 235))
ImageDraw.Draw(image).rectangle([0, 0, 120, 120], fill=(220, 30, 30))
exif = Image.Exif()
exif[0x0112] = 6
exif[0x8769] = {0x9003: "2025:09:01 09:00:00"}
image.save(OUT / "IMG_9003.HEIC", quality=70, exif=exif.tobytes())
manifest.append({"file": "IMG_9003.HEIC", "width": 600, "height": 800, "takenAt": "2025:09:01 09:00:00"})

(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"{len(manifest)} HEIC photos in {OUT}")
