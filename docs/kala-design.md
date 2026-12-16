# Kala — Design

Kala adalah undangan foto editorial milik Nirka Studio. Foto prewedding menjadi pusat cerita; serif Italiana besar berdampingan dengan DM Sans sederhana. Warna #f5f3ed, #272724, #68685f, dan garis #cccac0 hanya berlaku pada template ini. Beranda tetap putih–cobalt.

## Komposisi

Sampul foto penuh, nama pasangan, tanggal, nama tamu, dan tombol buka. Setelah dibuka: masthead kecil, nama pasangan, navigasi ringkas, foto kedua dengan pembuka, kutipan opsional, profil foto/teks bergantian, paling banyak tiga bab cerita, countdown, kartu acara, galeri asimetris, hadiah opsional, RSVP, ucapan, lalu foto penutup lebar.

Desktop mulai 1024 px memakai panel editorial tetap di kiri dan undangan 420–580 px di kanan, mengikuti pola Romantic Doodle. Panel kiri memuat brand, judul besar, nama pasangan dan foto sampul dalam bingkai kecil. Kolom kanan memiliki scroll mandiri setinggi layar. Pada layar lebih kecil panel kiri disembunyikan; undangan memenuhi lebar yang tersedia hingga 700 px. Susunan isi mengikuti lebar kolom melalui container query: satu kolom, dengan cerita thumbnail dan teks ringkas agar panjang bacaan terkendali. Navigasi melekat membantu langsung menuju acara/RSVP. Tidak ada scroll otomatis atau penguncian scroll saat membaca. Opening berupa bukaan dua halaman 3,2 detik yang dapat dilewati.

## Gerak dan aksesibilitas

Saat tombol buka ditekan, dua bidang foto membuka dari tengah seperti halaman jurnal selama 3,2 detik. Nama pasangan dan garis tipis hadir sejenak di tengah; tombol lewati berada di luar layer dekoratif. Isi kemudian terbaca melalui transisi fokus 1,4 detik tanpa geser vertikal. Tanpa dukungan Web Animations API atau saat reduced motion aktif, isi langsung terbuka. Sampul mengekspos foto perlahan selama 3,6 detik. Teks scroll terbaca selama 1,6 detik tanpa pola naik berulang, foto tersingkap dari atas ke bawah selama 2,4 detik, dan kartu memiliki jeda maksimal 360 ms. Parallax foto pembuka dibatasi ±12 px. Hover dan garis navigasi diperlambat menjadi 600–1400 ms. Preferensi reduced motion mematikan animasi, transisi dan parallax. Semua aksi memakai tombol/tautan semantik; label formulir, status pengiriman, dialog foto dengan tombol tutup dan pengembalian fokus, kontras teks, dan focus ring dipertahankan. Musik opsional hanya diputar melalui tombol; dijeda ketika halaman tidak aktif atau preview ditutup.

## Foto

Demo menggunakan URL foto Unsplash yang tercatat di `invitation-kala/data.json`, bukan foto pasangan pengguna. Foto merupakan contoh komposisi, bukan satu sesi prewedding yang sama. Produksi mengambil `cover`, `wanitaPhoto`, `priaPhoto`, `gallery`, dan `stories[].photo` dari editor. Foto kedua memakai galeri kedua, lalu galeri pertama/foto sampul jika belum tersedia. Gambar rusak menampilkan fallback netral; foto demo tidak disisipkan ke pesanan aktif. Foto konten memakai lazy loading, sampul langsung dimuat. Google Fonts dan foto contoh memerlukan jaringan, dengan fallback font lokal.

## Audit sebelum implementasi

03 dan 04 menggunakan renderer klasik dengan overlay dan pemetaan field lama. 05 menggunakan `content.mjs` dengan service REST, mode demo/live/local/draft, sanitasi URL dan render textContent. Kala mempertahankan kontrak modular 05 dalam folder mandiri agar renderer lama tidak berubah. Admin merakit srcdoc, memasukkan service inline, membatasi jaringan dengan CSP dan menggunakan token/source/origin untuk pesan. Kala didaftarkan sebagai renderer modular pada runtime agar reset legacy tidak menimpa isinya.
