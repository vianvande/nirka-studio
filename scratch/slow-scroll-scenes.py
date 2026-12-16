from pathlib import Path
p=Path('assets/css/home.css');s=p.read_text(encoding='utf-8-sig').replace('.motion-story .scroll-story{height:250svh}', '.motion-story .scroll-story{height:400svh}').replace('.motion-story .scroll-message{height:230svh}', '.motion-story .scroll-message{height:360svh}').replace('.motion-story .scroll-message{height:200svh}', '.motion-story .scroll-message{height:340svh}')
s+='\n/* Longer scroll travel on touch screens keeps each scene readable. */\n@media(max-width:720px){.motion-story .scroll-story{height:380svh}}\n'
p.write_text(s,encoding='utf-8')
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig').replace('segment(p, .02, .29)', 'segment(p, .06, .34)').replace('segment(p, .26, .48)', 'segment(p, .30, .52)').replace('segment(p, .02, .42)', 'segment(p, .06, .46)').replace('segment(p, .25, .96)', 'segment(p, .30, .94)').replace('const travel = segment(p, 0, .94);', 'const travel = segment(p, .04, .94);');p.write_text(s,encoding='utf-8')
