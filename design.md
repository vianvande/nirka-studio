# Nirka Studio — Desain Homepage

Diperbarui: 23 Oktober 2026. Dokumen ini menjelaskan desain yang berlaku saat ini.
Implementasi: `index.html`, `assets/css/home.css`, `assets/js/home.js`.
Produk: [PRD.md](PRD.md). Dokumen admin: [docs/admin-design.md](docs/admin-design.md).

## 1. Arah visual
Modern editorial yang terang, hangat, dan ekspresif. Referensi gerak berasal dari Tellet dan dua rekaman layar pengguna. Komposisi, ilustrasi, dan pesan disesuaikan untuk undangan digital Nirka.

## 2. Palet final
| Peran | Warna |
| --- | --- |
| Latar utama dan navbar | #fafbff |
| Latar section ringan | #edf1ff |
| Latar penekanan / Premium | #e5ebff |
| Aksen, CTA, tautan | #294de8 |
| Teks utama | #283247 |
| Teks sekunder | #69738a |
| Garis pemisah | #dce3f3 |

Navbar, hero, fitur, harga, FAQ, dan penutup memakai keluarga putih–biru yang konsisten. Premium menggunakan permukaan biru muda. Ilustrasi dan isi contoh undangan mempertahankan warna asli koleksinya.

## 3. Tipografi dan layout
Manrope untuk judul dan wordmark; DM Sans untuk isi; Georgia italic untuk penekanan romantis. Font sistem menjadi fallback. Judul besar, tracking rapat, paragraf pendek, label kecil berjarak. Lebar konten maksimum 1280px; inset utama desktop 56px, tablet 32px, mobile 20px. Radius section 48px desktop / 30px mobile. Kartu dan preview membulat dengan shadow lembut; tombol berbentuk pil.

## 4. Navbar
Kapsul fixed mengambang, latar putih, teks gelap, CTA cobalt. Maksimum 1280px; inset desktop 32px dan top 16px. Logo di kiri, menu di tengah, konsultasi di kanan. Mobile <=720px: inset 14px, top 12px, logo dan tombol Menu; panel putih terpisah, radius 25px. Tombol plus berputar saat terbuka. aria-expanded, Escape, dan penutupan setelah memilih tautan tersedia. Offset anchor menjaga tujuan di bawah navbar.

Tanda matahari pada logo memakai SVG garis berwarna cobalt, bukan karakter emoji. Bentuk dan warnanya karena itu sama di iPhone, Android, dan desktop.

## 4.1 Performa mobile
Pada layar <=720px, elemen dekoratif di adegan scroll dikurangi: empat daun jatuh, dua kartu stationery utama, dan mockup HP memakai compositing transform yang lebih ringan. Gerak utama—scroll isi mockup dan teks horizontal—tetap dipertahankan. Perangkat mobile hanya memperbarui gerak utama tersebut; perpindahan badan ponsel, urutan kartu manfaat, dan putaran stationery dibuat statis agar scrolling Android lebih ringan.

## 5. Susunan halaman
1. Hero dengan mockup HP dan adegan scroll undangan.
2. Pita teks cobalt berjalan dengan tombol jeda.
3. Katalog tiga koleksi dan filter Semua / Minimal / Romantis / Floral.
4. Fitur pada permukaan biru muda.
5. Tiga langkah pemesanan.
6. Adegan tulisan horizontal besar.
7. Paket Starter, Premium, dan VIP.
8. FAQ native accordion.
9. CTA penutup dan footer.

## 6. Adegan HP dan background
Stage sticky setinggi viewport, navbar mengambang di atasnya. Rentang section 400svh desktop / 380svh mobile; progress mengikuti scroll native dua arah.
- 0–6%: jeda awal.
- 6–34%: copy hero memudar dan bergerak naik.
- 6–46%: HP mengecil menjadi 83% dari ukuran awal.
- 30–52%: judul kedua muncul.
- 38–72%: tiga kartu muncul bergantian.
- 30–94%: isi layar HP bergeser dari cover ke sambutan, acara, dan penutup.
- Background gelombang SVG bergerak horizontal dalam loop 28 detik. Tint biru berubah mengikuti scroll. Tombol Jeda background menghentikan loop.

Ukuran HP menyesuaikan viewport, maksimum 610px desktop / 650px layar besar. Mobile: teks di atas, HP di bawah, kartu ringkas tiga kolom. Isi HP adalah ilustrasi data contoh, bukan renderer pesanan langsung.

