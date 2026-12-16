# Metadata publik Nirka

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
