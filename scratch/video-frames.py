import sys
sys.path.insert(0,'scratch/video-tools')
import av
from PIL import Image, ImageDraw
source=r'C:/Users/oktavian/Videos/Captures/Tellet_ AI research interviews _ Consumer insight. Cheaper. Faster. Deeper. - Google Chrome 2026-10-17 18-29-39.mp4'
container=av.open(source)
stream=container.streams.video[0]
duration=float(stream.duration*stream.time_base)
print('Duration',duration)
times=[duration*i/14 for i in range(14)]
board=Image.new('RGB',(960*2,565*7),'white')
for i,t in enumerate(times):
 container.seek(int(t/stream.time_base),stream=stream)
 for frame in container.decode(stream):
  if float(frame.pts*stream.time_base)>=t:
   im=frame.to_image(); im.thumbnail((960,540)); x=(i%2)*960;y=(i//2)*565
   board.paste(im,(x,y));ImageDraw.Draw(board).text((x+10,y+540),f'{t:.1f}s',fill='black');break
board.save('scratch/tellet-contact-sheet.jpg')
