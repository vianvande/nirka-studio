# Kala

Template foto editorial Nirka Studio. Jalankan server statis dari root repo (misalnya `python -m http.server 8080`) dan buka `/invitation-kala/index.html`.

- Demo: `index.html?to=Sahabat%20Kala`
- Pesanan: `index.html?id=ID&to=Nama%20Tamu`
- Preview lokal eksplisit: `index.html?id=ID&preview=local`
- Nilai template admin: `Kala`; parameter desain order: `kala`.

Baca [desain](../docs/kala-design.md) dan [PRD](../docs/kala-PRD.md) untuk kontrak, batas integrasi dan hasil validasi. Foto Unsplash di data.json hanya contoh demo. Hosting belum dilakukan.

Pemeriksaan dari root: `node --test tests/*.test.cjs invitation-special-05/data-service.test.mjs invitation-kala/contracts.test.mjs`.
