"""Write static metadata. Set the confirmed public base URL before deployment."""
import argparse, html, json, re
from pathlib import Path
from urllib.parse import urlsplit, urljoin
ROOT=Path(__file__).resolve().parent.parent
CONFIG=ROOT/'site-metadata.json'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url',help='Confirmed HTTPS URL, including any hosting subdirectory')
args=parser.parse_args()
config=json.loads(CONFIG.read_text(encoding='utf-8-sig'))
if args.base_url:
 parts=urlsplit(args.base_url)
 if parts.scheme!='https' or not parts.hostname or parts.username or parts.password or parts.query or parts.fragment:
  parser.error('Provide an HTTPS base URL without credentials, query, or fragment.')
 config['publicBaseUrl']=args.base_url.rstrip('/')+'/'
base=config.get('publicBaseUrl')
for filename,page in config['pages'].items():
 path=ROOT/filename
 source=path.read_text(encoding='utf-8-sig')
 source=re.sub(r'<title>.*?</title>','',source,flags=re.S)
 source=re.sub(r'<meta\s+name="(?:description|robots)"[^>]*>','',source)
 source=re.sub(r'\s*<!-- NIRKA METADATA START -->.*?<!-- NIRKA METADATA END -->','',source,flags=re.S)
 esc=lambda value: html.escape(str(value),quote=True)
 image=urljoin(base,'assets/brand/social-preview.png') if base else 'assets/brand/social-preview.png'
 tags=['<!-- NIRKA METADATA START -->',f'<title>{esc(page["title"])}</title>',f'<meta name="description" content="{esc(page["description"])}">',f'<meta name="robots" content="{esc(page["robots"])}">']
 icons=[('icon','assets/brand/favicon.ico','type="image/x-icon"'),('icon','assets/brand/favicon.svg','type="image/svg+xml"'),('icon','assets/brand/favicon-32.png','type="image/png" sizes="32x32"'),('icon','assets/brand/favicon-16.png','type="image/png" sizes="16x16"'),('apple-touch-icon','assets/brand/apple-touch-icon.png','sizes="180x180"')]
 for rel,url,attrs in icons:tags.append(f'<link rel="{rel}" href="{url}" {attrs}>')
 for key,value in {'og:type':'website','og:locale':'id_ID','og:site_name':'Nirka Studio','og:title':page['title'],'og:description':page['description'],'og:image':image,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':'Nirka Studio — Wedding invites, minus the hassle. Undangan pernikahan digital mulai Rp149rb.','twitter:card':'summary_large_image','twitter:title':page['title'],'twitter:description':page['description'],'twitter:image':image,'twitter:image:alt':'Nirka Studio — Wedding invites, minus the hassle. Undangan pernikahan digital mulai Rp149rb.'}.items():
  attr='property' if key.startswith('og:') else 'name'
  tags.append(f'<meta {attr}="{key}" content="{esc(value)}">')
 if base:
  url=base if filename=='index.html' else urljoin(base,filename)
  tags.extend([f'<link rel="canonical" href="{esc(url)}">',f'<meta property="og:url" content="{esc(url)}">'])
  if filename=='index.html':
   structured={'@context':'https://schema.org','@type':'WebSite','name':'Nirka Studio','url':base,'inLanguage':'id-ID','description':page['description']}
   tags.append('<script type="application/ld+json">'+json.dumps(structured,ensure_ascii=False).replace('<','\\u003c')+'</script>')
 tags.append('<!-- NIRKA METADATA END -->')
 source=source.replace('</head>','\n'+'\n'.join(tags)+'\n</head>',1)
 path.write_text(source,encoding='utf-8')
CONFIG.write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Static metadata updated for index.html and order.html.')
print('Public URLs configured.' if base else 'Pending confirmed domain: canonical/og:url omitted; social image path is provisional until --base-url is provided.')
