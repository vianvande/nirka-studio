# Rilisan — Design Brief

Status: brief, moodboard, dan wireframe v2. Dibuat 16 Desember 2026, struktur direvisi 17 Desember 2026. Desain tidak dibuat di Figma (kuota MCP habis); moodboard dan wireframe berupa HTML lokal: `docs/rilisan-moodboard.html` dan `docs/rilisan-wireframe.html`.

Rilisan adalah undangan bertema **release party piringan hitam** dengan gaya **poster gig skena yang retro**. Pasangan diperlakukan seperti band indie yang merilis piringan hitam perdana (pernikahan mereka) dan merayakannya dengan release party. "Rilisan" adalah istilah anak skena untuk rilis album. Piringan hitam menjadi tulang punggung konsep, sedangkan skena dan retro hadir lewat poster zine fotokopian, kolase potongan kertas, stiker, guestlist, dan tembok backstage.

Referensi gaya utama: poster gig zine kertas biru muda dengan tinta hitam, judul blackletter, potongan gambar fotokopi halftone yang ditempel miring, kotak kecil "SAVE the DATE", tanggal besar huruf outline, dan tabel info venue di bawah. Homepage tetap putih–cobalt; palet Rilisan hanya berlaku pada undangan dan kartu koleksinya.

## Ciri khas dan pembeda

Keputusan 17 Desember 2026: setiap template harus punya kerangka sendiri, bukan hanya gaya visual yang berbeda. Kontrak data tetap sama; yang berbeda adalah cara tamu bergerak di dalam undangan. Kerangka Rilisan diambil dari cara orang memutar piringan: dengarkan Side A, balik piringan, dengarkan Side B.

| | Jejak | Laras / Kala | **Rilisan** |
| --- | --- | --- | --- |
| Kerangka | Buku paspor dibalik per halaman | Satu kolom di-scroll | **Dua sisi: Side A → balik piringan → Side B** |
| Pembuka | Paspor di meja dibuka | Bidang/halaman membuka dari tengah | **Piringan ditarik keluar dari sampul poster** |
| Navigasi | Menu samping halaman paspor | Navigasi ringkas melekat di atas | **Tracklist di turntable mini (A1–A3, B1–B6)** |
| Momen tengah | — | — | **Balik piringan: kertas dan suasana berubah** |
| Desktop | Panel kiri + paspor kanan | Panel kiri tetap + kolom kanan | Panel kiri tetap + kolom kanan (sama, keputusan 17 Des), isi panel: **turntable besar + tracklist** |
| Hitung mundur | Papan split-flap | Bentangan/kartu | **Di momen balik piringan: "Side B mulai dalam…"** |

## Revisi v3 (17 Desember 2026)

Masukan: kurang skena dan retro, dan pola bagian masih mirip Jejak/Laras. Arah v3 (`docs/rilisan-revisi.html`) sudah dibangun di prototipe:

- **Tanpa baris kepala yang sama di tiap bagian.** Pembuka = nomor track di potongan isolasi hitam + judul dari huruf potongan majalah (ransom note), bergantian kiri/kanan. Ukuran huruf menyesuaikan kata terpanjang.
- **Bahasa visual:** cetak riso meleset (bayangan biru tua `--riso`), bintik toner di seluruh layar, isolasi kain, staples, coretan spidol. Merah pensil minyak `--grease` hanya untuk coretan tangan, bukan teks isi.
- **Tiap bagian adalah benda nyata:** liner notes = sisipan ketik dilipat dan distaples; credits = poster LINE UP; akad/resepsi = tiket gig (DOORS, HTM: doa restu, stub sobekan); booklet = lembar kontak film; guestlist = tiket yang diisi lalu disobek dan dicap; ucapan = J-card mixtape; lapak = kaset per rekening + amplop pos; navigasi = setlist spidol yang ditempel isolasi.
- Bagian di bawah ini (Alur) sudah disesuaikan dengan v3.

**Integrasi (17 Desember 2026):** kartu N° 07 di homepage, opsi pertama di order.html (?design=rilisan), template "Rilisan" di admin (pilihan, statistik, folder, pratinjau draf, aturan checklist ala Laras/Jejak), musik dijeda saat pratinjau admin, ikut paket Netlify, tes kontrak di invitation-rilisan/contracts.test.mjs.

**Revisi v3.6 (17 Desember 2026):** petunjuk geser tetap tampil sampai tamu benar-benar menggeser; semua animasi 1,5× lebih lambat; bintang logo Nirka di halaman terakhir menempel di kanan atas kata.

