# Nirka Studio — Desain Homepage

Diperbarui: 18 Desember 2026. Dokumen ini menjelaskan desain yang berlaku saat ini.
Implementasi: `index.html`, `assets/css/home.css`, `assets/js/home.js`, `assets/js/koleksi-data.js`, `assets/koleksi/*.webp`.
Produk: [PRD.md](PRD.md). Moodboard: [docs/home-moodboard.html](docs/home-moodboard.html) (Arah C). Wireframe: [docs/home-wireframe.html](docs/home-wireframe.html).
Desain sebelumnya (putih–cobalt, adegan HP sticky) ada di riwayat git sebelum branch `homepage-matahari`.

## 1. Arah visual — “Matahari Nirka”
Nirka berarti matahari: cerah, hangat, riang, bebas, dan kenyal. Konsep ini terinspirasi Nika, tetapi tidak memakai karakter, siluet, warna kostum, atau simbol One Piece. Logo: `nirka` + **matahari terbit**, yaitu setengah lingkaran kuning bergaris tinta di atas garis cakrawala, dengan garis oranye di bawahnya. Sengaja tanpa sinar garis lurus agar tidak mirip logo merek lain (opsi lain ada di `docs/logo-options.html`). Di latar gelap, garis tintanya berubah krem lewat `--sun-line`. Aksen kecil memakai bintang empat sudut (✦), bukan asterisk bersinar delapan yang mirip logo merek lain. Di halaman, motifnya adalah **pita kenyal** kuning bergaris tinta yang berkilau pelan.
Rumah dibuat cerah dan tenang supaya sampul koleksi, yang masing-masing punya warna sendiri, tetap menjadi pusat perhatian.

## 2. Palet
| Peran | Warna |
| --- | --- |
| Latar utama | Pagi `#fff8ec` |
| Latar chip, tag | Hangat `#ffefd3` |
| CTA utama, pita | Matahari `#ffc23d` |
| Pilihan aktif | Fajar `#ff6b2c` |
| Teks italic penekanan di latar terang | `#c2410c` (kontras cukup untuk teks besar dan kecil) |
| Teks, garis, bayangan | Tinta `#1b1612` |
| Teks sekunder | `#6b6054` |
| Section koleksi, penutup, footer | Tinta `#1b1612` / `#2a241f` |
| Paket unggulan | Gradasi `#ffe27a → #ffc23d → #ff9a45` |

Kuning dipakai hemat: CTA, pita, dan paket unggulan.

## 3. Tipografi dan bentuk
- **Unbounded** 800 untuk judul dan wordmark, tracking −0,05em.
- **Newsreader Italic** untuk satu atau dua kata penekanan di setiap judul.
- **Hanken Grotesk** untuk isi dan tombol. **IBM Plex Mono** untuk eyebrow, N°, dan label kecil.
- Garis tinta 2px, bayangan keras tanpa blur (3–6px), sudut bulat 14–26px, dan tombol pil.
- Lebar konten maksimum 1280px. Inset 40px di desktop, 28px di tablet, 20px di HP.

## 4. Susunan halaman
1. **Navbar** sticky dengan garis bawah tinta. Tingginya mengecil dari 68px ke 56px saat discroll. Logo `nirka` dengan matahari terbit (simbol SVG `#sunmark`); matahari terangkat sedikit lalu memantul saat di-hover. Pada ≤960px muncul tombol Lihat koleksi dan Menu dengan panel turun; panel tertutup lewat tombol, Escape, klik di luar, atau saat tautan dipilih.
2. **Hero**: “Wedding invites, *minus the hassle.*”. Lede tidak menyebut jumlah desain supaya tetap benar saat koleksi bertambah. Ada dua CTA dan label “Mulai Rp149rb”. Seni hero berisi pita melingkar yang tergambar sekali (1,8 detik), tiga sampul koleksi terbaru yang melayang, dan dua bintang kecil yang memantul. Sampul bisa diketuk untuk membuka lembar detail.
3. **Koleksi “Pick your style.”** dengan latar tinta:
   - Kategori menjadi simpul di pita gelombang. Gelombang dan posisi simpul dihitung dari rumus yang sama, jadi simpul bergantian duduk di puncak dan lembah berapa pun jumlah kategorinya. Simpul aktif berwarna fajar dan memakai `aria-pressed`. Pada ≤760px simpul menjadi deretan chip dan pita tampil sebagai garis tipis.
   - Rak “All designs” (berganti nama sesuai kategori) menampilkan **semua** koleksi yang cocok dengan filter, urut dari nomor terbesar, tanpa kartu “Lihat semua”. Tampil sebagai grid penuh: 4 kolom di desktop dan tablet, 2 kolom di HP (≤720px). Koleksi baru menambah baris. Saat filter berganti, rak memudar 150ms lalu kartu masuk satu per satu (60ms).
   - Lembar detail memakai `<dialog>` native: popover di desktop, bottom sheet di HP. Isinya sampul, N°, watak, kategori, **Buka demo** (tab baru), dan **Pesan [nama]** → `order.html?design=id`.
