from pathlib import Path
p=Path('order.html');s=p.read_text(encoding='utf-8-sig').replace('Sekar<br><i>&amp; Bagas</i>','Janji<br><i>selamanya</i>').replace('Alya<br><i>&amp; Raka</i>','Hari<br><i>bahagia</i>');p.write_text(s,encoding='utf-8')