**Revisi v3.4 (17 Desember 2026):** ruang kosong diisi: di belakang sampul dan panel kiri desktop ada tembok poster (flyer bekas, stiker, isolasi, tulisan wheatpaste samar), flyer sampul dicetak di kertas sendiri; halaman Akhir Side A jadi intermission dengan rekap Side A (dicoret) dan daftar Side B berikutnya; halaman Akad ditambah lembar rundown hari H dan stiker "HP mode senyap". Geser kiri/kanan antar track di layar sentuh (touch-action pan-y seperti Jejak) dengan petunjuk geser sekali di awal.

**Revisi v3.3 (17 Desember 2026):** line up memakai foto ukuran sedang (±56% lebar) di samping nama yang ditempel potongan kertas, bergantian kiri/kanan; sobekan flyer di sampul dihapus; tombol lapak menjadi "Salin nomor rekening"; halaman terakhir "Hidden track" untuk Nirka Studio (piringan label Nirka, katalog label, tombol ke situs dan WhatsApp).

**Revisi v3.2 (17 Desember 2026):** undangan tidak lagi di-scroll. Seperti Jejak, satu track tampil satu layar (isi panjang di-scroll di dalam layarnya sendiri). Pindah track dengan tombol deck ◀◀ ▶▶ di bar bawah, geser kiri/kanan, panah keyboard, atau setlist. ▶▶ di layar Akhir Side A membalik piringan. Tiap track membangun dirinya saat masuk (huruf ransom jatuh, tiket keluar, foto line up seperti kena flash, frame booklet tercetak, kaset berputar, coretan tertulis). Tanggal ditulis "15 Mei 2027", bukan 15.05. Encore baru: turntable melambat lalu jarum kembali, lampu sorot, dan sampul belakang berisi kredit + barcode.

**Revisi v3.1 (17 Desember 2026):** sampul jadi flyer fotokopi dengan foto sebagai sampul album hampir selebar layar (nama di potongan kertas di atas foto, sobekan kontak di bawah); liner notes jadi siaran pers label (pita Dymo, spesifikasi rilis, tanggal dilingkari) dan kutipan jadi lembar lirik hitam; line up memakai foto promo besar selebar kolom dengan nama dicetak di atasnya (Headliner / Co-headliner); lapak jadi kardus merch "harga seikhlasnya" berisi kaset dalam case dengan tombol "Salin nomor rekening".

## Visual

Dua warna cetak: kertas berwarna dan tinta. Tidak ada warna aksen; warna kertas adalah identitasnya. Putih bersih tidak dipakai, karena terasa terlalu digital.

| Peran | Warna | Kontras |
| --- | --- | --- |
| Kertas biru (latar Side B, sampul) | `#A6C2D6` | — |
| Kertas biru gelap (bayangan, garis pada biru) | `#8FAEC4` | dekoratif |
| Potongan kertas gading (latar Side A, potongan) | `#F1E9D6` | — |
| Potongan kertas gading tua (variasi) | `#E9DFC6` | — |
| Tinta hitam hangat (teks utama, piringan) | `#24211C` | 8,6:1 di biru · 13,3:1 di gading |
| Teks sekunder di biru | `#2E4A63` | 5,0:1 (minimal 14px) |
| Teks sekunder di gading | `#4A4438` | 8,0:1 |

**Dua sisi, dua kertas.** Side A memakai latar gading yang tenang dengan kolase sangat sedikit. Side B memakai kertas biru dengan kolase penuh. Pergantian kertas terjadi di momen balik piringan, sehingga tamu merasakan perubahan dari khidmat ke meriah tanpa perlu diberi tahu.

Warna kertas Side B dibuat sebagai satu variabel (`--paper`). Default biru; untuk custom warna paket VIP bisa pink kusam, hijau mint, atau krem tanpa mengubah desain.

Tekstur: butiran fotokopi (SVG `feTurbulence`, multiply, statis), tepi tinta sedikit tidak rata pada judul dan garis (`feDisplacementMap` kecil), selotip semi-transparan, bekas lingkaran piringan (*ring wear*) pada sampul. Tekstur tidak pernah dianimasikan.

Tipografi:

| Peran | Font | Aturan |
| --- | --- | --- |
| Judul, nama pasangan | UnifrakturMaguntia (blackletter) | Hanya ≥32px, maksimal 2 baris. Bukan untuk teks panjang, nama orang tua, atau alamat. |
| Angka besar, label tebal | Anton (condensed) | Tanggal outline, countdown, kepala tabel, nomor track. |
| Isi, info acara, formulir | Courier Prime | Font mesin tik yang tetap terbaca; ukuran isi minimal 15px. |
| Stempel dan stiker | Special Elite | Label pendek saja. |
| Coretan tangan | Permanent Marker | Maksimal satu baris per bagian, hanya di Side B. |

