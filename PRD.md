# PRD — Homepage Nirka Studio

Diperbarui: 23 Oktober 2026. Status: diimplementasikan lokal, belum dipublikasikan; QA perangkat fisik untuk penyesuaian motion terakhir masih diperlukan.
Desain berlaku: [design.md](design.md). Dokumen admin: [docs/admin-PRD.md](docs/admin-PRD.md).

## 1. Tujuan dan pengguna
Membantu pasangan memahami layanan undangan digital, menemukan desain, mencoba demo, melihat harga, dan menghubungi Nirka Studio. Pengalaman utama dirancang untuk ponsel, dengan presentasi desktop yang ekspresif.

## 2. Lingkup
Rombak homepage menggunakan HTML/CSS/JavaScript vanilla. Meliputi navbar, hero HP, background animasi, katalog/filter, fitur, cara pesan, tulisan horizontal, harga, FAQ, dan konsultasi WhatsApp. Perubahan tersimpan di checkout lokal.

## 3. Alur pengunjung
1. Memahami layanan melalui hero dan ilustrasi undangan.
2. Menjelajahi katalog dan membuka demo tanpa formulir.
3. Membaca fitur, cara pesan, paket, dan FAQ.
4. Membuka WhatsApp dengan teks yang menyebut desain atau paket pilihan.
5. Menyepakati kebutuhan dan jadwal bersama studio sebelum pembayaran.

## 4. Kebutuhan dan kriteria penerimaan
| ID | Kebutuhan | Kriteria |
| --- | --- | --- |
| HOM-01 | Identitas baru | Mengikuti design.md versi final; palet putih–biru muda–cobalt konsisten di seluruh UI utama. |
| HOM-02 | Navigasi | Anchor benar; tujuan tidak tertutup navbar; menu mobile dapat dibuka dan ditutup lewat tombol, Escape, atau pemilihan tautan. |
| HOM-03 | Katalog | Tiga koleksi memiliki label, deskripsi, harga mulai, demo, dan CTA pesan. |
| HOM-04 | Filter | Semua / Minimal / Romantis / Floral menyaring kartu dan memperbarui aria-pressed. |
| HOM-05 | Identitas lintas perangkat | Matahari wordmark dirender sebagai SVG cobalt, sehingga tidak dapat berubah menjadi emoji berwarna di iPhone. |
| HOM-06 | Performa mobile | Adegan HP dan teks horizontal tetap scroll-driven, dengan dekorasi mobile yang dipangkas. Android hanya memperbarui konten undangan dan baris teks saat scroll; transform dekoratif lain dibuat statis untuk mengurangi beban. |
| HOM-05 | Demo | Membuka Special 03/04/05 tanpa ID pesanan nyata; nama dan tanggal ilustratif. |
| HOM-06 | Pemesanan dan konsultasi | CTA desain/paket menuju order.html dengan pilihan terisi; konsultasi umum ke WhatsApp 6285606797629. Form membangun ringkasan ter-encode; tidak mengirim pesan otomatis. |
| HOM-07 | Harga | Starter Rp149.000, Premium Rp249.000, VIP Rp399.000; durasi, revisi, dan fitur mengikuti penawaran yang ditampilkan. |
| HOM-08 | FAQ | Dapat dibuka dengan pointer/keyboard; menjelaskan demo, data, jadwal, revisi, dan foto. |
| HOM-09 | Mobile | Tata letak menyesuaikan <=720px; seluruh aksi tersedia tanpa hover; tanpa overflow dokumen pada 360px. |
| HOM-10 | Aksesibilitas | Bahasa id, landmark, heading, skip link, fokus, state tombol, dan reduced motion tersedia. |
| HOM-11 | Klaim | Tidak membuat testimoni, statistik, atau janji pengerjaan yang belum terbukti. |
| HOM-12 | Motion pendukung | Reveal 850ms satu kali per elemen; stagger kartu 110ms; ticker 32 detik dapat dijeda dan salinannya aria-hidden. |
| HOM-13 | HP dan background | HP mengecil, isi layar bergeser, kartu masuk bertahap sesuai scroll dua arah; gelombang memiliki kontrol jeda; tanpa scroll hijacking. |
| HOM-14 | Navbar kapsul | Fixed mengambang, putih dengan teks gelap dan CTA cobalt; panel mobile membulat; menghindari tumpang tindih konten/anchor. |
| HOM-15 | Konsistensi warna | Navbar dan Premium terang; hero, fitur, harga, FAQ, dan penutup satu keluarga putih–biru. Preview undangan mengikuti warna karya. |
| HOM-16 | Tulisan horizontal | Setelah Cara pesan, sebelum Harga; teks masuk dari luar kanan dan keluar penuh ke kiri; gerak mengikuti scroll native, dapat dibalik. |

