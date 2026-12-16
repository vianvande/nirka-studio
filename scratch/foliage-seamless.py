from pathlib import Path
import re
p=Path('index.html');s=p.read_text(encoding='utf-8-sig');m=re.search(r'<svg class="foliage-tile".*?</svg>',s,re.S);assert m
svg=m.group(0).replace('class="foliage-tile"','style="color:#8a9fce"')
Path('assets/brand/foliage-shadow.svg').write_text(svg,encoding='utf-8')
s=s[:m.start()]+'<div class="foliage-tile"></div>'+s[m.end():];p.write_text(s,encoding='utf-8')