Fallback: Georgia / Impact / Courier New / Arial. Font eksternal memerlukan jaringan.

Elemen identitas: piringan hitam dengan label kertas biru, turntable halftone, kaset, kotak-kotak kecil miring, tanggal huruf outline, bintang ✶, panah coretan, stiker "LIMITED PRESS · 1 of 1", cap "ALL ACCESS" dan "ON THE LIST", gelang tamu, dan tabel info ala poster. Semua ilustrasi dibuat khusus (SVG halftone). Tidak ada logo label rekaman, band, atau venue sungguhan.

**Perlakuan foto:** semua foto (sampul, mempelai, kisah, galeri) diberi efek fotokopi otomatis dengan CSS: `grayscale(1) contrast(1.6) brightness(1.05)`, dibaurkan `multiply` ke potongan kertas gading, ditambah pola titik halftone. Foto asli tetap tersedia penuh warna di lightbox galeri.

## Alur

**Sampul — poster release party.** Poster di tembok biru: kicker "RILISAN PERDANA · RELEASE PARTY", nama pasangan dalam blackletter, kotak "SAVE the DATE", tanggal besar outline, dan piringan di dalam sampul yang dibungkus plastik segel. Stiker hype: "Dipesan untuk: {to}" (default "Tamu kehormatan"). Tabel info ringkas (tempat, tanggal, jam). Tombol "Keluarkan piringan", tinggi minimal 56px.

**Side A — tenang, kertas gading.**

- **A1 · Liner notes (pembuka).** Salam netral ("Dengan penuh syukur,"), `quote`, `quoteRef`. Tanpa kolase, tanpa slang.
- **A2 · Line up (mempelai).** Poster gig "LINE UP": nama mempelai dicetak raksasa seperti headliner (wanita lalu pria, dipisah "— feat. —"), foto mugshot fotokopi atau monogram ditempel isolasi, "Putra/Putri dari" + orang tua.
- **A3 · Akad.** Tiket gig: nama tempat, Hari, Doors (jam), HTM "Doa restu", Venue; stub berisi tanggal. Tombol stiker "Lihat lokasi" dan "Simpan ke kalender". Jika akad kosong, A3 tidak ada.

**Balik piringan (momen tengah).** Layar penuh di ujung Side A: piringan berhenti, jarum terangkat, tulisan "Akhir Side A". Hitung mundur ada di sini sebagai "Side B mulai dalam … hari … jam". Tombol "Balik piringan" (≥56px): piringan terangkat, berputar 180° pada sumbu horizontal, kertas berubah dari gading ke biru, lalu Side B mulai dan musik lanjut.

**Side B — meriah, kertas biru, kolase penuh.**

- **B1 · Release party (resepsi).** Turntable halftone + coretan "jangan telat ya!", lalu tiket gig seperti A3.
- **B2 · Diskografi (kisah).** *Crate digging*: sampul piringan di peti kayu, geser horizontal, ketuk untuk menarik piringan dan membaca cerita. Nomor katalog otomatis (`RLS-01`, …); label otomatis DEMO / EP / ALBUM PERDANA menurut urutan. 2–6 cerita; satu cerita tampil sebagai satu sampul.
- **B3 · Booklet (galeri)\*.** Lembar kontak film (3 frame per strip, nomor frame, lingkaran pensil merah di frame pertama); ketuk frame untuk cetakan berwarna. Disembunyikan jika kosong.
- **B4 · Guestlist (RSVP + ucapan).** Tiket tamu: nama ditulis spidol, pilih "Gue datang" / "Titip salam", jumlah tamu dilubangi (1–10), pesan untuk mixtape. "Sobek & kirim": tiket tersobek, stub terlepas, cap "ON THE LIST" (atau "Salam diterima"). Tanpa batas tanggal.
- **B5 · Mixtape tamu (ucapan).** Kaset + J-card "Dari kalian, untuk kami": tiap ucapan satu lagu (nomor, kutipan, pengirim, durasi hiasan dari panjang pesan). Tamu yang datang di Side A, titip salam di Side B. Terbaru di atas, 12 per putaran.
- **B6 · Lapak (hadiah)\*.** Meja merch: satu kaset per rekening (bank dan nama di label, nomor di pita), tombol "Salin nomor rekening", alamat kado di amplop pos. Disembunyikan jika kosong.

