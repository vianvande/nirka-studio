# PRD — Redesign Admin Nirka Studio

Status: P0 tahap 1–5 tersedia di lokal; P0 belum selesai seluruhnya. Tanggal: 16 Oktober 2026.
Acuan visual: [admin-design.md](admin-design.md).

## 1. Masalah dan tujuan

Admin sudah memiliki pesanan, editor undangan, tamu, RSVP, ucapan, invoice, template, dan keuangan. Dashboard masih mendahulukan statistik, konteks pasangan tersebar di beberapa menu, dan tabel pesanan padat. Penyimpanan lokal dan sinkronisasi cloud perlu dibedakan secara jelas.

Tujuan redesign: membantu operator mengetahui pekerjaan mendesak, membuka pasangan sekali, melengkapi data, dan mengelola seluruh pesanan dalam konteks yang sama. Pengguna utama adalah pemilik/operator Nirka Studio.

## 2. Scope dan prioritas

| Tahap | Cakupan |
| --- | --- |
| P0 | Fondasi visual, navigasi berpusat pada pesanan, dashboard pekerjaan, daftar/detail pesanan, editor terstruktur, checklist kelengkapan, autosave dan status sinkronisasi |
| P1 | Catatan revisi dan pencatatan pembayaran aktual |
| P2 | Draft terpisah dari versi publik, preview privat klien, persetujuan, publikasi, riwayat dan pemulihan versi |

Kanban, dark mode, WhatsApp otomatis, payment gateway, aplikasi mobile, dan pergantian framework tidak termasuk P0. Fitur tahap berikutnya tidak ditampilkan sebagai kontrol aktif sebelum backend siap.

## 3. Dasar implementasi saat ini

- Entry admin adalah `admin.html`, memakai HTML/CSS/JavaScript vanilla.
- Pesanan menggunakan localStorage `ns_pesanan` dan integrasi Supabase; RSVP/ucapan terhubung ke tabel `ucapan`.
- Link undangan memakai ID pesanan dan nama tamu; kontrak parameter `id` dan `to` serta pemetaan folder template dipertahankan.
- Login saat ini diperiksa di frontend. Akses admin/preview privat memerlukan autentikasi dan otorisasi server yang diverifikasi sebelum P2.
- Keuangan saat ini mengasumsikan DP sebesar 50% harga paket. Angka tersebut belum merupakan pembayaran aktual.
- Skema produksi, kebijakan akses, dan entry deployment perlu diaudit sebelum migrasi; dokumen ini tidak menganggapnya sudah diverifikasi.

## 4. Alur utama

1. Dashboard menampilkan pekerjaan yang perlu ditangani.
2. Admin membuka pesanan dari prioritas atau pencarian.
3. Ringkasan menampilkan deadline, produksi, pembayaran, dan checklist.
4. Item checklist membuka kelompok editor dan memfokuskan field yang kurang.
5. Perubahan disimpan dengan hasil lokal/cloud yang terlihat.
6. Tab Editor, Tamu, RSVP, Ucapan, dan Invoice mempertahankan pesanan yang sama.
7. Kembali ke daftar memulihkan pencarian, filter, dan urutan sebelumnya.

