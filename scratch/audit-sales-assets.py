from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
class Audit(HTMLParser):
 def __init__(self):super().__init__();self.missing=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  for key in ('src','href'):
   v=a.get(key,'');u=urlsplit(v)
   if v and not u.scheme and not v.startswith('#') and u.path and not Path(u.path).exists():self.missing.append(v)
a=Audit();a.feed(Path('index.html').read_text(encoding='utf-8-sig'));print('Missing local references:',a.missing);assert not a.missing
