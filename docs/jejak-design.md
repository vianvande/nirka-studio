# Jejak — Design Brief

Status: brief sebelum desain Figma. Dibuat 16 Desember 2026. Nama "Jejak" masih nama kerja.

Jejak adalah koleksi undangan bertema jurnal perjalanan. Undangan dibaca seperti membuka paspor: halaman identitas mempelai, peta rute kisah mereka, boarding pass untuk acara, dan kartu pos untuk ucapan. Rasanya hangat, bertekstur kertas, dan penuh gerak, tetapi bukan meniru aplikasi maskapai. Homepage tetap putih–cobalt; palet Jejak hanya berlaku pada undangan dan kartu koleksinya.

## Visual

| Peran | Warna |
| --- | --- |
| Kertas (latar utama) | `#f4ecdf` |
| Kertas gelap / kartu | `#e9dcc6` |
| Tinta navy (teks utama, sampul paspor) | `#1f2a44` |
| Teks sekunder | `#5f6478` |
| Merah stempel (aksen, CTA) | `#c2452d` |
| Teal (rute peta, aksen kedua) | `#2f6f73` |
| Kraft (amplop, label) | `#b98a5a` |
| Garis / perforasi | `#cdbfa6` |

Tipografi: Fraunces untuk nama dan judul; IBM Plex Mono untuk teks tiket, kode, jam, dan label kecil; Caveat untuk catatan tangan (maksimal satu baris per bagian); DM Sans untuk paragraf dan formulir. Fallback Georgia / Courier New / Arial. Font eksternal memerlukan jaringan.

Elemen identitas: sampul paspor navy dengan emboss emas tipis, stempel bulat dan persegi bermotif garis, perforasi tiket, prangko bergerigi, garis rute putus-putus teal, pesawat kecil, dan awan tipis. Semua ilustrasi dibuat khusus (SVG). Tidak ada logo, nama, atau kode maskapai dan bandara sungguhan. Kode tiket memakai inisial pasangan, misalnya `NK → RM`.

## Alur bagian

1. **Sampul.** Paspor tertutup di atas meja. Tertulis "PASPOR CINTA", nama pasangan, dan "Kepada: {to}". Tombol "Buka Undangan" merah stempel, tinggi minimal 56px.
2. **Pembuka.** Halaman visa: salam pembuka netral ("Dengan penuh syukur,") yang sama untuk semua pelanggan, `quote`, dan stempel "APPROVED".
3. **Mempelai.** Dua halaman identitas paspor: foto 4:5 (atau monogram inisial jika tanpa foto), nama, "Putra/Putri dari", dan nama orang tua dalam format kolom paspor.
4. **Kisah.** Peta ilustrasi dengan rute. Setiap `stories[i]` menjadi satu pemberhentian; `title` menjadi nama pemberhentian (misalnya "Yogyakarta · 2019") dan `desc` menjadi isi kartu. Ditampilkan 2–6 pemberhentian; sisanya disembunyikan. Satu cerita tampil sebagai kartu tunggal tanpa rute.
5. **Hitung mundur.** Papan keberangkatan: "DESTINATION: FOREVER", tanggal, dan hari/jam/menit/detik.
6. **Acara.** Dua boarding pass (Akad dan Resepsi): tanggal, jam dengan zona waktu, lokasi, dan stub "Lihat Lokasi". Jika akad dan resepsi di lokasi dan tanggal yang sama, tetap dua tiket.
7. **Galeri.** Polaroid dan kartu pos tersebar. Disembunyikan seluruhnya jika `gallery` kosong.
8. **RSVP.** Formulir "Check-in": nama, kehadiran, jumlah tamu. Setelah terkirim muncul boarding pass tamu bercap "CHECKED IN". Tanpa batas tanggal; formulir terbuka sampai hari acara.
9. **Hadiah.** Amplop kraft berisi rekening dan/atau alamat; tombol salin. Disembunyikan jika semua field hadiah kosong.
10. **Ucapan.** Dinding kartu pos dari `ucapan[]` beserta formulir kirim ucapan.
11. **Penutup.** Pesawat lepas landas, terima kasih, nama pasangan, dan "Sampai jumpa di tujuan."

## Gerak

Animasi adalah ciri utama Jejak. Semua dibuat dengan CSS dan JavaScript biasa (IntersectionObserver, SVG stroke, transform/opacity) tanpa library, seperti koleksi lain.

