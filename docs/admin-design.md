# Nirka Studio — Desain Admin

Status: shell, daftar/detail, dashboard prioritas, checklist, editor terstruktur, autosave, dan preview draf template tahap 1–5 tersedia di lokal. Tanggal: 16 Oktober 2026.
Dokumen produk: [admin-PRD.md](admin-PRD.md). Panduan template sebelumnya tetap tersedia di [docs/special-05-design.md](special-05-design.md).

## 1. Arah visual

Admin studio yang bersih, tenang, dan elegan. Latar terang netral sebagai default, aksen emas secukupnya, informasi pekerjaan menjadi fokus. Desain admin tidak mengikuti ornamen masing-masing template undangan.

Prinsip: pekerjaan mendesak mendahului statistik; satu pesanan menjadi konteks kerja; status selalu memakai teks; tombol memakai kata kerja jelas; loading, kosong, gagal dan sinkronisasi dirancang sejak awal.

## 2. Navigasi dan struktur

Navigasi utama: Dashboard, Pesanan, Template, Keuangan. Akun dan Keluar berada di bawah sidebar.

Detail pesanan merupakan halaman khusus dengan tab Ringkasan, Editor, Tamu, RSVP, Ucapan, Invoice. Contoh route: `admin.html#pesanan/<id>/ringkasan`; ID dikodekan dan divalidasi. Route dapat dibuka ulang dan mempertahankan pesanan setelah refresh. Pesanan tidak ditemukan memiliki pesan dan tombol kembali.

Panel samping hanya untuk ringkasan cepat dari daftar. Tombol “Buka pesanan” menuju halaman lengkap; editor tidak ditempatkan seluruhnya dalam panel sempit.

## 3. Token desain

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--bg` | `#F7F8FA` | Latar aplikasi |
| `--surface` | `#FFFFFF` | Kartu, tabel, form |
| `--surface-muted` | `#F1F3F5` | Area sekunder |
| `--text` | `#182230` | Judul dan isi |
| `--text-muted` | `#526071` | Teks sekunder |
| `--border` | `#DFE3E8` | Pemisah dekoratif |
| `--gold` | `#8A6419` | Merek, tombol utama |
| `--gold-soft` | `#F8F0DF` | Pilihan aktif |
| `--success` | `#166534` | Berhasil |
| `--warning` | `#854D0E` | Perlu perhatian |
| `--danger` | `#B42318` | Gagal, terlambat, hapus |
| `--info` | `#1D4ED8` | Informasi |

Verifikasi kontras pada implementasi: teks biasa minimal 4.5:1, batas kontrol dan fokus minimal 3:1. Border dekoratif bukan satu-satunya penanda input.

- Font DM Sans, fallback system sans-serif. DM Mono hanya untuk ID bila diperlukan.
- Isi/input 14–16 px; label minimal 13 px; judul halaman 28 px desktop/24 px mobile; angka ringkasan 28–32 px.
- Line-height isi 1.5; kapitalisasi kalimat tanpa letter-spacing berlebihan.
- Jarak: 4, 8, 12, 16, 24, 32, 48 px.
- Radius: kontrol 8 px, kartu 12 px, badge penuh. Shadow ringan untuk overlay/panel.
- Ikon garis konsisten dari SVG lokal 18–20 px. Hindari emoji sebagai ikon permanen.

## 4. Layout responsif

| Lebar | Layout |
| --- | --- |
| ≥1200 px | Sidebar 232 px, topbar 72 px, padding konten 32 px, konten maksimal 1600 px |
| 768–1199 px | Sidebar drawer, padding 24 px, editor satu kolom dengan preview yang bisa dibuka |
| <768 px | Padding 16 px, drawer, daftar pesanan berbentuk kartu, preview berganti layar dengan form |

Target sentuh minimal 44 × 44 px. Dokumen tidak bergulir horizontal pada 360 px. Tab detail boleh bergulir horizontal dan fokus harus terlihat. Tabel boleh memiliki scroll internal jika diperlukan. Sticky header/bar tidak menutupi input atau error; mobile memakai satu scroll halaman utama.

## 5. Dashboard

Urutan: judul/tanggal dan “Tambah pesanan”; empat kartu Pesanan aktif, Deadline ≤3 hari, Menunggu data, Belum lunas; daftar “Perlu dikerjakan”; lima pesanan terbaru; grafik tren dan template populer.

Kartu membuka filter yang sesuai. Daftar pekerjaan menunjukkan pasangan, alasan, deadline, aksi langsung. Satu pesanan hanya satu baris dengan beberapa label jika diperlukan. Aturan prioritas mengikuti PRD. Grafik tanpa data menampilkan keadaan kosong tanpa pertumbuhan fiktif.