**Encore (penutup).** Jarum terangkat, piringan melambat lalu berhenti. "Terima kasih sudah mendengarkan." Nama pasangan, tanggal, kredit Nirka Studio. Tombol "Putar dari awal" kembali ke A1 (kertas kembali gading).

\* Track yang datanya kosong dihapus dari tracklist, dan nomor track dihitung ulang supaya tidak ada nomor yang hilang.

**Balik piringan tidak mengunci isi.** Side B sudah ada di halaman; tombol hanya memicu animasi lalu menggulir ke B1. Scroll biasa melewati layar balik juga membalik piringan secara otomatis (animasi pendek). Memilih track B dari tracklist langsung membalik. Screen reader membaca kedua sisi berurutan; tombol balik adalah tombol biasa.

## Navigasi: setlist

v3: tracklist tampil sebagai setlist panggung tulisan spidol yang ditempel isolasi (dialog dari turntable mini di mobile, panel kiri di desktop); track yang sedang diputar dicoret dengan catatan merah "← lagi diputar".

Setelah sampul dibuka, turntable mini (56px) menempel di pojok kanan bawah dan selalu ada, dengan atau tanpa musik. Ketuk → panel bawah **Tracklist** terbuka:

- Daftar track bernomor: A1 Liner notes, A2 Credits, A3 Akad · ─ balik ─ · B1 Release party, B2 Diskografi, B3 Booklet, B4 Guestlist, B5 Tembok backstage, B6 Lapak.
- Track yang sedang dibaca ditandai dengan piringan kecil berputar dan teks "sedang diputar".
- Di atas daftar: tombol Putar/Jeda musik (hanya jika ada musik) dan sisi aktif ("Side A" / "Side B").
- Panel ditutup dengan tombol, ketukan di luar, atau Escape; fokus kembali ke turntable mini.

Paket Starter tanpa musik: turntable mini tetap ada sebagai tombol tracklist (label "Tracklist"), piringannya diam, dan tidak ada tombol putar. Tidak ada tombol yang mati.

## Gerak

Semua dibuat dengan CSS dan JavaScript biasa (IntersectionObserver, transform/opacity, SVG) tanpa library.

| Bagian | Animasi | Durasi kira-kira |
| --- | --- | --- |
| Sampul | Potongan kertas jatuh dan menempel satu per satu. Saat tombol ditekan: plastik tersobek, piringan meluncur keluar dari sampul, mengecil menjadi turntable mini di pojok, jarum turun, musik mulai, kertas berganti ke gading Side A. | 1,2 s + 1,8 s |
| A1–A3 | Hanya fade dan garis tipis tergambar. Tidak ada miring, pantul, atau cap. | 0,6 s |
| Balik piringan | Jarum terangkat, piringan terangkat dan berputar 180° (sumbu X), sapuan kertas biru dari tengah menutup gading, label piringan berganti "SIDE B". | 1,4 s |
| B1 | Poster ditempel; tabel info tergambar garis demi garis; bintang muncul. | 0,9 s |
| B2 Diskografi | Sampul di peti bergeser dengan snap; piringan terpilih meluncur keluar dan berputar. | 0,7 s |
| B3 Booklet | Foto jatuh dengan sudut acak. | 0,6 s |
| B4 Guestlist | Gelang tamu tercetak lalu dicap "ON THE LIST". | 1,2 s |
| B5 Tembok | Stiker baru menempel dengan sedikit memantul. | 0,4 s |
| B6 Lapak | Label harga berayun pelan sekali; centang saat nomor disalin. | 0,6 s |
| Tracklist | Panel naik dari bawah; track aktif berpindah dengan garis spidol. | 0,3 s |
| Encore | Jarum terangkat, piringan melambat sampai berhenti, teks muncul. | 2 s |

Aturan:

- Animasi masuk dipicu saat bagian terlihat dan hanya diputar sekali.
- Hanya `transform` dan `opacity` yang dianimasikan. Tekstur dan filter tidak pernah dianimasikan.
- Satu animasi besar per layar.
- Perangkat lemah (`hardwareConcurrency <= 4` atau `saveData`) mematikan butiran dan memakai versi tepi rata.
- `prefers-reduced-motion`: sampul langsung terbuka, piringan tidak berputar, balik piringan menjadi pergantian kertas fade 0,3 s, countdown langsung menampilkan angka.
- Tombol "Lewati animasi" pada sampul dapat difokuskan keyboard.
- Musik hanya berjalan setelah interaksi (tombol "Keluarkan piringan"), berhenti saat tab tersembunyi.

