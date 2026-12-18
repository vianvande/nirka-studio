# Romantic Doodle v2 — Lembar Stiker · Design Brief

Status: dibangun 18 Desember 2026 di `invitation-special-05/`, lalu foldernya dipindah ke `invitation-romantic/` (folder lama hanya mengalihkan). Brief, moodboard, dan wireframe v1 dibuat di hari yang sama. Arah dipilih user: konsep **A. Lembar Stiker**, dengan syarat **vibe tetap sama** seperti Romantic Doodle sekarang. Yang dibuat lebih modern hanya cara eksekusinya. Moodboard dan wireframe berupa HTML lokal (Figma sedang tidak dipakai): `docs/romantic-doodle-moodboard.html` dan `docs/romantic-doodle-wireframe.html`. Brief lama tetap di `docs/special-05-design.md` sebagai referensi kontrak data dan kondisi UI.

Romantic Doodle (N° 02) tetap undangan yang **manis, hangat, dan romantis seperti scrapbook pasangan**: mint pucat, rose, angsa berpasangan, pita, hati, bunga, dan tulisan tangan. Bedanya, undangan sekarang dibaca seperti **mengisi album stiker**. Setiap bagian yang dibaca menempelkan satu stiker ke album. Di akhir, album penuh dan menjadi kolase kenangan pasangan.

## 1. Yang tetap, yang berubah

| Tetap (vibe) | Berubah (eksekusi) |
| --- | --- |
| Palet mint pucat, rose, hijau daun, kuning matahari | Ditata ulang jadi token yang lebih sedikit dan kontrasnya dicek |
| Angsa berpasangan, pita, hati, bunga, bintang | Digambar ulang sebagai SVG bergaris bersih dengan pinggiran stiker putih, bukan PNG krayon |
| Judul tulisan tangan, nada "a little love story" | Tulisan tangan hanya untuk nama dan judul pendek; teks lain sans yang rapi |
| Rasa scrapbook personal | Ornamen lebih sedikit, ruang lebih lega, setiap stiker punya tempat yang disengaja |
| Pembuka singkat bergerak | Pembuka "kelupas stiker" 2–3 detik, bisa dilewati |
| Desktop panel kiri + kolom kanan | Panel kiri berisi album stiker yang terisi selama membaca |

## 2. Ciri khas dan pembeda

Sesuai keputusan 17 Desember 2026: setiap template punya kerangka, komponen, dan navigasi sendiri. Kontrak data tetap sama, dan desktop tetap memakai pola Laras.

| | Jejak | Laras / Kala | Rilisan | Warta | Teduh | **Romantic Doodle v2** |
| --- | --- | --- | --- | --- | --- | --- |
| Kerangka | Paspor dibalik per halaman | Satu scroll, bagian terpisah | Side A → balik → Side B | Rubrik koran bernomor | Satu langit Subuh → Isya | **Album stiker: tiap bagian punya slot kosong yang terisi stiker saat dibaca** |
| Pembuka | Paspor dibuka | Bidang membuka | Piringan keluar sampul | Sampul koran terlipat | Fajar terbit | **Lembar stiker: stiker angsa-hati dikelupas lalu terbang ke album** |
| Navigasi | Daftar halaman paspor | Navigasi ringkas | Tracklist | Running header + daftar isi | Busur langit | **Lembar stiker koleksi: "4/9 stiker", yang belum dibaca masih garis putus** |
| Foto pasangan | Foto paspor | Kartu | Halftone miring | Tanpa foto | Jendela lengkung | **Stiker foto die-cut: potongan organik berpinggir putih** |
| Acara | Boarding pass | Kartu | Tiket gig | Tabel agenda | Kartu di siang hari | **Kalender doodle: tanggal dilingkari stiker hati, pin peta** |
| Hitung mundur | Split-flap | Kartu | "Side B mulai…" | Pita berita | Matahari turun | **Empat stiker bulat angka yang berganti dengan efek tempel** |
| Cerita | Cap visa | Daftar | Liner notes | Kronik | Jam istiwa' | **Jalur pensil berkelok, tiap babak satu stiker bulat** |
| Hadiah | Kartu | Kartu | J-card | Iklan baris | Kartu | **Stiker kado: "kelupas untuk salin" nomor rekening** |
| RSVP | Kartu kedatangan | Form | Tiket sobek | Kupon gunting | Form senja | **Pilih stiker balasan: "Hadir ♡" / "Belum bisa", stiker angka jumlah tamu** |
| Ucapan | Kartu pos | Daftar kartu | Guestlist | Surat pembaca | Bintang | **Gelembung bicara doodle yang ditempel bergantian kiri-kanan** |
| Penutup | Halaman akhir | Penutup | Encore | Kolofon | Sepertiga malam | **Album penuh: semua stiker membentuk kolase di sekeliling nama** |
| Desktop kiri | Paspor | Foto/teks | Turntable | Masthead + daftar isi | Busur langit | **Album stiker besar yang terisi seiring scroll** |

