# The Wedding of Yeobo & Aein — Invitation Quest Garden

Template undangan pernikahan digital interaktif 2D bertema **Garden Romance Quest**, dirancang khusus sesuai dengan konsep video demo resmi (*Video-76888.mp4*). Tamu memilih karakter chibi (Pria / Wanita), memasuki taman pernikahan virtual dengan pemandangan gazebo, pelaminan, kursi akad, air mancur, meja tamu, dan photobooth, lalu berjalan mendekati objek untuk membuka jendela informasi pernikahan yang elegan.

---

## Daftar Fitur & Alur Pengalaman

1. **Cover Screen (Watercolor Garden)**
   - Latar belakang cat air (*watercolor*) taman pernikahan dengan gazebo anggun, rangkaian bunga mawar pink, lampion hangat, dan langit lembut.
   - Tipografi elegan: *"The Wedding of"*, nama pasangan **Yeobo & Aein**, dan tanggal **12.12.2027**.
   - **Kartu Tamu Kehormatan**: Kotak putih semi-transparan elegan menampilkan *"Kepada Yth: Tamu Undangan"* (dapat dipersonalisasi otomatis lewat parameter `?to=Nama+Tamu`).
   - Tombol interaktif **"Mulai Perjalanan"** dengan animasi glowing pulse.

2. **Avatar Selection Dialog ("Pilih karakter Anda")**
   - Jendela pop-up putih melayang di atas taman:
     - Judul: *"Pilih karakter Anda"*
     - Subjudul: *"Selamat datang, Tamu!"*
     - Pilihan karakter 2D Chibi:
       - **Pria**: Chibi berjas rapi dengan dasi biru.
       - **Wanita**: Chibi bergaun pastel dengan hiasan bunga mawar.
     - Keterangan: *"Ketuk karakter untuk mulai"* — Mengetuk avatar langsung membawa tamu ke taman.

3. **World Screen (Peta Taman Interaktif 2D)**
   - Peta taman bernuansa hijau pastel cerah dengan jalan setapak batu (*cobblestone*).
   - **Top Navigation Bar**:
     - Kiri: Badge nama pasangan `🌿 Yeobo & Aein`.
     - Tengah: Indikator progres eksplorasi `🌸 0/5` (bertambah otomatis setiap membuka area baru).
     - Kanan: Tombol **"Lewati ⤸"** (buka langsung mode daftar tanpa bermain game), tombol toggle musik `🔊/🔇`, dan tombol Menu `☰`.
   - **5 Area Hotspot Sesuai Video**:
     1. `[ Pengantin ]` (Kiri Atas): Pelaminan panggung kayu di bawah kanopi dengan backdrop monogram bunga & kursi pengantin.
     2. `[ Lokasi Acara ]` (Tengah Atas): Karpet putih prosesi akad dengan deretan kursi kayu putih rapi di kiri-kanan, lampion, dan bunga.
     3. `[ Photo Booth Gate ]` (Kanan Atas): Gerbang pergola kayu dengan bunga gantung, foto polaroid, dan kamera vintage.
     4. `[ Meja Tamu (RSVP) ]` (Kiri Bawah): Meja resepsi dengan taplak putih, buku tamu terbuka, pena, vas bunga, dan plang RSVP.
     5. `[ Kotak Amplop ]` (Kanan Bawah): Meja kotak amplop dengan pita emas di samping pagar tanaman mawar berbentuk hati.
     - *Elemen Dekorasi Tambahan*: Air mancur melingkar dengan air jernih di tengah taman, gerobak minuman/dessert berkanopi garis-garis, dan gerbang mawar pintu masuk.

4. **Sistem Pergerakan Karakter (Tap-to-Walk & Keyboard)**
   - **Tap-to-Walk**: Tamu cukup mengetuk area mana pun di peta atau mengetuk langsung label pill (`[ Lokasi Acara ]`, `[ Pengantin ]`, dll.). Karakter akan berjalan ke titik tersebut dengan animasi langkah (*walking wobble*).
   - Ketika karakter tiba di area hotspot, jendela detail informasi akan otomatis terbuka!
   - **Keyboard (Desktop)**: Mendukung tombol Panah (*Arrow Keys*) dan tombol **W, A, S, D**.
   - **Mini D-Pad**: Tersedia kontrol arah mini di sudut kanan bawah.

5. **Jendela Pop-up Informasi (Retro Browser Window)**
   - Desain jendela browser chic sesuai video:
     - Tombol tutup bulat `(✕)` di kiri atas.
     - Pill bar alamat di tengah: `yeobo - aein`.
     - Bintang bookmark di kanan.
   - **Detail Isi Jendela**:
     - **Lokasi Acara (Event)**:
       - Kartu **Akad**: Badge vertikal *"Akad"*, hari *"Minggu"*, angka tanggal besar *"12"*, bulan *"Desember 2027"*, jam, venue, dan tombol pink **"📍 Maps Location"**.
       - Kartu **Resepsi**: Badge vertikal *"Resepsi"*, tanggal besar, jam, venue, dan tombol pink **"📍 Maps Location"**.
       - Swatches warna Dress Code & tombol tambah ke Google Calendar / iCal.
     - **Pengantin (Bride & Groom)**: Profil kedua mempelai, nama orang tua, dan linimasa perjalanan cinta.
     - **Photo Booth**: Kartu polaroid foto prewedding yang dapat diketuk untuk membuka Lightbox layar penuh.
     - **Meja Tamu (RSVP)**: Formulir RSVP langsung dengan pesan status berhasil dan feed buku tamu (*wishes*).
     - **Kotak Amplop (Tanda Kasih)**: Nomor rekening transfer (BCA, Mandiri) dengan tombol *"Salin Rekening"* sekali sentuh dan alamat pengiriman kado fisik.

6. **Mode Daftar Linier ("Lewati ⤸")**
   - Bagi tamu yang ingin langsung membaca semua informasi secara cepat tanpa bermain game, tombol **"Lewati ⤸"** menampilkan seluruh konten dalam format editorial linier yang bersih.

---

## Cara Menjalankan

1. **Jalankan Web Server Lokal**
   Gunakan Node.js (`npx serve`) atau Python:
   ```powershell
   npx serve C:\Data\web\nirka-studio\invitation-quest-garden
   ```
   atau
   ```powershell
   cd C:\Data\web\nirka-studio\invitation-quest-garden
   python -m http.server 8000
   ```
2. Buka browser pada alamat `http://localhost:8000`.

### Personalisasi Nama Tamu
Tambahkan parameter `?to=Nama+Tamu` pada URL:
```text
http://localhost:8000/?to=Bapak+Hadi+Pradipta
```
Nama tamu otomatis terpasang pada cover dan form RSVP!

---

## Konfigurasi Terpusat (`data.json`)

Seluruh data dapat disesuaikan tanpa perlu mengubah kode HTML/CSS:
- `couple`: Nama, tanggal, kutipan romantis.
- `events`: Jadwal Akad dan Resepsi, alamat gedung, jam.
- `dresscode`: Palet warna busana.
- `stories`: Linimasa tahun pertemuan dan cerita.
- `gallery`: Foto polaroid dan caption.
- `gifts`: Nomor rekening bank BCA & Mandiri, nama pemilik, alamat kado.
- `wishes`: Doa dan ucapan awal buku tamu.

---

*Dikembangkan oleh Nirka Studio — Template Undangan Digital Interaktif 2D Wedding Quest.*