| Bagian | Animasi | Durasi kira-kira |
| --- | --- | --- |
| Sampul | Paspor masuk dengan bayangan; saat dibuka, sampul berputar 3D pada sisi kiri, lalu halaman pertama tampak. Musik mulai saat dibuka. | 1,6 s |
| Pembuka | Stempel turun, menekan dengan sedikit guncangan, meninggalkan bekas tinta. Kutipan muncul per kata. | 0,6 s + 1,5 s |
| Mempelai | Halaman membalik; foto "ditempel" dengan sedikit miring; nama diketik seperti mesin tik. | 2 s |
| Kisah | Garis rute tergambar mengikuti scroll; pesawat bergerak di sepanjang garis; pin jatuh dan kartu terbuka saat pesawat tiba. | mengikuti scroll |
| Hitung mundur | Split-flap: angka berganti dengan efek kartu terlipat. | 0,4 s per angka |
| Acara | Boarding pass meluncur keluar dari amplop; stub sedikit tersobek saat "Lihat Lokasi" disentuh. | 0,9 s |
| Galeri | Polaroid jatuh dengan sudut acak; disentuh membesar dan membalik. | 0,8 s |
| RSVP | Tiket tamu "tercetak" dari bawah, lalu dicap "CHECKED IN". | 1,4 s |
| Hadiah | Amplop terbuka; centang animasi saat nomor disalin. | 0,8 s |
| Ucapan | Kartu pos baru meluncur dan menempel dengan prangko. | 0,6 s |
| Penutup | Pesawat melintas dan meninggalkan jejak awan berbentuk hati; teks muncul. | 2,5 s |

Ambient: awan tipis parallax di latar, tombol musik berupa piringan berputar. Aturan:

- Animasi masuk dipicu saat bagian terlihat dan hanya diputar sekali.
- Hanya `transform` dan `opacity` yang dianimasikan; tidak ada animasi pada properti layout.
- Perangkat lemah (`hardwareConcurrency <= 4` atau `saveData`) mematikan parallax dan awan.
- `prefers-reduced-motion`: sampul langsung terbuka, semua animasi diganti fade 0,3 s, papan split-flap langsung menampilkan angka.
- Tombol "Lewati" pada animasi sampul dapat difokuskan keyboard.
- Teks split-flap dan mesin tik tetap utuh untuk screen reader (`aria-label` berisi teks lengkap; animasi `aria-hidden`).
- Musik hanya berjalan setelah interaksi; berhenti saat tab tersembunyi.

## Komposisi

Mobile dulu, lebar acuan 390px. Desktop ≥1024px mengikuti pola Laras: panel kiri tetap (sampul paspor kecil, nama, tanggal) dan kolom undangan kanan 420–520px dengan scroll sendiri. Peta kisah dibuat vertikal agar sama di mobile dan kolom desktop.

Tanpa foto: foto mempelai diganti monogram inisial dalam bingkai foto paspor; galeri disembunyikan; sampul memakai emboss paspor tanpa foto. Foto gagal dimuat diperlakukan seperti tanpa foto. Nama dan lokasi panjang harus membungkus atau mengecil di boarding pass, tidak terpotong.

## Integrasi

Folder mandiri `invitation-jejak/` mengikuti struktur Laras (`index.html`, `content.mjs`, `data-service.mjs`, `data.json`, tes kontrak). Kontrak data sama dengan Laras/Kala tanpa penambahan field: admin saat ini hanya menyimpan `title`, `desc`, dan `photo` per cerita, jadi nama tempat pemberhentian diambil dari `title`. Field `place`/`date` per cerita bisa ditambahkan kelak, tetapi memerlukan perubahan editor admin.

Keputusan 16 Desember 2026: salam pembuka netral dan RSVP tanpa batas tanggal, sehingga tidak ada field salam/agama atau tenggat RSVP baru.

Parameter `id`/`to`, `preview=local`, dan preview draf admin mengikuti Laras. Demo default `data.json` tanpa foto; `?demo=photos` menyusul memakai foto contoh yang sudah ada. Nama admin `Jejak`, slug pemesanan `jejak`.

## Urutan desain

File Figma: https://www.figma.com/design/NH7en3zllhJQOF7B4vhnn5 (tim Zacko Jr's team, paket Starter: maksimal 3 halaman). Halaman: 01 Moodboard, 02 Wireframe mobile, 03 Desain (style tile dan semua layar).

1. Brief ini dan konten demo (`invitation-jejak/data.json`).
2. Moodboard referensi dan daftar aset (`docs/jejak-moodboard.html`).
3. Wireframe kasar mobile per bagian (`docs/jejak-wireframe.html`).
4. Figma: style tile → 4 layar kunci (sampul, mempelai, kisah, acara) → semua bagian mobile + varian tanpa foto → desktop → storyboard animasi.
5. Prototipe kode animasi utama (sampul, peta, split-flap) sebelum bagian lain dibangun.

Status 16 Desember 2026: style tile, 4 layar kunci, dan komponen dasar ada di Figma (halaman 03). Karena batas panggilan Figma MCP paket Starter habis, 11 bagian lengkap langsung dibangun di `invitation-jejak/` (HTML) dengan token yang sama. RSVP dan doa digabung dalam satu formulir agar tetap memakai tabel `ucapan` seperti Laras.

