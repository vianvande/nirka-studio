# Jejak · Nirka Studio

Undangan bertema jurnal perjalanan: sampul paspor, peta rute kisah, boarding pass acara, dan kartu pos ucapan. Setelah sampul dibuka, undangan dibaca seperti buku paspor: tiap bagian adalah satu halaman yang dibalik (geser, tombol ‹ ›, sudut halaman, panah keyboard, atau daftar halaman di tengah bawah). Halaman tanpa isi (galeri, hadiah) dilewati otomatis. Setiap halaman punya komposisi dokumennya sendiri (visa, data paspor, cap imigrasi, papan keberangkatan, scrapbook, kartu kedatangan, label bagasi, kartu pos, langit senja, sampul belakang). Di halaman terakhir tamu bisa menutup paspor, lalu tampil paspor tertutup di meja dengan tombol "Buka lagi". Rinciannya di brief desain. Jalankan static HTTP server dari root repo lalu buka `/invitation-jejak/index.html`.

- Demo tanpa foto: `/invitation-jejak/index.html`
- Demo dengan foto: `/invitation-jejak/index.html?demo=photos` (foto contoh yang sama dengan Laras/Kala)
- Nama tamu: `?to=<nama>`. Pesanan: `?id=<orderId>`, preview lokal `&preview=local`, preview draf admin lewat `window.NirkaDraftPreview` (pola sama dengan Laras; RSVP tidak dikirim di preview).

Berkas: `index.html` (struktur), `style.css` (token sama dengan variabel Figma), `script.js` (sampul, musik, navigasi bawah), `content.mjs` (render data, animasi masuk, peta rute, split-flap, RSVP, ucapan), `data-service.mjs` (salinan dari Laras).

Desain: `../docs/jejak-design.md`, moodboard `../docs/jejak-moodboard.html`, wireframe `../docs/jejak-wireframe.html`, Figma https://www.figma.com/design/NH7en3zllhJQOF7B4vhnn5.

Catatan: RSVP dan doa memakai satu formulir (tabel `ucapan` yang sama dengan Laras), berbeda dari wireframe yang memisahkan formulir ucapan. Belum terhubung ke `order.html`, admin, dan galeri homepage.

Integrasi: template admin `Jejak` (folder `invitation-jejak`, aturan data sama dengan Laras: foto opsional, jam wajib berzona waktu seperti `08:00 WIB`), pilihan `jejak` di `order.html` (`order.html?design=jejak`), kartu N° 06 di galeri beranda, dan paket Netlify preview. Tes kontrak: `node --test invitation-jejak/contracts.test.mjs`.
