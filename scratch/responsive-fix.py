from pathlib import Path
p=Path('assets/js/home.js');s=p.read_text(encoding='utf-8-sig');s=s.replace("const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');", "const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');\nconst shortViewport = matchMedia('(max-height: 600px)');\nconst motionDisabled = () => motionPreference.matches || shortViewport.matches;")
s=s.replace('motionPreference.matches','motionDisabled()').replace('const motionDisabled = () => motionDisabled() || shortViewport.matches;','const motionDisabled = () => motionPreference.matches || shortViewport.matches;')
s+='\nshortViewport.addEventListener(\'change\', () => { configureMotion(); measureMessage(); });\n'
p.write_text(s,encoding='utf-8')