## Komposisi

**Mobile** (acuan 390px): satu kolom. Side A rapi dan lurus dengan margin lebar; Side B kolase penuh dengan potongan miring ≤6°.

**Desktop ≥1024px: panel kiri tetap + kolom undangan kanan (pola Laras).** Keputusan 17 Desember 2026: desktop memakai pola yang sama dengan Laras supaya konsisten di koleksi; ciri khas Rilisan ada di kerangka Side A/B, balik piringan, dan isi panelnya. Rancangan tembok poster sebelumnya dibatalkan.

- Kolom kanan selebar `clamp(420px, 34vw, 520px)` dengan scroll sendiri; isinya sama dengan tampilan mobile (sampul, Side A, balik piringan, Side B).
- Panel kiri (kertas biru): kicker, turntable besar, nama pasangan blackletter, tanggal. Sebelum dibuka, turntable kosong dan lengan jarum terangkat. Saat "Keluarkan piringan", piringan dari sampul di kolom kanan terbang ke turntable panel kiri.
- Setelah dibuka, panel kiri menampilkan tracklist (A1 … B6) dengan penanda sisi dan tombol musik. Turntable panel ikut membalik saat sisi berganti; piringannya berputar saat musik main.
- Turntable mini dan dialog tracklist mobile tidak dipakai di desktop. Sapuan kertas biru saat balik piringan hanya menutup kolom kanan.

Tanpa foto: foto mempelai diganti monogram inisial blackletter; booklet disembunyikan; sampul diskografi memakai halftone dan inisial. Foto gagal dimuat diperlakukan seperti tanpa foto. Nama dan lokasi panjang membungkus di tabel, tidak terpotong. Nama pasangan blackletter mengecil bertahap untuk nama panjang (lebih dari 14 karakter per nama).

## Integrasi

Folder mandiri `invitation-rilisan/` mengikuti struktur Jejak (`index.html`, `style.css`, `script.js`, `content.mjs`, `data-service.mjs`, `data.json`, `data-photos.json`, `contracts.test.mjs`). Kontrak data sama persis dengan Jejak/Laras tanpa field baru: pembagian Side A/B, nomor track, label DEMO/EP/ALBUM, dan nomor katalog dihitung dari data, bukan disimpan.

Parameter `id`/`to`, `preview=local`, dan preview draf admin mengikuti Jejak. Preview admin perlu bisa langsung membuka Side B (parameter `side=b`) supaya editor tidak harus membalik piringan tiap kali. Demo default `data.json` tanpa foto; `?demo=photos` memakai foto contoh. Nama admin `Rilisan`, slug pemesanan `rilisan`, kartu homepage N° 07, kategori `romantis`. Pause musik saat preview admin dijeda, dan folder dimasukkan ke paket Netlify.

Musik demo harus bebas royalti (indie-pop/akustik). Lagu klien tanggung jawab klien.

## Urutan kerja

1. Brief ini dan konten demo (`invitation-rilisan/data.json`).
2. Moodboard: palet, tipografi, tekstur, motif, dan daftar aset (`docs/rilisan-moodboard.html`).
3. Wireframe mobile + desktop + varian (`docs/rilisan-wireframe.html`).
4. Prototipe kode tiga momen kunci: sampul (keluarkan piringan), balik piringan, dan diskografi (crate digging), plus perlakuan foto fotokopi.
5. Semua track, tracklist, varian tanpa foto. (Selesai di prototipe 17 Des: A1–B6, Encore, desktop panel kiri + kolom kanan.)
6. Integrasi homepage, order, admin, Netlify, tes kontrak, lalu QA (nama panjang, 1 dan 6 cerita, tanpa akad, tanpa musik, gerakan dikurangi, perangkat lemah).

## Daftar aset

Rincian jenis dan pemakaian ada di `docs/rilisan-moodboard.html`, bagian 07.

Tekstur butiran fotokopi (SVG filter), selotip (3 variasi), sobekan tepi kertas, piringan hitam + label (Side A dan Side B), sampul piringan dengan ring wear, plastik segel, turntable halftone (besar dan mini) + lengan jarum, kaset, peti kayu untuk diskografi, bintang ✶ (3), panah coretan, stiker "LIMITED PRESS", stiker harga, cap "ALL ACCESS" dan "ON THE LIST", gelang tamu, pola titik halftone untuk foto, ikon peta, kalender, salin, musik, dan tracklist.
