# Kala — PRD

Status: implementasi lokal untuk review, 18 Oktober 2026. Hosting ditunda. Tidak ada domain produksi atau konfigurasi nirka.id.

## Tujuan dan ruang lingkup

Menyediakan pilihan undangan foto editorial yang terasa seperti majalah, nyaman dibaca pada ponsel, dan memakai editor/pemesanan Nirka yang tersedia. Identitas katalog `kala`, nilai template admin `Kala`, folder renderer `invitation-kala`. Tidak ada backend, tabel, autentikasi, atau mekanisme pembayaran baru.

## Kontrak data

- Tanpa `id`: data contoh lokal, banner demo, pengiriman formulir hanya sementara dalam memori.
- `?id=ID`: baca tepat satu baris `pesanan` dari Supabase. Pesanan hilang atau jaringan gagal menampilkan error dan tombol coba lagi; tidak beralih ke demo atau pesanan lain.
- `?id=ID&preview=local`: baca ID yang sama dari `ns_pesanan` pada browser ini. Tidak melakukan pengiriman RSVP.
- `?to=Nama`: nama tamu pada sampul dan isian RSVP, melalui textContent/value, dengan batas panjang.
- Draf editor: `NirkaDraftPreview` menerima subset field yang sudah disepakati melalui iframe terisolasi. Perubahan draf dirender ulang tanpa menulis database; RSVP serta tautan eksternal diblokir runtime admin.

Field: pria/wanita, nama orang tua dan Instagram, cover/priaPhoto/wanitaPhoto, quote/quoteRef, akad dan resepsi (`Tgl`, `Jam`, `Lokasi`, `Link`), stories (array/JSON title/desc/photo), gallery (array/JSON URL), giftAcc (array/JSON atau nomor legacy), giftBank/giftName/giftAddress, music. Tidak menambah field editor untuk teks pembuka yang belum didukung.

## Perilaku

1. Sampul hanya tersedia setelah data berhasil dimuat. Tombol buka memulai bukaan dua halaman foto 3,2 detik dengan opsi lewati, kemudian isi muncul perlahan selama 1,4 detik dan fokus berpindah ke judul. Reduced motion melewati transisi. Pada desktop ≥1024 px, panel editorial menetap di kiri sementara undangan di kanan memiliki scroll mandiri. Pada tablet/ponsel hanya undangan yang ditampilkan. Buka/kembali ke sampul mereset posisi scroll kolom kanan.
2. Kutipan, cerita, galeri, hadiah, ucapan kosong, foto pembuka/penutup kosong, dan acara kosong disembunyikan. Profil tanpa foto memakai inisial; checklist admin meminta tiga foto sebelum dibagikan. Cerita dibatasi tiga momen. Navigasi menyembunyikan tujuan yang kosong.
3. Waktu countdown dan kalender memerlukan tanggal valid dan zona WIB/WITA/WIT. Tidak menebak zona browser. Kalender `.ics` memakai waktu UTC dan waktu mulai saja karena kontrak tidak memiliki field durasi terstruktur. Peta hanya ada jika URL peta tersedia.
4. Galeri membuka dialog foto besar. Escape/tombol tutup mengembalikan fokus ke foto pemicu.
5. RSVP live mengirim `order_id`, `name`, `attendance`, `guests`, `message` ke tabel `ucapan` yang sudah ada. Jumlah tamu 1–10 untuk hadir, 0 jika tidak hadir. Sukses hanya setelah HTTP berhasil; gagal mempertahankan input dan memungkinkan ulang. Tidak mengklaim idempotensi atau konfirmasi server tambahan.
6. Ucapan live membaca maksimal 50 entri terbaru. Error menyediakan coba lagi. Demo/preview tidak menulis cloud. Hadiah mengikuti data editor; tidak membuat rekening contoh aktif.
7. Editor mengenali Kala pada pemilih template, katalog admin, pembuat tautan, preview desktop/mobile, validasi foto dan zona waktu. Homepage serta order menambahkan Kala dengan parameter `design=kala`; checkout tetap konsultasi WhatsApp yang sudah tersedia.

## Validasi dan batas

Pengujian: `node --test tests/*.test.cjs invitation-special-05/data-service.test.mjs invitation-kala/contracts.test.mjs`. Tes Kala mencakup routing, checklist foto/zona, ID hilang, jaringan gagal, local preview tepat ID, kegagalan POST, parser waktu dan rekening kosong. QA browser mencakup sampul dan isi mobile 390 px, desktop, nama tamu, dialog galeri, formulir demo, serta renderer draf admin dan perubahan data opsional.

Tidak mengirim RSVP nyata atau membuat pesanan cloud saat QA. Penyimpanan produksi bergantung pada tabel dan kebijakan Supabase yang telah tersedia dan belum diuji melalui transaksi nyata pada pekerjaan ini. Foto contoh dan font eksternal membutuhkan jaringan. Sebelum penggunaan pasangan nyata, ganti foto contoh dan lengkapi lokasi, tautan peta, tanggal/zona, serta rekening bila diperlukan.