## 5. Kebutuhan P0 dan kriteria penerimaan

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| ADM-01 | Navigasi pesanan | Detail memiliki route yang dapat dibuka ulang; refresh mempertahankan pesanan; ID tidak ditemukan memiliki error dan jalan kembali. |
| ADM-02 | Dashboard pekerjaan | Kartu dan daftar prioritas berasal dari data nyata, dapat membuka filter/pesanan, tanpa duplikasi; keadaan kosong dan gagal dibedakan. |
| ADM-03 | Daftar pesanan | Cari nama/ID/template; gabungkan filter produksi, pembayaran, deadline, dan kelengkapan; reset dan jumlah hasil tersedia. |
| ADM-04 | Checklist | Jumlah lengkap dihitung dari aturan template; field kurang dapat diklik; field opsional tidak mengurangi progres. |
| ADM-05 | Editor | Semua field lama yang didukung tetap bisa diedit; pergantian bagian/preview mempertahankan input; error tampil dekat field. |
| ADM-06 | Autosave | Debounce 1 detik dan simpan manual; sukses cloud hanya setelah respons server; retry tidak menghilangkan edit lokal; respons lama tidak menimpa edit baru. |
| ADM-07 | Aksi pesanan | Tambah/edit/status/invoice/lihat undangan tetap bekerja; hapus mengonfirmasi identitas dan dampak; kegagalan server tidak dilaporkan sukses. |
| ADM-08 | Kompatibilitas | Link tamu, salin link, fungsi WA yang ada, CSV, RSVP, ucapan, dan invoice tetap bekerja untuk pesanan yang benar. |
| ADM-09 | Aksesibilitas | Dapat dipakai pada lebar 360–1440 px tanpa overflow dokumen; keyboard, fokus dialog, label, dan status berbasis teks tersedia. |

### Aturan dashboard

- Aktif: status Baru, Proses, atau Revisi.
- Terlambat: pesanan aktif dengan deadline sebelum hari ini.
- Deadline dekat: hari ini sampai tiga hari kalender berikutnya, inklusif. Terlambat ditandai tersendiri.
- Zona bisnis menjadi konfigurasi; default rancangan `Asia/Jakarta`, diverifikasi saat implementasi. Tanggal tanpa jam diproses sebagai tanggal kalender zona bisnis.
- Menunggu data: pesanan aktif dengan field wajib yang kurang; ini label turunan, bukan status produksi baru.
- Belum lunas: pembayaran Belum atau DP, termasuk pesanan produksi selesai. Status tidak dikenal diberi label perlu diperiksa.
- Deadline kosong berarti belum diatur; tanggal invalid perlu diperiksa, bukan otomatis terlambat.
- Prioritas: terlambat, deadline terdekat, data kurang, pembayaran tertunda. Satu pesanan boleh memiliki beberapa alasan tetapi hanya satu baris. Tie-break memakai tanggal pesan lalu ID.

### Aturan checklist

Registry field wajib ditentukan per template. Dasar: nama tampilan kedua pasangan, minimal satu acara aktif dengan tanggal/waktu/lokasi, serta field yang diwajibkan renderer. Foto hanya wajib bila template memerlukannya. Orang tua, Instagram, cerita, kutipan, musik, galeri, hadiah bersifat opsional kecuali ada aturan eksplisit.

Aturan yang diterapkan setelah audit renderer:

| Template/renderer | Field wajib |
| --- | --- |
| Sekar (dulu Special 03) dan alias lamanya | Dua nama serta tanggal/waktu/lokasi setiap acara yang mulai diisi, minimal satu acara. Acara kosong disembunyikan. Foto opsional: tanpa foto, Sekar memakai mawar dan huruf awal. Waktu memerlukan WIB/WITA/WIT. |
| Warta (dulu Special 04), Special 04 (Editorial Minimal), Special 04 (No Photo), Minimalist Modern | Dua nama serta tanggal/waktu/lokasi kedua acara; tidak mewajibkan foto. |
| Special 05 (Romantic Doodle) | Dua nama serta tanggal/waktu/lokasi setiap acara yang mulai diisi, minimal satu acara. Acara kosong disembunyikan. Foto opsional karena renderer menyediakan placeholder. Waktu memerlukan WIB/WITA/WIT agar countdown tidak menebak zona. |

Registry memakai nama/alias eksplisit; template baru tidak otomatis mengikuti fallback template. Nama template ini sekarang **Sekar** (folder `invitation-sekar`); pesanan lama yang masih bernilai Special 03 tetap dirender oleh Sekar. Alias Sekar: Special 03, Special 03 (Premium), Elegant Gold, Nusantara Heritage, Floral Romance, dan Bold Contemporary. Link peta/musik serta foto Special 05 yang diisi tetapi tidak valid ditandai untuk diperiksa; field opsional tidak menambah denominator data wajib. “Menunggu data” dan filter data kurang juga mencakup input opsional yang tidak valid.