Pembeda utama: hanya Romantic Doodle yang punya **progres yang terlihat dan terasa sebagai hadiah**. Tamu "mengumpulkan" stiker kisah pasangan, dan album yang penuh menjadi penutupnya.

## 3. Alur dan susunan

Alur: **lembar stiker (sampul) → kelupas → album → 9 halaman bertempel stiker → album penuh**.

| # | Bagian | Stiker | Isi dan komponen | Data |
| --- | --- | --- | --- | --- |
| 0 | Sampul | Angsa + hati (besar) | Kertas stiker dengan potongan die-cut. "The wedding of", nama, tanggal, nama tamu di stiker label kecil, tombol **"Kelupas & buka"**. Sudut stiker utama sedikit terangkat sebagai petunjuk | `pria`, `wanita`, tanggal, `?to=` |
| 1 | Sapaan | Amplop hati | Salam pembuka, nama, tanggal hari | `akadTgl`/`resepsiTgl` |
| 2 | Kutipan | Pita | Kutipan di tengah, pita sebagai pembatas | `quote`, `quoteRef` |
| 3 | Pasangan | Angsa berpasangan | Dua stiker foto die-cut bertumpuk sedikit miring, nama, orang tua, Instagram | `priaPhoto`, `wanitaPhoto`, orang tua, `priaIg`, `wanitaIg` |
| 4 | Hitung mundur | Jam weker | Empat stiker bulat (hari/jam/menit/detik) | waktu acara + zona waktu |
| 5 | Acara | Pin peta | Kalender doodle satu bulan, tanggal dilingkari stiker hati; kartu akad dan resepsi, **"Buka peta"**, **"Simpan ke kalender"** | `akad*`, `resepsi*` |
| 6 | Cerita | Bintang | Jalur pensil berkelok, tiap babak satu stiker bulat (foto/ikon) + teks | `stories[]` |
| 7 | Galeri | Kamera | Stiker foto die-cut dua kolom dengan rotasi kecil bergantian; ketuk untuk lightbox | `gallery` |
| 8 | Hadiah | Kado | Stiker label rekening "kelupas untuk salin"; alamat kado | `giftAcc`, `giftBank`, `giftName`, `giftAddress` |
| 9 | RSVP + ucapan | Hati kecil | Pilih stiker balasan, stiker angka jumlah tamu, nama, ucapan, tombol **"Tempel balasan"**. Ucapan tamu sebagai gelembung bicara | tabel `ucapan` |
| 10 | Penutup | — | Album penuh: kolase semua stiker, "Terima kasih", nama, "Putar ulang", kredit Nirka Studio | — |

Bagian tanpa data (kutipan, cerita, galeri, hadiah, salah satu acara) hilang dari halaman **dan** dari lembar stiker; total stiker menyesuaikan ("6/6"), sehingga album tetap bisa penuh.

## 4. Navigasi

- **Ponsel:** tombol mengambang kecil di bawah, berbentuk tumpukan stiker dengan hitungan "4/9". Ketuk untuk membuka *bottom sheet* lembar stiker: stiker terkumpul berwarna penuh, yang belum masih garis putus. Ketuk stiker untuk melompat ke bagiannya. Tombol musik berupa stiker hati bernot musik di sebelahnya.
- **Desktop (≥ 1024 px):** pola Laras, panel kiri tetap + kolom kanan `clamp(420px, 34vw, 520px)`. Panel kiri berisi album stiker besar: nama, tanggal, nama tamu, dan slot stiker. Stiker menempel di album saat bagiannya terbaca, dan slot bisa diklik untuk melompat. Sebelum dibuka, sampul lembar stiker memenuhi layar.
- Satu-satunya gerak utama tetap scroll vertikal. Tidak ada geser horizontal.

## 5. Palet

Palet lama dipertahankan dan dirapikan.

