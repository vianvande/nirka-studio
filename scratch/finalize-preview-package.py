from pathlib import Path
p=Path('scripts/package-netlify-preview.py');s=p.read_text(encoding='utf-8-sig').replace("  for key in ['cover','priaPhoto','wanitaPhoto']:","  if folder in ['invitation-special-03','invitation-special-04']:\n   data['akadJam']='09:00';data['resepsiJam']='11:00'\n  for key in ['cover','priaPhoto','wanitaPhoto']:");p.write_text(s,encoding='utf-8')
import json,zipfile
root=Path('release/nirka-preview')
for folder in ['invitation-special-03','invitation-special-04']:
 p=root/folder/'data.json';d=json.loads(p.read_text());d['akadJam']='09:00';d['resepsiJam']='11:00';p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
with zipfile.ZipFile('release/nirka-preview.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(root.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(root))
