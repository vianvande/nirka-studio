# Romantic Doodle · Nirka Studio

Undangan pernikahan N° 02 (dulu **Special 05**) yang dibaca seperti **mengisi album stiker**. Dibangun ulang pada 18 Desember 2026 dengan konsep **Lembar Stiker**. Vibe lamanya tetap: mint pucat, rose, angsa berpasangan, pita, hati, tulisan tangan. Eksekusinya baru: ornamen berupa stiker SVG die-cut, tata letak lebih lega, dan setiap bagian yang dibaca menempelkan satu stiker ke album. Brief: `../docs/romantic-doodle-design.md` · moodboard `../docs/romantic-doodle-moodboard.html` · wireframe `../docs/romantic-doodle-wireframe.html`.

Jalankan static HTTP server dari root repo, lalu buka `/invitation-romantic/index.html`.

- Demo tanpa foto: tanpa `id`, memakai `data.json` contoh. RSVP hanya tampil di tab itu, tidak dikirim.
- Demo dengan foto: `?demo=photos` (`data-photos.json`, foto contoh di `assets/demo/`). Banner demo punya tautan untuk berpindah versi.
- Nama tamu: `?to=<nama>` (label "Untuk" di sampul, panel kiri desktop, isian RSVP).
- Lewati sampul: `?open=1`.
- Pesanan: `?id=<orderId>`. Data dan ucapan diambil dari Supabase dengan ID yang persis sama. Bila ID tidak ada, yang tampil pesan "Undangan tidak ditemukan" dan tombol coba lagi, tidak pernah data contoh.
- Pratinjau admin di browser: `?id=<orderId>&preview=local` (dari `ns_pesanan` di localStorage). Preview draf admin memakai `NirkaDraftPreview` dan tidak mengirim RSVP.
- Generator tautan tamu WhatsApp: `generator.html`. Halaman studio: `studio.html`.

Nama template di admin tetap `Special 05 (Romantic Doodle)`, jadi pesanan lama, `?design=romantic`, dan invoice tidak berubah. Folder pindah dari `invitation-special-05/` ke `invitation-romantic/` (18 Desember 2026). `invitation-special-05/index.html` sekarang hanya mengalihkan ke folder baru dengan query dan hash tetap, jadi tautan tamu lama masih jalan.

## Susunan

0. **Sampul (surat cinta)**: latar mint ke blush berbintik putih, "Ada surat cinta untukmu", nama, lalu amplop pink yang disegel stiker hati berdetak. Di dalam amplop ada surat berisi "The wedding of", nama, tanggal, dan foto bulat kecil kalau ada `cover`. Label "Untuk {tamu}" menempel di bawah amplop. "Buka suratnya ♡": segel terkelupas, tutup amplop terbuka, surat naik, lalu sampul memudar. "Lewati" muncul selama animasi.
1. **Halaman awal + sapaan** (amplop hati): satu layar penuh setelah sampul dibuka. Dengan `cover`: foto pasangan sebagai stiker die-cut miring dengan selotip dan stiker hati/pita/bintang yang melayang. Tanpa foto: kartu stiker bundar berisi angsa dengan hati yang terbang naik. Lalu nama, tanggal sebagai tiga stiker bulat, dan "Mulai isi album ↓". Di bawahnya salam "Hai, {nama tamu}!" dan tanda tangan pasangan. Di desktop, foto `cover` juga menggantikan stiker angsa besar di panel kiri.
2. **Kutipan** (pita): kutipan tulisan tangan; di atas 180 karakter berganti ke teks biasa agar tetap terbaca.
3. **Pasangan** (angsa): dua stiker foto die-cut bertumpuk, stiker hati, nama, orang tua, Instagram. Foto kosong menjadi monogram inisial.
4. **Hitung mundur** (jam weker): empat stiker bulat; stiker menit ditempel ulang tiap menit. Butuh jam dengan WIB/WITA/WIT.
5. **Acara** (pin peta): kalender doodle dengan tanggal dilingkari (dua kalender bila beda bulan), kartu akad/resepsi, **Buka peta** (bila ada tautan), **+ Kalender** (.ics).
6. **Cerita** (bintang): jalur pensil berkelok, tiap babak satu stiker bulat (foto cerita bila ada).
7. **Galeri** (kamera): stiker foto dua kolom miring bergantian, 6 pertama lalu "Lihat semua", lightbox dengan panah dan Esc. Demo tanpa foto menampilkan tempat foto.
8. **Hadiah** (kado): label rekening dengan sudut terlipat dan tombol **Salin** (hasil nyata: "Tersalin ✓" atau "Salin manual"), alamat kado.
9. **RSVP + ucapan** (hati): pilih stiker balasan Hadir / Belum bisa, stiker angka jumlah tamu, nama, ucapan, **Tempel balasan**. Ucapan tamu sebagai gelembung bicara, 6 pertama lalu "Muat ucapan lainnya".
10. **Penutup**: album penuh, semua stiker berkumpul jadi kolase di sekeliling angsa; "Terima kasih", "Putar ulang", tautan ke `studio.html`.

