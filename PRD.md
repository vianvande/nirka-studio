# PRD — Homepage Nirka Studio

Diperbarui: 18 Desember 2026. Status: diimplementasikan lokal di branch `homepage-matahari`, belum dipublikasikan.
Desain berlaku: [design.md](design.md). Wireframe: [docs/home-wireframe.html](docs/home-wireframe.html). Dokumen admin: [docs/admin-PRD.md](docs/admin-PRD.md).

## 1. Tujuan dan pengguna
Membantu pasangan menemukan desain undangan pernikahan digital, mencoba demo, memahami paket, lalu menghubungi Nirka Studio. Pengalaman utama dirancang untuk ponsel. Identitas: Nirka = matahari (cerah, riang, kenyal); nama studio tidak berubah.

## 2. Lingkup
Desain ulang homepage dengan HTML/CSS/JavaScript vanilla: navbar, hero, koleksi berfilter, manfaat, cara pesan, paket, FAQ, penutup, dan footer. Termasuk satu sumber data koleksi dan sampul WebP per koleksi. Halaman pesan, invoice, favicon, dan social preview ikut diubah. Admin tetap memakai design system-nya sendiri.

## 3. Alur pengunjung
1. Hero: memahami layanan dan harga mulai Rp149rb.
2. Koleksi: memilih suasana, mengetuk desain, membuka demo tanpa formulir.
3. Membaca manfaat, cara pesan, paket, dan FAQ.
4. Lanjut ke `order.html` dengan desain atau paket terpilih, atau langsung ke WhatsApp.
5. Kebutuhan dan jadwal disepakati bersama studio sebelum pembayaran.

## 4. Kebutuhan dan kriteria penerimaan
| ID | Kebutuhan | Kriteria |
| --- | --- | --- |
| HOM-30 | Identitas Matahari Nirka | Palet, huruf, dan bentuk mengikuti design.md. Logo dan favicon memakai matahari terbit tanpa sinar garis; motif halaman adalah pita kenyal, aksen kecil bintang empat sudut. Tanpa aset atau simbol One Piece. |
| HOM-31 | Navigasi | Anchor benar dan tidak tertutup navbar. Menu ≤960px bisa dibuka dan ditutup lewat tombol, Escape, klik di luar, atau pemilihan tautan; `aria-expanded` mengikuti keadaan. |
| HOM-32 | Data koleksi tunggal | Homepage membaca `koleksi-data.js`. Menambah satu entri dan satu WebP cukup untuk memunculkan desain baru di hero, filter, rak, dan detail tanpa mengubah HTML/CSS. |
| HOM-33 | Hero | Menampilkan tiga koleksi terbaru dari data; jumlah desain di lede dihitung otomatis. |
| HOM-34 | Filter kategori | Simpul menyaring rak dan memperbarui `aria-pressed`. Kategori tanpa anggota disembunyikan. Jumlah per kategori benar. |
| HOM-35 | Rak dapat bertambah | Semua desain yang cocok dengan filter langsung tampil, tanpa kartu “Lihat semua”. Grid penuh 4 kolom di desktop/tablet dan 2 kolom di HP; koleksi baru menambah baris. Pesan kosong tersedia. |
| HOM-36 | Lembar detail | Dialog native berisi sampul, N°, watak, kategori, Buka demo (tab baru), dan Pesan → `order.html?design=id`. Bisa ditutup dengan ×, Escape, atau klik backdrop. |
| HOM-37 | Paket | Starter Rp149.000, Premium Rp249.000, VIP Rp399.000 dengan masa aktif dan revisi yang sama. CTA → `order.html?package=id`. Tab di HP; tabel perbandingan dalam `<details>`. |
| HOM-38 | FAQ | Enam pertanyaan native `<details>`. Tautan “Tanpa foto” mengaktifkan filter koleksi. |
| HOM-39 | Mobile | Tata letak ≤720px tanpa overflow dokumen pada 375px; seluruh aksi bisa dipakai tanpa hover. |
| HOM-40 | Aksesibilitas | Bahasa id, skip link, landmark, heading, fokus terlihat, label tombol, target sentuh ≥44px, reduced motion, dan konten dasar tanpa JS. |
| HOM-41 | Klaim | Tidak ada testimoni, statistik, diskon, atau janji pengerjaan yang belum terbukti. |
| HOM-42 | Kinerja | Tanpa section sticky atau scroll-jacking. Sampul WebP 480×640 (±9–46KB) dimuat lazy kecuali tiga di hero. |

