# Dreamy: Design Brief

Status: disetujui dan tersambung ke situs, 22 Desember 2026. Mempelai pria selalu tampil lebih dulu. Arah dipilih user: tema Soft Girl/Dreamcore pastel, konsep **Dreamy**, suasana **Padang**, adegan 3D, pelangi diganti pulau melayang. Revisi v2 dari user: tampilan halaman dalam diganti, dan pintu tidak lagi dibuka di setiap perpindahan. Wireframe menggambarkan v1.

- Moodboard: `docs/dreamy-moodboard.html`
- Studi adegan 3D: `docs/dreamy-padang-3d.html`
- Wireframe interaktif: `docs/dreamy-wireframe.html`
- Prototipe: `invitation-dreamy/` (lihat README di dalamnya)

Dreamy (N° 09, nama kerja lama "Awang", diganti atas permintaan user) adalah undangan berbentuk mimpi. Tamu membuka sebuah pintu di padang rumput, lalu berpindah dari pulau ke pulau di langit. Mimpinya hangat dan menenangkan, tidak pernah kosong atau menyeramkan.

## Pembeda

| | Template lain | **Dreamy** |
| --- | --- | --- |
| Kerangka | Gulir menyambung (Teduh, Laras, Kala, Warta), dibalik (Jejak, Rilisan), album stiker (Romantic Doodle) | **Satu ruang satu pulau, digeser ke samping** |
| Pembuka | Fajar, amplop, piringan, paspor | **Pintu 3D bertuliskan nama tamu; kamera berjalan masuk** |
| Navigasi | Busur, daftar isi, tracklist | **Batu pijakan: satu ikon untuk satu ruang, yang aktif bernama** |
| Mempelai | Jendela, kartu, paspor | **Tanpa foto: dua cermin berinisial. Dengan foto: potret besar berbingkai pintu. Nama di gelembung mimpi** |
| Acara | Papan jadwal, tiket | **Bulan yang menjadi jam, acara sebagai daftar alarm** |
| Cerita | Bayangan, cap visa, kronik | **Tangga di awan, kartu story yang diketuk atau digeser** |
| Galeri | Kolase, contact sheet | **Kolam, foto berjajar di atas air dengan pantulannya** |
| RSVP | Kupon, tiket sobek, kartu balasan | **Telepon yang berdering** |
| Ucapan | Bintang, surat pembaca | **Gelembung sabun** |
| Hadiah | Kartu bank, iklan baris, kaset | **Tumpukan kado berpita, nomor rekening langsung terlihat tanpa dibuka** |

Tidak dipakai: pita dan stiker (Romantic Doodle), langit yang mengikuti jam (Teduh; langit Dreamy berganti warna per ruang), pelangi (keputusan user).

## Ruang

| Kunci | Ruang | Data | Hilang bila |
| --- | --- | --- | --- |
| Depan | Pintu di padang | `pria`, `wanita`, `?to=` | tidak pernah |
| Mempelai | Dua cermin | `pria/wanita`, orang tua, `priaPhoto/wanitaPhoto`, `quote`, `quoteRef` | tidak pernah |
| Acara | Bulan jam | `akad*`, `resepsi*` | kedua acara kosong |
| Cerita | Tangga di awan | `stories[]` | kosong |
| Galeri | Kolam foto | `gallery[]` | kosong |
| Kehadiran | Telepon | tabel `ucapan` (nama, kehadiran, jumlah, pesan) | tidak pernah |
| Ucapan | Gelembung | `ucapan[]` | tidak pernah |
| Hadiah | Kotak musik | `giftAcc[]`, `giftBank`, `giftName`, `giftAddress` | semuanya kosong |
| Bangun | Pagi di padang | nama, tautan Nirka | tidak pernah |

Urutannya sengaja menaruh Acara di ruang kedua. Kontrak data tidak berubah.

## Aturan alur

1. Pembuka punya dua jalan: "Buka pintunya" dan "Langsung ke acara".
2. Pintu dibuka satu kali, di depan. Setelah itu pulau lama hanyut keluar dan pulau berikutnya masuk.
3. Perpindahan 0,85 detik. Ketukan saat bergerak diantrekan, tidak hilang.
4. Pindah lewat navigasi bawah, tombol "Lanjut ke …", geser layar ke samping, atau tombol panah. Di kartu cerita dan galeri, geseran mengganti cerita atau foto. Isi panjang digulir vertikal.
5. RSVP dan ucapan memakai satu formulir, jadi satu tamu menjadi satu baris `ucapan`. Setelah terkirim, pesannya menjadi gelembung baru.
6. Demo dan pratinjau admin tidak mengirim apa pun.
7. Tombol kembali di browser kembali ke ruang sebelumnya (`#acara`, `#cerita`, dan seterusnya).

## Pembagian 3D dan HTML

- **3D (Three.js, satu canvas):** pembuka, benda utama tiap ruang, dan perpindahan pulau.
- **HTML biasa:** semua teks, jam, peta, formulir, ucapan, dan rekening. Bisa disalin, dibaca pembaca layar, dan tetap ada bila 3D gagal.
- Prototipe memuat Three.js dari CDN jsDelivr. Tanpa CDN, undangan tetap jalan tanpa 3D. Menyimpannya di folder template diputuskan sebelum rilis.
- Tiap benda punya gambar diam WebP untuk perangkat tanpa WebGL dan saat 3D masih dimuat.
- Resolusi turun otomatis pada perangkat lambat. Adegan berhenti digambar saat tab tersembunyi.
- Target: minimal 30 fps di Android kelas bawah. **Belum diuji di HP sungguhan.**
- `prefers-reduced-motion`: tanpa kamera berjalan, ruang berganti langsung.

## Tata letak

- **Ponsel:** judul di langit, pulau 3D di bawahnya, lalu isi. Tiap ruang punya bentuk isinya sendiri, tidak ada lembar yang sama di semua ruang. Navigasi batu pijakan melayang di bawah.
- **Desktop (≥ 1024px):** pola Laras. Panel kiri tetap berisi nama, pulau ruang aktif, daftar ruang, dan tombol musik, di bawah satu langit yang menyambung ke kolom kanan. Kolom kanan `clamp(420px, 34vw, 520px)` berisi teks dan digulir sendiri. Sebelum pintu dibuka, padang memenuhi layar.

## Gaya

| Token | Hex | Pakai |
| --- | --- | --- |
| langit | `#9fd0f0` | Langit atas |
| mint | `#bfe6c8` | Rumput dan bidang tenang |
| persik muda | `#ffe6d3` | Cakrawala, latar ruang |
| persik | `#ee9478` | Pintu dan aksen |
| mentega | `#fff5bd` | Cahaya di balik pintu |
| tinta | `#1c4a4c` | Teks dan tombol utama |

Judul memakai Fredoka 600 (menggantikan Elsie Swash Caps, permintaan user), isi memakai Albert Sans. Jam, nomor rekening, dan angka penting selalu memakai Albert Sans.
