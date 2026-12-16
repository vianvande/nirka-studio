# Laras · Nirka Studio

Undangan modern heritage mandiri. Jalankan static HTTP server dari root repo dan buka `/invitation-laras/index.html`. Demo fiktif tanpa foto. Parameter `?id=<orderId>&to=<nama>` mengikuti integrasi pesanan; `&preview=local` memakai hanya ID yang cocok dari browser lokal. Preview draf admin tidak mengirim RSVP.

Desain: `../docs/laras-design.md`. Produk: `../docs/laras-PRD.md`.

Tes kontrak: `node --test invitation-laras/contracts.test.mjs`.

Demo foto: `/invitation-laras/index.html?demo=photos`. Demo tanpa foto: `/invitation-laras/index.html`. Pilihan demo juga tersedia setelah undangan dibuka. Sampul kembali ke bingkai awal; desktop mempertahankan panel kiri dan kolom undangan kanan setelah dibuka. Mobile tetap satu kolom. Foto kosong/gagal tidak meninggalkan slot pada sampul, profil, sambutan atau penutup.
