'use strict';
// Satu sumber data koleksi untuk homepage.
// Menambah undangan baru: tambahkan satu entri di `koleksi`, simpan sampulnya
// sebagai WebP 3:4 (480×640) di assets/koleksi/<id>.webp, dan beri `baru: true`
// selama koleksi itu masih yang terbaru. Urutan tampil: nomor terbesar dulu.
// `template` (opsional) = nama internal di pesan WhatsApp; default sama dengan `nama`.
// Halaman order.html juga membaca file ini.
window.NIRKA_KOLEKSI = {
  kategori: [
    { id: 'semua', nama: 'Semua' },
    { id: 'tanpa-foto', nama: 'Tanpa foto' },
    { id: 'pakai-foto', nama: 'Pakai foto' },
    { id: 'interaktif', nama: 'Interaktif' },
    { id: 'klasik', nama: 'Klasik' },
    { id: 'islami', nama: 'Islami' }
  ],
  koleksi: [
    { id: 'warta', nomor: 1, nama: 'Warta', watak: 'Kabar bahagia dalam satu edisi koran khusus.', kategori: ['tanpa-foto'], demo: 'invitation-warta/index.html' },
    { id: 'romantic', nomor: 2, nama: 'Romantic Doodle', template: 'Special 05', watak: 'Album stiker manis yang terisi selama tamu membaca.', kategori: ['interaktif', 'pakai-foto'], demo: 'invitation-romantic/index.html' },
    { id: 'sekar', nomor: 3, nama: 'Sekar', watak: 'Mawar, navy, dan emas dalam suasana klasik.', kategori: ['klasik', 'tanpa-foto'], demo: 'invitation-sekar/index.html' },
    { id: 'kala', nomor: 4, nama: 'Kala', watak: 'Foto besar dengan nuansa editorial untuk momen prewedding.', kategori: ['pakai-foto'], demo: 'invitation-kala/index.html' },
    { id: 'laras', nomor: 5, nama: 'Laras', watak: 'Gading, merah bata, dan jalinan geometris yang hangat.', kategori: ['klasik', 'tanpa-foto'], demo: 'invitation-laras/index.html' },
    { id: 'jejak', nomor: 6, nama: 'Jejak', watak: 'Paspor perjalanan yang dibalik per halaman, dari visa sampai cap kedatangan.', kategori: ['interaktif'], demo: 'invitation-jejak/index.html' },
    { id: 'rilisan', nomor: 7, nama: 'Rilisan', watak: 'Piringan hitam dan poster gig yang digeser per track.', kategori: ['interaktif'], demo: 'invitation-rilisan/index.html' },
    { id: 'teduh', nomor: 8, nama: 'Teduh', watak: 'Islami modern: satu langit dari Subuh sampai malam.', kategori: ['islami', 'tanpa-foto'], demo: 'invitation-teduh/index.html' },
    { id: 'dreamy', nomor: 9, nama: 'Dreamy', watak: 'Mimpi pastel 3D: buka satu pintu, lalu berpindah pulau di langit.', kategori: ['interaktif', 'tanpa-foto', 'pakai-foto'], demo: 'invitation-dreamy/index.html', baru: true }
  ]
};
