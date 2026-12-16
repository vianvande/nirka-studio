# Laras — PRD

## Tujuan

Menambah undangan modern heritage yang hangat dan tetap kuat tanpa foto. Target pasangan yang menyukai suasana tradisi dengan komposisi khas dan informasi acara yang mudah ditemukan. Setelah masukan pengguna bahwa UI awal terlalu menyerupai template umum, Laras memakai komposisi isi khas di dalam kolom undangan dengan konsep jalinan yang terasa pada susunan ruang, bukan sekadar warna dan ornamen. Pengguna memilih Laras terlebih dahulu; Niskala menunggu sampai Laras selesai dan tidak termasuk implementasi ini.

## Cakupan

- Folder `invitation-laras/`, data contoh fiktif Sekar dan Bagas, desain responsif, pembukaan singkat yang dapat dilewati.
- Data pesanan dari integrasi Supabase yang sudah tersedia; nama tamu dari `to`.
- Profil dan orang tua, kutipan, cerita, countdown berzona waktu, acara/peta/kalender, galeri/lightbox, hadiah/salin rekening, musik, RSVP dan ucapan.
- Foto, cerita, kutipan, galeri, hadiah, dan musik bersifat opsional. Acara kosong tidak membuat kartu kosong. Tidak mengambil foto dari demo untuk pesanan aktif.
- Katalog homepage, pilihan order, pemetaan folder admin, validasi dan preview draf terisolasi.
- Dokumen desain dan PRD tersendiri.

## Kontrak perilaku

Tanpa `id` memuat demo lokal dan tidak menulis database. Dengan `id` memuat hanya pesanan tersebut; jika gagal tampilkan status dan coba lagi. `preview=local` hanya memakai ID yang sama. Preview draf mengikuti pesan token/source/origin yang sudah ada dan memblokir submit. RSVP live melaporkan sukses setelah POST berhasil; gagal mempertahankan input. Countdown dan kalender memakai waktu absolut yang sama. Salin rekening menampilkan hasil clipboard sebenarnya.

## Penerimaan

Laras muncul dan dapat dipilih di katalog/order/admin; pesanan tanpa foto dapat lengkap. Ponsel dan desktop tanpa overflow horizontal. Opening, lewati, keyboard, reduced motion, nama panjang, foto opsional, konten kosong dan status gagal diverifikasi. Kontrak data dan regresi admin diuji secara lokal.

## Batas pekerjaan

Hosting dan domain tetap ditunda. Tidak menguji pesanan Kala atau mengirim RSVP produksi. Tidak memodifikasi skema Supabase atau koleksi lain. Validasi lokal tidak membuktikan izin RLS atau keberhasilan pengiriman produksi; pengujian live dilakukan terpisah sesuai persetujuan pengguna.

## Verifikasi lokal — 18 Oktober 2026

45 tes kontrak dan regresi admin/Kala/Laras lulus. Pemeriksaan browser dengan viewport iframe 360, 390, 768, 1024 dan 1440px lulus: lebar tidak overflow, nama tamu dari URL, galeri/hadiah kosong tersembunyi, profil tanpa placeholder foto, skip opening dan fokus judul, serta kembali ke sampul. Renderer aktual pada preview draf admin selesai memuat dengan profil draf dan tombol kirim dinonaktifkan. Halaman order memilih Laras melalui `?design=laras`. Formulir demo berhasil menambahkan ucapan sementara dengan status tidak dikirim ke database. Sampul disimpan di `scratch/laras-preview.png`.

Reduced motion diperiksa pada implementasi CSS/JS, belum melalui emulasi preferensi sistem. Foto opsional, musik, clipboard dan penyimpanan RSVP live belum diuji pada pesanan nyata.

## Revisi komposisi — 18 Oktober 2026

Panel desktop dan kolom undangan sempit dihapus. Desktop dan mobile memakai scroll dokumen. Sampul asimetris, ilustrasi simpul SVG khusus, profil berpasangan tanpa kartu, cerita tiga kolom, countdown/acara dalam satu bentangan, formulir surat balasan bergaris bawah, dan penutup tipografi besar menggantikan susunan awal. Kartu katalog/order menggunakan ilustrasi yang sama. Kontrak data dan rute tetap sama.

Sesudah revisi: 7 tes kontrak Laras/preview lulus; pemeriksaan browser 360, 390, 768, 1024 dan 1440px lulus untuk lebar halaman, scroll dokumen, optional kosong, skip/fokus/replay. Nama panjang tanpa spasi diuji dan memakai ukuran lebih kecil. Jalur reduced motion pada JS diuji dengan matchMedia di fixture lokal; belum mengubah preferensi OS. Preview draf aktual berhasil merender Melati & Bima dalam mode mobile/desktop. File screenshot revisi terpisah dari bukti versi awal.

## Pemulihan sampul dan foto opsional — 18 Oktober 2026

Pengguna memilih kembali sampul awal berbingkai gading–merah bata. Panel identitas kiri hanya tampil pada sampul desktop; setelah dibuka isi tetap halaman penuh. Tombol buka dibuat solid merah bata, minimal 56px, dengan label “Buka Undangan” dan panah. Foto cover menggantikan ornamen pada slot tersendiri; ukuran nama dan jarak mengikuti mode foto. Profil dua foto menggunakan rasio yang konsisten, satu foto memakai komposisi campuran, dan tanpa foto menjadi tipografi. Kegagalan foto opsional pada sampul/profil/sambutan/penutup menghilangkan slot dan menyesuaikan layout. Thumbnail katalog/order kembali mengikuti sampul berbingkai.

Demo foto tersedia melalui `?demo=photos`, memakai foto contoh yang sudah ada pada Kala. Demo tanpa foto tetap default; pilihan foto demo tidak memengaruhi pesanan ber-ID atau draf admin. Browser diberi versi aset baru untuk menghindari modul lama dari cache. Delapan tes kontrak Laras/preview lulus, termasuk isolasi demo terhadap order live. Browser memeriksa varian foto ponsel 390px dan desktop 1024px serta tanpa foto 360px: sampul dan isi tidak overflow, tombol solid >=56px, profil/galeri sesuai mode, skip dan kembali ke sampul bekerja. Preview admin dengan foto berhasil merender draf Melati & Bima. Tidak mengirim RSVP produksi.

## Koreksi pola desktop — 18 Oktober 2026

Klarifikasi pengguna: sesudah dibuka, undangan tetap harus memiliki panel kiri tetap dan kolom kanan seperti saat melihat sampul. Instruksi ini menggantikan keputusan halaman penuh pada revisi sebelumnya. Panel kiri dipindahkan keluar dari elemen sampul dan tidak disembunyikan saat opening selesai. Desktop >=1024px: kolom undangan 420–520px, tinggi viewport, scroll mandiri; panel kiri tetap. Di bawah 1024px: panel kiri hilang dan undangan memakai scroll dokumen. Container query membuat susunan isi mengikuti lebar kolom, bukan lebar layar desktop. Animasi opening dan tombol lewati dibatasi ke kolom undangan. Foto opsional dan tombol buka solid dipertahankan.

Browser desktop mengonfirmasi panel kiri tetap terlihat sesudah membuka demo foto dan saat navigasi ke acara. Delapan tes kontrak Laras/preview tetap lulus. Dokumen desain dan README mengikuti pola desktop yang diklarifikasi ini.
