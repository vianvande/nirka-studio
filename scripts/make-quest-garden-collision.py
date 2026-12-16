"""Hasilkan data collision Quest Garden dari bentuk yang didefinisikan tangan di atas peta siang.

Keluaran:
  assets/map-collision.json   bentuk penghalang, titik muncul, titik berdiri hotspot
  assets/source/map-collision-debug.png   overlay uji (tidak di-deploy)

Pemakaian (dari invitation-quest-garden/assets):
  python -I ../../scripts/make-quest-garden-collision.py source/map-day-v1.png .

Semua koordinat dalam piksel peta 864x1536. Kode permainan menskalakan ke ukuran tampil.
Menguji keterjangkauan dengan flood fill pada grid 8px setelah penghalang digembungkan
sebesar radius kaki karakter.
"""
import json
import os
import sys
from collections import deque

from PIL import Image, ImageDraw

SRC, OUTDIR = sys.argv[1], sys.argv[2]
MAP_W, MAP_H = 864, 1536
FOOT_RADIUS = 16
CELL = 8

# Bentuk penghalang: ("rect", x0, y0, x1, y1) atau ("ellipse", cx, cy, rx, ry)
BLOCKERS = [
    # dinding tepi (pohon dan semak)
    ("rect", 0, 0, 75, MAP_H),
    ("rect", 790, 0, MAP_W, MAP_H),
    ("rect", 0, 0, MAP_W, 45),
    ("rect", 0, 1370, 300, MAP_H),
    ("rect", 570, 1370, MAP_W, MAP_H),
    ("rect", 298, 1385, 340, 1500),   # tiang gerbang kiri
    ("rect", 525, 1385, 567, 1500),   # tiang gerbang kanan
    ("rect", 330, 1515, 540, MAP_H),  # batas bawah di pintu masuk
    # panggung pengantin
    ("rect", 55, 55, 295, 315),
    # gerbang bunga
    ("rect", 345, 55, 525, 150),
    ("rect", 345, 150, 395, 235),
    ("rect", 480, 150, 525, 235),
    # kios foto
    ("rect", 575, 115, 810, 320),
    # kursi tamu
    ("rect", 205, 330, 350, 655),
    ("rect", 515, 330, 655, 655),
    # pohon besar dan taman hati
    ("rect", 655, 405, MAP_W, 740),
    ("rect", 685, 735, MAP_W, 885),
    # air mancur beserta cincin bunga
    ("ellipse", 432, 825, 140, 108),
    # kolam dan semak di bawahnya
    ("ellipse", 110, 800, 160, 150),
    ("rect", 125, 925, 270, 990),
    # meja tamu dan meja amplop
    ("ellipse", 208, 1195, 110, 100),
    ("ellipse", 672, 1205, 105, 92),
    # semak tepi kiri dan kanan
    ("rect", 60, 480, 130, 560),
    ("rect", 60, 350, 120, 455),
]

SPAWN = (432, 1470)

# Titik berdiri: tempat karakter berhenti dan jendela terbuka (di depan objek, di area bisa dilewati)
HOTSPOTS = {
    # panggung dan kios foto dijangkau dari celah di sisi gerbang bunga; celah di bawahnya
    # (antara panggung/kios dan kursi) hanya 15 sampai 25px sehingga terlalu sempit untuk karakter
    "pengantin": (322, 285),
    "acara": (432, 260),
    "photobooth": (552, 285),
    "perjalanan": (640, 770),
    "rsvp": (210, 1325),
    "amplop": (672, 1325),
}


def inside(shape, x, y, pad=0):
    k = shape[0]
    if k == "rect":
        _, x0, y0, x1, y1 = shape
        return x0 - pad <= x <= x1 + pad and y0 - pad <= y <= y1 + pad
    _, cx, cy, rx, ry = shape
    return ((x - cx) / (rx + pad)) ** 2 + ((y - cy) / (ry + pad)) ** 2 <= 1


def build_grid():
    cols, rows = MAP_W // CELL, MAP_H // CELL
    grid = [[False] * cols for _ in range(rows)]  # True = bisa dilewati
    for r in range(rows):
        for c in range(cols):
            x, y = c * CELL + CELL // 2, r * CELL + CELL // 2
            grid[r][c] = not any(inside(s, x, y, FOOT_RADIUS) for s in BLOCKERS)
    return grid, cols, rows


def reachable(grid, cols, rows, start):
    sc, sr = start[0] // CELL, start[1] // CELL
    seen = [[False] * cols for _ in range(rows)]
    if not grid[sr][sc]:
        return seen
    dq = deque([(sc, sr)])
    seen[sr][sc] = True
    while dq:
        c, r = dq.popleft()
        for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nc, nr = c + dc, r + dr
            if 0 <= nc < cols and 0 <= nr < rows and grid[nr][nc] and not seen[nr][nc]:
                seen[nr][nc] = True
                dq.append((nc, nr))
    return seen


def main():
    grid, cols, rows = build_grid()
    seen = reachable(grid, cols, rows, SPAWN)
    report = {}
    ok = True
    for name, (x, y) in HOTSPOTS.items():
        c, r = x // CELL, y // CELL
        good = grid[r][c] and seen[r][c]
        report[name] = good
        ok = ok and good
    walk_cells = sum(1 for r in range(rows) for c in range(cols) if grid[r][c])
    reach_cells = sum(1 for r in range(rows) for c in range(cols) if seen[r][c])
    print("spawn ok:", grid[SPAWN[1] // CELL][SPAWN[0] // CELL])
    print("hotspot terjangkau:", report)
    print(f"sel bisa dilewati {walk_cells}, terjangkau dari spawn {reach_cells}")

    data = {
        "mapSize": [MAP_W, MAP_H],
        "footRadius": FOOT_RADIUS,
        "spawn": list(SPAWN),
        "blockers": [list(s) for s in BLOCKERS],
        "stand": {k: list(v) for k, v in HOTSPOTS.items()},
    }
    with open(os.path.join(OUTDIR, "map-collision.json"), "w", encoding="utf-8") as fh:
        json.dump(data, fh, separators=(",", ":"))

    # overlay uji
    base = Image.open(SRC).convert("RGBA")
    ov = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for s in BLOCKERS:
        if s[0] == "rect":
            d.rectangle(s[1:], fill=(230, 40, 40, 90), outline=(230, 40, 40, 220), width=2)
        else:
            _, cx, cy, rx, ry = s
            d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(230, 40, 40, 90), outline=(230, 40, 40, 220), width=2)
    # area terjangkau setelah digembungkan: hijau tipis
    for r in range(rows):
        for c in range(cols):
            if seen[r][c]:
                d.rectangle((c * CELL, r * CELL, c * CELL + CELL - 1, r * CELL + CELL - 1), fill=(40, 200, 80, 38))
    for name, (x, y) in HOTSPOTS.items():
        col = (255, 255, 255, 255) if report[name] else (255, 0, 255, 255)
        d.ellipse((x - 12, y - 12, x + 12, y + 12), fill=(20, 120, 255, 230), outline=col, width=3)
    d.ellipse((SPAWN[0] - 12, SPAWN[1] - 12, SPAWN[0] + 12, SPAWN[1] + 12), fill=(255, 220, 0, 230), outline=(0, 0, 0, 255), width=3)
    base.alpha_composite(ov)
    base.convert("RGB").save(os.path.join(OUTDIR, "source", "map-collision-debug.png"))
    sys.exit(0 if ok else 1)


main()