Spasi kosong tidak dihitung lengkap. Tanggal dan URL yang dipakai harus valid. Template tanpa registry menampilkan “Aturan kelengkapan belum tersedia”, bukan 100%. Checklist P0 bersifat panduan dan tidak memblokir undangan lama.

### Aturan penyimpanan

- Perubahan valid disimpan lokal lalu diantrekan ke cloud per pesanan dengan nomor revisi. Respons lama tidak mengganti state terbaru.
- Input tidak valid tetap di state form, disertai error; jangan kirim payload tidak valid. Peringatkan sebelum meninggalkan edit yang belum tersimpan.
- Offline: tampilkan “Tersimpan di perangkat ini, belum tersinkron”; retry ketika koneksi pulih dan melalui tombol manual.
- Storage penuh: error persisten, input sesi tetap ada, jangan menjanjikan aman setelah reload.
- Data server lebih baru: hentikan overwrite otomatis dan tawarkan muat ulang atau pertahankan salinan lokal untuk dibandingkan. Audit/tambahkan versi server agar konflik dua tab/perangkat dapat dideteksi dengan benar.
- Refresh/keluar dengan perubahan belum tersimpan diberi peringatan sejauh browser mendukung.
- P0 belum memiliki isolasi draft/live. Jelaskan bahwa perubahan tersinkron dapat langsung tampil pada undangan aktif.

## 6. P1 — Revisi dan keuangan

Catatan revisi per pesanan memiliki teks, waktu dibuat, dan status terbuka/selesai. Pembayaran mencatat nominal tagihan final serta transaksi nyata: jumlah, tanggal, metode, dan catatan. Sisa tagihan dihitung dari tagihan dikurangi transaksi.

Data historis tanpa transaksi diberi label estimasi/belum diverifikasi; jangan membuat pembayaran fiktif dari status DP lama. Ringkasan membedakan nilai pesanan, penerimaan aktual, dan sisa tagihan dengan periode yang jelas.

## 7. P2 — Draft, review, publikasi, dan versi

- Draft editable terpisah dari snapshot terbit; halaman publik hanya membaca versi terbit.
- Preview klien memakai token terbatas yang dapat dicabut, berbeda dari link publik; akses ditegakkan server.
- Persetujuan/revisi klien terikat versi; edit sesudah persetujuan memerlukan pemeriksaan ulang.
- Terbitkan memvalidasi kelengkapan dan meminta konfirmasi ringkasan perubahan. Kegagalan mempertahankan versi publik sebelumnya.
- Riwayat menyimpan snapshot, waktu, dan pelaku bila tersedia; pemulihan membuat versi baru.
- Migrasi undangan aktif membuat baseline terbit yang mempertahankan konten saat ini.

## 8. Data, integrasi, dan batas teknis

Pertahankan ID, status Baru/Proses/Revisi/Selesai dan Belum/DP/Lunas, field konten, link, serta template lama termasuk Special 03/04/05. ID baru harus unik dan tidak memakai ulang ID terhapus; jangan menentukan ID hanya dari jumlah pesanan.

Timestamp server, versi concurrency, revisi, transaksi, draft, dan snapshot mungkin memerlukan skema tambahan. Nama kolom/tabel final ditetapkan setelah audit. Kelengkapan dihitung dari data dan registry template, bukan persentase manual.

Pisahkan navigasi, state, repository lokal/cloud, validasi dan render secara bertahap; tidak wajib menambah framework. Pertahankan field tidak dikenal ketika menyimpan pesanan lama. Data URL/database dirender sebagai teks atau disanitasi. Kebijakan akses ditegakkan di server.

