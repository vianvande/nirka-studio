# PRD — Quest Garden v2 (undangan interaktif Nirka Studio)

Dibuat: 4 Desember 2026. Status: rencana; belum ada implementasi v2.
Basis: `invitation-quest-garden/` (prototipe). Dokumen terkait: [interactive-game-invitation-PRD.md](interactive-game-invitation-PRD.md), [interactive-game-invitation-design.md](interactive-game-invitation-design.md).

## 1. Tujuan
Mengubah prototipe Quest Garden menjadi template yang bisa dipesan lewat alur Nirka: terhubung ke admin dan Supabase, memakai gaya visual milik sendiri, dan nyaman di ponsel.

Konsep inspirasi: undangan eksplorasi 2D (pilih karakter, berjalan di taman, membuka informasi lewat hotspot). Hanya konsep dan alur yang diadopsi. Ilustrasi, sprite, teks, dan kode dari karya pihak lain tidak disalin.

## 2. Keadaan prototipe (temuan 4 Desember 2026)
- Cover, pilih karakter, peta 5 hotspot, jendela info, dan mode daftar "Lewati" berjalan tanpa error konsol.
- Data dari `data.json`; tidak membaca `?id=` dan tidak terhubung ke Supabase/admin.
- RSVP dan ucapan hanya disimpan di `sessionStorage` tab tamu; pesan sukses menyiratkan konfirmasi terkirim padahal tidak.
- Belum ada di admin, `order.js`, katalog, maupun `site-metadata.json`.
- Data cadangan tertanam di `script.js` (foto Unsplash, rekening contoh).
- `innerHTML` tanpa escape untuk ucapan, rekening, dan alamat.
- Frame ponsel tinggi tetap 840px, terpotong pada viewport pendek.
- Clipboard tidak menangani kegagalan.
- README menyebut video demo yang tidak ada di repo; nama contoh "Yeobo & Aein".

## 3. Keputusan yang dibutuhkan (Tahap 0)
| ID | Keputusan | Status |
| --- | --- | --- |
| D-01 | Sumber ilustrasi: generator gambar dengan prompt sendiri / ilustrator / aset berlisensi | Diputuskan 4 Des 2026: generator gambar dengan prompt sendiri. Konsistensi sprite karakter dijaga lewat satu prompt dasar dan satu sheet acuan; sumber dan prompt dicatat di `docs/`. |
| D-02 | Nama template dan teks contoh netral (tanpa nama orang, seperti homepage) | Diputuskan 4 Des 2026: netral |
| D-03 | Paket minimum | Diputuskan 4 Des 2026: Premium (Rp249rb) |
| D-04 | Varian karakter untuk rilis pertama | Diputuskan 4 Des 2026: Pria dan Wanita saja; varian berhijab/tanpa hijab menyusul setelah rilis pertama |

## 4. Tahap pengerjaan
**Tahap 1 — Spesifikasi.** Tulis PRD dan design khusus template ini (pola Kala/Laras): kebutuhan bernomor, kriteria penerimaan, batas klaim. Alur cover → buka → pilih karakter → peta → jendela info → mode Lewati. Enam hotspot: Pengantin, Lokasi Acara, Photo Booth Galeri, Perjalanan Kami, Meja Tamu (RSVP), Kotak Amplop. Data kosong menyembunyikan hotspot terkait.

**Tahap 2 — Aset visual.** Daftar aset, prompt, dan kriteria: [quest-garden-assets.md](quest-garden-assets.md). Cover (WebP < 200KB), peta taman dengan 6 area, sprite karakter jalan 4 arah beserta varian, ikon hotspot, bingkai jendela info, latar mode malam. Sumber dan prompt dicatat di `docs/`.

**Tahap 3 — Perbaikan template.** Tinggi frame mengikuti viewport; hotspot ke-6 dan varian karakter; hapus data cadangan tertanam dan tandai jelas data contoh pada mode demo; escape seluruh `innerHTML`; tangani kegagalan clipboard; mode Lewati tetap lengkap.

**Tahap 4 — Integrasi Nirka.** Pola `data-service.mjs` Laras/Kala: `?id=NS-xxx&to=Nama` dari Supabase, `preview=local` dari `ns_pesanan`, tanpa `id` memakai `data.json` demo. RSVP/ucapan tersimpan ke tabel `ucapan`; pesan sukses hanya setelah server membalas. Daftarkan ke admin (pilihan template, pemetaan folder, field editor, statistik). Tambah tes kontrak.

**Tahap 5 — Kinerja dan QA.** Android kelas menengah: gerak halus, muat awal < 3 detik pada 4G. Uji 360/390/768/1440px, mode malam, WASD, D-pad sentuh, reduced motion. Audio hanya setelah interaksi pengguna dan berhenti saat tab tersembunyi.

**Tahap 6 — Rilis.** Tambahkan ke katalog homepage, registry `order.js`, `site-metadata.json`; perbarui `PRD.md`, `design.md`, README.

## 5. Urutan dan risiko
Tahap 0 → 1 → (2 dan 3 paralel) → 4 → 5 → 6.
- Risiko utama: kualitas aset visual; tanpanya hasil tetap terkesan prototipe.
- Risiko kedua: keamanan Supabase. RLS perlu jelas sebelum Tahap 4 agar RSVP tamu tidak membuka data pelanggan lain (lihat temuan audit admin: login hardcoded, fallback `select('*')`, `innerHTML` tanpa escape).

## 6. Di luar lingkup
Multiplayer, skor/misi, peta besar multi-level, pembuat karakter bebas, editor peta visual, analytics, pembayaran online. Tidak menyalin aset atau kode pihak lain. Tidak membuat klaim bahwa RSVP terkirim bila belum dikonfirmasi server.
