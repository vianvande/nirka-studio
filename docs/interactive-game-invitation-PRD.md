# PRD — Undangan Interaktif Mini Game

## 1. Ringkasan

Template undangan digital berbentuk eksplorasi 2D ringan. Tamu memilih avatar, berjalan di lingkungan ilustratif, lalu membuka informasi pernikahan melalui objek dan area yang bisa disentuh. Pengalaman harus tetap cepat, mudah dipahami, dan nyaman di ponsel.

## 2. Tujuan

- Membuat undangan yang terasa personal dan mudah diingat.
- Menyajikan informasi acara melalui eksplorasi yang menyenangkan.
- Mendorong tamu membuka detail acara, menyimpan tanggal, melihat galeri, dan mengisi RSVP.
- Memberi pasangan alat konfigurasi tanpa perlu mengubah kode.

## 3. Sasaran pengguna

- **Tamu:** membuka tautan dari WhatsApp/Instagram dan menjelajah lewat ponsel.
- **Pasangan:** mengisi data, memilih tema, avatar, musik, dan titik informasi.
- **Admin/desainer:** menyiapkan aset, memvalidasi konten, dan menerbitkan undangan.

## 4. Konsep pengalaman

1. Cover memperkenalkan pasangan dan tombol **Mulai**.
2. Tamu memilih avatar dari 3–6 karakter.
3. Tutorial singkat menjelaskan joystick/keyboard dan objek interaktif.
4. Tamu menjelajah peta kecil bertema taman atau venue pernikahan.
5. Area yang dibuka: Acara, Cerita Kami, Galeri, Lokasi, RSVP, dan Buku Tamu.
6. Tombol menu selalu tersedia agar informasi penting tetap bisa diakses tanpa berjalan.
7. Setelah RSVP, tamu mendapat konfirmasi dan opsi tambah kalender.

## 5. Ruang lingkup MVP

### Wajib

- Responsif untuk ponsel dan desktop.
- Pemilihan avatar.
- Peta 2D satu layar dengan collision sederhana.
- Gerak empat arah melalui joystick sentuh dan keyboard.
- 5 titik interaktif: acara, pasangan, galeri, lokasi, RSVP.
- Modal informasi yang dapat ditutup tanpa kehilangan posisi karakter.
- Data undangan dari JSON atau konfigurasi admin.
- Loading screen, fallback tanpa musik, dan tombol mute.
- Share link, kalender, Google Maps, dan formulir RSVP.
- Analytics dasar: mulai, titik dibuka, RSVP terkirim.

### Di luar MVP

- Multiplayer atau chat real-time.
- Inventori, skor, misi, dan leaderboard.
- Peta besar dengan banyak level.
- Pembuatan karakter bebas.
- Editor peta visual drag-and-drop.

## 6. Kebutuhan fungsional

| ID | Kebutuhan | Kriteria penerimaan |
|---|---|---|
| F-01 | Memulai undangan | Tombol Mulai membawa pengguna ke pemilihan avatar dalam satu interaksi. |
| F-02 | Memilih avatar | Avatar terpilih terlihat jelas dan dapat diganti sebelum masuk peta. |
| F-03 | Menggerakkan karakter | Karakter bergerak dengan joystick sentuh, panah, dan WASD. |
| F-04 | Interaksi area | Objek menampilkan indikator saat berada dalam radius interaksi. |
| F-05 | Informasi acara | Tanggal, waktu, agenda, dress code, dan countdown tampil akurat. |
| F-06 | Lokasi | Tombol buka peta mengarah ke URL peta yang dikonfigurasi. |
| F-07 | RSVP | Form memvalidasi nama, kehadiran, jumlah tamu, dan pesan. |
| F-08 | Galeri | Foto dapat dibuka dalam viewer dan tidak mengganggu posisi karakter. |
| F-09 | Aksesibilitas | Semua titik utama dapat dibuka dari menu; kontras dan label tombol jelas. |
| F-10 | Performa | First meaningful paint < 3 detik pada jaringan 4G dengan aset terkompresi. |

## 7. Struktur layar

- **Cover:** foto/ilustrasi, nama pasangan, tanggal, tombol mulai.
- **Avatar Select:** kartu karakter, deskripsi singkat, tombol lanjut.
- **World:** canvas/peta, karakter, joystick, menu, tombol mute.
- **Info Modal:** judul, isi, media, CTA, tombol tutup.
- **RSVP:** form dan status berhasil/gagal.
- **Menu:** akses langsung ke semua area, share, kalender, dan bantuan kontrol.

## 8. Gaya visual awal

- Tema: taman romantis dengan gazebo, bunga, jalan setapak, dan cahaya lembut.
- Palet: cream, sage, dusty pink, sky blue, dan aksen gold.
- Karakter: ilustrasi chibi 2D dengan animasi idle dan berjalan.
- Kamera: top-down/isometrik ringan, area bermain vertikal untuk ponsel.
- Gerak: easing lembut, partikel kecil, dan transisi fade.

## 9. Data dan konfigurasi

```json
{
  "couple": { "nameA": "Yeobo", "nameB": "Aein", "date": "2027-12-12" },
  "theme": "garden-romance",
  "avatars": ["bride", "groom", "floral-spirit"],
  "events": [{ "title": "Resepsi", "start": "2027-12-12T18:30:00+07:00", "venue": "..." }],
  "map": { "background": "garden-v1", "spawn": { "x": 8, "y": 12 } },
  "hotspots": ["story", "events", "gallery", "location", "rsvp"],
  "links": { "maps": "", "calendar": "" }
}
```

## 10. Kebutuhan nonfungsional

- Mobile-first, mendukung Chrome/Safari modern.
- Tidak bergantung pada instalasi aplikasi.
- Aset gambar WebP/AVIF, lazy loading untuk galeri.
- Teks dapat dibaca screen reader dan navigasi utama dapat dilakukan dengan keyboard.
- Jika canvas gagal, tampilkan versi daftar informasi biasa.
- Jangan autoplay audio; musik hanya aktif setelah interaksi pengguna.

## 11. Metrik keberhasilan

- 80% pengguna yang menekan Mulai berhasil membuka peta.
- 60% pengguna membuka minimal tiga hotspot.
- 30% pengguna mengirim RSVP atau membuka lokasi.
- Waktu muat awal di bawah 3 detik pada perangkat kelas menengah.
- Tidak ada blocker pada alur akses langsung melalui menu.

## 12. Risiko dan mitigasi

- **Aset besar:** kompres dan lazy load.
- **Pengguna bingung:** tutorial 10 detik, menu langsung, dan fallback daftar.
- **Perangkat lemah:** mode hemat dengan animasi dan partikel dikurangi.
- **Konten berubah:** semua teks, tanggal, dan hotspot berasal dari konfigurasi.
- **Aksesibilitas canvas:** sediakan menu dan modal sebagai jalur alternatif.

## 13. Rencana rilis

1. Prototype: peta, karakter, kontrol, dan satu hotspot.
2. MVP: seluruh hotspot, konfigurasi JSON, RSVP, kalender, dan fallback.
3. Beta: uji lima perangkat, optimasi aset, validasi copy dan analytics.
4. Template production: dokumentasi admin, preset tema, dan checklist penerbitan.