| Token | Hex | Pakai |
| --- | --- | --- |
| `--paper` | `#F1FAF7` | Latar album (mint pucat) |
| `--backing` | `#F8F3EA` | Kertas stiker / sampul, kartu |
| `--sticker` | `#FFFFFF` | Pinggiran die-cut stiker |
| `--rose` | `#A33F67` | Nama, judul, garis doodle, tombol utama |
| `--rose-soft` | `#EAC2D1` | Isian stiker hati, pita |
| `--mint` | `#BFE3D6` | Isian stiker, slot kosong |
| `--leaf` | `#78956C` | Daun, aksen botani |
| `--sun` | `#E6C855` | Bintang, pusat bunga |
| `--ink` | `#43363D` | Teks isi |
| `--muted` | `#6E6168` | Teks sekunder (cek ≥ 4.5:1 di `--paper`) |
| `--slot` | `#C9D9D3` | Garis putus slot kosong |

Bayangan stiker: `0 2px 0 rgba(67,54,61,.12), 0 6px 14px rgba(67,54,61,.08)`, cukup tipis supaya stiker terasa menempel, bukan melayang.

## 6. Tipografi

- **Nama dan judul pendek:** Caveat 600 (tetap, supaya vibe tulisan tangan sama). Nama sampul 52–68 px, judul bagian 34–40 px.
- **Teks, label, formulir:** Nunito Sans 400/700/800. Label kecil 12–13 px uppercase dengan letter-spacing .14em (minimal 12 px, lebih besar dari label 8–9 px sekarang).
- Cormorant Garamond dihapus. Dua keluarga font saja.
- Isi 16–17 px, tinggi baris 1.65. Data rekening dan formulir tidak pakai tulisan tangan.

## 7. Aset

Semua ornamen digambar ulang sebagai **satu set SVG** dengan gaya sama: garis rose 2.5 px yang sedikit tidak rata (seperti spidol halus), isian flat pastel, dan pinggiran stiker putih 6 px. Set awal (12): angsa berpasangan, hati, pita, bintang, amplop hati, jam weker, pin peta, kamera, kado, bunga, kupu-kupu, not musik. PNG lama (`swan-pair-v1.png`, `floral-sprig-v1.png`) tidak dipakai lagi di template, tetapi tetap dipakai kartu homepage sampai kartu itu juga diperbarui.

Foto pasangan dan galeri dipotong dengan `clip-path`/mask bentuk organik (lima bentuk) lalu diberi pinggiran putih dengan `drop-shadow` berlapis. Foto kosong menjadi stiker monogram inisial.

## 8. Gerak

- **Buka surat (pembuka, revisi 18 Des 2026):** segel stiker hati terkelupas, tutup amplop berputar terbuka, surat naik, sampul memudar. Menggantikan sampul lembar stiker yang lama. 2–3 detik, tombol "Lewati".
- **Tempel (setiap bagian):** saat bagian masuk layar ±40%, stiker turun ke slot: scale 1.12 → 1, rotasi mengendap ke sudut acaknya, bayangan memendek. 350–450 ms, satu kali.
- **Garis doodle:** pembatas dan jalur cerita tergambar dengan `stroke-dashoffset` saat terlihat.
- Isi bagian: reveal ringan opacity + translasi 12 px.
- `prefers-reduced-motion`: tanpa kelupas dan tempel; stiker langsung tampil di slotnya, garis langsung utuh.

## 9. Integrasi (tahap build)

- Kontrak data, `data-service.mjs` (demo / `?id=` / `preview=local`, RSVP, parser rekening, zona waktu), dan tesnya dipertahankan.
- Nama tetap **Romantic Doodle** kecuali user memilih nama baru. Folder sekarang `invitation-romantic/`; `invitation-special-05/` mengalihkan ke sana sehingga admin, order (`?design=romantic`), invoice, dan tautan lama tidak berubah. Bila diganti, ikuti pola Warta: folder baru, folder lama hanya mengalihkan dengan query dan hash.
- Tambahkan `studio.html`, `generator.html`, dan `contracts.test.mjs` seperti template lain; perbarui README, kartu homepage/order (memakai stiker SVG baru), dan katalog di template lain.

## 10. Kriteria selesai

- [ ] Vibe sama: palet, motif angsa/pita/hati, dan tulisan tangan tetap terasa Romantic Doodle.
- [ ] Album terisi sesuai bagian yang dibaca; bagian kosong tidak membuat slot yang tidak bisa terisi.
- [ ] Lembar stiker (ponsel) dan album (desktop) bisa dipakai untuk melompat, dengan keyboard juga.
- [ ] Pembuka bisa dilewati, reduced motion menampilkan semua stiker langsung.
- [ ] Tidak ada overflow horizontal di 360, 390, 768, 1024, 1440 px.
- [ ] RSVP, salin rekening, peta, kalender, lightbox, dan musik bekerja sesuai keadaan sebenarnya.
- [ ] Pesanan yang tidak ditemukan tidak berubah jadi data contoh.
- [ ] Tes `data-service` lama dan tes admin tetap lolos.
