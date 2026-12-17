# Warta · Nirka Studio

Undangan pernikahan tanpa foto (N° 01) yang dibuat seperti **satu edisi khusus koran** untuk satu hari. Dulu bernama **Editorial Minimal** / **Special 04**. Namanya diganti dan kerangkanya dibangun ulang pada 17 Desember 2026. Vibe lamanya tetap: kertas krem, tinta hitam, aksen taupe, Cormorant Garamond + Plus Jakarta Sans. Wireframe: `../docs/warta-wireframe.html`.

Jalankan static HTTP server dari root repo, lalu buka `/invitation-warta/index.html`.

- Demo: `/invitation-warta/index.html` (data contoh fiktif di `data.json`, tanpa `id`, jadi kupon RSVP tidak dikirim ke mana pun)
- Nama tamu: `?to=<nama>` (tercetak di label alamat langganan pada sampul)
- Lewati sampul: `?open=1`
- Pesanan: `?id=<orderId>`. Data dan ucapan diambil dari Supabase dengan ID yang persis sama. Bila ID tidak ada, yang tampil "Edisi ini tidak ditemukan", tidak pernah data contoh.
- Pratinjau admin di browser: `?id=<orderId>&preview=local` (dari `ns_pesanan` di localStorage)
- Generator tautan tamu WhatsApp: `generator.html`

## Kompatibilitas nama lama

- Admin: template `Warta`. Pesanan lama bernilai `Special 04`, `Special 04 (Editorial Minimal)`, `Special 04 (No Photo)`, dan `Minimalist Modern` tetap dirender oleh folder ini, dengan aturan checklist `editorial` (tanpa foto, kedua acara wajib).
- Order: `?design=warta`; tautan lama `?design=editorial` tetap memilih Warta.
- `../invitation-special-04/index.html` hanya mengalihkan ke folder ini dengan query dan hash yang sama.

## Susunan

Rubrik bernomor otomatis: rubrik yang datanya kosong (cerita, tanda kasih, acara) hilang dari halaman dan daftar isi, lalu nomor dan "Hal." disusun ulang.

0. **Sampul**: masthead "Warta" di antara garis ganda, judul "Kabar Bahagia.", nama tamu di label alamat langganan, tombol "Buka edisi ini". Saat dibuka, sampul terlipat ke atas.
1. **Halaman muka**: nama sebagai judul berita, subjudul "Satu hari, satu cerita.", paragraf pembuka berdateline kota (bagian terakhir setelah koma pada lokasi resepsi/akad), kotak tanggal.
2. **Tajuk**: ayat sebagai pull quote; frasa pertama disorot tipis.
3. **Profil**: inisial besar sebagai drop cap; mempelai wanita dicerminkan rata kanan.
4. **Agenda**: hitung mundur sebagai pita berita berjalan, tabel Hari/Jam/Tempat per acara, tombol peta (hanya bila ada tautan), unduh `.ics`.
5. **Kronik**: cerita bernomor, ditutup "Bersambung di pelaminan".
6. **Tanda kasih**: rekening sebagai iklan baris dengan tombol salin; alamat kado bila diisi.
7. **Kupon balasan**: kupon gunting dengan kotak centang, pengatur jumlah tamu, dan cap "DITERIMA" setelah terkirim.
8. **Surat pembaca**: ucapan dengan tanda tangan nama · kehadiran · waktu; 6 pertama, sisanya lewat "Muat surat lainnya".
9. **Kolofon**: "Terima kasih.", tabel penyelenggara/tanggal terbit/"Dirangkai oleh Nirka Studio" (ke `studio.html`), "Tamat".

Ponsel: running header tipis menempel di atas (rubrik aktif "02 / 09 · Tajuk", tombol musik), ketuk untuk membuka daftar isi.
Desktop (≥ 1024px): pola Laras, yaitu masthead, nama, tamu, dan daftar isi tetap di panel kiri, sedangkan undangan di kolom kanan. Sebelum dibuka, sampul memenuhi layar.

Semua gerak (garis tergambar, teks naik, pita berjalan, lipatan sampul, cap) dimatikan bila `prefers-reduced-motion` aktif.

## Catatan teknis

- Satu skrip klasik (`script.js`) tanpa modul, supaya preview admin bisa menyisipkannya.
- ID section lama (`quote`, `couple`, `event`, `love-story-section`, `gift`, `rsvp`, `wishes`, `closing`) dipertahankan.
- `contracts.test.mjs` menjaga: pemetaan nama lama, redirect folder lama, data demo fiktif tanpa foto, kata "menikah" tidak dipakai di teks, tanpa handler inline, dan ID yang tidak ada tidak jatuh ke data demo.
