# Laras — Design

Laras adalah koleksi modern heritage Nirka Studio. Desktop mempertahankan panel kiri tetap dan undangan kanan bergulir mandiri, baik sebelum maupun sesudah sampul dibuka. Revisi komposisi berlaku pada isi di dalam kolom undangan. Nama pasangan, simpul anyaman, dan ruang asimetris menjadi identitas. Ilustrasi simpul `assets/jalinan.svg` dibuat khusus sebagai abstraksi dua pita yang saling mengikat, tanpa mengklaim motif adat tertentu. Homepage tetap putih–cobalt; palet Laras hanya berlaku pada undangan dan gambar kartu koleksinya.

## Visual

Kertas gading `#f6efdf`, merah bata `#963f30`, cokelat tinta `#482d26`, teks sekunder `#795c4e`, garis `#c8b79b`. Cormorant Garamond untuk nama/judul, DM Sans untuk informasi dan formulir, dengan fallback Georgia/Arial. Font eksternal memerlukan jaringan. Foto opsional; demo Sekar dan Bagas sengaja tanpa foto. Foto yang ditambahkan masuk ke profil, sambutan, galeri, dan penutup, sementara sampul mempertahankan identitas geometris.

## Komposisi

Atas pilihan pengguna, sampul awal berbingkai ganda gading–merah bata dipulihkan. Desktop menampilkan panel identitas kiri dan undangan kanan. Saat dibuka, hanya isi kolom kanan yang berubah; panel kiri dan lebar kolom tetap sama. Mobile hanya menampilkan satu kolom undangan. Tombol “Buka Undangan” merah bata solid, tinggi minimal 56px, label jelas serta fokus keyboard terlihat. `cover.css` memisahkan gaya sampul dari isi.

Tanpa foto: ornamen empat belah ketupat dan nama pasangan menjadi pusat komposisi. Dengan foto cover valid: ornamen digantikan foto dalam slot 5:4, ukuran nama dan jarak menyesuaikan agar susunan tetap ringkas. Foto sampul gagal dimuat kembali ke komposisi tanpa foto. Profil tanpa foto memakai tipografi; dua foto menggunakan rasio 4:5 yang konsisten; satu foto menyesuaikan posisi pasangan tanpa memaksa slot kosong. Foto sambutan dan penutup gagal dimuat disembunyikan seluruhnya. Nama panjang tetap dapat membungkus.

Desktop >=1024px menggunakan panel kiri tetap dan undangan kanan selebar 420–520px dengan scroll sendiri. Layout isi mengikuti lebar kolom melalui container query. Pembuka, sambutan, profil, acara, galeri dan formulir memakai susunan sempit yang sama dengan tampilan ponsel, sehingga tidak memaksakan grid desktop ke kolom kanan. Profil pasangan tanpa kartu memakai posisi kiri/kanan bergantian; foto tetap opsional. Kutipan menjadi catatan dengan inset. Cerita tiga bab berurutan dengan nomor di margin. Countdown dan informasi acara menyatu dalam satu bentangan merah bata; acara dipisahkan lewat tipografi dan garis, tanpa kotak. RSVP seperti surat balasan, dengan field bergaris bawah. Penutup menampilkan kata “Selaras.” dalam skala besar.

Ponsel di bawah 700px memakai scroll dokumen yang sama, dengan susunan berubah sesuai bagian: sampul simetris, sambutan bergeser ke kanan jika tanpa foto, profil bergantian kiri/kanan, cerita dengan nomor di margin, dan acara menjadi dua entri berurutan dalam satu bidang. Navigasi ringkas melekat di atas. Panel identitas desktop tetap ada saat undangan terbuka dan disembunyikan di bawah 1024px. Ponsel memakai scroll dokumen; desktop memakai scroll internal hanya pada kolom undangan. `layout.css` mengatur shell dan container query.

## Gerak

Dua bidang dengan bayangan simpul bergerak keluar dari tengah selama 3 detik; nama terlihat singkat pada bidang gading. Tombol lewati dapat difokuskan dan langsung membuka isi. Teks terbaca melalui opacity 1,8 detik tanpa slide-up. Foto tersingkap selama 2,4 detik. Tidak ada loop dekoratif atau scroll otomatis saat membaca. Reduced motion membuka langsung dan menonaktifkan reveal. Musik hanya melalui tombol; berhenti saat halaman tersembunyi atau preview dijeda.

## Integrasi

Folder mandiri `invitation-laras/` dengan renderer modular, mengikuti kontrak data Kala tanpa mengubah berkas Kala. Nama admin `Laras`, slug pemesanan `laras`, parameter `id`/`to`, preview local exact ID dan preview draf admin. Foto tidak wajib; waktu acara harus mencantumkan WIB/WITA/WIT. Field opsional mengikuti kontrak yang tersedia, tanpa penambahan skema database. Tidak membuat aset foto atau musik demo baru.

Demo default tanpa foto menggunakan `data.json`; `?demo=photos` memakai `data-photos.json` dengan foto contoh yang sudah dipakai Kala. URL contoh bukan satu sesi prewedding; tidak disisipkan ke pesanan live. `demo=photos` diabaikan jika ada `id` atau preview draf. Pemilih “Dengan foto / Tanpa foto” tampil hanya di isi demo. Versi aset pada HTML dan import service diperbarui agar cache browser tidak mempertahankan modul lama.
