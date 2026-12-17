# Teduh — Design Brief

Status: brief, moodboard, dan wireframe v1. Dibuat 17 Desember 2026. Arah konsep dipilih user: **A. Langit Sehari**. Tidak memakai Figma (kuota habis); moodboard dan wireframe berupa HTML lokal: `docs/teduh-moodboard.html` dan `docs/teduh-wireframe.html`. Prototipe menyusul di `invitation-teduh/`.

Teduh (N° 08) adalah undangan pernikahan **Islami modern** yang tenang. Tidak memakai ornamen emas, kubah, atau bingkai arabesk tebal. Rasa Islami dihadirkan lewat **waktu salat, cahaya, jendela lengkung mihrab, dan ayat yang dibiarkan bernapas**. Undangan berjalan seperti **satu hari penuh, dari Subuh sampai Isya**: setiap bagian adalah satu waktu, dan langit berubah perlahan selama tamu menggulir.

## Ciri khas dan pembeda

Keputusan 17 Desember 2026 (lihat memori proyek): setiap template wajib punya kerangka, komponen, dan navigasi sendiri. Kontrak data tetap sama.

| | Jejak | Laras / Kala | Rilisan | **Teduh** |
| --- | --- | --- | --- | --- |
| Kerangka | Paspor dibalik per halaman | Satu kolom di-scroll, bagian terpisah | Side A → balik piringan → Side B, per track | **Satu langit yang menyambung: gradien waktu Subuh → Isya, scroll kontinu** |
| Pembuka | Paspor di meja dibuka | Bidang membuka dari tengah | Piringan keluar dari sampul | **Langit gelap sebelum fajar, garis cakrawala menyala, matahari terbit** |
| Navigasi | Menu samping halaman paspor | Navigasi ringkas di atas | Tracklist + geser | **Busur langit: matahari/bulan bergerak di busur, 7 titik waktu bisa diketuk** |
| Bingkai foto | Foto paspor/stempel | Kartu/bentangan | Potongan halftone miring | **Jendela lengkung mihrab, dengan berkas cahaya yang bergeser** |
| Kisah | Cap visa | Daftar | Liner notes | **Jam istiwa' (jam matahari): bayangan tongkat menunjuk tiap babak** |
| Hitung mundur | Papan split-flap | Kartu | "Side B mulai dalam…" | **Di waktu Magrib: matahari turun ke cakrawala, angka di atas garis horizon** |
| Ucapan tamu | Halaman catatan | Daftar kartu | Guestlist backstage | **Bintang di langit Isya, tiap ucapan satu bintang + daftar yang bisa dibaca** |
| Desktop | Panel kiri + paspor kanan | Panel kiri + kolom kanan | Panel kiri turntable | Panel kiri + kolom kanan (pola Laras), isi panel: **busur langit besar, nama, tanggal, daftar waktu** |

Pembeda utama: Teduh satu-satunya yang **tidak berpindah halaman sama sekali**. Suasana berubah secara menyambung (warna langit, arah cahaya, posisi matahari), bukan berpindah blok. Karena bukan navigasi per halaman, tidak ada gestur geser horizontal; scroll vertikal biasa tetap jadi satu-satunya gerak utama (tanpa risiko overflow horizontal).

## Struktur: tujuh waktu

| # | Waktu | Langit | Isi (kontrak data) |
| --- | --- | --- | --- |
| 1 | **Subuh** | Indigo kebiruan → semburat merah muda di cakrawala | Basmalah (Amiri), salam pembuka, nama `pria` & `wanita`, tanggal, nama tamu `?to=`, tombol **"Buka undangan"** (memulai musik bila ada) |
| 2 | **Duha** | Kabut pagi pucat | Salam pembuka, Ar-Rum 21 (Arab + terjemahan, muncul baris demi baris), lalu `quote`/`quoteRef` bila ada; mempelai dalam dua jendela lengkung asimetris (78% dan 42% lebar) + orang tua |
| 3 | **Zuhur** | Paling terang, krem pasir + biru langit tipis | Akad dan resepsi (`akadTgl/Jam/Lokasi`, `resepsi…`), tombol **"Buka peta"**, **"Simpan ke kalender"**. Bayangan pendek tepat di bawah kartu (matahari di atas kepala) |
| 4 | **Asar** | Pasir hangat, bayangan memanjang | Kisah (`stories`) di jam istiwa'; galeri (`gallery`) dalam deretan jendela lengkung (`?demo=photos`) |
| 5 | **Magrib** | Jingga redup → ungu senja | Hitung mundur (`eventTimestamp`), RSVP ke Supabase (nama, hadir/tidak, jumlah tamu) |
| 6 | **Isya** | Indigo malam, bintang muncul | Ucapan & doa tamu (bintang + daftar), form ucapan; hadiah (`accountsFor`, `giftAddress`) dengan tombol **"Salin nomor rekening"** / **"Salin alamat"** |
| 7 | **Sepertiga malam** | Malam terdalam, bulan sabit | Penutup: doa, terima kasih, nama keluarga. Lalu **halaman khusus Nirka Studio** (kredit, tautan "Buat undanganmu") |

