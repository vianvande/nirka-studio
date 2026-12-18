# Special 05 — Romantic Doodle

> Diganti oleh `docs/romantic-doodle-design.md` (konsep Lembar Stiker, 18 Desember 2026). Dokumen ini tetap sebagai referensi kontrak data dan kondisi UI.

Panduan desain template undangan baru Nirka Studio.

Status: implementasi awal tersedia di `invitation-special-05/`, termasuk isi undangan dan pilihan template di admin. Preview lokal serta tes otomatis sudah tersedia; verifikasi database produksi dan deployment masih terpisah.
Nama kerja: **Special 05 — Romantic Doodle**.
Folder yang direncanakan: `invitation-special-05/`.

## 1. Arah desain

Undangan yang terasa personal, hangat, ceria, dan romantis seperti scrapbook pasangan. Ilustrasi tangan, bingkai foto unik, dan tulisan tangan menjadi identitas utamanya. Informasi acara tetap mudah dibaca dan ditemukan.

Referensi: [Lovere — Tibra Invitation](https://tibrainvitation.id/lovere/), berdasarkan video pengguna `LOVERE THEME - Brave 2026-09-22 12-58-53.mp4` berdurasi sekitar 62 detik. Website belum berhasil diakses langsung. Tampilan mobile dan mekanisme animasi asli belum diverifikasi.

Yang terlihat dalam rekaman:

- Foto pasangan besar dan tetap di kiri pada desktop; undangan bergulir di kolom kanan.
- Latar mint pucat, tulisan pink tua, serta aksen hijau dan kuning.
- Judul tulisan tangan; dekorasi angsa, bunga, hati, pita, kupu-kupu, dan bingkai sketsa.
- Pembukaan dengan beberapa adegan ilustrasi, termasuk furnitur dan kucing, sebelum isi undangan tampil.
- Profil pasangan, countdown, acara, dress code, hadiah, galeri, video, cerita, dan ucapan.

Spesifikasi di bawah merupakan adaptasi untuk Nirka, bukan pengukuran persis referensi. Foto, ilustrasi, font, dan musik menggunakan aset milik pengguna atau aset dengan izin penggunaan yang sesuai. Buat komposisi ilustrasi sendiri.

## 2. Prinsip visual

1. **Ilustrasi sebagai identitas.** Pakai bentuk organik dan tekstur tipis seperti pensil warna atau krayon.
2. **Ruang untuk membaca.** Ornamen berada di tepi atau menjadi pemisah; jangan menutupi nama, tanggal, dan tombol.
3. **Foto sebagai bagian scrapbook.** Gunakan bingkai sketsa, pita kecil, dan sudut membulat dengan variasi terkendali.
4. **Gerakan bercerita.** Pembukaan punya satu rangkaian singkat; animasi isi lebih tenang.
5. **Nyaman di ponsel.** Ukuran tulisan, panjang halaman, dan kecepatan muat diprioritaskan untuk tamu mobile.

## 3. Warna

Palet awal, disesuaikan lagi saat preview visual:

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--paper` | `#F1FAF7` | Latar utama mint pucat |
| `--paper-warm` | `#FFF9F0` | Variasi kertas pada kartu |
| `--rose` | `#A33F67` | Judul, garis bingkai, tombol utama |
| `--rose-soft` | `#EAC2D1` | Bidang dekoratif lembut |
| `--leaf` | `#78956C` | Daun dan aksen botani |
| `--sun` | `#E6C855` | Bintang dan pusat bunga |
| `--ink` | `#483B42` | Isi paragraf dan label formulir |
| `--muted` | `#74666D` | Teks sekunder |

Warna pastel digunakan untuk dekorasi. Teks kecil memakai `--ink` atau warna gelap yang lulus pemeriksaan kontras; target minimum 4.5:1 untuk teks biasa.

## 4. Tipografi dan ukuran

- **Nama pasangan / judul:** font handwriting yang memiliki huruf Latin lengkap, ampersand, dan angka. Kandidat awal: Caveat; final dipilih setelah melihat hasil render dan lisensinya.
- **Isi / formulir:** font yang mudah dibaca. Kandidat awal: Nunito Sans dengan fallback `sans-serif`.
- Maksimal dua keluarga font; simpan WOFF2 secara lokal jika izin font memungkinkan.
- Nama pada cover: sekitar 44–64 px, menyesuaikan panjang nama dan lebar layar.
- Judul bagian: 32–42 px; isi: 16–18 px; label tambahan: minimal 14 px.
- Tinggi baris paragraf: 1.6–1.8. Hindari font tulisan tangan untuk paragraf panjang dan data rekening.
- Nama panjang harus membungkus secara alami tanpa terpotong; jangan mengecilkan teks sampai sulit dibaca.

## 5. Layout responsif

### Desktop, mulai 1024 px

- Foto latar pasangan menempati area kiri yang tersisa dan tetap terlihat selama scroll.
- Kolom undangan kanan sekitar 420–480 px, tinggi viewport, dengan scroll vertikal sendiri.
- Foto menggunakan `object-fit: cover`; posisi fokus dapat disesuaikan agar wajah tidak terpotong.
- Cover, animasi pembuka, dan seluruh isi berada di kolom kanan.
- Tombol musik melekat pada sudut bawah kolom undangan, bukan sudut foto.

### Tablet dan mobile, di bawah 1024 px

- Satu kolom undangan; panel foto desktop disembunyikan.
- Tablet menampilkan kolom maksimal sekitar 480 px di tengah latar sederhana.
- Ponsel memakai lebar penuh tanpa scroll horizontal, dengan padding isi 24 px; 20 px untuk layar kecil.
- Cover memakai `min-height: 100svh`; isi tetap boleh bertambah tinggi untuk nama panjang.
- Gunakan scroll dokumen pada mobile. Hindari dua area scroll vertikal yang bersaing.
- Tombol mengakomodasi safe area perangkat; kontrol tidak menutupi formulir.

Jarak antarbagian: sekitar 64–88 px. Variasikan dekorasi pembatas supaya halaman terasa seperti rangkaian kertas scrapbook.

## 6. Alur tamu dan susunan halaman

Alur: **cover → buka undangan → intro singkat → isi undangan → RSVP dan ucapan → penutup**.

| Urutan | Bagian | Isi dan arahan visual |
| --- | --- | --- |
| 1 | Cover | Label pernikahan, nama pasangan, ilustrasi pasangan burung, nama tamu, tombol “Buka Undangan”. Bunga dan bintang membingkai tepi. |
| 2 | Intro | Burung, hati, dan pita bergerak sebagai pengantar singkat menuju halaman utama. |
| 3 | Pembuka | Nama pasangan, tanggal, dan ornamen tersebar dengan ruang kosong yang cukup. |
| 4 | Kutipan | Kutipan dan sumbernya; ilustrasi kecil sebagai pemisah. Konten mengikuti data pasangan. |
| 5 | Pasangan | Foto masing-masing dalam bingkai ilustrasi, nama, orang tua, dan tautan Instagram opsional. Susunan vertikal. |
| 6 | Countdown | Empat angka hari, jam, menit, detik dengan label jelas dan ornamen ringan. |
| 7 | Acara | Dua kartu untuk akad/pemberkatan dan resepsi: tanggal, waktu, tempat, dan tombol peta. |
| 8 | Dress code | Opsional: instruksi singkat, swatch warna, serta nama warna agar tidak hanya mengandalkan warna. |
| 9 | Galeri | Grid dua kolom dengan bingkai tipis bergelombang; foto dapat dibuka lebih besar. |
| 10 | Video | Opsional: poster dan tombol putar; baru muat pemutar setelah interaksi. |
| 11 | Cerita cinta | Kartu foto dan cerita berurutan, maksimal tiga bab pada contoh awal. |
| 12 | Wedding gift | Rekening dan nama penerima, tombol salin, serta alamat hadiah bila tersedia. |
| 13 | RSVP | Nama, kehadiran, jumlah tamu, dan ucapan. Formulir sederhana di bidang kertas hangat. |
| 14 | Ucapan | Daftar pesan dengan jarak baca nyaman, serta kondisi kosong dan gagal memuat. |
| 15 | Penutup | Foto atau ilustrasi pasangan, ucapan terima kasih, nama pasangan, dan identitas Nirka Studio. |

Urutan ini adalah rancangan Nirka. Bagian tanpa data disembunyikan dengan rapi sehingga tidak meninggalkan ruang kosong atau placeholder milik pasangan lain.

## 7. Animasi dan interaksi

### Pembukaan

- Cover langsung menampilkan nama tamu dan tombol yang bisa dipakai tanpa menunggu seluruh aset.
- Setelah “Buka Undangan” ditekan, jalankan intro sekitar 3–5 detik: ilustrasi burung muncul, pita/hati mengembang, lalu membuka halaman utama.
- Sediakan tombol “Lewati” selama intro. Jangan meniru durasi intro panjang yang tampak pada rekaman.
- Musik hanya mulai setelah interaksi tamu; kegagalan autoplay tidak boleh menghambat undangan.
- Jika aset intro gagal dimuat, langsung tampilkan isi undangan.

### Isi

- Reveal ringan: opacity dan translasi vertikal 12–20 px, durasi 450–650 ms, satu kali per elemen.
- Ornamen tertentu boleh bergoyang kecil dan lambat; batasi jumlah elemen bergerak bersamaan.
- Hindari scroll hijacking, gerakan kamera agresif, dan animasi yang membuat teks berpindah saat dibaca.
- `prefers-reduced-motion`: lewati intro bergerak, matikan gerak dekoratif dan smooth scroll, tampilkan isi langsung.
- Kontrol musik memiliki label yang berubah sesuai status putar/jeda.
- Lightbox memiliki tombol tutup, navigasi keyboard, pengembalian fokus, serta gambar dengan teks alternatif.
- Tombol salin menampilkan hasil nyata: berhasil atau gagal; jangan selalu menampilkan sukses.

Intro versi awal dapat dibuat dengan CSS/SVG. Adegan ilustrasi lebih kompleks menjadi pengembangan berikutnya setelah layout dan aset utama disetujui secara visual.

## 8. Aset yang perlu dibuat

| Aset | Bentuk yang disarankan | Catatan |
| --- | --- | --- |
| Pasangan burung / angsa | SVG atau WebP transparan | Ilustrasi utama cover dengan komposisi original |
| Bunga, daun, hati, bintang, kupu-kupu | Satu set aset yang konsisten | Sekitar 8–12 ornamen yang dapat dipakai ulang |
| Pita dan bingkai foto | SVG | Beberapa variasi, stroke organik |
| Tekstur kertas | WebP kecil atau CSS | Sangat tipis; tidak mengurangi keterbacaan |
| Foto desktop / penutup | WebP atau AVIF | Foto pengguna; gunakan foto contoh berizin selama pengembangan |
| Foto pasangan / galeri | WebP atau AVIF | Rasio dan titik fokus ditetapkan per slot |
| Musik | File atau URL audio yang didukung | Mengikuti input admin yang sudah ada |

Jangan memakai emoji sebagai pengganti permanen ilustrasi utama. Gaya garis, tekstur, dan palet seluruh ornamen harus konsisten. Catat sumber dan izin aset yang dipakai.

## 9. Integrasi dengan project

Tetap gunakan HTML, CSS, dan JavaScript vanilla sesuai struktur project. Tidak perlu menambahkan framework atau build system untuk template ini.

Struktur yang direncanakan:

```text
invitation-special-05/
  index.html
  style.css
  script.js
  data.json
  generator.html
  assets/
    illustrations/
    photos/
    fonts/
```

- Daftarkan pilihan `Special 05 (Romantic Doodle)` pada admin dan tambahkan pemetaan eksplisit pada `getTemplateFolder()`.
- Link tetap memakai `?id=<orderId>&to=<namaTamu>` agar kompatibel dengan pembuat link tamu.
- Gunakan tabel Supabase `pesanan` untuk data pasangan dan `ucapan` untuk RSVP/pesan, mengikuti kontrak yang diverifikasi saat implementasi.
- Pisahkan fungsi memuat data, normalisasi data, render isi, animasi, serta submit RSVP di dalam script agar mudah dirawat.
- Perlakukan isi dari URL dan database sebagai teks; hindari memasukkannya langsung ke HTML.

### Pemetaan data yang sudah terlihat dalam kode admin

| Isi template | Field yang tersedia |
| --- | --- |
| Identitas pesanan | `id`, `template` |
| Nama pasangan | `pria`, `wanita` |
| Foto utama / individu | `cover`, `priaPhoto`, `wanitaPhoto` |
| Orang tua | `priaFather`, `priaMother`, `wanitaFather`, `wanitaMother` |
| Instagram | `priaIg`, `wanitaIg` |
| Akad | `akadTgl`, `akadJam`, `akadLokasi`, `akadLink` |
| Resepsi | `resepsiTgl`, `resepsiJam`, `resepsiLokasi`, `resepsiLink` |
| Kutipan | `quote`, `quoteRef` |
| Cerita | `stories[]` dengan `title`, `desc`, `photo` |
| Galeri | `gallery` — bentuk item diverifikasi sebelum implementasi |
| Hadiah | `giftAcc`, `giftBank`, `giftName`, `giftAddress` |
| Audio | `music` |

`giftAcc` saat ini dapat berisi JSON string daftar rekening (`bank`, `acc`, `name`, `logo`). Normalisasi sebelum render dan dukung format rekening lama.

Dress code, URL video, label akad/pemberkatan, posisi fokus foto, dan zona waktu belum dipastikan tersedia sebagai field tersimpan. Untuk versi awal, bagian opsional boleh disembunyikan. Jika ditambahkan, update editor, ekspor JSON, payload sinkronisasi, dan skema database secara konsisten; jangan menganggap field lokal otomatis tersimpan ke cloud.

### Aturan pemuatan data

- Tanpa `id`: boleh tampilkan data demo dari `data.json` dengan identitas pasangan fiktif.
- Dengan `id`: cari pesanan yang cocok. Jika tidak ditemukan atau jaringan gagal, tampilkan status jelas dan opsi coba lagi; jangan menampilkan pasangan demo seolah pesanan berhasil ditemukan.
- Mode preview lokal boleh memakai data lokal dengan ID yang sama. Hindari fallback ke pesanan pertama.
- Nama tamu berasal dari `to`; jika kosong gunakan sapaan umum “Bapak/Ibu/Saudara/i”.
- Countdown memakai tanggal, waktu, dan zona waktu acara yang jelas. Hentikan pada nol ketika waktu acara telah lewat.
- RSVP menampilkan sukses setelah penyimpanan benar-benar berhasil. Mode demo tidak mengirim pesan ke pesanan produksi.

### Deployment

Folder `nirka/` saat ini berisi salinan Special 03 dan konfigurasi Netlify. Tentukan direktori deployment yang benar sebelum menambahkan Special 05 di sana. Jika preview link dinamis diperlukan, tambahkan rute Special 05 ke konfigurasi Edge Function dan pastikan nilai metadata di-escape dengan benar.

## 10. Kondisi UI yang wajib tersedia

- Memuat data: indikator ringan dengan teks; tidak menampilkan data pasangan yang salah.
- Pesanan tidak ditemukan / koneksi gagal: pesan jelas dengan tombol coba lagi.
- Foto gagal: bingkai ilustrasi atau placeholder netral; layout tetap stabil.
- Bagian opsional kosong: sembunyikan seluruh bagian.
- RSVP sedang dikirim: tombol disabled untuk mencegah kirim ganda.
- RSVP gagal: input tetap tersimpan di form dan tamu bisa mencoba ulang.
- Belum ada ucapan: pesan kosong yang ramah.
- Musik tidak tersedia: sembunyikan kontrol atau tampilkan status yang jelas.

## 11. Aksesibilitas dan performa

- Target sentuh minimal 44 × 44 px, fokus keyboard terlihat, serta label eksplisit untuk input.
- Ornamen dekoratif memakai alt kosong atau `aria-hidden`; informasi penting tidak bergantung pada gambar.
- Halaman tetap bisa dibaca ketika animasi dinonaktifkan.
- Tetapkan dimensi gambar untuk mencegah layout bergeser. Lazy-load galeri dan foto di bawah layar.
- Target awal aset visual di atas layar sekitar 1 MB atau kurang pada mobile, di luar audio; evaluasi ulang berdasarkan kualitas foto.
- Muat gambar desktop hanya pada breakpoint yang membutuhkannya.
- Audio dan video tidak diunduh penuh saat halaman baru dibuka.
- Utamakan `transform` dan `opacity` untuk animasi; hindari library animasi besar jika CSS sudah cukup.

## 12. Tahap pengerjaan

1. **Fondasi visual:** buat palet, font, ornamen utama, cover, dan satu contoh bagian profil. Periksa desktop serta mobile.
2. **Layout lengkap:** buat seluruh bagian memakai data demo fiktif; rapikan ritme halaman, bingkai, dan keterbacaan.
3. **Interaksi:** intro, musik, countdown, peta, lightbox, dan salin rekening.
4. **Integrasi:** hubungkan data pesanan, editor admin, generator link, RSVP, dan ucapan.
5. **Verifikasi:** uji tampilan, data kosong/gagal, navigasi keyboard, reduced motion, dan deployment bila termasuk scope berikutnya.

## 13. Kriteria selesai

- [ ] Gaya handwriting dan doodle konsisten; ornamen tidak mengganggu informasi.
- [ ] Cover menampilkan pasangan, sapaan tamu, dan tombol buka dengan jelas.
- [ ] Desktop memiliki foto tetap di kiri; mobile satu kolom tanpa overflow horizontal.
- [ ] Intro dapat dilewati dan tidak menghambat akses ke isi.
- [ ] Nama panjang, paragraf panjang, dan foto dengan rasio berbeda tetap rapi.
- [ ] Data dari admin tampil benar dan pilihan Special 05 menghasilkan link ke folder yang tepat.
- [ ] Pesanan yang tidak ditemukan tidak berubah menjadi pasangan demo.
- [ ] RSVP, status gagal/sukses, musik, peta, galeri, dan salin rekening bekerja sesuai keadaan sebenarnya.
- [ ] Bagian kosong tidak meninggalkan placeholder contoh atau ruang kosong berlebihan.
- [ ] Tampilan diperiksa pada lebar 360, 390, 768, 1024, dan 1440 px.
- [ ] Keyboard, reduced motion, kontras, dan ukuran target sentuh diperiksa.
- [ ] Template Special 03 dan Special 04 tetap berfungsi setelah perubahan integrasi.

## 14. Batas rancangan saat ini

Dokumen ini menetapkan arah awal, bukan hasil implementasi. Foto final, musik, ilustrasi final, pilihan font final, dan detail field tambahan ditentukan pada tahap pembangunan. Pembuatan template tidak sekaligus mencakup perombakan login admin, seluruh alur pemesanan, atau arsitektur database project.
