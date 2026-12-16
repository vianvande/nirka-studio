from pathlib import Path
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig')
s=s.replace("{ duration: 850, easing: 'cubic-bezier(.22,1,.36,1)' }", "{ duration: 850, delay: item.matches('.steps article, .design-card, .price-card') ? Math.min([...item.parentElement.children].indexOf(item), 2) * 110 : 0, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }")
p.write_text(s,encoding='utf-8')
