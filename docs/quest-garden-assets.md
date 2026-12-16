# Quest Garden v2 — Daftar aset dan prompt

Dibuat: 4 Desember 2026. Status: rencana; belum ada gambar yang dibuat.
Keputusan: ilustrasi dari generator gambar dengan prompt sendiri (D-01); teks contoh netral (D-02); rilis pertama hanya karakter Pria dan Wanita (D-04). Induk: [quest-garden-PRD.md](quest-garden-PRD.md).

## 1. Aturan umum
- Tidak ada nama orang, logo, atau teks berhuruf nyata di dalam gambar. Seluruh teks dirender HTML/CSS agar dapat diubah dan dibaca pembaca layar.
- Jangan memberi nama karya, seniman, studio, atau situs lain di prompt, dan jangan memakai gambar pihak lain sebagai referensi unggahan.
- Palet seragam: krem `#fbf6ec`, hijau sage `#a9c4a6`, hijau daun `#5f8f6a`, merah muda debu `#e9a8b4`, biru langit `#bfd9ee`, aksen emas `#c9a35b`, cokelat tua `#4a3a30` untuk garis.
- Dua keluarga gaya, jangan dicampur: (a) cover = cat air lembut; (b) peta, karakter, ikon = ilustrasi datar bergaya kartun lembut dengan garis tipis cokelat tua. Seluruh aset dalam satu keluarga memakai prompt dasar yang sama.
- Setiap aset disimpan dengan prompt, tanggal, alat, dan versi di tabel Bagian 6. Gambar mentah (PNG) disimpan di `invitation-quest-garden/assets/source/` dan tidak di-deploy; yang di-deploy hanya WebP/SVG hasil optimasi.
- Gambar bersifat ilustratif; tidak mewakili pelanggan nyata.

## 2. Daftar aset

### A. Cover
| ID | Aset | Ukuran sumber | Keluaran | Catatan |
| --- | --- | --- | --- | --- |
| A-01 | Latar cover cat air: langit, gazebo kaca, bunga mawar muda | 1536×2400 | `cover.webp` < 200KB | Bagian atas lega untuk teks; gazebo di sepertiga bawah |
| A-02 | Dekorasi kelopak jatuh (3 bentuk) | 256×256 transparan | `petal-1..3.svg` atau WebP | Dipakai ulang di cover dan peta |

### B. Peta taman
Satu gambar portrait, tanpa karakter dan tanpa teks. Hotspot dan label dirender di atasnya oleh kode.

| ID | Aset | Ukuran sumber | Keluaran | Catatan |
| --- | --- | --- | --- | --- |
| B-01 | Peta siang | 1080×2100 | `map-day.webp` < 350KB | Tampak atas (top-down) miring ringan |
| B-02 | Peta malam | 1080×2100 | `map-night.webp` < 350KB | Komposisi identik B-01, hanya pencahayaan; lampion menyala |
| B-03 | Lapisan penghalang (collision) | 1080×2100 | `map-collision.png` (tidak di-deploy) atau JSON poligon | Hitam = tidak bisa dilewati; dibuat manual dari B-01 |

Tata letak hotspot (persen dari lebar dan tinggi peta; nilai awal, disesuaikan setelah gambar jadi):

| Hotspot | x awal | y awal | Terukur x | Terukur y | Isi visual di peta |
| --- | --- | --- | --- | --- | --- |
| Pengantin | 22 | 25 | 19 | 12 | Panggung kayu dengan kanopi merah muda |
| Lokasi Acara | 52 | 26 | 50 | 12 | Gerbang bunga di ujung karpet putih, kursi tamu kiri-kanan |
| Photo Booth Galeri | 82 | 25 | 80 | 14 | Kios foto dengan polaroid dan kamera |
| Perjalanan Kami | 78 | 50 | 89 | 46 | Pohon bunga besar dan taman berbentuk hati |
| Meja Tamu (RSVP) | 24 | 74 | 24 | 77 | Meja bundar dengan buku tamu |
| Kotak Amplop | 76 | 74 | 78 | 77 | Meja dengan kotak amplop dan kado |
| (dekor) | 50 | 50 | 50 | 53 | Air mancur melingkar di tengah |
| (dekor) | 22 | 50 | 14 | 52 | Kolam teratai |
| (awal) titik muncul karakter | — | — | 50 | 94 | Pintu masuk, ujung bawah karpet |