4. **Yang kalian dapat**: tiga kartu stiker (info acara, RSVP & ucapan, foto/musik/gift sesuai desain dan paket).
5. **Cara pesan**: tiga langkah di sepanjang pita, horizontal di desktop dan vertikal di HP.
6. **Paket**: Starter, Premium (unggulan), dan VIP. Di HP pakai tab dengan Premium terpilih di awal. Tabel perbandingan dilipat dalam `<details>`.
7. **Tanya jawab**: 6 pertanyaan `<details>`. Kolom kiri sticky di desktop. Tautan “Tanpa foto” mengaktifkan filter koleksi.
8. **Penutup** berlatar tinta dengan dua CTA dan pita gelombang, lalu footer.

## 5. Data koleksi
Sumber tunggal: `assets/js/koleksi-data.js` (`window.NIRKA_KOLEKSI`). Formatnya JS, bukan JSON, supaya halaman juga berjalan dari file lokal tanpa fetch.
Menambah undangan baru:
1. Tambahkan entri `{ id, nomor, nama, watak, kategori[], demo, baru? }`.
2. Simpan sampulnya sebagai WebP 3:4 480×640 di `assets/koleksi/<id>.webp`.

Sampul yang ada diambil dari demo asli dengan Chrome headless (600×800, dipotong 15/40px lalu diperkecil). Kategori yang tidak punya anggota otomatis disembunyikan.
Halaman pesan (`order.html`) juga membaca `koleksi-data.js`, jadi desain baru otomatis muncul di sana. Field opsional `template` dipakai untuk nama internal di pesan WhatsApp (contoh: Romantic Doodle → Special 05).

## 6. Gerak dan aksesibilitas
- Pita hero tergambar sekali, lalu kilau berjalan dalam loop 6 detik.
- Plat hero melayang (5,5 detik), tombol dan kartu memantul memakai `cubic-bezier(.34,1.56,.64,1)`, dan reveal berjalan sekali (stagger 110ms).
- Tanpa section sticky, scroll-jacking, atau ticker.
- **Reduced motion**: semua animasi dan transisi mati, reveal langsung terlihat, kilau disembunyikan.
- **Tanpa JavaScript**: konten statis tetap tampil, `<noscript>` berisi daftar demo, dan ketiga paket terlihat.
- Tersedia skip link, landmark, heading berurutan, fokus terlihat (outline fajar), label tombol kartu yang jelas, dan target sentuh ≥44px.

## 7. Konten dan batas
- Gaya bahasa: judul dan eyebrow pendek dalam bahasa Inggris; isi, tombol aksi, dan FAQ dalam bahasa Indonesia santai (“buat”, “tap”, “share link-nya”). Hindari metafora berlebihan, bahasa puitis, dan klaim yang tidak bisa dibuktikan (“paling lengkap”, “terpopuler”). Satu kata/frasa italic per judul.
- Penanda koleksi terbaru: “New”. Paket Premium ditandai “Recommended”.
- Harga: Rp149rb / Rp249rb / Rp399rb. Masa aktif dan revisi sama dengan penawaran sebelumnya.
- WhatsApp: 6285606797629.
- Tanpa testimoni, statistik, diskon, atau janji waktu pengerjaan.
- Kategori setiap desain di `koleksi-data.js` adalah usulan awal dan perlu dicek pemilik.

## 8. Halaman pemesanan dan identitas
- `order.html` memakai gaya yang sama (`assets/css/order.css`): judul “Start your *order.*”, stepper pil 4 langkah (aktif kuning, selesai tinta), kartu desain dari sampul koleksi dengan centang kuning, kartu paket yang jadi kuning saat dipilih, input bergaris tinta, dan ringkasan samping berlatar tinta dengan sampul desain terpilih. Di ≤1024px ringkasan pindah ke bawah form; di ≤720px desain 2 kolom, stepper hanya menampilkan label langkah aktif, dan tombol aksi menempel di bawah layar.
- `invoice.html` (generator internal dari admin) memakai token yang sama. Kertas invoice: header krem dengan logo nirka + matahari terbit dan pita kuning, status sebagai pil (hijau lunas, oranye DP, merah belum), tabel berkepala tinta, total dalam kotak kuning, dan watermark LUNAS/UNPAID samar. Cetak A4 satu halaman; panel form disembunyikan saat print. Daftar desain dibaca dari `koleksi-data.js`; isi paket sama dengan homepage.
- Favicon: matahari terbit dalam kotak krem bersudut bulat bergaris tinta. Sumber `assets/brand/favicon.svg`.
- Social preview 1200×630: latar krem berbingkai tinta, logo nirka + matahari terbit, “Wedding invites, *minus the hassle.*”, pil “Mulai Rp149rb”, nirka.id, dan tiga sampul koleksi di atas pita kuning. Sumber `scripts/brand/social-preview.html`.
- Semua PNG/ICO dibuat ulang dengan `python scripts/create-brand-assets.py` (butuh Chrome/Edge, Pillow, dan internet untuk font). Judul/deskripsi SEO ada di `site-metadata.json`, lalu ditulis ke halaman dengan `python scripts/configure-site-metadata.py`.
- `theme-color` homepage sekarang `#fff8ec`.
