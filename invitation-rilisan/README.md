# Rilisan · Nirka Studio — prototipe

Undangan bertema release party piringan hitam dengan gaya poster gig skena yang retro. Dibaca seperti memutar piringan: **Side A** yang tenang (kertas gading), momen **balik piringan**, lalu **Side B** yang meriah (kertas biru, kolase). Navigasi berupa **tracklist** di turntable mini (mobile) atau di panel kiri (desktop ≥1024px, pola Laras: panel kiri tetap + kolom undangan kanan). Rincian di `../docs/rilisan-design.md`, moodboard `../docs/rilisan-moodboard.html`, wireframe `../docs/rilisan-wireframe.html`.

Status 17 Desember 2026: **prototipe** tahap 5 (semua track A1–B6 ada). Belum terhubung ke homepage, order, admin, atau paket Netlify.

Jalankan static HTTP server dari root repo lalu buka `/invitation-rilisan/index.html`.

- Demo tanpa foto: `/invitation-rilisan/index.html`
- Demo dengan foto: `?demo=photos`
- Nama tamu: `?to=<nama>`
- Langsung ke Side B (untuk preview admin): `?side=b`
- Pesanan: `?id=<orderId>`, preview lokal `&preview=local` (sama seperti Jejak)

## Yang sudah ada (v3.2 · zine skena, per halaman)

Navigasi per track seperti Jejak: satu track satu layar, bar deck di bawah (◀◀ ▶▶, nama track, nomor), geser kiri/kanan, panah keyboard, setlist. Animasi masuk per track; `prefers-reduced-motion` mematikannya.

Bahasa visual v3: judul huruf potongan majalah, cetak riso meleset, bintik toner, isolasi kain, staples, coretan spidol (merah hanya untuk coretan). Rincian di `../docs/rilisan-revisi.html`.

- **Sampul**: flyer fotokopi berstaples; foto jadi sampul album besar dengan nama di potongan kertas, tanggal, stiker nama tamu, tabel info, sobekan kontak. "Keluarkan piringan": plastik tersobek, piringan keluar ke turntable mini (mobile) atau turntable panel kiri (desktop).
- **Side A** (kertas gading): A1 Liner notes (siaran pers dengan pita Dymo + lembar lirik untuk kutipan), A2 Line up (foto promo besar per mempelai, nama dicetak di atasnya), A3 Akad (tiket gig; dihapus jika kosong).
- **Balik piringan**: hitung mundur, tombol balik (piringan berputar 180°, sapuan kertas biru). Scroll biasa dan memilih track B juga membalik.
- **Side B** (kertas biru):
  - B1 Release party: tiket gig resepsi.
  - B2 Diskografi: peti sampul, label DEMO/EP/ALBUM PERDANA otomatis.
  - B3 Booklet: lembar kontak film; ketuk frame untuk cetakan berwarna. Dihapus jika kosong.
  - B4 Guestlist: tiket diisi spidol, "Gue datang / Titip salam", jumlah tamu dilubangi, "Sobek & kirim" → stub tersobek dan cap ON THE LIST. Mode live mengirim ke tabel `ucapan`; demo dan preview tidak.
  - B5 Mixtape tamu: ucapan sebagai lagu di J-card (datang di Side A, titip salam di Side B), 12 per putaran. Mode live mengambil dari Supabase.
  - B6 Lapak: kardus merch dengan kartu "Support band lokal ♥", tiap rekening satu kaset dalam case, tombol "Salin nomor rekening"; alamat kado di amplop pos. Dihapus jika kosong.
- **Tembok poster** di belakang sampul dan panel kiri desktop; **intermission** (rekap Side A/B) di halaman balik piringan; **rundown hari H** di halaman Akad.
- **Encore**: turntable melambat dan jarum kembali, lampu sorot, sampul belakang (kredit, tamu spesial, barcode), tombol putar dari awal.
- **Hidden track · Nirka Studio** (halaman terakhir): piringan label Nirka, katalog label, tombol "Lihat katalog Nirka" (../index.html) dan "Pesan undangan seperti ini" (WhatsApp Nirka).
- **Setlist** (navigasi): kertas spidol berisolasi, nomor track dihitung ulang, track aktif dicoret; tombol musik hanya jika ada `music`.
- Efek fotokopi CSS untuk foto, bintik toner (mati di perangkat lemah), `prefers-reduced-motion`.

## Belum

Integrasi (kartu homepage N° 07, `order.html?design=rilisan`, template admin, paket Netlify); preview draf admin (`window.NirkaDraftPreview`); tes kontrak; musik demo bebas royalti. Mode live (kirim RSVP dan ambil ucapan dari Supabase) belum diuji dengan pesanan sungguhan.

Berkas: `index.html`, `style.css`, `rilisan.mjs` (render + interaksi), `data-service.mjs` (salinan dari Jejak), `data.json`, `data-photos.json`.

## Integrasi

- Template admin: `Rilisan` → folder `invitation-rilisan` (aturan data sama dengan Laras/Jejak; jam wajib berzona WIB/WITA/WIT).
- Pesan: `order.html?design=rilisan`; kartu N° 07 di homepage.
- Tes: `node --test invitation-rilisan/contracts.test.mjs`.