Nilai "Terukur" dari peta B-01 versi 1 (864×1536), dalam persen lebar dan tinggi; disesuaikan lagi saat integrasi. Ukuran sumber peta ditetapkan 864×1536 (rasio 9:16), menggantikan 1080×2100 pada tabel di atas.

### C. Karakter (rilis pertama: 2 sprite)
| ID | Aset | Ukuran | Keluaran |
| --- | --- | --- | --- |
| C-01 | Sheet acuan karakter Pria: depan, belakang, kiri, kanan | 1024×1024 | acuan, tidak di-deploy |
| C-02 | Sheet acuan karakter Wanita (gaun pastel) | 1024×1024 | acuan, tidak di-deploy |
| C-03 | Sprite Pria: diam 1 + jalan 4 frame × 4 arah (20 frame) | 128×128 per frame | `avatar-pria.webp` (sprite sheet) |
| C-04 | Sprite Wanita: sama | 128×128 per frame | `avatar-wanita.webp` |
| C-05 | Kartu pilih karakter (pose depan, latar krem) | 512×640 | `pick-pria.webp`, `pick-wanita.webp` |
| C-06 | Bayangan elips di kaki | 128×48 | CSS, tanpa gambar |

Varian berhijab dan tanpa hijab: setelah rilis pertama (D-04).

### D. Antarmuka
| ID | Aset | Format | Catatan |
| --- | --- | --- | --- |
| D-01 | Ikon hotspot: pengantin, acara, kamera, hati, buku tamu, amplop | SVG | Garis tipis, satu warna, bisa diwarnai CSS |
| D-02 | Penanda "dekat hotspot" (cincin berdenyut) | CSS/SVG | Tanpa gambar raster |
| D-03 | Bingkai jendela info (bilah atas gaya browser) | CSS | Tanpa gambar raster |
| D-04 | Latar mode daftar "Lewati" | CSS gradasi + A-02 | Konsisten dengan palet |

### E. Audio
Musik: hanya URL yang pasti berlisensi untuk dijual, atau dikosongkan (kontrol musik tersembunyi bila tidak ada, seperti Special 05). Tidak memakai lagu populer atau rekaman pihak lain tanpa izin tertulis. Efek langkah dan buka jendela: dibuat dengan kode (WebAudio) atau dari paket berlisensi.

## 3. Prompt dasar

### 3.1 Cover cat air (A-01)
> Soft watercolor illustration of a romantic wedding garden at golden morning, portrait 2:3. Pale blue sky with gentle clouds in the upper two thirds, left clear and calm for title text. A glass-and-white gazebo in the lower third surrounded by blush-pink and cream roses, soft green foliage hills behind. Delicate paper texture, loose brush edges, muted palette of cream, sage green, dusty pink and sky blue. No people, no text, no letters, no logos, no watermark.

### 3.2 Peta taman siang (B-01)
> Top-down slightly angled flat cartoon illustration of a wedding garden map, portrait 1:1.94, soft pastel green lawn. Thin dark brown outlines, clean shapes, cute and cozy. Layout: wooden stage with pink canopy at upper left; white flower archway at top center with a white carpet path running down the middle and rows of white chairs on both sides; small photo booth kiosk with polaroids at upper right; big blossoming tree with a heart-shaped flower bed at right middle; round fountain at center; lily pond at left middle; reception table with open guestbook at lower left; table with gift envelopes and ribbon at lower right; pink and green round trees along the borders; lanterns along the path. Palette: cream, sage, leaf green, dusty pink, sky blue, gold accents. No characters, no text, no letters, no signs with writing, no logos.

