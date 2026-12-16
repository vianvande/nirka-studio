from pathlib import Path
p=Path('index.html'); s=p.read_text(encoding='utf-8-sig')
start=s.index('<section class="hero wrap">'); end=s.index('<div class="statement">',start)
copy=s[start:s.index('<div class="hero-art"',start)].replace('<section class="hero wrap">','')
scene='''<section class="scroll-story" aria-label="Cerita undangan Nirka"><div class="story-stage">
<div class="story-background" aria-hidden="true"><svg class="story-wave" viewBox="0 0 2400 600" preserveAspectRatio="none"><path d="M-100 300 C0 300 0 60 100 60 S200 540 300 540 S400 60 500 60 S600 540 700 540 S800 60 900 60 S1000 540 1100 540 S1200 60 1300 60 S1400 540 1500 540 S1600 60 1700 60 S1800 540 1900 540 S2000 60 2100 60 S2200 540 2300 540 S2400 60 2500 60"/></svg></div>
<button class="background-pause" type="button" aria-pressed="false">Jeda background <span aria-hidden="true">Ⅱ</span></button>
<div class="hero wrap">'''+copy+'''
<div class="hero-art" aria-label="Preview ilustratif undangan dalam ponsel">
<div class="phone-shell"><div class="phone-island" aria-hidden="true"></div><div class="phone-screen"><div class="phone-content">
<div class="phone-cover"><span class="micro">THE WEDDING OF</span><img class="phone-bow" src="invitation-special-05/assets/illustrations/ribbon-bow-v1.svg" alt=""><h2>Alya <i>&amp;</i><br>Raka</h2><img class="phone-swans" src="invitation-special-05/assets/illustrations/swan-pair-v1.png" alt=""><span class="micro">MINGGU, 20 DESEMBER 2026</span><p>You, me &amp; a lifetime of love.</p><span class="phone-scroll">OUR LITTLE STORY ↓</span></div>
<div class="phone-welcome"><span class="micro">WITH FULL HEARTS</span><h3>Hari bahagia kami,<br>lebih indah<br><i>bersamamu.</i></h3><p>Dengan penuh sukacita, kami mengundangmu untuk menjadi bagian dari awal perjalanan kami bersama.</p><img src="invitation-special-05/assets/illustrations/heart-v1.svg" alt=""></div>
<div class="phone-event"><span class="micro">SAVE THE DATE</span><h3>A day to<br><i>remember.</i></h3><div class="demo-event"><span>AKAD NIKAH</span><strong>20.12.2026</strong><p>09.00 WIB · Jakarta</p></div><p class="phone-example">Nama, tanggal, dan lokasi adalah contoh.</p></div>
<div class="phone-ending"><img src="invitation-special-05/assets/illustrations/ribbon-bow-v1.svg" alt=""><h3>See you on<br><i>our big day.</i></h3><span class="micro">WITH LOVE, ALYA &amp; RAKA</span></div>
</div></div><span class="phone-home" aria-hidden="true"></span></div>
<span class="phone-caption">ROMANTIC DOODLE / CONTOH UNDANGAN</span></div>
<div class="story-detail" inert><p class="eyebrow">SATU TAUTAN. CERITA YANG UTUH.</p><h2>Dari layar kecil,<br>untuk momen<br><em>yang besar.</em></h2><div class="story-cards"><div class="story-card"><span class="story-icon">♡</span><div><strong>Terasa seperti kalian</strong><p>Desain dengan sentuhan personal.</p></div></div><div class="story-card"><span class="story-icon">↗</span><div><strong>Semua detail, satu tempat</strong><p>Jadwal, lokasi, dan cerita bahagia.</p></div></div><div class="story-card"><span class="story-icon">✳</span><div><strong>Siap menemani hari istimewa</strong><p>Satu tautan untuk orang terdekat.</p></div></div></div><a class="text-link" href="invitation-special-05/index.html" target="_blank" rel="noopener noreferrer">Coba demo undangan ↗</a></div>
</div><span class="story-scroll-hint" aria-hidden="true">SCROLL UNTUK MELIHAT CERITANYA ↓</span></div></section>
'''
s=s[:start]+scene+s[end:];p.write_text(s,encoding='utf-8')
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig');s=s[:s.index('// Motion direction')];p.write_text(s,encoding='utf-8')
