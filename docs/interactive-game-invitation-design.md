# Design & Technical Spec — Undangan Mini Game

## Arsitektur yang disarankan

Gunakan halaman undangan yang sudah ada sebagai shell, lalu tambahkan modul `game-world` terpisah. Untuk MVP, canvas 2D dengan JavaScript cukup; Phaser dapat dipakai bila collision, sprite animation, dan camera berkembang lebih kompleks.

```text
Invitation shell
├── Cover / AvatarSelect
├── GameWorld (map, player, collision, hotspots)
├── InfoModal
├── RSVP / Calendar / Maps
└── FallbackMenu (non-canvas)
```

## State utama

```text
cover → avatar-select → world
world ↔ modal
world → menu → modal
modal → rsvp-success
```

State yang disimpan di `sessionStorage`: avatar, hotspot yang sudah dibuka, mode hemat, dan status musik. Data pasangan tetap berasal dari konfigurasi undangan.

## Hotspot contract

Setiap hotspot memiliki `id`, `position`, `label`, `icon`, `content`, dan `action`. `action` dapat berupa modal, URL peta, kalender, atau form RSVP. Hotspot wajib memiliki jalur menu langsung agar tidak hanya bergantung pada koordinat peta.

## Milestone implementasi

1. Tambahkan data model dan validasi konfigurasi.
2. Buat peta placeholder 16:9 dan karakter placeholder.
3. Implementasikan input keyboard, joystick, collision, dan trigger hotspot.
4. Tambahkan modal, menu, RSVP, kalender, dan Maps.
5. Ganti placeholder dengan ilustrasi final dan animasi.
6. Tambahkan mode hemat, fallback non-canvas, dan analytics.
7. Uji perangkat, koneksi lambat, orientasi portrait, dan akses keyboard.

## Checklist konten pasangan

- Nama lengkap dan nama panggilan.
- Tanggal, zona waktu, dan jadwal tiap acara.
- Alamat venue dan link Maps.
- Foto dan alt text.
- Dress code dan catatan tamu.
- Nomor kontak/WhatsApp.
- Batas akhir RSVP.
- Musik dan lisensi penggunaan.