### 3.3 Peta malam (B-02)
Prompt 3.2 ditambah di akhir:
> Same exact composition and object positions, but at night: deep blue-green tones, warm glowing lanterns, string lights, soft moonlight, fireflies. Keep all objects in identical positions.

Bila generator tidak menjaga komposisi, buat B-02 dengan menyunting B-01 (lapisan pencahayaan) agar posisi objek identik.

### 3.4 Karakter (C-01 dan C-02)
Buat sheet acuan dulu, lalu semua frame diturunkan dari sheet yang sama.

Pria:
> Character reference sheet of a cute chibi wedding guest man, flat cartoon style with thin dark brown outline, big head, small body. Neat navy suit, light shirt, blue tie, short dark hair. Four views in a row on a plain cream background: front, back, left side, right side, same proportions and colors in every view. No text, no logos.

Wanita:
> Character reference sheet of a cute chibi wedding guest woman, flat cartoon style with thin dark brown outline, big head, small body. Pastel pink dress, small flower hair accessory, hair in a bun. Four views in a row on a plain cream background: front, back, left side, right side, same proportions and colors in every view. No text, no logos.

Aturan konsistensi sprite:
- Frame jalan: 4 langkah per arah, kaki bergantian, kepala dan tubuh tidak berubah ukuran.
- Latar harus transparan; dibersihkan manual bila generator menghasilkan tepi putih.
- Tinggi karakter sama di semua frame (±2px); jangkar di tengah-bawah kaki.
- Bila hasil generator tidak konsisten antar frame, rakit frame jalan dari satu pose dasar dengan animasi CSS (goyang dan geser) sebagai cadangan.

## 4. Pengolahan setelah generate
1. Simpan PNG mentah di `invitation-quest-garden/assets/source/`.
2. Peta: periksa bahwa tidak ada teks atau huruf acak di dalam gambar; ulangi generate bila ada.
3. Hapus latar, rapikan tepi, ratakan ukuran frame sprite.
4. Konversi ke WebP; periksa ukuran berkas terhadap batas di Bagian 2.
5. Buat B-03 (collision) dari B-01, lalu uji karakter tidak menembus objek.
6. Catat di Bagian 6.

## 5. Kriteria penerimaan aset
| ID | Kriteria |
| --- | --- |
| AST-01 | Tidak ada teks, huruf, logo, atau watermark di dalam gambar mana pun |
| AST-02 | Peta siang dan malam memiliki posisi objek identik; hotspot tepat di objeknya pada kedua mode |
| AST-03 | Sprite Pria dan Wanita konsisten antar frame dan arah; tidak ada tepi putih pada latar gelap |
| AST-04 | Total aset yang dimuat sebelum interaksi pertama ≤ 700KB; sisanya dimuat setelah cover |
| AST-05 | Cover, peta, dan karakter terlihat satu keluarga warna dan garis |
| AST-06 | Tidak ada karakter yang menyerupai tokoh nyata, merek, atau karya pihak lain |
| AST-07 | Sumber dan prompt setiap aset tercatat di Bagian 6 |

## 6. Catatan sumber aset
Diisi saat aset dibuat.