## 7. Adegan tulisan horizontal
Posisi setelah Cara pesan, sebelum Harga. Pesan: “Untuk cerita kalian. Untuk hari yang berarti.” diikuti simbol dekoratif.
- Rentang section: 360svh desktop / 340svh mobile; stage sticky setinggi viewport.
- Posisi awal: lebar viewport + 48px, sepenuhnya di luar sisi kanan, termasuk fallback CSS.
- 0–4%: jeda awal; teks belum terlihat.
- 4–94%: baris bergerak linear ke kiri mengikuti scroll.
- Posisi akhir: minus seluruh lebar baris dikurangi 48px. Termasuk simbol, seluruh teks sudah keluar sebelum Harga masuk.
- 94–100%: jeda akhir. Scroll balik membalik gerak secara proporsional.
- Bentuk garis organik di belakang bergeser dan berputar mengikuti progress.

Heading lengkap tersedia sekali untuk pembaca layar; baris visual duplikat aria-hidden. Area stage memotong konten agar baris tidak membuat overflow horizontal dokumen.

## 8. Animasi pendukung dan aksesibilitas
Reveal elemen sekali saat memasuki viewport: 850ms, cubic-bezier(.22,1,.36,1). Kartu katalog, langkah, dan harga memakai stagger 110ms. Pita teks berjalan linear 32 detik, dapat dijeda lewat tombol/hover/fokus; salinan dekoratif aria-hidden. Tab tersembunyi menjeda animasi aktif.

Reduced motion: tanpa stage sticky, gerak horizontal, gelombang otomatis, atau reveal. Pesan horizontal membungkus menjadi section statis; isi HP dapat digulir manual. Tanpa JavaScript, konten dasar tetap terlihat secara statis. Tidak mengambil alih wheel/touch.

Skip link, landmark, heading, fokus terlihat, aria-pressed untuk filter, aria-expanded untuk menu, dan alt kosong pada gambar dekoratif tersedia. CTA demo tetap terlihat tanpa hover.

## 9. Konten dan batas
Katalog: Warta → Warta (dulu Editorial Minimal / Special 04); Romantic Doodle → Special 05; Sekar → Sekar (dulu Botanical Romance / Special 03). Preview HTML/CSS memberi gambaran gaya; demo membuka renderer asli dengan data contoh.
Harga mengikuti penawaran terdahulu: Rp149rb / Rp249rb / Rp399rb. Pemilik perlu memverifikasi fitur paket, domain, revisi, dan penawaran sebelum publikasi. Tidak memuat testimoni, statistik pelanggan, atau janji pengerjaan yang belum dibuktikan.
Kuis, personalisasi nama, bilingual, mode orang tua, dan bundle acara belum termasuk. Admin dan backend di luar lingkup homepage ini.

## 10. Status pemeriksaan
Sintaks JS serta referensi aset/anchor telah diperiksa. Browser desktop/mobile pernah memverifikasi hero, transisi HP, menu, dan navigasi katalog. Adegan horizontal pernah diamati bergerak tanpa overflow. Perubahan tempo terakhir dan koreksi posisi awal/akhir lolos pemeriksaan sintaks; perilaku finalnya masih perlu pemeriksaan browser ulang. Reduced motion belum diuji melalui pengaturan sistem. Implementasi lokal, belum dipublikasikan.

### Keterbacaan navigasi
Menu navbar dan CTA konsultasi berukuran 14px pada desktop/tablet, dengan bobot 500 untuk menu. Panel navigasi mobile dan CTA 15px; tombol Menu 13px. Jarak menu tablet 20px dan jarak logo–navigasi 25px menjaga ruang pada viewport sekitar 870px.

## Responsive — pembaruan 17 Oktober 2026
Navbar memakai menu panel pada lebar <=960px. Katalog: tiga kolom >=1100px, dua kolom 721–1099px, satu kolom <=720px. Harga memakai satu kolom pada <=960px. Grid memiliki minmax(0,1fr), CTA dapat membungkus, dan heading/ornamen penutup mengecil pada layar sempit.
Adegan sticky diganti alur statis pada tinggi <=600px, serta pada ponsel <=720px dengan tinggi <=740px agar teks dan HP tidak bertumpuk. Isi layar HP dapat digulir manual pada mode statis. Layar yang cukup tinggi mempertahankan animasi dan tempo scroll sebelumnya. Breakpoint tinggi dievaluasi kembali saat orientasi/viewport berubah.
Pemeriksaan browser: 320×568, 360×800, 390×844, 768×1024, 870×715, 1024×768, 1440×900, dan 844×390. Lebar dokumen tidak melampaui viewport pada kedelapan ukuran. Landscape beralih ke mode statis. Ini pemeriksaan ukuran perwakilan, bukan klaim seluruh perangkat telah diuji.

