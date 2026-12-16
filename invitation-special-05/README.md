# Special 05 — Romantic Doodle

Template HTML/CSS/JavaScript dengan opening 5,6 detik, profil pasangan, countdown, acara, cerita, galeri/lightbox, hadiah, RSVP, ucapan, dan penutup.

## Preview

Jalankan HTTP server dari root project lalu buka `/invitation-special-05/`.

- Tanpa `id`: memakai `data.json` contoh. RSVP hanya ditampilkan dalam memori tab, tidak dikirim ke database.
- `?id=NS-xxx&to=Nama%20Tamu`: mengambil pesanan dengan ID tepat dari Supabase. RSVP disimpan ke tabel `ucapan`.
- `?id=NS-xxx&preview=local`: mengambil ID tepat dari `ns_pesanan` di browser yang sama. RSVP tidak dikirim. Dapat dibuka dari tombol preview lokal di editor Special 05 setelah menyimpan perubahan.

Nama, foto, orang tua, acara, kutipan, galeri, cerita, rekening, dan musik mengikuti field editor yang sudah ada. Akad ditampilkan sebagai “Akad Nikah”. Countdown membutuhkan jam dengan WIB/WITA/WIT agar tidak menebak zona waktu. Konten opsional kosong disembunyikan; foto kosong menjadi monogram.

Admin menambahkan pilihan `Special 05 (Romantic Doodle)`, pemetaan folder, statistik template, serta preview lokal. Link tamu tetap melalui generator bawaan admin. Template Special 03/04 tidak diubah oleh implementasi ini.

## Audio dan aset

Jika `music` berisi URL HTTP(S), audio diputar setelah tamu membuka undangan. Demo tanpa URL memakai melodi sine sederhana buatan kode. Undangan live tanpa musik menyembunyikan kontrol audio. Audio berhenti saat tab tidak aktif.

PNG master dipertahankan. Foto demo sengaja berupa monogram dan kartu ilustrasi karena belum tersedia foto pasangan. Font Google Fonts memiliki fallback lokal. Rincian aset dan prompt tersedia di `assets/illustrations/README.md`.

## Verifikasi

```sh
node --test invitation-special-05/data-service.test.mjs
node --check invitation-special-05/script.js
node --check invitation-special-05/content.mjs
```

Tes memakai mock jaringan untuk data hilang, kegagalan cloud, RSVP gagal, pemisahan demo/local/live, parser rekening, zona waktu, URL aman, dan regresi mapping admin. Tidak membuat pesanan atau ucapan produksi.

Integrasi Supabase mengikuti URL/publishable key dan field yang telah dipakai template sebelumnya. Skema database, izin RLS, dan penyimpanan end-to-end pada deployment produksi belum diverifikasi. Perlu uji dengan pesanan uji yang ditetapkan sebelum dipublikasikan. Konfigurasi hosting di `nirka/` belum diubah karena direktori deployment aktif belum ditentukan.