| ID | Alat dan versi | Tanggal | Prompt (ringkas atau tautan ke Bagian 3) | Hasil terpilih | Catatan |
| --- | --- | --- | --- | --- | --- |
| A-01 | Figma generate_image, model gpt-image-2.5-flare (file Figma "Quest Garden v2 - Aset", node 1:2) | 4 Des 2026 | 3.1, tanpa perubahan | v1, percobaan pertama. Sumber: `assets/source/cover-v1.png` (1024×1536, 2,7MB, tidak di-deploy). Keluaran: `assets/cover.webp` (186KB, kualitas 80). Diperiksa: tanpa teks, orang, atau watermark; langit kosong di bagian atas untuk judul. Catatan: gazebo condong ke kanan dan bunga di kiri bawah cukup ramai; teks perlu lapisan pelembut bila menimpa awan. URL asli kedaluwarsa 7 hari setelah dibuat. |
| B-01 | Figma generate_image, model gpt-image-2.5-flare (file Figma "Quest Garden v2 - Aset", node 1:3) | 4 Des 2026 | 3.2, tanpa perubahan (diminta 1024×2048; generator mengembalikan 864×1536, rasio 9:16) | v1, percobaan pertama. Sumber: `assets/source/map-day-v1.png` (2,5MB, tidak di-deploy). Keluaran: `assets/map-day.webp` (252KB, kualitas 82, di bawah batas 350KB). Diperiksa: tanpa teks, huruf, atau karakter; seluruh enam area dan dekor ada. Posisi hotspot hasil ukur ada di tabel Bagian 2 (kolom "Terukur"). Catatan: karpet terbagi dua oleh air mancur; pohon dan tanaman tepi sangat rapat, jadi area bisa dilewati perlu digambar di B-03. |
| B-02 | — | — | 3.3 | — | belum dibuat |
| C-01 | Figma generate_image, model gpt-image-2.5-flare (file Figma "Quest Garden v2 - Aset", node 1:4) | 4 Des 2026 | 3.4 Pria, tanpa perubahan (diminta 2048×1024; hasil 1536×864) | v1. Sumber: `assets/source/char-pria-sheet-v1.png`. Empat tampilan (depan, belakang, kiri, kanan) konsisten: rambut, jas navy, dasi biru. Diperiksa: tanpa teks atau logo. |
| C-02 | Figma generate_image, model gpt-image-2.5-flare (file Figma "Quest Garden v2 - Aset", node 1:5) | 4 Des 2026 | 3.4 Wanita, tanpa perubahan (hasil 1536×864) | v1. Sumber: `assets/source/char-wanita-sheet-v1.png`. Empat tampilan konsisten: sanggul, hiasan bunga, gaun merah muda dengan pita belakang. Diperiksa: tanpa teks atau logo. |

Versi 1 (C-01, C-02) ditolak: proporsi Pria dan Wanita tidak sama (kepala Pria sekitar 40% tinggi tubuh, Wanita sekitar 33%) dan gayanya terlalu detail dibanding peta B-01. Disimpan sebagai pembanding.

Versi 2, terpilih sebagai acuan sprite (4 Des 2026, node Figma 1:6 untuk Pria dan 1:7 untuk Wanita; model sama, hasil 1536×864):
- Sumber: `assets/source/char-pria-sheet-v2.png` dan `assets/source/char-wanita-sheet-v2.png`.
- Prompt versi 2 = prompt 3.4 ditambah: "for a 2D game, simple flat cartoon style: flat solid colors with no gradients and no soft shading, thick dark brown outline, minimal detail, very simple face with two dot eyes and a small smile. Chibi proportions: head is about 40% of the total body height, short stubby arms and legs ... same proportions, colors and height in every view, feet on the same baseline." Wanita: "knee-length dress", hiasan bunga merah muda, rambut cokelat bersanggul.
- Hasil: kepala sekitar 40% tinggi tubuh pada keduanya, garis tebal dan warna datar sehingga serasi dengan peta B-01. Tinggi Wanita sedikit lebih besar karena sanggul (sekitar 8%); sesuaikan skala sprite saat mengemas.
- Kekurangan kecil: profil rahang Pria sedikit menonjol, dan lengan Wanita pada tampilan samping terlihat seperti kain pelekat. Tidak menghalangi karena sprite akhir 128px.
- Belum ada teks atau logo pada gambar mana pun.

