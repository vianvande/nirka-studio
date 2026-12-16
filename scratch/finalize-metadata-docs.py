from pathlib import Path
p=Path('design.md');s=p.read_text(encoding='utf-8-sig').replace('Domain publik belum dikonfirmasi. Image metadata sementara memakai path relatif; canonical, og:url, dan WebSite structured data akan ditulis setelah publicBaseUrl dikonfigurasi. Tidak mengklaim preview WhatsApp sudah tervalidasi secara publik.','Domain publik dikonfirmasi pengguna: https://nirka.id/. Canonical homepage/pemesanan, og:url, URL gambar absolut, dan WebSite structured data sudah ditulis statis. Preview WhatsApp aktual masih perlu diperiksa sesudah deployment.');p.write_text(s,encoding='utf-8')
p=Path('PRD.md');s=p.read_text(encoding='utf-8-sig').replace('Konfigurasi metadata ada di site-metadata.json. Setelah domain publik dikonfirmasi, jalankan `python scripts/configure-site-metadata.py --base-url https://DOMAIN-YANG-DIKONFIRMASI/` dengan base URL yang benar termasuk subfolder jika diperlukan. Script menulis URL gambar absolut, canonical, og:url, dan WebSite JSON-LD homepage. Tidak menjalankan script dengan hostname contoh.','Domain dikonfirmasi pengguna: https://nirka.id/. Konfigurasi site-metadata.json telah diperbarui dan generator dijalankan dengan base URL tersebut. URL gambar absolut, canonical, og:url, dan WebSite JSON-LD homepage sudah ditulis. Jalankan `python scripts/configure-site-metadata.py` setelah mengubah konfigurasi metadata.').replace('Domain masih menunggu pengguna; preview WhatsApp aktual, crawl publik, dan deployment belum diverifikasi.','Canonical dan URL gambar absolut diverifikasi sesuai nirka.id; preview WhatsApp aktual, crawl publik, dan deployment belum diverifikasi.');p.write_text(s,encoding='utf-8')
p=Path('docs/public-metadata.md');p.write_text('''# Metadata publik Nirka

Domain yang dikonfirmasi pengguna: https://nirka.id/.
Aset siap di `assets/brand/`. Metadata statis homepage dan pemesanan dihasilkan dari `site-metadata.json`.

Untuk memperbarui metadata setelah mengedit konfigurasi:

```powershell
python scripts/configure-site-metadata.py
```

Canonical: https://nirka.id/ dan https://nirka.id/order.html.
Gambar berbagi: https://nirka.id/assets/brand/social-preview.png (1200×630px).
Script juga menulis og:url, Twitter card, dan WebSite JSON-LD homepage. Hindari mengubah blok metadata hasil generator secara manual.

Validasi lokal memastikan satu title/canonical per halaman dan URL absolut sesuai domain. Sesudah deploy, pastikan gambar publik mengembalikan PNG tanpa login serta periksa preview WhatsApp. Platform berbagi dapat menyimpan cache. Publikasi dan preview platform belum diverifikasi.
''',encoding='utf-8')