**Latar dan gerak (ringan saat di-scroll):** kartu dan foto memakai `box-shadow`, bukan `filter`; latar tidak memakai blur; animasi tak henti hanya pada segel amplop, angsa di halaman awal, hati terbang, panah scroll, dan slot yang sedang dibaca. setiap halaman punya kertasnya sendiri (bergaris, kotak, bintik, atau berbintik) dengan tepi bergerigi yang menumpuk halaman sebelumnya, selotip pada kartu, dan dua sampai tiga stiker kecil yang melayang di pojok. Isi halaman muncul berurutan, slot kosong berputar pelan, kartu dan foto "menempel" saat terlihat, ucapan masuk dari kiri dan kanan.

Bagian tanpa data (kutipan, hitung mundur, acara, cerita, galeri, hadiah) hilang dari halaman, lembar stiker, dan album; nomor "Stiker x / n" dihitung ulang. Stiker yang terlewat karena tamu melompat ikut ditempel saat penutup terlihat.

**Ponsel:** tombol mengambang "x / n" (tumpukan dua stiker terakhir) membuka *lembar stiker* sebagai dialog bawah; ketuk stiker untuk melompat. Tombol musik di sebelahnya. Keduanya menyingkir saat keyboard formulir terbuka.
**Desktop (≥ 1024 px):** pola Laras. Panel kiri berisi nama, tanggal, tamu, dan album stiker yang terisi selama membaca (klik untuk melompat); undangan di kolom kanan `clamp(420px, 34vw, 520px)`. Sebelum dibuka, sampul memenuhi layar.

`prefers-reduced-motion`: tanpa kelupas, tempel, dan garis tergambar; stiker langsung tampil di slotnya.

## Aset

- Set stiker (12): angsa, amplop, pita, jam, pin, bintang, kamera, kado, hati, hati bernot, bunga, kupu-kupu. Di `index.html` sebagai sprite SVG inline (warna lewat custom property; lapisan `.cut` menggambar pinggiran putih). Versi berkas tunggal ada di `assets/stickers/*.svg` untuk kartu homepage, order, dan `studio.html`.
- `assets/illustrations/` (PNG dan SVG lama) tidak dipakai undangan lagi; masih dipakai hero homepage dan `assets-preview.html`.
- Musik: URL HTTP(S) atau data audio dari admin; demo memakai melodi sine buatan kode.

## Verifikasi

```sh
node --test invitation-romantic/data-service.test.mjs invitation-romantic/contracts.test.mjs
node --check invitation-romantic/script.js
```

Skema Supabase, RLS, dan penyimpanan end-to-end di produksi belum diverifikasi dari template ini; uji dengan pesanan uji sebelum dipublikasikan.