Tidak ada `rsvpDeadline`. Bank demo memakai nama "Contoh".

## Palet

Warna langit diinterpolasi berdasarkan posisi scroll (variabel CSS `--sky-top`, `--sky-bottom`, `--ink`, `--glow`). Warna tinta ikut berganti: gelap di siang hari, terang di malam hari, kontras minimal AA di setiap titik.

| Token | Hex | Pakai |
| --- | --- | --- |
| subuh-atas | `#28304a` | Langit Subuh atas |
| subuh-fajar | `#d9a9a0` | Semburat cakrawala |
| duha | `#e6e9e2` | Kabut pagi |
| zuhur | `#f5f0e4` | Kertas siang (pasir terang) |
| zuhur-langit | `#cfdde2` | Biru langit tipis |
| asar | `#e7d3b3` | Pasir hangat |
| magrib | `#cf8a68` | Jingga senja |
| magrib-ungu | `#7d566b` | Ungu senja |
| isya | `#1b2238` | Langit malam |
| malam | `#10152a` | Sepertiga malam |
| tinta-siang | `#25314a` | Teks di langit terang |
| tinta-malam | `#efe8da` | Teks di langit gelap |
| teduh (aksen) | `#5e7a6c` | Tombol, tautan, titik aktif (hijau zaitun teduh) |
| cahaya | `#fff6e2` | Berkas cahaya dari jendela, matahari |

Tanpa emas. Kilau hanya dari cahaya (gradien `--glow`), bukan foil.

## Tipografi

Dipilih agar tidak dipakai template lain (Cormorant, Fraunces, DM Sans, Plus Jakarta sudah dipakai).

- **Instrument Serif** (reguler + italik): nama mempelai, judul waktu ("Subuh", "Zuhur"), angka hitung mundur. Tipis, tenang, modern.
- **Figtree** (400/500/600): isi, label, tombol. Label waktu kecil dalam huruf kapital dengan tracking lebar.
- **Amiri**: hanya basmalah, ayat, dan doa berbahasa Arab. Ukuran besar, banyak ruang.

## Komponen khas

1. **Busur langit (navigasi).** Mobile: kapsul kecil melayang di bawah layar berisi busur mini + matahari/bulan + label waktu aktif ("Zuhur · Acara"). Diketuk → lembar bawah dengan busur besar dan 7 titik waktu, ketuk titik untuk melompat. Desktop: busur besar di panel kiri, matahari bergerak sesuai scroll kolom kanan.
2. **Jendela lengkung.** Bentuk mihrab ramping (lengkung setengah lingkaran di atas, sisi lurus) dengan bingkai garis tipis. Berkas cahaya diagonal bergeser mengikuti waktu (dari kiri saat pagi ke kanan saat sore).
3. **Garis cakrawala.** Garis tipis yang menjadi pembatas antar-waktu, bukan judul bagian yang seragam. Tiap waktu dibuka dengan nama waktu + jam kecil (mis. "Zuhur · 12.02").
4. **Jam istiwa'.** Lingkaran tipis dengan tongkat; bayangan berputar sesuai babak kisah yang sedang dibaca. Tiap babak berupa teks di samping/bawah, bukan kartu bertumpuk.
5. **Matahari tenggelam.** Hitung mundur: angka hari/jam/menit/detik di atas garis horizon, matahari turun perlahan selama tamu menggulir di bagian Magrib.
6. **Langit bintang.** Ucapan tamu menjadi bintang yang berkedip pelan; daftar ucapan tetap tersedia dan bisa dibaca dengan mudah (aksesibilitas). Ucapan baru dari form langsung muncul sebagai bintang baru.
7. **Kartu hadiah.** Kartu tenang dengan garis tipis, nama bank, nomor besar, tombol **"Salin nomor rekening"** dengan konfirmasi "Nomor tersalin".

## Gerak

Animasi cukup banyak tapi pelan (durasi 700–1400 ms, easing lembut):
- Pembuka: cakrawala menyala → matahari naik → nama muncul huruf demi huruf.
- Langit berganti warna kontinu saat scroll (bukan lompat).
- Ayat muncul baris demi baris; basmalah tergambar (clip reveal kanan ke kiri).
- Berkas cahaya jendela bergeser; bayangan jam istiwa' berputar.
- Bintang muncul satu per satu saat memasuki Isya.
- Menghormati `prefers-reduced-motion` (warna tetap berganti, gerak dimatikan).

