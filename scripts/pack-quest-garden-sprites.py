"""Potong strip jalan, samakan skala per arah, cerminkan kiri -> kanan, kemas ke sprite sheet.

Tata letak keluaran: 4 baris (down, left, right, up) x 4 kolom (frame 1..4), tiap sel 128x128.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1]
OUT = sys.argv[2]
CELL = 128
TARGET_H = 120
BASE_Y = 124  # garis kaki pada sel
ALPHA_FLOOR = 8


def slice_frames(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    alpha = a[:, :, 3]
    a[alpha < ALPHA_FLOOR] = 0
    im = Image.fromarray(a)
    mask = alpha > 128
    cols = mask.any(axis=0)
    segs, s = [], None
    for x, c in enumerate(cols):
        if c and s is None:
            s = x
        if not c and s is not None:
            if x - s > 20:
                segs.append((s, x))
            s = None
    if s is not None:
        segs.append((s, len(cols)))
    assert len(segs) == 4, f"{path}: {len(segs)} frame"
    frames = []
    for s, e in segs:
        rows = np.where(mask[:, s:e].any(axis=1))[0]
        top, bottom = int(rows[0]), int(rows[-1]) + 1
        frames.append(im.crop((s, top, e, bottom)))
    return frames


def pack_direction(frames):
    # skala: tinggi frame diam (frame 1) menjadi TARGET_H; semua frame memakai faktor sama
    scale = TARGET_H / frames[0].height
    cells = []
    # jangkar x: pusat badan frame diam; frame lain memakai pusat bboxnya sendiri
    # tetapi digeser agar rata-rata pusat sama dengan frame diam
    ref_cx = CELL // 2
    for i, f in enumerate(frames):
        w = max(1, round(f.width * scale))
        h = max(1, round(f.height * scale))
        r = f.resize((w, h), Image.LANCZOS)
        cell = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
        x = ref_cx - w // 2
        y = BASE_Y - h
        cell.alpha_composite(r, (x, y))
        cells.append(cell)
    return cells, scale


def main():
    name = sys.argv[3]
    down = slice_frames(os.path.join(SRC, f"walk-{name}-down-test-v1.png"))
    left = slice_frames(os.path.join(SRC, f"walk-{name}-left-test-v1.png"))
    up = slice_frames(os.path.join(SRC, f"walk-{name}-up-test-v1.png"))
    right = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in left]
    rows = {"down": down, "left": left, "right": right, "up": up}
    sheet = Image.new("RGBA", (CELL * 4, CELL * 4), (0, 0, 0, 0))
    meta = {"cell": CELL, "frames": 4, "rows": ["down", "left", "right", "up"], "scales": {}}
    for ri, d in enumerate(meta["rows"]):
        cells, scale = pack_direction(rows[d])
        meta["scales"][d] = round(scale, 4)
        for ci, c in enumerate(cells):
            sheet.alpha_composite(c, (ci * CELL, ri * CELL))
    sheet.save(OUT + ".png")
    sheet.save(OUT + ".webp", "WEBP", quality=90, alpha_quality=100, method=6)
    print(name, "webp bytes", os.path.getsize(OUT + ".webp"), meta["scales"])
    with open(OUT + ".json", "w", encoding="utf-8") as fh:
        json.dump(meta, fh)


main()