Sebelum migrasi, siapkan salinan data, migrasi non-destruktif, dan langkah pemulihan. Kegagalan cloud atau cache kosong tidak boleh dianggap perintah menghapus data server.

## 9. Ukuran keberhasilan dan verifikasi

- Membuka pesanan mendesak dari dashboard membutuhkan satu aksi.
- Berpindah Editor → Tamu → RSVP tidak meminta memilih pasangan ulang.
- Checklist membuka field yang kurang dalam satu klik.
- Semua kegagalan simpan menunjukkan hasil akurat tanpa kehilangan input sesi.
- Fungsi lama, template, invoice, CSV, dan link tamu tidak mengalami regresi.

Uji 0/1/banyak pesanan, nama panjang, seluruh status, tanggal kosong/invalid, data lama, offline, cloud gagal, storage penuh, konflik edit, dan upload gagal. Tes otomatis difokuskan pada deadline, checklist, filter, normalisasi, ID unik, antrean simpan, dan konflik. Periksa visual dan keyboard sesuai design.md.

Bandingkan waktu pencarian/edit terhadap baseline sebelum redesign bila operator tersedia; belum ada klaim peningkatan persentase.

## 10. Urutan implementasi dan definisi selesai

1. Audit kontrak data, autentikasi, template, dan entry deployment; catat baseline fungsi dan rencana migrasi.
2. Bangun token, shell navigasi, dan route pesanan.
3. Bangun daftar/detail, dashboard prioritas, dan checklist.
4. Bangun editor dan penyimpanan akurat.
5. Verifikasi seluruh ADM-01–ADM-09, integrasi lama, responsivitas, dan kegagalan; sesuaikan dokumen dengan perilaku final.
6. Kerjakan P1 dan P2 sebagai tahap terpisah.

P0 selesai ketika semua kriteria ADM lolos dan tidak ada klaim simpan/publikasi yang berbeda dari perilaku sebenarnya. P0 selesai tidak berarti P1/P2 tersedia atau deployment sudah dilakukan.

## 11. Progres implementasi — 16 Oktober 2026

Tahap 1 mencakup shell terang dengan navigasi utama, daftar pesanan responsif, pencarian dan filter produksi/pembayaran, urutan deadline, serta halaman detail dengan route dan tab Ringkasan/Editor/Tamu/RSVP/Ucapan/Invoice. Konteks pasangan otomatis diteruskan ke fungsi lama. Kembali ke daftar mempertahankan filter; refresh mendukung deep link.

Editor masih memakai form dan simpan manual yang ada. Peringatan navigasi melindungi perubahan input yang belum disimpan. Tampilan Keuangan yang sebelumnya kosong dipulihkan sebagai estimasi dan diberi keterangan DP 50%, bukan penerimaan aktual.

File pendamping: `assets/css/admin-workspace.css`, `assets/js/admin-workspace-core.js`, `assets/js/admin-workspace.js`. Tes logika: `node --test tests/admin-workspace.test.cjs`.

Tahap 2 menambahkan empat kartu dashboard yang membuka filter sesuai hitungan, prioritas tanpa duplikasi (delapan baris awal, dapat diperluas), penanda terlambat/template belum dikenal, serta checklist detail dengan tautan yang memfokuskan field editor. Grafik dipindahkan setelah pesanan terbaru. Deadline dekat dihitung hari ini sampai +3 hari kalender, dengan zona bisnis default Asia/Jakarta dan override `window.NirkaAdminConfig.timeZone`. Dashboard menghitung ulang setiap menit.

Filter tambahan mencakup pesanan aktif, belum lunas (Belum + DP), deadline dekat/terlambat/kosong/invalid, serta data kurang/lengkap/aturan belum tersedia. Semua filter bergabung AND dan disimpan dalam URL. Deadline dapat diedit melalui detail pesanan. Nilai template/status lama tetap dipertahankan ketika mengedit pesanan lama.