Uji frame jalan (4 Des 2026): Pria, arah depan, 4 frame dalam satu baris (node Figma 1:8; hasil 1920×640 PNG transparan). Sumber: `assets/source/walk-pria-down-test-v1.png`. Prompt = gaya versi 2 ditambah deskripsi 4 frame (1 diam, 2 kaki kiri maju dan tangan kanan sedikit maju, 3 diam, 4 kaki kanan maju dan tangan kiri sedikit maju) dan "exactly the same character size, colors and head position in every frame, feet on the same baseline".
- Ukuran terukur dari kanal alpha (ambang 128): keempat frame lebar 251px, tinggi 488 sampai 490px, tepi atas 71 sampai 72px, tepi bawah 559 sampai 561px, jarak antar pusat sekitar 465px. Selisih tinggi di bawah 1%, jadi konsisten.
- Latar sudah transparan dan, dikomposit di atas hijau peta, tidak ada pinggiran putih.
- Kekurangan: gerak masih halus (pose 1 dan 3 hampir sama), dan baru satu arah. Arah belakang, kiri, dan kanan belum diuji; arah samping paling mungkin tidak konsisten.
- Kesimpulan sementara: pendekatan generator layak untuk arah depan. Cadangan animasi CSS tetap disiapkan untuk arah yang gagal.

Uji arah lain (4 Des 2026), Pria, 4 frame per arah, PNG transparan 1920×640:
- Belakang: `assets/source/walk-pria-up-test-v1.png` (node Figma 1:9). Tinggi 471 sampai 474px, tepi bawah tepat 556px di keempat frame, lebar 219 sampai 221px. Konsisten.
- Kiri: `assets/source/walk-pria-left-test-v1.png` (node 1:10). Tinggi 469 sampai 470px, tepi bawah 554 sampai 555px, lebar 227 sampai 235px (melebar saat melangkah, wajar). Langkah dan ayunan tangan jelas terlihat.
- Kanan: tidak dibuat; dibuat dari cermin horizontal arah kiri saat mengemas sprite (asimetri kecil pada rambut dapat diterima).
- Di atas hijau peta tidak ada pinggiran putih pada kedua arah.
- Skala antar arah berbeda: depan tinggi sekitar 489px, belakang sekitar 474px, kiri sekitar 470px (selisih sekitar 3 sampai 4%). Samakan tinggi per arah saat mengemas (skala ke tinggi tetap, tepi bawah sebagai jangkar).
- Frame 2 dan 4 pada arah kiri hampir identik (pola diam, melangkah, diam, melangkah). Cukup untuk gerak sederhana pada sprite 128px; tambahkan sedikit naik-turun lewat CSS.
- Kesimpulan: pendekatan generator berhasil untuk keempat arah Pria (depan, belakang, kiri, kanan-cermin). Cadangan animasi CSS belum diperlukan.

Uji frame jalan Wanita (4 Des 2026), tiga arah, 4 frame per arah, PNG transparan 1920×640, prompt sama dengan Pria dengan penyesuaian gaun, sanggul, bunga, dan sepatu merah muda ("same character size, colors, hair and dress shape in every frame"):
- Depan: `assets/source/walk-wanita-down-test-v1.png` (node Figma 1:11). Lebar 246 sampai 247px, tinggi 512 sampai 514px, tepi atas tepat 60px. Konsisten.
- Belakang: `assets/source/walk-wanita-up-test-v1.png` (node 1:12). Lebar 228 sampai 229px, tinggi 502 sampai 508px, tepi atas tepat 67px. Konsisten.
- Kiri: `assets/source/walk-wanita-left-test-v1.png` (node 1:13). Lebar 254 sampai 269px (melebar saat melangkah), tinggi 472 sampai 474px, tepi atas 86 sampai 87px. Langkah jelas. Konsisten.
- Kanan: dari cermin arah kiri.
- Diperiksa visual di atas hijau peta: tanpa pinggiran putih; sanggul, bunga, dan bentuk gaun tidak berubah antar frame.
- Skala antar arah berbeda sampai sekitar 8% (depan sekitar 513px, belakang sekitar 505px, kiri sekitar 473px). Samakan tinggi per arah saat mengemas.
- Perbandingan dengan Pria: tinggi depan Wanita sekitar 5% lebih besar (sanggul), belakang sekitar 6%, kiri hampir sama (sekitar 1%). Skala keseluruhan karakter disamakan saat mengemas, dengan tinggi sasaran 120px pada kanvas frame 128px.
- Kesimpulan: pendekatan generator berhasil untuk Pria dan Wanita pada keempat arah.