## 5. Perilaku motion final
### Adegan HP
Section 400svh desktop / 380svh mobile. Jeda awal 6%. Copy hero memudar pada 6–34%; HP mengecil hingga 83% pada 6–46%; judul kedua tampil pada 30–52%; kartu muncul bertahap pada 38–72%; isi layar bergeser pada 30–94%. Background gelombang bergerak dalam loop 28 detik dan dapat dijeda. Data di HP bersifat ilustratif.

### Tulisan horizontal
Pesan “Untuk cerita kalian. Untuk hari yang berarti.” dan simbol dekoratif. Section 360svh desktop / 340svh mobile. Posisi awal = viewport + 48px: tidak ada potongan teks yang terlihat sebelum bergerak. Jeda 0–4%; perjalanan 4–94%; jeda akhir 94–100%. Posisi akhir = minus lebar penuh baris dikurangi 48px: simbol terakhir juga sudah keluar sebelum Harga masuk. Lebar dihitung ulang setelah font siap dan resize.

### Fallback
Reduced motion menampilkan section statis, teks membungkus, tanpa gelombang/ticker/reveal otomatis; isi HP dapat digulir manual. Tanpa JS, konten dasar tetap tersedia. Teks horizontal memiliki heading lengkap untuk pembaca layar dan duplikat visual aria-hidden. Animasi aktif berhenti ketika dokumen tersembunyi.

## 6. Sumber konten dan penawaran
Harga dan nomor WhatsApp berasal dari homepage sebelumnya. Pemetaan katalog: Warta → Warta (dulu Editorial Minimal / Special 04; `?design=editorial` dan URL `invitation-special-04/` tetap diarahkan ke Warta); Romantic Doodle → Special 05; Sekar → Sekar (dulu Botanical Romance / Special 03; `?design=botanical` dan URL `invitation-special-03/` tetap diarahkan ke Sekar). Harga kartu adalah harga mulai, bukan jaminan kebutuhan custom termasuk.
Starter: aktif 3 bulan, 2 kali revisi. Premium: aktif 6 bulan, 3 kali revisi. VIP: aktif 12 bulan, penyesuaian warna/font dan domain sesuai kesepakatan. Fitur bergantung desain/paket. Pemilik perlu memverifikasi harga, domain, ruang lingkup revisi, dan penawaran sebelum publikasi. Tidak menjanjikan QR check-in atau pengerjaan 6 jam.

## 7. Di luar lingkup
Kuis gaya, personalisasi nama di homepage, bilingual, mode orang tua, bundle acara, akun pelanggan, pembayaran online, analytics, backend baru, dan perubahan admin/renderer. Tidak menampilkan testimoni placeholder.

## 8. Hasil verifikasi dan pekerjaan tersisa
- Sintaks assets/js/home.js: pemeriksaan terakhir lolos.
- Referensi aset lokal dan anchor: telah diperiksa.
- Browser desktop/mobile: hero, fase HP/kartu, navbar, serta menu dan anchor katalog pernah diperiksa.
- Mobile 390px: dokumen tidak overflow; target katalog berada di bawah navbar.
- Tulisan horizontal: pergeseran pernah diamati di browser tanpa overflow pada viewport 1280px.
- Jarak scroll yang diperlambat serta koreksi posisi awal/akhir terbaru: sudah diterapkan, perlu pemeriksaan browser ulang untuk memastikan seluruh rangkaian final.
- Reduced motion: fallback diimplementasikan; belum diuji langsung melalui pengaturan sistem.
- Belum dipublikasikan. Harga/penawaran memerlukan verifikasi pemilik sebelum rilis.

Dokumen ini menggabungkan seluruh revisi menjadi spesifikasi aktif; catatan palet dan tempo lama tidak lagi menjadi acuan.

Penyesuaian HOM-02/HOM-14: ukuran menu navbar desktop/tablet dan CTA menjadi 14px; panel mobile 15px dan tombol Menu 13px. Jarak antarmenu menyesuaikan lebar tablet agar label lebih terbaca dan tetap muat.

