from pathlib import Path
p=Path('index.html');s=p.read_text(encoding='utf-8-sig');old='<div class="story-background" aria-hidden="true"><div class="foliage-shadow"><div class="foliage-tile"></div></div></div>'
leaves=''.join(f'<span class="falling-leaf leaf-{i}" style="--leaf-x:{x}%;--leaf-delay:-{i*3.7:.1f}s;--leaf-duration:{25+(i%4)*4}s;--leaf-drift:{-65+(i%5)*33}px;--leaf-size:{10+(i%3)*4}px"><i></i></span>' for i,x in enumerate([4,16,28,41,55,67,79,91,10,35,62,86]))
new='<div class="story-background ceremony-background" aria-hidden="true"><img class="ceremony-art" src="assets/brand/wedding-ceremony.webp" alt="" width="1536" height="1024" fetchpriority="high"><div class="falling-leaves">'+leaves+'</div></div>'
assert old in s;s=s.replace(old,new);p.write_text(s,encoding='utf-8')
