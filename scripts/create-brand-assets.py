"""Buat aset brand "Matahari Nirka": favicon PNG/ICO, apple-touch-icon, dan social preview.

Sumber:
- assets/brand/favicon.svg            → favicon-16/32.png, favicon.ico, apple-touch-icon.png
- scripts/brand/social-preview.html   → assets/brand/social-preview.png (1200×630)

Butuh Google Chrome atau Microsoft Edge (headless), Pillow, dan koneksi internet
untuk Google Fonts. Jalankan dari mana saja: python scripts/create-brand-assets.py
"""
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / 'assets' / 'brand'
BROWSERS = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'google-chrome', 'chromium', 'chromium-browser',
]


def find_browser():
    for candidate in BROWSERS:
        if Path(candidate).is_file() or shutil.which(candidate):
            return candidate
    raise SystemExit('Chrome/Edge tidak ditemukan. Pasang salah satunya untuk merender aset brand.')


def screenshot(browser, url, out, width, height):
    subprocess.run([browser, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                    '--force-device-scale-factor=1', '--default-background-color=00000000', '--virtual-time-budget=8000', f'--window-size={width},{height}',
                    f'--screenshot={out}', url], check=True, capture_output=True)


def main():
    browser = find_browser()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        # Favicon besar dari SVG, lalu diperkecil agar tajam.
        page = tmp / 'icon.html'
        page.write_text('<!doctype html><style>html,body{margin:0;background:transparent}img{display:block;width:512px;height:512px}</style>'
                        f'<img src="{(BRAND / "favicon.svg").as_uri()}">', encoding='utf-8')
        big = tmp / 'icon.png'
        screenshot(browser, page.as_uri(), big, 512, 512)
        icon = Image.open(big).convert('RGBA').crop((0, 0, 512, 512))
        # Apple menaruh ikon di latar sendiri: pakai kotak krem penuh tanpa sudut transparan.
        apple = Image.new('RGBA', icon.size, '#fff8ec')
        apple.alpha_composite(icon)
        apple.convert('RGB').resize((180, 180), Image.Resampling.LANCZOS).save(BRAND / 'apple-touch-icon.png', optimize=True)
        for size in (16, 32):
            icon.resize((size, size), Image.Resampling.LANCZOS).save(BRAND / f'favicon-{size}.png', optimize=True)
        icon.save(BRAND / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

        social = tmp / 'social.png'
        screenshot(browser, (ROOT / 'scripts' / 'brand' / 'social-preview.html').as_uri(), social, 1200, 630)
        Image.open(social).convert('RGB').crop((0, 0, 1200, 630)).save(BRAND / 'social-preview.png', optimize=True)
    print('Aset brand dibuat: favicon PNG/ICO, apple-touch-icon 180×180, social preview 1200×630.')


if __name__ == '__main__':
    main()