Pengemasan sprite (4 Des 2026), C-03 dan C-04:
- Skrip: `scripts/pack-quest-garden-sprites.py` (Python dengan Pillow dan numpy). Pemakaian dari folder `invitation-quest-garden/assets`: `python -I ../../scripts/pack-quest-garden-sprites.py source avatar-pria pria`, dan sama untuk `avatar-wanita wanita`. Masukan: `source/walk-<nama>-{down,left,up}-test-v1.png`.
- Langkah: potong 4 frame per arah dari kanal alpha (ambang 128), buang piksel dengan alpha di bawah 8, skala per arah sehingga frame diam (frame 1) setinggi 120px, tempatkan di sel 128×128 dengan tengah badan di x=64 dan telapak kaki di y=124, cermin arah kiri menjadi kanan.
- Keluaran: `assets/avatar-pria.webp` (67KB) dan `assets/avatar-wanita.webp` (72KB), masing-masing 512×512, WebP lossy kualitas 90 dengan alpha 100 (lossless 140KB dan 147KB; selisih tidak terlihat pada pembesaran 3×). Sumber PNG tanpa kompresi: `assets/source/avatar-pria-sheet.png` dan `avatar-wanita-sheet.png`. Metadata: `avatar-pria.json` dan `avatar-wanita.json`.
- Tata letak sel: baris 0 sampai 3 = depan (down), kiri (left), kanan (right), belakang (up); kolom 0 sampai 3 = frame 1 sampai 4 (diam, melangkah, diam, melangkah). Setiap sel 128×128. Urutan animasi: 0, 1, 2, 3 berulang, sekitar 8 frame per detik.
- Faktor skala yang dipakai: Pria depan 0,245; kiri/kanan 0,255; belakang 0,254. Wanita depan 0,234; kiri/kanan 0,253; belakang 0,239.
- Diperiksa di atas hijau peta: tinggi dan garis kaki seragam antar arah, tanpa pinggiran putih, kedua karakter terlihat satu keluarga. Total aset gambar yang sudah ada (cover 186KB + peta 252KB + dua sprite 139KB) = 564KB, di bawah batas AST-04 (700KB); sisanya (peta malam, kartu pilih karakter, ikon) harus muat di sisa 136KB atau dimuat setelah interaksi pertama.

Kartu pilih karakter (C-05, 4 Des 2026):
- Dibuat dari frame depan diam resolusi tinggi (frame 1 pada `walk-<nama>-down-test-v1.png`), tanpa generate baru dan tanpa kredit tambahan. Skrip: `scripts/make-quest-garden-pick-cards.py`; pemakaian dari `invitation-quest-garden/assets`: `python -I ../../scripts/make-quest-garden-pick-cards.py source .`.
- Keluaran: `assets/pick-pria.webp` (27KB) dan `assets/pick-wanita.webp` (26KB), 512×640, latar transparan, karakter setinggi 500px dengan telapak kaki di y=590. Latar kartu dan bayangan elips dirender CSS (menggantikan "latar krem" pada rencana awal), agar bisa mengikuti mode siang dan malam.
- Diperiksa di atas latar krem `#fbf6ec` dan latar malam `#192720`: rapi pada krem. Pada latar malam jas navy Pria kurang kontras; kartu pilih karakter sebaiknya tetap memakai latar krem pada mode malam, atau diberi lingkaran terang di belakang karakter.
- Total aset gambar sekarang 617KB (564KB + 53KB), masih di bawah batas AST-04 (700KB); sisa sekitar 83KB.