## Tata letak

- Mobile: satu kolom, lebar konten maks ±440px, tidak ada ruang kosong besar (tiap waktu tingginya mengikuti isi, bukan 100vh kosong; hanya Subuh pembuka yang setinggi layar). Foto jendela lengkung ±78% lebar kolom untuk mempelai, galeri 2 kolom.
- Desktop: panel kiri tetap (busur langit besar, nama, tanggal, daftar waktu, tombol musik) + kolom undangan di kanan, langit di panel ikut berubah sinkron dengan kolom.
- Tanpa overflow horizontal di semua ukuran.

## Data dan fitur

Salin dan sesuaikan dari `invitation-rilisan/` (jangan import lintas folder): `data-service.mjs` (`loadOrder`, `request`, `accountsFor`, `eventTimestamp`, dll.), `data.json` + `data-photos.json` demo, `?demo=photos`, RSVP/ucapan ke Supabase, musik opsional yang dijeda pada `pagehide` dan event `nirka-preview-pause`. Demo copy disesuaikan dengan nuansa Islami (ucapan berisi doa, salam pembuka/penutup).

## Keputusan wireframe v1 (17 Desember 2026)

- Setiap waktu dibuka dengan **nama waktu + jam kecil + garis cakrawala**, bukan judul bagian ("Acara", "Galeri"). Hanya Subuh yang setinggi layar.
- Peralihan terang ↔ gelap (Subuh→Duha, Asar→Magrib) dibuat singkat agar teks tidak pernah di warna tengah yang kontrasnya lemah; tinta dipilih otomatis berdasarkan kontras tertinggi.
- Kisah: jam istiwa' menempel (sticky) + daftar babak bergaris kiri, bukan kartu. Galeri: dua kolom jendela lengkung berselang, tiap foto ke-3 melebar.
- Hitung mundur: angka di bawah horizon agar tidak tertutup matahari. RSVP langsung di bawahnya.
- Ucapan: langit bintang (tombol berlabel) + daftar 3 terbaru dan "Tampilkan semua ucapan (n)".
- Navigasi: kapsul busur di mobile (dengan ikon musik) → lembar bawah berisi busur besar + 7 waktu. Tanpa geser horizontal (geser hanya di dalam lightbox galeri).
- Desktop: pola Laras persis, panel kiri mengisi sisa layar, kolom kanan `clamp(420px, 34vw, 520px)`.
- Halaman terakhir khusus Nirka Studio, tombol "Buat undanganmu" → `order.html?design=teduh`.

## Revisi 1 (17 Desember 2026)

User minta foto Duha dan desain Asar diganti. Opsi di `docs/teduh-revisi.html`; dipilih **D1 + A1**:
- **Duha · D1 kisi mashrabiya**: kedua mempelai sama besar, bayangan kisi bintang delapan jatuh di foto dan bergeser pelan; tanpa foto → langit pagi + kisi + inisial. Menggantikan jendela asimetris 78%/48%.
- **Asar · A1 bayangan memanjang**: busur kecil per babak (matahari pagi → sore), tahun besar dengan bayangan makin panjang, foto babak lebar berbayang; galeri kolase sore. Menggantikan jam istiwa' menempel dan galeri jendela berselang.
- **Duha · S1 lembar ayat** (revisi 2, opsi di `docs/teduh-revisi-2.html`): salam besar dua tingkat; Ar-Rum 21 di lembar krem berbingkai ganda dengan bintang kecil di sudut dan penanda ayat bintang delapan bertuliskan ٢١; kutipan pasangan jadi catatan tengah dengan bintang kecil, tanpa kartu.
- **Zuhur · Z2 papan jadwal** (revisi 3, opsi di `docs/teduh-revisi-3.html`): panel hijau tua seperti papan jadwal salat, nama acara + tempat di kiri, jam mulai besar bercahaya hangat di kanan ("s.d." jam selesai), catatan "Insyaallah, kami menanti kehadiran Anda". Di bawah: "Buka peta akad", "Buka peta resepsi", dan satu "Simpan ke kalender" (satu .ics berisi kedua acara). Menggantikan dua kartu putih.
- **Halaman Nirka Studio jadi halaman terpisah** (revisi 4): keluar dari alur undangan, sekarang `invitation-teduh/studio.html` (katalog N° 01–08, "Buat undanganmu", "Lihat desain lain", "← Kembali ke undangan" yang membawa query yang sama). Undangan berakhir di Malam dengan tautan kecil "Undangan ini dibuat oleh Nirka Studio →".