## HOM-17 — Perbaikan responsif
Navigasi panel <=960px; katalog 1/2/3 kolom mengikuti ruang; harga satu kolom <=960px. Pada layar pendek <=600px dan ponsel <=720px dengan tinggi <=740px, gunakan scene statis yang dapat digulir biasa agar konten tidak terpotong/bertumpuk. Pertahankan warna putih–biru, keterbacaan navigasi, dan animasi pada viewport yang cukup tinggi. Evaluasi ulang ketika orientasi berubah.
Validasi browser: delapan ukuran perwakilan 320×568 hingga 1440×900, termasuk tablet dan 844×390 landscape; tidak ditemukan overflow horizontal dokumen. Sintaks JS lolos. Tetap perlu pemeriksaan pada perangkat fisik untuk variasi browser dan perubahan address bar mobile.

## ORD-01 — Alur pemesanan dari homepage
Tambahan scope yang disetujui: perbarui order.html ke gaya homepage dan sambungkan CTA desain/paket. Empat langkah: pilih desain, pilih paket, data awal, ringkasan. Data wajib: nama pemesan dan nomor WhatsApp 8–15 digit; opsional: nama pasangan, tanggal, catatan. Pilihan/data bertahan saat berpindah langkah dalam sesi halaman.
CTA desain/paket membuka order.html dengan identifier allowlist dan preselect pilihan yang sesuai. Identifier invalid ditolak dengan notice; harga URL tidak dipercaya. Sebelum maju dan sebelum membuka WhatsApp, validasi data. Ringkasan harus mencerminkan pilihan terakhir dan dapat diperbaiki dengan tombol Sebelumnya. Nomor tujuan 6285606797629; pesan memuat nama desain dan renderer, paket/harga, data awal, serta permintaan konfirmasi jadwal/harga akhir. Membuka WhatsApp tidak otomatis mengirim pesan.
Tidak membuat nomor pesanan, menyimpan ke ns_pesanan/localStorage, atau menjanjikan pencatatan server. Pencatatan resmi dilakukan setelah percakapan dan konfirmasi studio. Tidak ada pembayaran otomatis maupun janji pengerjaan kilat. Konten harga/fitur mengikuti homepage. Form menggunakan radio native, label, fokus heading, error terhubung field, dan layout responsif. Parameter URL hanya berisi pilihan produk, bukan data pribadi.

Validasi ORD-01: sintaks home.js dan order.js lolos. Browser memverifikasi preselect Romantic Doodle/Premium, penolakan data wajib kosong, perpindahan hingga ringkasan, serta href WhatsApp dengan pilihan dan data contoh yang benar. Tombol akhir tidak diklik dan pesan tidak dikirim. Ringkasan diperiksa pada lebar 320/390/768/1024/1440px tanpa overflow horizontal. Data tidak dicatat ke admin/server.

## REL-01 — Favicon dan metadata rilis
Sudah dibuat: favicon SVG/ICO/PNG, Apple icon 180px, dan social-preview.png 1200×630px. Kedua halaman memiliki satu title, description, Open Graph, Twitter card, locale id_ID, dan site name. Homepage memakai robots index/follow; halaman pemesanan noindex/follow untuk menghindari pengindeksan form serta varian query produk.
Domain dikonfirmasi pengguna: https://nirka.id/. Konfigurasi site-metadata.json telah diperbarui dan generator dijalankan dengan base URL tersebut. URL gambar absolut, canonical, og:url, dan WebSite JSON-LD homepage sudah ditulis. Jalankan `python scripts/configure-site-metadata.py` setelah mengubah konfigurasi metadata.
Validasi lokal: title tidak duplikat, referensi favicon ditemukan, dimensi gambar 1200×630 diperiksa, dan layout social preview ditinjau visual. Canonical dan URL gambar absolut diverifikasi sesuai nirka.id; preview WhatsApp aktual, crawl publik, dan deployment belum diverifikasi. robots directive bukan kontrol akses data.

Penyesuaian HOM-13: perbesar seluruh judul kartu pendamping HP menjadi 16px dan deskripsi 14px pada desktop/tablet. Versi ringkas mobile 12px; versi statis mobile 15px/13px. Padding dan jarak teks menyesuaikan.