Peta malam (B-02, 4 Des 2026):
- Dibuat dengan mengolah warna peta siang, bukan generate ulang, sehingga posisi objek identik pada tingkat piksel (AST-02 terpenuhi secara konstruksi) dan tanpa kredit tambahan. Alasan: generator tidak menjamin komposisi sama; rencana cadangan di Bagian 3.3 dipakai.
- Skrip: `scripts/make-quest-garden-night-map.py`; pemakaian dari `invitation-quest-garden/assets`: `python -I ../../scripts/make-quest-garden-night-map.py source/map-day-v1.png map-night`. Membutuhkan Pillow, numpy, scipy.
- Langkah: turunkan kecerahan dan saturasi, geser warna ke biru-hijau gelap, deteksi lampion (komponen emas kecil dan tegak) lalu beri cahaya hangat dengan sebaran dua ukuran, tambah cahaya biru pada air, vinyet tepi, dan 34 kunang-kunang statis.
- Keluaran: `assets/map-night.webp` (134KB, kualitas 80, di bawah batas 350KB). Sumber PNG: `assets/source/map-night-v1.png`.
- Percobaan pertama mendeteksi bunga kuning dan papan emas sebagai lampion sehingga muncul blok kuning; diperbaiki dengan menyaring komponen berdasarkan luas (150 sampai 500 piksel), tinggi (minimal 22px), dan rasio tinggi-lebar (1,2 sampai 2,7).
- Diperiksa visual: air, kolam, dan air mancur bercahaya biru; 18 lampion menyala hangat di sepanjang karpet dan meja; bunga tetap terbaca. Satu lampion di tiang kiri bawah tidak ikut menyala (terdeteksi terlalu gelap); bisa diperbaiki bila mengganggu.
- Anggaran: peta malam dimuat hanya saat mode malam dinyalakan, sehingga tidak masuk muat awal (AST-04); aset muat awal tetap sekitar 617KB.

Lapisan collision (B-03, 4 Des 2026):
- Bentuk: bukan PNG, melainkan data bentuk di `assets/map-collision.json` (810 byte, sangat kecil) yang dibuat oleh `scripts/make-quest-garden-collision.py`. Berisi 24 penghalang (persegi dan elips) dalam piksel peta 864×1536, titik muncul karakter (432, 1470), radius kaki 16px, dan titik berdiri enam hotspot. Kode permainan menskalakan koordinat ke ukuran tampil dan menguji tabrakan lingkaran kaki terhadap bentuk.
- Penghalang: dinding tepi (pohon dan semak), panggung, gerbang bunga, kios foto, dua blok kursi, pohon besar dan taman hati, air mancur beserta cincin bunga, kolam, kedua meja, dan beberapa semak tepi. Lampion kecil di sepanjang karpet tidak menghalangi.
- Titik berdiri (px peta): pengantin (322, 285), acara (432, 260), photobooth (552, 285), perjalanan (640, 770), rsvp (210, 1325), amplop (672, 1325). Jendela info terbuka saat karakter tiba di titik berdiri, bukan di tengah objek (tengah objek berada di dalam penghalang).
- Pengujian otomatis: penghalang digembungkan sebesar radius kaki lalu dijalankan flood fill dari titik muncul pada grid 8px; semua enam titik berdiri terjangkau (5.254 dari 5.655 sel bebas terjangkau).
- Temuan: celah antara panggung dan kios foto di atas serta blok kursi di bawahnya hanya 15 sampai 25px, terlalu sempit untuk karakter. Karena itu titik berdiri Pengantin dan Photo Booth dipindah ke celah di kiri dan kanan gerbang bunga. Akibatnya jarak antar titik berdiri di atas hanya sekitar 113 sampai 123px: radius pemicu interaksi harus 50px atau kurang agar dua hotspot tidak terpicu bersamaan.
- Bagian kiri atas (di antara panggung, kursi, dan kolam) berupa jalan buntu yang tidak terjangkau; tidak ada konten di sana, jadi dibiarkan.
- Gambar uji: `assets/source/map-collision-debug.png` (tidak di-deploy). Merah = penghalang, hijau tipis = area terjangkau, biru = titik berdiri, kuning = titik muncul.
- Batasan: bentuk digambar tangan dari gambar peta dan memakai persegi, jadi sudut pohon dan semak bisa terasa kasar. Perlu uji jalan di perangkat sungguhan; sesuaikan angka di skrip bila ada bagian yang terasa menghalangi atau terlalu longgar.