## Halaman pemesanan
Implementasi tambahan: order.html, assets/css/order.css, assets/js/order.js. Memakai keluarga putih–biru, kapsul header, tipografi Manrope/DM Sans, kartu pilihan native radio, dan ringkasan samping. Alur: Desain → Paket → Data singkat → Ringkasan → WhatsApp. Pada <=1100px pilihan desain dan paket satu kolom; <=760px ringkasan berpindah ke bawah form. Input 16px menghindari pembesaran otomatis di ponsel. Error dekat field, role alert global, heading mendapat fokus saat berpindah, step aktif aria-current. Nilai pengguna di ringkasan memakai textContent.
CTA katalog homepage membawa design=warta/romantic/sekar (tautan lama design=editorial dan design=botanical tetap diterima); CTA paket membawa package=starter/premium/vip. Halaman pesanan memvalidasi identifier melalui registry lokal. Harga dihitung dari registry, bukan query URL. Konsultasi umum tetap langsung ke WhatsApp. Data form tidak disimpan ke localStorage/admin; tidak ada klaim pesanan tersimpan. Ringkasan dikirim hanya jika pengguna melanjutkan dan mengirim sendiri di WhatsApp.

## Identitas browser dan preview berbagi
Favicon n + bintang cobalt: SVG, ICO 16/32/48px, PNG 16/32px, dan Apple touch icon 180px di assets/brand/. Social preview 1200×630px memakai wordmark, headline “Undangan digital. Cerita kalian.”, komposisi kartu undangan ilustratif, serta palet putih–biru. File: assets/brand/social-preview.png. Ilustrasi nama/tanggal bukan undangan pelanggan.
Homepage dan pemesanan memakai title/description terpisah, Open Graph dan Twitter large image. Metadata ditulis statis agar tersedia tanpa menjalankan JavaScript. Sumber konfigurasi: site-metadata.json; generator: scripts/configure-site-metadata.py.
Domain publik dikonfirmasi pengguna: https://nirka.id/. Canonical homepage/pemesanan, og:url, URL gambar absolut, dan WebSite structured data sudah ditulis statis. Preview WhatsApp aktual masih perlu diperiksa sesudah deployment.

### Keterbacaan kartu adegan HP
Ketiga kartu pendamping memakai judul 16px dan deskripsi 14px pada desktop/tablet, line-height 1.35/1.5, serta jarak judul–deskripsi 6px. Kartu ringkas pada adegan mobile memakai judul 12px; layout statis mobile memakai judul 15px dan deskripsi 13px.

## Homepage penjualan undangan pernikahan — 18 Oktober 2026
Arah terbaru yang disetujui: lebih jelas menjual jasa undangan pernikahan, tanpa testimoni. Hero menyebut produk, harga mulai Rp149rb/satu kali bayar, serta CTA Lihat desain dan Konsultasi WhatsApp. Mekanisme scroll HP dan teks horizontal dipertahankan beserta tempo pelan dan loop gelombang 28 detik.
Mockup HP dilengkapi ilustrasi RSVP nonaktif. Tiga kartu menjelaskan desain personal, detail acara, dan konfirmasi hadir; kartu yang sesuai bagian layar memperoleh border/permukaan penekanan. Ringkasan manfaat mengikuti isi ilustratif, bukan metrik atau data pelanggan.
Katalog tetap mencakup desain yang sudah ada, termasuk Kala dan Laras; count disesuaikan lima koleksi. CTA menyebut nama desain. Caption Editorial Minimal menyebut tanpa foto; Kala menyebut foto/editorial. Tambahan blok wedding di dekat katalog memakai foto detail cincin/pita, monogram A & R, amplop CSS, dan ilustrasi cincin garis. Foto diberi label ilustrasi. Sumber dan prompt: [docs/homepage-sales-assets.md](docs/homepage-sales-assets.md).
Harga dilengkapi tabel perbandingan fitur, masa aktif, revisi; tabel dapat digulir horizontal secara lokal di layar kecil. Setelahnya dijelaskan hasil akhir berupa tautan, bantuan sesuai paket, dan konfirmasi sebelum pembayaran. Tiga pertanyaan dekat harga membahas data belum lengkap, pilihan tanpa foto, dan tambahan biaya.
Tulisan scroll sekarang: “Pilih desainnya. Kami bantu siapkan undangannya.” Ukuran baris tetap diukur ulang untuk titik masuk/keluar penuh. Tidak menambah pembayaran, klaim kecepatan, diskon, testimoni, atau bukti pelanggan fiktif.
Pemeriksaan: sintaks home.js lolos; semua aset/tautan lokal homepage ditemukan; viewport 320×568, 390×844, 870×715, 1440×900 tidak meluber horizontal. Hero dan blok wedding diperiksa visual di browser. Fitur RSVP pada mockup jelas ilustratif; tautan demo yang tersedia tetap menjadi tempat mencoba produk.

