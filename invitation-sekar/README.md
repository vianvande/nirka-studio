# Sekar · Nirka Studio

Undangan pernikahan klasik dengan mawar, navy, dan emas (N° 03). Dulu bernama **Special 03** / **Botanical Romance**. Namanya diganti pada 17 Desember 2026, lalu tiap bagian didesain ulang dengan identitas yang tetap sama: navy, gading, emas, mawar garis, dan kota sketsa.

Jalankan static HTTP server dari root repo, lalu buka `/invitation-sekar/index.html`.

- Demo tanpa foto: `/invitation-sekar/index.html` (data contoh di `data.json`)
- Demo dengan foto: `?demo=photos` (data `data-photos.json`, foto contoh di `assets/demo/`)
- Kedua file demo tidak punya `id`, jadi balasan RSVP tidak dikirim ke mana pun
- Nama tamu: `?to=<nama>`
- Lewati amplop pembuka: `?open=1`
- Pesanan: `?id=<orderId>`. Data dan ucapan diambil dari Supabase dengan ID yang persis sama. Bila ID tidak ada, yang tampil pesan "Undangan tidak ditemukan", tidak pernah data contoh.
- Pratinjau admin di browser: `?id=<orderId>&preview=local` (dari `ns_pesanan` di localStorage)

## Kompatibilitas nama lama

- Admin: template `Sekar`. Pesanan lama bernilai `Special 03`, `Special 03 (Premium)`, `Elegant Gold`, `Nusantara Heritage`, `Floral Romance`, dan `Bold Contemporary` tetap dirender oleh folder ini. Foto tidak wajib untuk semua nama tersebut.
- Order: `?design=sekar`; tautan lama `?design=botanical` tetap memilih Sekar.
- `../invitation-special-03/index.html` hanya mengalihkan ke folder ini dengan query dan hash yang sama.
- Folder `../nirka/invitation-special-03/` adalah salinan deploy Netlify yang terpisah dan **tidak** ikut diubah.

## Susunan

Desktop memakai pola Laras: sampul navy tetap di kiri (nama, tanggal, tamu, mawar emas, dan daftar isi yang menyorot bagian aktif), dengan undangan di kolom kanan. Di ponsel, undangan tampil penuh.

1. **Amplop bersegel**: segel emas lepas, tutup amplop terbuka, kartu naik, lalu undangan terbuka.
2. **Pembuka**: mawar tumbuh dari batang, lalu nama muncul huruf demi huruf. Bila ada `cover`, foto tampil dalam jendela lengkung dengan bingkai emas yang bergeser, dan mawar menjadi aksen kecil.
3. **Ayat**: karangan daun emas mengelilingi monogram, lalu ayat muncul per frasa.
4. **Sang Pengantin**: potret tegak berbingkai pasepartu dengan garis emas dan papan nama navy, sedikit miring seperti lukisan yang digantung. Isinya foto, atau huruf awal bila tanpa foto.
5. **Hari Pernikahan**: tanggal besar, hitung mundur, tangkai acara (jam, tempat, peta), dan tombol unduh `.ics`.
6. **Cerita Kami**: lembar herbarium dengan selotip dan label "Babak I, II, …". Isinya mawar kering, atau foto cerita bila ada.
7. **Galeri**: hilang bila `gallery` kosong.
8. **Tanda Kasih**: kartu bank modern dan kartu alamat kado.
9. **Kehadiran**: kartu balasan klasik dengan kotak centang dan pilihan jumlah tamu. Setelah dikirim, kartu berbalik.
10. **Doa & Ucapan**, lalu **Penutup**: kartu terima kasih gading di atas latar navy, dicap segel lilin emas saat muncul (menutup cerita amplop di awal). Isinya foto `cover`, atau mawar bila tanpa foto.
Di akhir undangan ada tautan "Undangan ini dirangkai oleh Nirka Studio" ke **`studio.html`**, halaman terpisah dari undangan. Halaman itu berisi logo nirka, katalog N° 01–08 dengan Sekar ditandai, tombol "Buat undangan seperti ini" (`../order.html?design=sekar`) dan "Lihat desain lain", serta tombol kembali yang membawa query yang sama (`?id`, `?to`, `?demo`).

Burung terbang berkelompok (formasi V) di sampul, amplop, pembuka, dan penutup. Kelopak jatuh di pembuka dan penutup. Semua gerak dimatikan bila `prefers-reduced-motion` aktif.

## Catatan teknis

- `assets/rose-navy.png` dan `assets/rose-gold.png` dibuat dari `rose.png` (latar transparan). Mawar di HTML buatan skrip memakai `./assets/…`, karena preview admin membuang `src` relatif yang tidak diawali `./`.
- Ikon kuncup dan burung disalin dari `<symbol>` ke tiap `<svg>` saat dimuat, karena `<use href="#…">` tidak bisa diikuti di preview admin (srcdoc + `<base>`).
- `contracts.test.mjs` menjaga kontrak berikut: data demo fiktif, foto hanya di versi foto, tanpa handler inline, dan ID yang tidak ada tidak jatuh ke data demo.