Implementasi tahap 2: empat kartu putih dengan angka besar dan tautan filter; grid empat kolom desktop, dua kolom tablet/mobile. Penanda terlambat dan aturan template belum tersedia berada di bawah kartu. Daftar awal maksimal delapan pesanan, dengan “Tampilkan semua” dan “Tampilkan lebih sedikit”. Mobile mengubah baris prioritas menjadi kartu vertikal. Tanggal dan zona bisnis dicantumkan; grafik tanpa pesanan disembunyikan. Kegagalan cloud disampaikan lewat pesan persisten; tanpa salinan lokal, angka menjadi “—” dan kartu tidak membuka filter seolah data kosong.

## 6. Daftar dan ringkasan pesanan

Toolbar memuat pencarian, filter produksi/pembayaran/deadline/kelengkapan, jumlah hasil, dan reset. Filter digabung AND; pencarian mencocokkan salah satu field nama/ID/template. Default urutan terbaru; tersedia deadline terdekat.

Kolom desktop: Pasangan + ID, Template, Deadline, Progres, Pembayaran, Aksi. Paket dan tanggal pesan masuk detail. Mobile memakai kartu dengan informasi yang sama. Nama panjang membungkus tanpa menimpa aksi.

Aksi utama “Buka”; menu tambahan “Edit detail”, “Invoice”, “Hapus”. Hapus menampilkan identitas dan dampak sebelum konfirmasi. Perubahan produksi menggunakan pilihan eksplisit berlabel, bukan ikon maju tanpa penjelasan.

Header detail: breadcrumb, nama + ID, produksi, pembayaran, template, deadline, “Lihat undangan”. Ringkasan menampilkan checklist dengan tautan ke field. Kembali ke daftar mempertahankan pencarian, filter, dan urutan melalui route.

Checklist berada di panel kanan Ringkasan desktop dan setelah informasi pesanan pada mobile. Tampilkan hitungan data wajib dan progress bar; item selesai memakai tanda centang dan teks, item kurang memakai tautan serta petunjuk. Input opsional invalid tetap memerlukan pemeriksaan, tetapi tidak mengubah denominator. Template tanpa aturan menampilkan penjelasan tanpa persentase. Tautan membawa ke `editor?field=<nama-field>`, memfokuskan input atau tombol upload dan menampilkan petunjuk di dekatnya. Pengaturan deadline tersedia pada form Edit detail pesanan.

## 7. Editor

Kelompok: Pasangan, Acara, Foto & galeri, Cerita, Musik & kutipan, Hadiah. Tampilkan kemampuan template aktif; nilai lama yang tidak ditampilkan tetap dipertahankan.

Desktop: form sekitar 60%, preview sekitar 40%, viewport preview undangan sekitar 390 px. Pakai renderer template sebenarnya bila tersedia; mock terbatas diberi label “Pratinjau ringkas”. Tablet/mobile menggunakan tombol “Form” / “Preview” dengan state tetap terjaga.

Implementasi tahap 3 menggunakan enam tab bagian dengan panel yang tetap berada di DOM. Tab mobile bergulir horizontal tanpa mengecilkan tombol; panah, Home, dan End mengubah tab serta fokus. Special 04 tanpa foto menyembunyikan tab Foto & galeri dan upload foto cerita tanpa menghapus nilainya. Checklist otomatis menampilkan bagian dan mode Form sebelum memfokuskan field.

Form/Preview tersedia di bawah 1200 px dan mempertahankan input serta bagian terakhir. Preview ringkas memperbarui nama, tanggal, dan cover dari form; preview lengkap memakai data tersimpan dan diberi keterangan. Preview ringkas bukan representasi penuh tiap template. Bar Simpan melekat di bawah viewport editor dengan ruang konten yang cukup, status perubahan lokal, dan tombol “Simpan perubahan”. Toast tidak menghalangi klik bar tersebut.

Label selalu terlihat; placeholder hanya contoh. Field wajib ditandai teks; error terhubung ke input. Upload menampilkan thumbnail, ganti/hapus, batas file yang benar-benar diberlakukan, dan status gagal/coba lagi. Progres persentase hanya ditampilkan bila terukur.

Autosave berjalan setelah jeda 1 detik pada perubahan valid, dengan tombol “Simpan sekarang”. Status simpan tetap terlihat. Input belum valid tidak hilang ketika berpindah bagian. P0 menampilkan pemberitahuan bahwa perubahan cloud dapat langsung tampil di undangan aktif; tombol “Terbitkan” baru hadir saat pemisahan draft/live telah tersedia.

## 8. Komponen dan keadaan interaksi