Pesanan demo tidak lagi dibuat otomatis pada workspace kosong. Jika cloud gagal dimuat, dashboard membedakan salinan lokal dengan tidak adanya data; hitungan tidak tersedia ditampilkan sebagai “—”. Data lama yang sudah tersimpan tidak dihapus atau diklasifikasikan ulang sebagai demo.

Verifikasi tahap 2: 20 tes logika lulus. Pengujian browser memakai data fiktif pada origin lokal terpisah untuk kartu→filter→detail→field, pembaruan checklist setelah simpan, pengaturan deadline, tampilkan semua, data kosong, dan gagal cloud. Layout dashboard diperiksa pada 1440 dan 360 px. Operasi tulis hanya diuji dengan backend tiruan, bukan database produksi.

Tahap 3 membagi editor menjadi Pasangan, Acara, Foto & galeri, Cerita, Musik & kutipan, dan Hadiah melalui `assets/js/admin-editor.js`. Field dipindahkan sekali saat setup dan tetap berada dalam DOM; pergantian bagian atau Form/Preview tidak memuat ulang data. Tab mendukung panah kiri/kanan, Home, dan End. Checklist membuka bagian yang tepat sebelum memfokuskan field atau tombol upload.

Desktop memakai form dan preview berdampingan; tablet/mobile berganti melalui Form/Preview. Preview ringkas mengikuti nama, tanggal acara pertama yang tersedia, dan cover dari input saat ini; tanpa data ia memakai placeholder berlabel, bukan pasangan/tanggal contoh. Preview lengkap melalui tombol undangan aktif atau preview Special 05 tetap memakai data tersimpan, bukan draft form. Renderer template penuh untuk draft belum tersedia.

Template editorial tanpa foto menyembunyikan bagian Foto & galeri serta upload foto cerita. Data foto/galeri/cerita lama tetap terisi di field tersembunyi dan tidak dibuang ketika menyimpan bagian lain. Label input dinamis terhubung ke kontrol. Perubahan teks, tambah/hapus cerita, dan tambah/hapus rekening memicu peringatan navigasi serta penanda perubahan belum disimpan.

Bar Simpan tetap terlihat di editor. Status “Tersimpan di perangkat ini” hanya tampil setelah percobaan simpan valid dan data lokal cocok; status ini tidak mengklaim keberhasilan cloud. Unggah foto/galeri mengikuti fungsi simpan langsung yang telah ada; autosave form secara menyeluruh belum ditambahkan. Toast tidak menangkap klik tombol dan ditempatkan di atas bar Simpan.

Verifikasi tahap 3: alur browser dengan backend tiruan untuk input lintas bagian, Form/Preview, simpan dan muat ulang konteks, tambah cerita/peringatan navigasi, keyboard tab, checklist menuju Foto, serta pemeliharaan foto/galeri/cerita tersembunyi pada Special 04. Layout diperiksa pada 360, 390, dan 1440 px. Pengujian ini tidak menulis ke database produksi.

Sisa P0: verifikasi menyeluruh aksesibilitas dan penerimaan seluruh alur admin. Autentikasi dan deployment belum diubah. ADM-01–ADM-09 belum dinyatakan lulus secara keseluruhan.


Tahap 4 menambahkan autosave setelah jeda 1 detik, draf mentah lokal, antrean delta persisten, retry, ekspor salinan, serta dialog konflik. Input yang tidak valid tetap menjadi draf lokal dan tidak dikirim. Status cloud hanya muncul setelah respons server; kegagalan dan konflik mempertahankan antrean. Perubahan dari tab lain tidak memuat ulang form aktif. Unggah menunggu pemrosesan dan menolak hasil gambar yang gagal.

