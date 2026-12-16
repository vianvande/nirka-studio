"""Ubah peta siang menjadi peta malam dengan posisi objek identik (olah warna, bukan generate ulang)."""
import colorsys
import random
import sys

import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
random.seed(7)

day = Image.open(SRC).convert("RGB")
w, h = day.size
a = np.asarray(day).astype(np.float32) / 255.0

# 1. warna malam: kurangi kecerahan, geser ke biru-hijau gelap, kurangi saturasi sedikit
lum = (a * np.array([0.3, 0.59, 0.11], dtype=np.float32)).sum(axis=2, keepdims=True)
desat = a * 0.72 + lum * 0.28
tint = np.array([0.30, 0.40, 0.62], dtype=np.float32)
night = desat * tint * 1.25 + np.array([0.012, 0.03, 0.06], dtype=np.float32)

# 2. mask lampion: piksel kuning-emas, jenuh dan terang
hsv = np.array(day.convert("HSV")).astype(np.float32)
hue, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
from scipy import ndimage as ndi

raw = (hue > 28) & (hue < 52) & (sat > 0.45) & (val > 0.62)
raw = ndi.binary_closing(raw, iterations=2)
lab, n = ndi.label(raw)
keep = np.zeros_like(raw)
for i, sl in enumerate(ndi.find_objects(lab), 1):
    hh = sl[0].stop - sl[0].start
    ww = sl[1].stop - sl[1].start
    area = int((lab[sl] == i).sum())
    # lampion: bentuk tegak kecil; bunga, papan emas, dan kotak emas dikecualikan
    if 150 <= area <= 500 and hh >= 22 and 1.2 <= hh / ww <= 2.7:
        keep[lab == i] = True
lamp = keep.astype(np.float32)
lamp_img = Image.fromarray((lamp * 255).astype(np.uint8))
core = np.asarray(lamp_img.filter(ImageFilter.MaxFilter(5))).astype(np.float32) / 255.0
glow_small = np.asarray(lamp_img.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255.0
glow_big = np.asarray(lamp_img.filter(ImageFilter.GaussianBlur(46))).astype(np.float32) / 255.0
glow = np.clip(glow_small * 2.2 + glow_big * 3.2, 0, 1)[..., None]
warm = np.array([1.0, 0.78, 0.45], dtype=np.float32)
night = night + glow * warm * 0.55
night = np.where(core[..., None] > 0.5, a * 0.5 + warm * 0.5, night)

# 3. cahaya air mancur dan kolam: air biru terang tetap sedikit bercahaya
water = ((hue > 185) & (hue < 215) & (sat > 0.25) & (val > 0.65)).astype(np.float32)
water_img = Image.fromarray((water * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))
wg = (np.asarray(water_img).astype(np.float32) / 255.0)[..., None]
night = night + wg * np.array([0.10, 0.20, 0.30], dtype=np.float32)

# 4. vinyet halus di tepi
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
vig = np.clip(1.08 - 0.28 * d**2, 0.7, 1.0)[..., None]
night = night * vig

out = Image.fromarray((np.clip(night, 0, 1) * 255).astype(np.uint8)).convert("RGBA")

# 5. kunang-kunang kecil (dekor statis; animasi kedip dilakukan kode)
from PIL import ImageDraw
layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
dr = ImageDraw.Draw(layer)
for _ in range(34):
    x, y = random.randint(20, w - 20), random.randint(20, h - 20)
    r = random.choice([2, 2, 3])
    dr.ellipse((x - r, y - r, x + r, y + r), fill=(255, 238, 160, 230))
layer = layer.filter(ImageFilter.GaussianBlur(1.2))
out.alpha_composite(layer)
glow_layer = layer.filter(ImageFilter.GaussianBlur(5))
out.alpha_composite(glow_layer)

out.convert("RGB").save(OUT + ".png")
out.convert("RGB").save(OUT + ".webp", "WEBP", quality=80, method=6)
import os
print("webp bytes", os.path.getsize(OUT + ".webp"), "lamp px", int(lamp.sum()))