| Komponen | Aturan |
| --- | --- |
| Tombol | Primer satu per area; sekunder outline; aksi bahaya berlabel; loading mencegah kirim ganda |
| Badge | Label utuh produksi dan pembayaran; warna bukan satu-satunya pembeda |
| Empty state | Bedakan belum ada data dengan filter tanpa hasil; sediakan tambah/reset |
| Error | Dekat sumber masalah, persisten untuk gagal simpan, dengan coba lagi |
| Toast | Hasil aksi singkat, tidak mencuri fokus; bukan satu-satunya tempat error |
| Dialog | Judul/dampak jelas; Escape, focus trap, fokus kembali ke pemicu |
| Loading | Skeleton; jangan tampilkan data demo atau angka nol sebagai hasil kegagalan |
| Sync | Belum disimpan, Menyimpan lokal, Tersimpan lokal, Menyinkronkan, Tersimpan di cloud, Gagal sinkron |

Sinkronisasi hanya sukses setelah konfirmasi server. Offline memakai teks “Tersimpan di perangkat ini, belum tersinkron”. Konflik menampilkan pilihan muat ulang/pertahankan salinan, tanpa overwrite diam-diam. Storage penuh menjelaskan bahwa input sesi belum aman setelah reload.

Gunakan elemen semantik, accessible name untuk ikon, `aria-current` pada navigasi, serta pola keyboard tab. Status simpan diumumkan secara sopan melalui live region. Fokus terlihat, reduced motion dihormati; transisi 120–180 ms tanpa animasi dekoratif berulang.

## 9. Tampilan tahap lanjutan

P1: catatan revisi terbuka/selesai pada Ringkasan; keuangan memisahkan tagihan, pembayaran aktual, dan sisa. Nilai lama yang belum diverifikasi berlabel estimasi.

P2: indikator draft/terbit, preview privat, persetujuan terikat versi, ringkasan perubahan sebelum publikasi, serta riwayat. Pemulihan membuat versi baru. Kontrol ini tidak ditampilkan seolah berfungsi sebelum backend siap.

## 10. Verifikasi visual dan interaksi

- Periksa lebar 360, 390, 768, 1024, dan 1440 px; zoom 200% dan navigasi keyboard.
- Gunakan data fiktif: nama panjang, 0/1/banyak pesanan, seluruh status, deadline kosong/terlambat, template lama, field opsional kosong.
- Periksa offline, gagal cloud, storage penuh, upload gagal, konflik, ID tidak ditemukan, validasi, dan berpindah tab saat menyimpan.
- Verifikasi kontras, fokus dialog, pembacaan error, target sentuh, dan reduced motion.
- Semua kriteria ADM pada PRD harus lolos. Perubahan scope/pola harus memperbarui kedua dokumen.


## 11. Implementasi autosave (tahap 4)

Bar editor menampilkan status draf lokal, antrean, sinkronisasi, sukses cloud, gagal, atau konflik. Tombol Coba sinkronkan muncul pada kegagalan; Tinjau konflik membuka dialog modal dengan kolom field/lokal/cloud, ekspor, muat cloud sambil mencadangkan lokal, dan kirim delta lokal. Dialog dapat ditutup tanpa membuang antrean. Indikator pesanan belum tersinkron di topbar membuka editor pesanan yang menunggu.

Draf sesi sebelumnya ditawarkan melalui banner Pulihkan draf; data tidak dihapus hanya karena banner ditutup. Form aktif tetap terpasang ketika tab lain memperbarui cache. Input invalid ditandai aria-invalid dan ditahan dari cloud. Pemrosesan upload serta storage penuh diberi status khusus. Di mobile, tindakan bar simpan membungkus ke baris berikutnya; dialog membatasi tinggi dan dapat digulir. Preview penuh draf diterapkan pada tahap 5.


## 12. Preview draf template (tahap 5)

Panel kanan berjudul Preview draf undangan, dengan keterangan bahwa input yang belum tersinkron ikut ditampilkan. Pilihan Mobile · 390 px dan Desktop · 1280 px memakai aria-pressed dan mengubah lebar iframe tanpa memuat ulang. Area preview setinggi 640 px dapat digulir dari dalam; desktop diperkecil agar seluruh lebar terlihat. Di bawahnya ada Buka undangan aktif yang tetap membuka versi tersimpan.

Status menampilkan Memuat template, Memperbarui preview, Preview mengikuti draf editor, atau pesan kegagalan dengan Muat ulang preview. Field kosong tidak diisi pasangan/tanggal/foto/rekening contoh. Template yang belum terdaftar menampilkan pesan belum didukung. UI RSVP template tetap terlihat sebagai referensi visual, tetapi tombol kirim dinonaktifkan dan diberi catatan. Tautan section menggulir frame sendiri; tautan eksternal tidak meninggalkan frame.

Pada layar di bawah 1200 px, kontrol Form/Preview menempel di bawah topbar. Input dan bagian form tetap terpasang saat preview dibuka; kembali ke Form memulihkan fokus dan posisi baca. Perubahan isi, tambah/hapus item, serta hasil upload menyegarkan data preview tanpa mengulang opening. Audio berhenti ketika preview disembunyikan atau editor ditinggalkan.