Migrasi `supabase/migrations/20261016_order_revision.sql` telah diterapkan ke proyek Supabase pada 16 Oktober 2026: kolom revision dan trigger peningkatan versi terverifikasi. Penulisan pesanan memakai PATCH bersyarat ID + revision; pesanan baru memakai UUID dan POST. Konflik menawarkan perbandingan field, kirim delta lokal dengan pemeriksaan ulang versi, atau muat cloud setelah membuat cadangan lokal. Tidak ada fallback upsert untuk pesanan terhapus. RLS dan autentikasi tetap mengikuti konfigurasi sebelumnya. Perubahan yang tersinkron dapat langsung terlihat di undangan aktif.

Verifikasi logika tahap 4: 13 tes sinkronisasi dan 20 tes workspace lulus, mencakup antrean offline/pemulihan, perubahan saat request berjalan, revert, konflik berulang, quota, versi tidak tersedia, respons hilang, stream tab berbeda, serta request PATCH bersyarat. Uji UI memakai origin fixture terisolasi tanpa kredensial atau penulisan data produksi.

Uji browser tahap 4 mengonfirmasi autosave sukses, gagal koneksi dengan antrean tetap ada, konflik setelah cloud berubah, resolusi delta lokal, hasil tetap ada setelah login ulang, validasi nama kosong tanpa menulis cloud, dan pemulihan draf invalid setelah reload.


Tahap 5 mengganti mock editor dengan renderer HTML/CSS/JS template Special 03, Special 04, dan Special 05 yang dipetakan melalui registry alias eksplisit. Template tidak dikenal memiliki pesan belum didukung. Preview menerima data isi undangan yang dipilih dari form saat ini, termasuk draf invalid yang belum boleh dikirim ke cloud; nomor WhatsApp admin, catatan internal, pembayaran, RSVP, serta ucapan tamu tidak diteruskan.

Preview memakai iframe sandbox dengan origin terisolasi dan CSP yang menolak koneksi API/form. Data hanya di memori dan diteruskan lewat pesan yang diperiksa sumber serta tokennya, bukan URL, localStorage atau database. Script template lokal dipakai ulang; modul Special 05 digabung untuk berjalan di frame terisolasi. Jalur live template tetap memakai sumber data sebelumnya ketika bridge preview tidak ada. RSVP di preview dinonaktifkan dan tautan eksternal tidak dibuka. Preview draf ini bukan fitur draft/publikasi terpisah; autosave yang tersinkron masih dapat mengubah undangan aktif.

Mobile (390 px) dan Desktop (1280 px) memakai ukuran layout internal sebenarnya, kemudian diskalakan agar muat panel. Pergantian ukuran dan input tidak mengganti iframe; opening dan posisi scroll iframe tetap ada. Form/Preview mempertahankan bagian serta input editor; kembali ke form mengembalikan fokus/posisi baca. Audio dihentikan saat preview disembunyikan atau operator meninggalkan editor, dan lagu lama dilepas ketika input musik dikosongkan. Sumber gagal dimuat menyediakan Muat ulang preview.

Template lama diberi hook preview untuk memuat data secara eksplisit tanpa fallback contoh/cloud, membersihkan teks/foto contoh pada field kosong, dan tidak mengarang rekening dari array kosong. Perubahan ini terbatas pada mode bridge. HTML dinamis pada frame disaring dari elemen/atribut executable; iframe tidak memiliki akses ke storage atau DOM admin.


Verifikasi tahap 5: 46 tes otomatis lulus (21 workspace, 13 sinkronisasi, 4 kontrak preview, 8 layanan Special 05). Uji UI dengan backend tiruan mengonfirmasi tiga renderer, perubahan nama/acara/kutipan/foto saat cloud dibekukan, opening tidak diulang oleh pembaruan input, ukuran 390/1280 px, Form/Preview mempertahankan bagian dan input, pemutaran musik lalu berhenti saat Form dibuka, link bagian tetap di frame, serta kegagalan aset dan retry. Layout diperiksa pada layar 360, 390, dan 1440 px. Tombol RSVP dinonaktifkan dan jumlah penulisan cloud fixture tetap nol. Tidak ada isi pesanan produksi yang diedit selama pengujian.

