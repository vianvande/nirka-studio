from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8-sig')
replacements={
'Alya <i>&amp;</i><br>Raka':'Nama<br><i>kalian</i>',
'Alya <i>&</i><br>Raka':'Nama<br><i>kalian</i>',
'WITH LOVE, ALYA &amp; RAKA':'WITH LOVE, YOUR STORY',
'Alya & Raka':'Nama kalian',
'Alya<br><i>&amp; Raka</i>':'Hari<br><i>bahagia</i>',
'Sekar<br><i>&amp; Bagas</i>':'Janji<br><i>selamanya</i>',
'Alya<br><i>& Raka</i>':'Hari<br><i>bahagia</i>',
'The wedding<br>of <i>Alya<br>& Raka</i>':'The wedding<br>of <i>your<br>dreams</i>',
'<strong>A <i>&amp;</i> R</strong>':'<strong>N <i>♡</i></strong>'
}
for old,new in replacements.items():s=s.replace(old,new)
s=s.replace('Contoh: Alya &amp; Raka','Nama kedua pasangan')
p.write_text(s,encoding='utf-8')
p=Path('order.html');s=p.read_text(encoding='utf-8-sig').replace('ALYA & RAKA','NAMA KALIAN').replace('Alya <i>&</i> Raka','Nama <i>kalian</i>').replace('of <i>Alya<br>& Raka</i>','of <i>your<br>dreams</i>').replace('Contoh: Alya & Raka','Nama kedua pasangan');p.write_text(s,encoding='utf-8')
p=Path('scripts/create-brand-assets.py');s=p.read_text(encoding='utf-8-sig').replace("'Alya'","'Nama'").replace("'Raka'","'Kalian'");p.write_text(s,encoding='utf-8')