## HOM-18 — Fokus penjualan dan aksen pernikahan
Disetujui setelah diskusi: perjelas hero sebagai undangan pernikahan digital dengan harga mulai Rp149rb, CTA katalog dan WhatsApp. Pertahankan putih–biru, navbar terang, animasi HP, animasi teks horizontal, dan tidak ada testimoni.
Demo scroll memperlihatkan cover/cerita, acara, dan ilustrasi RSVP. Kartu manfaat memperoleh penekanan sesuai bagian layar yang terlihat. RSVP di mockup bukan formulir aktif; pengguna mencoba fitur sebenarnya melalui tautan demo.
Katalog: pertahankan kelima koleksi yang ada (termasuk Kala/Laras), count benar, CTA Pesan + nama desain menuju order.html. Tampilkan indikasi kebutuhan foto pada desain relevan. Aksen wedding: foto ilustratif cincin/pita, amplop dengan kartu monogram, dan SVG cincin. Jangan mengklaim foto sebagai hasil kerja pelanggan.
Paket: tabel perbandingan berdasarkan fitur/harga yang sudah ada; Starter 3 bulan/2 revisi, Premium 6 bulan/3 revisi, VIP 12 bulan/revisi didiskusikan. Jelaskan hasil akhir, bantuan, dan kebutuhan konfirmasi. FAQ dekat harga menjawab data belum lengkap, tanpa foto, tambahan biaya. Tidak mengarang diskon, batas waktu, atau janji pengerjaan.
Pesan horizontal: “Pilih desainnya. Kami bantu siapkan undangannya.” Endpoint scroll tetap berdasarkan lebar aktual tulisan; jeda dan tempo dipertahankan.
Validasi lokal: sintaks JS lolos, referensi lokal ditemukan, browser empat ukuran 320–1440px tanpa overflow dokumen; hero dan ilustrasi katalog diperiksa visual. Tabel menggunakan area scroll tersendiri. Aset/prompt tercatat di docs/homepage-sales-assets.md. Belum dipublikasikan.

## HOM-19 — Background cincin bertaut
Permintaan pengguna mengganti gelombang dengan dua cincin. SVG hero kini menampilkan sepasang cincin tipis yang mendekat dan bertaut menurut progress scroll 3–50%, serta gerak napas pelan 28 detik. Kontrol jeda, reduced motion, dan pause tab tersembunyi tetap berlaku. Tidak mengubah adegan produk maupun isi penawaran. Sintaks home.js lolos; verifikasi visual akhir masih diperlukan.

Revisi HOM-19: pengguna memilih bayangan dedaunan sebagai pengganti cincin. Background hero kini SVG dekoratif berulang dengan gerak diagonal stabil 65 detik, warna biru pucat dan blur; tidak mengikuti progress scroll. Seluruh perilaku jeda dan reduced motion dipertahankan. Sintaks JS lolos; tampilan akhir perlu diperiksa visual.

## HOM-20 — Ilustrasi pesta pernikahan dan daun
Permintaan terbaru: mempelai di panggung pernikahan, beberapa tamu di depan, daun berjatuhan. Implementasi hero memakai ilustrasi watercolor imagegen dengan palet putih–biru; gambar merupakan ilustrasi fiktif. Komposisi disesuaikan terhadap HP dan overlay keterbacaan. Animasi daun CSS 12 buah desktop/6 mobile, bergerak 25–37 detik dengan rotasi ringan. Dapat dijeda, berhenti saat tab tersembunyi, dan tidak tampil bergerak pada reduced motion. Menggantikan background pola bayangan daun, tanpa mengubah penawaran atau mekanisme scroll utama. Pemeriksaan lokal: JS dan referensi aset lolos; desktop/mobile 390×844 diamati tanpa overflow dokumen. Belum dipublikasikan.

## HOM-21 — Stationery sebagai background pesan horizontal
Ganti ornamen lingkaran pada adegan tulisan dengan kartu koleksi, amplop, monogram, dan pita. Pertahankan teks bergerak di depan, area tengah lega, putih–biru, tempo serta posisi awal/akhir sebelumnya. Dekorasi bergerak sedikit berlawanan arah mengikuti scroll; tidak menambah interaksi produk palsu. Mobile lebih ringkas dan reduced motion statis. Aset koleksi yang sudah ada dipakai ulang. Pemeriksaan sintaks dan referensi lokal lolos; tampilan desktop ditinjau di browser.

## HOM-22 — Tanpa nama orang pada ilustrasi pemasaran
Ganti nama pasangan contoh pada homepage, dekorasi background, pilihan desain di halaman order, dan gambar social preview dengan tulisan netral yang relevan dengan pernikahan. Renderer demo dan data pelanggan tetap berada di luar perubahan ini. Pemeriksaan teks memastikan nama contoh sebelumnya tidak tersisa di HTML homepage/order.

Penyesuaian copy preview: judul generik Our Wedding menggantikan Nama kalian; data isian pengguna tetap tidak diubah.
