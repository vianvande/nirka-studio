from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8-sig')
marker='<section class="pricing section" id="harga">'
new='''<section class="scroll-message" aria-labelledby="scroll-message-title"><div class="message-stage"><span class="message-kicker eyebrow">DARI NIRKA, UNTUK KALIAN</span><h2 id="scroll-message-title" class="message-accessible">Untuk cerita kalian. Untuk hari yang berarti.</h2><div class="message-window" aria-hidden="true"><p class="message-line">Untuk cerita kalian. <em>Untuk hari yang berarti.</em><span class="message-star">✳</span></p></div><span class="message-line-art" aria-hidden="true"></span><p class="message-caption">Sebuah undangan. Awal dari banyak kenangan.</p><span class="message-scroll" aria-hidden="true">TERUS SCROLL ↓</span></div></section>
'''
if 'class="scroll-message"' not in s:s=s.replace(marker,new+marker)
p.write_text(s,encoding='utf-8')
