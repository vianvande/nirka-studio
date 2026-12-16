"""Buat gambar kartu pilih karakter 512x640 (latar transparan) dari frame depan resolusi tinggi."""
import os
import sys

import numpy as np
from PIL import Image

SRC, OUTDIR = sys.argv[1], sys.argv[2]
W, H = 512, 640
CHAR_H = 500
BASE_Y = 590
ALPHA_FLOOR = 8


def front_standing(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    alpha = a[:, :, 3]
    a[alpha < ALPHA_FLOOR] = 0
    im = Image.fromarray(a)
    mask = alpha > 128
    cols = mask.any(axis=0)
    s = int(np.argmax(cols))
    e = s
    while e < len(cols) and cols[e]:
        e += 1
    rows = np.where(mask[:, s:e].any(axis=1))[0]
    return im.crop((s, int(rows[0]), e, int(rows[-1]) + 1))


for name in ("pria", "wanita"):
    f = front_standing(os.path.join(SRC, f"walk-{name}-down-test-v1.png"))
    scale = CHAR_H / f.height
    f = f.resize((round(f.width * scale), CHAR_H), Image.LANCZOS)
    card = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    card.alpha_composite(f, ((W - f.width) // 2, BASE_Y - CHAR_H))
    out = os.path.join(OUTDIR, f"pick-{name}.webp")
    card.save(out, "WEBP", quality=90, alpha_quality=100, method=6)
    print(name, f.size, os.path.getsize(out))
