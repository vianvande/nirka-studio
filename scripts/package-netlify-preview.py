"""Create a separate, demo-only Netlify upload folder without changing project sources."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import shutil,json,re,zipfile
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'release'/'nirka-preview'
if OUT.exists():
 raise SystemExit('release/nirka-preview already exists; move it aside before rebuilding.')
OUT.mkdir(parents=True)
def copy(relative):
 src=ROOT/relative;dst=OUT/relative;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
for f in ['index.html','order.html','assets/css/home.css','assets/css/order.css','assets/js/home.js','assets/js/koleksi-data.js','assets/js/order.js']:copy(f)
for f in (ROOT/'assets/koleksi').glob('*.webp'):copy(f.relative_to(ROOT))
for f in (ROOT/'assets/brand').iterdir():
 if f.suffix.lower() in {'.webp','.svg','.ico'} or f.name in {'social-preview.png','apple-touch-icon.png','favicon-16.png','favicon-32.png'}:copy(f.relative_to(ROOT))
for f in (ROOT/'assets/images').rglob('*'):
 if f.is_file():copy(f.relative_to(ROOT))
folders=['invitation-warta','invitation-sekar','invitation-special-04','invitation-romantic','invitation-kala','invitation-laras','invitation-jejak','invitation-rilisan','invitation-teduh','invitation-dreamy']
for folder in folders:
 for f in (ROOT/folder).rglob('*'):
  if not f.is_file():continue
  if f.suffix in {'.css','.js','.mjs','.svg','.png','.jpg','.jpeg','.webp','.woff','.woff2','.mp3','.ogg'} and '.test.' not in f.name:copy(f.relative_to(ROOT))
  elif f.name in {'index.html','studio.html'}:copy(f.relative_to(ROOT))
 for filename in ['data.json','data-photos.json']:
  src=ROOT/folder/filename
  if not src.exists():continue
  data=json.loads(src.read_text(encoding='utf-8-sig'))
  data.update({'id':'demo','pria':'Mempelai Pria','wanita':'Mempelai Wanita','wa':'','priaFather':'Ayah Mempelai Pria','priaMother':'Ibu Mempelai Pria','wanitaFather':'Ayah Mempelai Wanita','wanitaMother':'Ibu Mempelai Wanita','priaIg':'','wanitaIg':'','akadTgl':'2026-12-20','akadJam':'09:00 WIB','akadLokasi':'Lokasi Akad — Contoh','akadLink':'','resepsiTgl':'2026-12-20','resepsiJam':'11:00 WIB','resepsiLokasi':'Lokasi Resepsi — Contoh','resepsiLink':'','giftBank':'','giftAcc':'','giftName':'','giftAddress':'','giftAddressName':'','catatan':'Data ilustratif untuk demo publik.','ucapan':[],'rsvp':[],'stories':[],'gallery':[],'music':''})
  if folder in ['invitation-sekar','invitation-special-04']:
   data['akadJam']='09:00';data['resepsiJam']='11:00'
  for key in ['cover','priaPhoto','wanitaPhoto']:
   data[key]='../assets/brand/wedding-ceremony.webp' if folder=='invitation-kala' or filename=='data-photos.json' else ''
  for key in ['tglpesan','deadline']:data.pop(key,None)
  (OUT/folder/filename).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
# Old Special 03 links forward to Sekar.
copy('invitation-special-03/index.html')
# Old Special 05 links forward to invitation-romantic.
copy('invitation-special-05/index.html')
for path in OUT.rglob('*.html'):
 s=path.read_text(encoding='utf-8-sig')
 s=re.sub(r'<link\s+rel="canonical"[^>]*>','',s)
 s=re.sub(r'<meta\s+property="og:url"[^>]*>','',s)
 s=re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)
 s=re.sub(r'<meta\s+name="robots"[^>]*>','',s)
 s=s.replace('</head>','<meta name="robots" content="noindex, nofollow">\n</head>')
 s=s.replace('https://nirka.id/assets/brand/social-preview.png','assets/brand/social-preview.png')
 path.write_text(s,encoding='utf-8')
(OUT/'_headers').write_text('/*\n  X-Robots-Tag: noindex, nofollow\n',encoding='utf-8')
# Check direct HTML refs, CSS URLs, and relative JS module imports.
missing=[]
def check(path,value):
 url=urlsplit(value)
 if not value or value.startswith(('#','%23','data:')) or url.scheme or value.startswith('//'):return
 target=(OUT/unquote(url.path).lstrip('/')) if value.startswith('/') else path.parent/unquote(url.path)
 if not target.exists():missing.append(str(path.relative_to(OUT))+': '+value)
class Links(HTMLParser):
 def __init__(self,path):super().__init__();self.path=path
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  for k in ['src','href']:
   if k in a:check(self.path,a[k])
for p in OUT.rglob('*'):
 if not p.is_file():continue
 if p.suffix=='.html':Links(p).feed(p.read_text(encoding='utf-8'))
 elif p.suffix=='.css':
  for v in re.findall(r'url\([\s\'\"]*([^\)\'\"]+)',p.read_text(encoding='utf-8-sig')):check(p,v.strip())
 elif p.suffix in {'.js','.mjs'}:
  for v in re.findall(r'(?:from\s*|import\s*)[\'\"](\.[^\'\"]+)[\'\"]',p.read_text(encoding='utf-8-sig')):check(p,v)
if missing:raise SystemExit('Missing files:\n'+'\n'.join(sorted(set(missing))))
archive=ROOT/'release'/'nirka-preview.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(OUT.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(OUT))
count=sum(1 for p in OUT.rglob('*') if p.is_file())
print(f'Created {count} public files; local references OK. ZIP: {archive.stat().st_size/1024/1024:.1f} MB')
print(OUT)