## 5. Sumber konten dan penawaran
- Harga, paket, nomor WhatsApp, dan jawaban FAQ berasal dari homepage sebelumnya.
- Starter: aktif 3 bulan, 2 kali revisi. Premium: aktif 6 bulan, 3 kali revisi. VIP: aktif 12 bulan, custom warna/font dan domain sesuai kesepakatan.
- Kategori per desain adalah usulan awal yang perlu diverifikasi pemilik.

## 6. Di luar lingkup
- Halaman `/koleksi/` terpisah (tahap 2, saat koleksi sudah di atas ±16).
- Kuis gaya, bilingual, akun pelanggan, pembayaran online, dan analytics.

## 7. Verifikasi
Sudah diperiksa lokal di browser:
- Sintaks `home.js` dan `koleksi-data.js` lolos (`node --check`).
- Desktop 1280px dan HP 375px tanpa overflow dokumen; tidak ada error di console.
- Filter Interaktif menampilkan 3 desain. Lembar detail membuka Rilisan dengan demo dan tautan pesan yang benar.
- Di HP, tab paket menampilkan satu kartu, dan menu tertutup dengan Escape.

Belum diperiksa: perangkat fisik iOS/Android, mode reduced motion di perangkat, pembaca layar, dan deployment Netlify.

## ORD-01 — Alur pemesanan dari homepage
Empat langkah: desain, paket, data awal, ringkasan. Tampilan mengikuti design.md. Daftar desain dibangun dari `koleksi-data.js` (urut nomor terbesar, dengan sampul, watak, dan Buka demo). Identifier desain/paket di URL divalidasi terhadap data itu dan registry paket `order.js`, alias lama (botanical→sekar, editorial→warta) tetap jalan, dan harga tidak dipercaya dari URL. Nama template di pesan WhatsApp hanya ditulis jika berbeda dari nama desain. Pesan WhatsApp ke 6285606797629 dibuka tanpa terkirim otomatis. Data tidak disimpan ke localStorage atau server.

## INV-01 — Invoice
Tampilan `invoice.html` mengikuti design.md. Fungsi tetap: muat pesanan dari admin (`ns_pesanan`, `ns_invoice_target`), paket, desain, biaya tambahan, status bayar (belum/DP 50%/lunas), catatan, nomor invoice, print/PDF, dan kirim via WhatsApp. Perubahan isi: daftar desain dari `koleksi-data.js` (nilai opsi = nama template admin), fitur per paket disamakan dengan homepage (klaim lama seperti “selesai dalam 6 jam”, “unlimited revisi”, “QR check-in”, dan “video background” dihapus), syarat revisi menjadi “sesuai paket”, janji “2 hari kerja proses” dihapus, kontak footer memakai nirka.id dan WA 0856-0679-7629, dan teks biaya tambahan di-escape. Nomor rekening BCA/Mandiri masih placeholder dan harus diganti pemilik sebelum dipakai.

## REL-01 — Favicon dan metadata rilis
Favicon (SVG/ICO/PNG 16/32, apple-touch-icon 180) dan social preview 1200×630 memakai logo matahari terbit; dibuat ulang dengan `python scripts/create-brand-assets.py`. Judul dan deskripsi baru: homepage “Nirka Studio — Undangan Pernikahan Digital”, order “Pesan Undangan — Nirka Studio”. Metadata statis dibuat dari `site-metadata.json` lewat `python scripts/configure-site-metadata.py`; domain https://nirka.id/. Blok `NIRKA METADATA` di homepage dipertahankan. Paket preview Netlify (`scripts/package-netlify-preview.py`) sekarang ikut menyalin `koleksi-data.js`, `assets/koleksi/*.webp`, dan `invitation-warta`.
