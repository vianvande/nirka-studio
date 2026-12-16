from pathlib import Path
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig').replace('const start = innerWidth * .7;', '// Begin fully beyond the right edge, including during the initial hold.\n  const start = innerWidth + 48;');p.write_text(s,encoding='utf-8')
p=Path('assets/css/home.css');s=p.read_text(encoding='utf-8-sig').replace('var(--message-x,70vw)', 'var(--message-x,calc(100vw + 48px))');p.write_text(s,encoding='utf-8')
