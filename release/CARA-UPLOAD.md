# Upload preview Nirka ke Netlify

Folder upload: release/nirka-preview
Arsip alternatif: release/nirka-preview.zip (index.html di root ZIP).

1. Buka https://app.netlify.com/drop dan masuk ke akun Netlify.
2. Tarik folder nirka-preview ke area upload. Tidak perlu menjalankan build.
3. Setelah URL *.netlify.app muncul, buka URL itu di HP.
4. Untuk update, unggah kembali folder output baru pada halaman Deploys project Netlify yang sama.

Paket memuat homepage, order, aset yang digunakan, dan lima demo. Tidak mencakup admin, invoice, generator, sumber SQL, test, dokumen internal, atau scratch. Data JSON di paket menggunakan contoh netral; rekening/alamat hadiah dan foto pribadi dikosongkan/diganti ilustrasi. Sumber project tidak berubah.

Preview memakai noindex/nofollow. Canonical nirka.id dihapus dari salinan preview karena domain belum dipakai; sesudah mendapat URL Netlify, metadata preview WhatsApp dapat disesuaikan. Preview ini bukan domain produksi. Nomor WhatsApp pemesanan tetap nomor studio, sehingga tombol final membuka percakapan nyata bila kamu klik.

Pemeriksaan paket: 65 file, referensi HTML/CSS dan import JS lokal ditemukan. Aset eksternal/CDN serta integrasi Supabase tetap memerlukan koneksi internet dan konfigurasi layanan yang sesuai. Verifikasi demo dan tampilan lewat URL Netlify setelah upload; paket belum diunggah oleh Codex.