## Background dua cincin — 18 Oktober 2026
Menggantikan SVG gelombang hero dengan dua cincin garis tipis biru muda. Keduanya bergerak mendekat pada progress 3–50% adegan HP hingga bertaut; masking pada dua perpotongan membentuk kesan saling mengait. Loop napas/rotasi sangat ringan 28 detik tetap memberi gerak saat halaman diam. Tombol Jeda background dan jeda tab tersembunyi mengendalikan loop. Reduced motion memakai cincin statis yang bertaut. SVG dekoratif aria-hidden dan tidak menerima pointer. Scroll HP, tulisan horizontal, dan palet putih–biru dipertahankan.

## Background bayangan dedaunan — 18 Oktober 2026
Menggantikan cincin hero dengan pola SVG dedaunan berulang, biru pucat, blur lembut, opacity rendah. Pola bergerak diagonal konstan melalui background-position dalam loop linear 65 detik; perpindahan sama dengan satu tile sehingga loop menyambung tanpa bidang kosong pada layar besar. Area tengah dilunakkan dengan mask untuk menjaga keterbacaan. Jeda background, pause tab tersembunyi, dan reduced motion tetap berlaku. Adegan HP dan teks horizontal tetap dipertahankan.

## Background pelaminan watercolor dan daun jatuh — 18 Oktober 2026
Background hero terkini menggantikan pola bayangan dedaunan: ilustrasi watercolor mempelai di pelaminan dengan tamu terlihat dari belakang. Aset putih–biru assets/brand/wedding-ceremony.webp; sumber/prompt di docs/homepage-sales-assets.md. Posisi desktop digeser agar mempelai terlihat di sisi HP; crop mobile menyesuaikan. Lapisan putih menjaga teks terbaca.
Daun CSS dekoratif jatuh kontinu dengan durasi bervariasi 25–37 detik dan jeda awal negatif, ditambah putaran lembut. Desktop 12 daun; mobile 6. Tidak menghalangi interaksi dan disembunyikan dari accessibility tree. Jeda background dan tab tersembunyi menghentikan jatuh/putaran; reduced motion menghilangkan daun bergerak. Scroll HP dan teks horizontal dipertahankan. Ilustrasi tidak merepresentasikan pelanggan nyata.
Pemeriksaan browser desktop dan 390×844: gambar termuat, layout tidak overflow horizontal; referensi lokal dan sintaks home.js lolos pemeriksaan.

## Background stationery pada teks horizontal — 18 Oktober 2026
Bentuk lingkaran abstrak diganti komposisi kartu editorial, Romantic Doodle, kartu bernuansa Laras, amplop terbuka bermonogram, serta pita. Semuanya berupa HTML/CSS dengan SVG koleksi lokal. Komposisi bersifat dekoratif aria-hidden dan tidak menerima pointer. Posisi di sudut atas/bawah, dengan mask yang melunakkan area tengah agar teks utama terbaca.
Scroll menggeser elemen hingga ±45px dalam arah berlawanan, dengan rotasi kecil ±3 derajat. Tidak menambahkan loop otomatis atau mengubah tempo/endpoint teks utama. Mobile mengecilkan kartu dan menghilangkan pita tambahan; reduced motion mempertahankan susunan statis. Caption tetap berpusat dengan permukaan biru muda transparan untuk keterbacaan.
Validasi: sintaks JS dan seluruh referensi lokal lolos; komposisi diperiksa visual pada browser desktop.

## Teks ilustrasi netral
Preview homepage, dekorasi stationery, kartu pilihan order, serta social preview memakai kata generik “Our Wedding”, “Hari bahagia”, dan “Janji selamanya”, bukan nama pasangan contoh. Monogram dekoratif diganti identitas Nirka/hati. Konten di renderer demo template tidak diubah pada pekerjaan ini. Tidak menyentuh input atau data pelanggan.

Penyesuaian copy preview: judul generik Our Wedding menggantikan Nama kalian; data isian pengguna tetap tidak diubah.
