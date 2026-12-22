# Dreamy (N° 09)

Undangan sebagai mimpi: pintu dibuka sekali di depan, lalu tamu berpindah dari pulau ke pulau di langit. Tersambung ke homepage, order (`?design=dreamy`), admin, dan paket Netlify. Brief: `docs/dreamy-design.md`.

## Membuka

Jalankan server statis dari root repo, lalu buka `/invitation-dreamy/index.html`.

| Parameter | Fungsi |
| --- | --- |
| `?to=Dimas` | Nama tamu di papan pintu dan isian kehadiran |
| `?demo=photos` | Contoh dengan foto dan ruang Galeri |
| `?id=…` | Pesanan asli dari Supabase |
| `?id=…&preview=local` | Pesanan dari localStorage browser ini |
| `?open=1` | Lewati pintu depan |
| `?3d=0` | Matikan 3D, untuk memeriksa tampilan cadangan |
| `#acara`, `#kehadiran`, … | Langsung ke satu ruang |

## Isi folder

- `dreamy.mjs`: data, ruang, kehadiran, ucapan, hadiah, musik
- `scene.mjs`: seluruh adegan Three.js
- `data-service.mjs`: kontrak data yang sama dengan template lain
- `data.json`, `data-photos.json`: data contoh fiktif
- `studio.html`: halaman Nirka Studio

## Aturan

- Teks dan formulir selalu HTML. Tanpa WebGL atau tanpa CDN, undangan tetap lengkap.
- Ruang tanpa data tidak dibuat, dan pintu berikutnya menyesuaikan.
- Kehadiran hanya dikirim untuk pesanan asli, tidak untuk contoh atau preview.
- Three.js 0.170.0 dimuat dari jsDelivr lewat importmap di `index.html`.
- Setelah mengubah CSS atau modul, naikkan angka `?v=` di `index.html`, `studio.html`, dan `dreamy.mjs`.

## Tes

    node --test invitation-dreamy/contracts.test.mjs