Ikon hotspot (D-01, 4 Des 2026):
- Ditulis tangan sebagai SVG, tanpa generate gambar dan tanpa kredit. Satu berkas sprite `assets/icons.svg` (sekitar 2KB) berisi enam `<symbol>` berkanvas 24×24, garis 1,6 satu warna `currentColor`, ujung bulat: `ic-pengantin` (dua cincin dan berlian), `ic-acara` (kalender), `ic-photobooth` (kamera), `ic-perjalanan` (hati), `ic-rsvp` (buku tamu terbuka), `ic-amplop` (amplop).
- Pemakaian: `<svg class="ic" aria-hidden="true"><use href="assets/icons.svg#ic-pengantin"/></svg>`; warna mengikuti `color` CSS sehingga otomatis cocok di mode siang dan malam. Teks label tetap di HTML.
- Diperiksa di browser (pratinjau `assets/source/icon-preview.html`, tidak di-deploy) pada 56px, 24px, 16px, di dalam pil putih berlatar hijau, dan di latar malam: bentuk terbaca jelas di 24px ke atas; pada 16px rincian titik kalender dan garis buku sangat kecil tetapi siluet masih dikenali. Pakai ukuran 20px atau lebih untuk penanda di peta.
- Batasan: ini ikon penanda UI, bukan gambar di peta; objek di peta (panggung, kios foto, meja) sudah bergambar sendiri. Tiga ikon yang mungkin dibutuhkan di UI atas (musik, malam/siang, lewati) belum dibuat; prototipe memakai emoji untuk itu.

Seluruh aset yang direncanakan pada Bagian 2 sudah ada. Total muat awal: cover 186KB, peta siang 252KB, dua sprite 139KB, dua kartu 53KB, ikon sekitar 2KB, collision 1KB = sekitar 633KB (batas AST-04: 700KB). Peta malam (134KB) dimuat saat mode malam dinyalakan. 
Pemasangan ke template (Tahap 3, 4 Des 2026):
- Terpasang di `index.html`, `style.css`, `script.js`, `data.json`: cover gambar, kartu pilih Pria/Wanita, peta siang/malam, sprite 4 arah × 4 frame (ukuran gambar 40 unit), collision dari `map-collision.json`, hotspot ke-6 "Perjalanan Kami", ikon SVG di label, tinggi bingkai mengikuti layar. Cadangan prototipe lama ada di `assets/source/prototype-v1/`.
- Diuji di browser (Chromium, pane 746×668): tanpa error konsol; cover terbaca; pilih karakter; berjalan ke Photo Booth lewat ketuk label lalu jendela terbuka; keenam jendela isi tampil; keenam titik berdiri terjangkau oleh pencari jalur dari spawn (selisih 0); mode malam menukar peta dan semua label muat; mode daftar menampilkan enam kartu.
- Perbaikan saat uji: label "Perjalanan Kami" terpotong di tepi kanan, sekarang posisi label dijepit ke dalam kanvas.
- Catatan: `FALLBACK_COLLISION` di `script.js` menduplikasi `map-collision.json` (bisa tidak sinkron bila salah satu diubah); easter egg prototipe dihapus; varian hijab ditunda; belum diuji di perangkat Android sungguhan; toast sambutan menutupi karakter di titik awal selama beberapa detik.

## 7. Urutan pembuatan
1. A-01 cover: paling cepat dinilai; menetapkan nuansa warna.
2. B-01 peta siang: aset paling berpengaruh; ulangi sampai tata letak sesuai Bagian 2.
3. C-01 dan C-02 sheet acuan, lalu C-03 dan C-04.
4. B-02 malam, B-03 collision, ikon D-01, kartu C-05.
5. Optimasi dan uji muat (AST-04).
