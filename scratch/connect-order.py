from pathlib import Path
import re
p=Path('index.html');s=p.read_text(encoding='utf-8-sig')
for old,new in [('Editorial Minimal','editorial'),('Romantic Doodle','romantic'),('Botanical Romance (Special 03)','botanical')]:s=s.replace(f'data-design="{old}"',f'data-design="{new}"')
for old,new in [('Starter — Rp149.000','starter'),('Premium — Rp249.000','premium'),('VIP — Rp399.000','vip')]:s=s.replace(f'data-package="{old}"',f'data-package="{new}"')
def update(m):
 tag=m.group(0); kind,id=re.search(r'data-(design|package)="([^"]+)"',tag).groups()
 tag=re.sub(r'href="[^"]*"',f'href="order.html?{kind}={id}"',tag)
 return tag.replace(' target="_blank"','').replace(' rel="noopener noreferrer"','')
s=re.sub(r'<a\b[^>]*data-(?:design|package)="[^"]+"[^>]*>',update,s)
p.write_text(s,encoding='utf-8')
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig');start=s.index("document.querySelectorAll('[data-chat], [data-design], [data-package]')");end=s.index("document.querySelector('#year')",start)
s=s[:start]+'''document.querySelectorAll('[data-chat]').forEach(link => {
  link.href = `https://wa.me/6285606797629?text=${encodeURIComponent(link.dataset.chat)}`;
});
document.querySelectorAll('[data-design], [data-package]').forEach(link => {
  const kind = link.dataset.design ? 'design' : 'package';
  const id = link.dataset[kind];
  link.href = `order.html?${kind}=${encodeURIComponent(id)}`;
});
'''+s[end:];p.write_text(s,encoding='utf-8')
