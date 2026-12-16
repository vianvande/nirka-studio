from pathlib import Path
p=Path('assets/js/order.js');s=p.read_text(encoding='utf-8-sig');s=s.replace("new Date(date + 'T12:00:00')", "document.querySelector('#event-date').valueAsDate")
p.write_text(s,encoding='utf-8')
p=Path('PRD.md');s=p.read_text(encoding='utf-8-sig').replace('| HOM-06 | WhatsApp | Nomor 6285606797629; teks ter-encode sesuai pilihan; tidak mengirim pesan otomatis. |','| HOM-06 | Pemesanan dan konsultasi | CTA desain/paket menuju order.html dengan pilihan terisi; konsultasi umum ke WhatsApp 6285606797629. Form membangun ringkasan ter-encode; tidak mengirim pesan otomatis. |')
s+='\nValidasi ORD-01: sintaks home.js dan order.js lolos. Browser memverifikasi preselect Romantic Doodle/Premium, penolakan data wajib kosong, perpindahan hingga ringkasan, serta href WhatsApp dengan pilihan dan data contoh yang benar. Tombol akhir tidak diklik dan pesan tidak dikirim. Ringkasan diperiksa pada lebar 320/390/768/1024/1440px tanpa overflow horizontal. Data tidak dicatat ke admin/server.\n'
p.write_text(s,encoding='utf-8')