Keputusan 16 Desember 2026 (setelah review prototipe): tata letak scroll satu kolom diganti menjadi buku paspor yang dibalik per halaman. Urutan halaman: Visa, Identitas, Rute kami, Keberangkatan (hitung mundur + acara), Kenangan, Check-in, Bagasi, Kartu pos, Tujuan. Gaya visual dan animasi tetap.

## Daftar aset (untuk tahap 2)

Rincian jenis (CSS/SVG) dan pemakaian per aset ada di `docs/jejak-moodboard.html`, bagian 06.

Tekstur kertas (tileable, ringan), sampul paspor dengan emboss, 5 stempel (APPROVED, CHECKED IN, tanggal, kota, hati), ilustrasi peta vertikal, pin, pesawat, awan (3 variasi), prangko (2–3), amplop kraft, boarding pass (bentuk dan perforasi dibuat dengan CSS bila memungkinkan), ikon koper, salin, peta, dan musik.

Keputusan 16 Desember 2026 (review kedua): isi halaman tidak lagi memakai pola "label + judul + kartu" ala Laras. Tiap halaman adalah dokumen perjalanan sendiri: stiker visa (1), halaman data paspor dengan foto bayangan, tanda tangan, dan MRZ (2), halaman cap imigrasi yang bisa disentuh untuk membuka cerita di lembar catatan (3), papan keberangkatan gelap dengan huruf berputar ala split-flap (4), scrapbook foto dengan selotip (5), kartu kedatangan imigrasi sebagai formulir RSVP (6), label bagasi yang berayun untuk rekening (7), tumpukan kartu pos untuk ucapan (8), dan sampul dalam biru tua dengan jendela pesawat (9).

Sampul (16 Desember 2026): diubah menjadi meja perjalanan dilihat dari atas. Latar peta samar dengan rute putus-putus dan pesawat kecil yang melintas, label bagasi dan dua perangko di pinggir, paspor sedikit lebih besar, dan nama tamu dicetak di boarding pass yang meluncur keluar dari bawah paspor (default "Tamu kehormatan" bila tanpa ?to=). Semua benda meja memudar saat paspor dibuka.

Keputusan 16 Desember 2026 (halaman Tujuan): latar biru tua malam diganti suasana senja. Langit peach ke merah muda yang makin pekat saat halaman terbuka, matahari tenggelam pelan di balik bukit, awan tipis bergerak, dan pesawat menggambar jejak hati putih. Foto pasangan ada di jendela pesawat berbingkai krem, lalu keterangan kota · tahun, terima kasih, dan nama dengan teks navy dan merah stempel. Tanpa foto, jendela disembunyikan.

Keputusan 16 Desember 2026 (menutup paspor): setelah Tujuan ada halaman 10, bagian dalam sampul belakang. Isinya cap bulat "Arrived · kota · tanggal", sobekan boarding pass atas nama tamu di kantong kraft, dan tombol "Tutup paspor" (juga lewat sudut halaman). Paspor hanya tertutup lewat ketukan, tidak lewat geser, supaya tidak tertutup tanpa sengaja. Saat ditutup, sampul navy berayun menutup buku, buku mengecil, lalu tampil paspor tertutup di meja perjalanan: inisial, ucapan terima kasih, tanggal, cap "Tiba", tombol "Buka lagi" ke halaman Visa, dan kredit Nirka Studio. Musik memudar saat ditutup dan lanjut lagi saat dibuka. Dengan gerakan dikurangi, tampilan akhir muncul langsung tanpa animasi.

Keputusan 16 Desember 2026 (sampul belakang tertutup): sampul belakang paspor menonjolkan wordmark Nirka Studio (nirka + bintang + STUDIO, Manrope 800) sebagai emboss emas di tengah lingkaran guilloché, tanpa teks "Diterbitkan oleh". Nama pasangan dan tanggal hanya baris mono kecil di bawah. Urutan muncul: wordmark dan bintang berputar, kilau emas menyapu, garis tipis, nama pasangan, ucapan terima kasih tulisan tangan di meja, lalu cap "Tiba". Tautan bawah: "Buat undanganmu di Nirka Studio →".

QA 16 Desember 2026: dicek di desktop 1280×800, mode gerakan dikurangi, dan data ekstrem (nama sangat panjang, 1 dan 6 cerita, tanpa kutipan, tanpa akad, tanpa galeri dan rekening, rekening panjang). Perbaikan: grid cap tidak lagi melebar keluar halaman saat 6 cerita, nama kota panjang dipotong di spasi, nama tamu di sobekan tiket maksimal 2 baris, cap "Tiba" tidak menimpa nama pasangan, menu samping desktop membuka paspor lagi bila sudah ditutup, pesawat SVG ikut diam di mode gerakan dikurangi. Aksesibilitas: cincin fokus untuk kolom ucapan, nama, dan perangko album; label untuk jendela foto. Kontras: teks sekunder jadi #4d5264, tombol utama #b03c26, teks emas kecil dan kicker senja dipertebal. Belum diuji di HP sungguhan.
