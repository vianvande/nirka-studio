# Teduh · Nirka Studio — prototipe

Undangan pernikahan **Islami modern** (N° 08) dengan konsep **Langit Sehari**: satu langit yang menyambung dari Subuh sampai sepertiga malam. Tamu cukup menggulir; tidak ada perpindahan halaman dan tidak ada geser horizontal. Setiap waktu melukis latarnya sendiri, dimulai dari warna akhir waktu sebelumnya. Rincian di `../docs/teduh-design.md`, moodboard `../docs/teduh-moodboard.html`, wireframe `../docs/teduh-wireframe.html`.

Status 17 Desember 2026: **prototipe v1.1** (revisi Duha D1 + S1, Zuhur Z2, Asar A1; opsi di `../docs/teduh-revisi.html`, `-revisi-2.html`, `-revisi-3.html`). Sudah terhubung (17 Desember 2026): kartu N° 08 di homepage, pilihan pertama di order (`?design=teduh`), template `Teduh` di admin (preview, kelengkapan pola Laras, zona waktu), paket Netlify (termasuk `studio.html`), dan `contracts.test.mjs`.

Jalankan static HTTP server dari root repo lalu buka `/invitation-teduh/index.html`.

- Demo tanpa foto: `/invitation-teduh/index.html`
- Demo dengan foto: `?demo=photos`
- Nama tamu: `?to=<nama>`
- Langsung terbuka tanpa pembuka (untuk preview admin): `?open=1`
- Pesanan: `?id=<orderId>`, preview lokal `&preview=local` (sama seperti Rilisan/Jejak)

## Isi

- **Subuh**: basmalah tergambar, nama panggilan muncul huruf demi huruf, cakrawala dengan matahari, nama tamu, "Buka undangan" (matahari naik, musik mulai bila ada) atau "Lewati animasi".
- **Duha**: salam besar dua tingkat, Ar-Rum 21 di **lembar ayat (S1)** berbingkai ganda dengan bintang di sudut dan penanda ayat ٢١ (baris muncul bergantian), kutipan pasangan sebagai catatan tengah, mempelai dengan desain **D1 kisi mashrabiya**: dua jendela lengkung sama besar (86%), bingkai ganda, bayangan kisi bintang delapan yang bergeser pelan + berkas cahaya, "&" di antara garis. Tanpa dua foto → inisial di kedua jendela.
- **Zuhur**: tanggal besar (atau tanggal per acara bila akad/resepsi beda hari), **papan jadwal (Z2)** hijau tua dengan jam mulai besar bercahaya, "Buka peta akad" / "Buka peta resepsi", dan satu "Simpan ke kalender" (.ics berisi semua acara, jam selesai dibaca dari rentang jam).
- **Asar**: desain **A1 bayangan memanjang**: tiap babak punya busur kecil (matahari bergeser pagi → sore), tahun besar dengan bayangan yang tumbuh makin panjang, foto babak lebar berbayang sore (opsional). Galeri kolase sore (tinggi · kecil · kecil · lebar) dengan lightbox (geser kiri/kanan hanya di dalam lightbox). Waktu ini hilang bila kisah dan galeri kosong.
- **Magrib**: matahari turun mengikuti gulir, hitung mundur di bawah horizon, form konfirmasi (nama, hadir/belum bisa, jumlah tamu 1–5, doa opsional). Mode live mengirim ke tabel `ucapan`; demo/preview tidak.
- **Isya**: ucapan menjadi bintang (ketuk untuk membaca) + daftar 3 terbaru dan "Tampilkan semua ucapan (n)"; doa baru dari form langsung muncul sebagai bintang. Tanda kasih: "Salin nomor rekening" / "Salin nomor" (dompet) / "Salin alamat".
- **Malam**: bulan sabit, doa pengantin, salam penutup, "Kembali ke Subuh".
- **Nirka Studio**: halaman terpisah `studio.html` (katalog N° 01–08, "Buat undanganmu" → `../order.html?design=teduh`, "Lihat desain lain", "← Kembali ke undangan"). Undangan berakhir di Malam dengan tautan kecil "Undangan ini dibuat oleh Nirka Studio →" ke halaman itu.
- **Navigasi**: kapsul busur di bawah layar (matahari/bulan bergerak sesuai gulir) → lembar bawah dengan busur besar + daftar waktu. Desktop ≥1024px: pola Laras, panel kiri tetap (nama, busur besar, daftar waktu, musik) yang langitnya ikut berganti, kolom kanan `clamp(420px, 34vw, 520px)`.
- Musik opsional (`music`), dijeda pada `pagehide`, tab tersembunyi, dan `nirka-preview-pause`. `prefers-reduced-motion` mematikan gerak.

## Beda dari wireframe

- RSVP dan doa disatukan dalam satu form di Magrib (satu baris `ucapan` per tamu, tidak dobel hitung). Isya hanya menampilkan bintang dan daftar ucapan.

## Belum

Integrasi (kartu homepage N° 08, `order.html?design=teduh`, template admin, paket Netlify), `contracts.test.mjs`, preview draf admin, musik demo. Mode live belum diuji dengan pesanan sungguhan.

Berkas: `index.html`, `style.css`, `teduh.mjs` (render + interaksi), `data-service.mjs` (salinan dari Rilisan), `data.json`, `data-photos.json`.
