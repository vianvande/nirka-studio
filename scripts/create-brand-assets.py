from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math
out=Path('assets/brand');out.mkdir(exist_ok=True)
blue='#294de8';ink='#283247';muted='#69738a';paper='#fafbff'
def font(size,bold=False,italic=False):
 return ImageFont.truetype('C:/Windows/Fonts/'+('georgiai.ttf' if italic else 'segoeuib.ttf' if bold else 'segoeui.ttf'),size)
def star(d,x,y,r,color,width=4):
 for a in range(0,180,45):
  dx=math.cos(math.radians(a))*r;dy=math.sin(math.radians(a))*r
  d.line((x-dx,y-dy,x+dx,y+dy),fill=color,width=width)
im=Image.new('RGB',(1200,630),paper);d=ImageDraw.Draw(im)
d.ellipse((670,-200,1460,710),outline='#e5ebff',width=75)
d.text((65,38),'nirka',font=font(62,True),fill=ink);star(d,246,73,19,blue,4)
d.text((70,114),'S T U D I O',font=font(12),fill=muted)
d.text((70,216),'Undangan digital.',font=font(61,True),fill=ink)
d.text((70,298),'Cerita kalian.',font=font(66,italic=True),fill=blue)
d.text((73,411),'Temukan desain untuk hari istimewamu.',font=font(24),fill=muted)
d.rounded_rectangle((72,486,302,538),radius=26,fill=blue)
d.text((99,499),'Lihat koleksi desain',font=font(18,True),fill='white')
d.rounded_rectangle((840,110,1100,530),radius=28,fill='#d9e1f9')
d.rounded_rectangle((829,97,1089,517),radius=26,fill='white',outline='#dce3f3',width=2)
d.text((864,139),'THE WEDDING EDITION',font=font(10),fill=muted)
d.text((861,204),'Our',font=font(46,italic=True),fill=blue)
d.text((923,266),'&',font=font(31,italic=True),fill=muted)
d.text((858,316),'Wedding',font=font(46,italic=True),fill=blue)
d.line((866,401,1050,401),fill='#dce3f3',width=2)
d.text((896,425),'20 / 12 / 2026',font=font(15),fill=muted)
d.text((915,467),'WITH LOVE',font=font(10),fill=muted)
star(d,1120,112,31,blue,5)
im.save(out/'social-preview.png',optimize=True)
icon=Image.new('RGB',(512,512),blue);di=ImageDraw.Draw(icon)
di.text((123,40),'n',font=font(340,True),fill='white');star(di,370,139,38,'#cbd6ff',10)
icon.resize((180,180),Image.Resampling.LANCZOS).save(out/'apple-touch-icon.png')
for size in (16,32):icon.resize((size,size),Image.Resampling.LANCZOS).save(out/f'favicon-{size}.png')
icon.save(out/'favicon.ico',sizes=[(16,16),(32,32),(48,48)])
(out/'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#294de8"/><path d="M15 46V23h8v3c3-5 15-6 15 6v14h-8V33c0-6-7-5-7 0v13Z" fill="white"/><path d="M47 10v16m-8-8h16m-14-6 12 12m0-12L41 24" stroke="#cbd6ff" stroke-width="2"/></svg>',encoding='utf-8')
print('Brand assets generated: social preview 1200x630; favicon SVG/ICO/PNG; Apple icon 180x180.')
