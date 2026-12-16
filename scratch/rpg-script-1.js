
(function(){
 if(window.__namaTamuInit)return;window.__namaTamuInit=true;
 var q='';try{q=new URLSearchParams(location.search).get('to')||''}catch(e){}
 q=q.replace(/\s+/g,' ').trim().slice(0,60);
 if(!q)return;
 function host(el){var h=el.querySelector('.elementor-heading-title');if(h)return h;var c=el;while(c.firstElementChild)c=c.firstElementChild;return c}
 function fill(){if(document.body&&document.body.classList.contains('elementor-editor-active'))return;
  document.querySelectorAll('.namatamu').forEach(function(el){var h=host(el);if(h.textContent!==q)h.textContent=q})}
 fill();document.addEventListener('DOMContentLoaded',fill);window.addEventListener('load',fill);setTimeout(fill,800);setTimeout(fill,2500);
 if(window.MutationObserver){var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(fill,120)}).observe(document.documentElement,{childList:true,subtree:true})}
})();
(function(){
var TAMU="Tamu";
try{var q=new URLSearchParams(location.search).get('to');if(q)TAMU=q.slice(0,40)}catch(e){}
document.getElementById('rpggreet').textContent='Selamat datang, '+TAMU+'!';
var PLACES=[
{id:'profil',name:'Pengantin',x:8,y:70,w:92,h:72,
 html:'<h2>Rina & Dimas</h2><p><b>Rina Anggraeni</b> — putri dari Bapak Hadi & Ibu Sari.</p><p><b>Dimas Pratama</b> — putra dari Bapak Wahyu & Ibu Lestari.</p><p>Kami bertemu di bangku kuliah, dan kini ingin memulai perjalanan baru bersama Anda.</p>'},
{id:'acara',name:'Lokasi Acara',x:120,y:36,w:120,h:100,
 html:'<h2>Detail Acara</h2><dl><dt>Akad</dt><dd>Sabtu, 20 Des 2026 · 08.00</dd><dt>Resepsi</dt><dd>Sabtu, 20 Des 2026 · 11.00–14.00</dd><dt>Lokasi</dt><dd>Taman Bunga Kediri (outdoor), Jl. Contoh No. 1</dd></dl><div class="rpg-row"><a class="rpg-btn" style="text-decoration:none" href="https://maps.google.com" target="_blank" rel="noopener">Buka peta</a></div>'},
{id:'galeri',name:'Photo Booth Galeri',x:260,y:70,w:92,h:72,
 html:'<h2>Galeri Foto</h2><p>Di sini tampil foto prewedding (slider/grid). Pada template asli, isi popup ini diganti widget Galeri Elementor.</p>'},
{id:'rsvp',name:'Meja Tamu (RSVP)',x:20,y:410,w:96,h:70,
 html:'<h2>Konfirmasi Kehadiran</h2><form id="rpgrf"><label>Nama</label><input id="rpgrn" required value="'+TAMU.replace(/"/g,'')+'"><label>Kehadiran</label><select id="rpgra"><option>Hadir</option><option>Tidak hadir</option><option>Masih ragu</option></select><label>Ucapan & doa</label><textarea id="rpgrm" rows="3"></textarea><div class="rpg-row"><button class="rpg-btn" type="submit">Kirim</button></div></form><p id="rpgrok" style="display:none">Terima kasih! Konfirmasi Anda sudah kami terima.</p><p style="color:var(--muted);font-size:.85rem">Prototipe: pada template asli, form ini diganti Elementor Form.</p>'},
{id:'hadiah',name:'Kotak Amplop',x:244,y:410,w:96,h:70,
 html:'<h2>Amplop Digital</h2><p>Doa restu Anda sudah sangat berarti. Bila ingin berbagi tanda kasih:</p><dl><dt>Bank BCA</dt><dd>1234567890 a.n. Rina Anggraeni</dd><dt>Bank Mandiri</dt><dd>0987654321 a.n. Dimas Pratama</dd></dl>'}
];
var GZ={x:164,y:540,w:32,h:22},greeted=false,gArm=true,GATE={id:'gerbang',name:'Selamat Datang',html:'<h2>Selamat Datang, '+TAMU.replace(/[<>&"]/g,'')+'!</h2><p>Terima kasih sudah berkunjung ke undangan pernikahan kami.</p><p style="color:var(--muted);font-size:.85rem">Placeholder: pada template asli, popup ini diganti section Elementor (greeting).</p>'};
var OBST=[{x:156,y:304,w:48,h:48},{x:100,y:30,w:20,h:112},{x:240,y:30,w:20,h:112},{x:266,y:246,w:66,h:56},{x:20,y:572,w:128,h:14},{x:212,y:572,w:128,h:14},{x:148,y:552,w:16,h:36},{x:196,y:552,w:16,h:36},{x:36,y:176,w:100,h:72},{x:224,y:176,w:100,h:72}];
var W=360,H=640,S=2,stage=document.getElementById('rpgstage'),cv=document.getElementById('rpgc'),g=cv.getContext('2d');
var sc=S,VW=W,VH=H,OX=0,OY=0,dirty=true;
var wrapEl=document.getElementById('rpgInv'),inView=true;
if(window.RPG_Z)wrapEl.style.zIndex=window.RPG_Z;
(function(){var mv=document.querySelector('meta[name="viewport"]');if(mv&&!/viewport-fit/.test(mv.content||''))mv.setAttribute('content',(mv.content||'width=device-width,initial-scale=1')+',viewport-fit=cover')})();
if(!document.body.classList.contains('elementor-editor-active'))document.documentElement.classList.add('rpg-noscroll');
function layout(cw,ch){var s=Math.min(cw/W,ch/H);if(!(s>0))return;VW=cw/s;VH=ch/s;OX=(VW-W)/2;OY=(VH-H)/2;stage.style.width=cw+'px';stage.style.height=ch+'px';dirty=true}
function fit(){layout(wrapEl.clientWidth,wrapEl.clientHeight)}
function vvFit(){if(window.visualViewport&&!document.body.classList.contains('elementor-editor-active'))wrapEl.style.height=Math.round(visualViewport.height)+'px';fit()}
vvFit();addEventListener('resize',vvFit);addEventListener('orientationchange',function(){setTimeout(vvFit,250)});addEventListener('pageshow',vvFit);if(window.visualViewport)visualViewport.addEventListener('resize',vvFit);if(window.ResizeObserver)new ResizeObserver(fit).observe(wrapEl);
if(window.IntersectionObserver)new IntersectionObserver(function(en){inView=en[0].isIntersecting},{threshold:.15}).observe(wrapEl);
var bc=document.createElement('canvas');var k=bc.getContext('2d');
var modal=document.getElementById('rpgmodal'),box=document.getElementById('rpgbox'),hint=document.getElementById('rpghint'),pick=document.getElementById('rpgpick');
var visited=loadV(),open=true,armed=true,picked=false,gender='m',T=0;
document.getElementById('rpgprog').textContent=Object.keys(visited).length+'/5';
var P={x:180,y:606,w:16,h:12,dir:'up',t:0,moving:false},target=null,keys={},sp=2;
PLACES.forEach(function(b){b.tx=b.x+b.w/2-22;b.ty=b.y+b.h;b.tw=44;b.th=26});
// ===== helpers
function R(c,f,x,y,w,h,r){c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r||0);else c.rect(x,y,w,h);c.fill()}
function V(c,x,y,w,h,a,b,r){var q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,a);q.addColorStop(1,b);R(c,q,x,y,w,h,r)}
function O(c,f,x,y,r){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}
function E(c,f,x,y,rx,ry){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.2832);c.fill()}
function Pg(c,f,p){c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function RG(c,x,y,r,col,a){var q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+','+a+')');q.addColorStop(1,'rgba('+col+',0)');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}
function SH(c,x,y,rx,ry,a){c.save();c.translate(x,y);c.scale(1,ry/rx);RG(c,0,0,rx,'15,35,20',a);c.restore()}
var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
var FC=['#f29ab0','#fff','#f8c9a8','#d8b4f0','#f6e27a'];
function flower(c,x,y,r,col){for(var i=0;i<5;i++)O(c,col,x+Math.cos(i*1.257)*r*.62,y+Math.sin(i*1.257)*r*.62,r*.55);O(c,'#f4c542',x,y,r*.3)}
function tree(c,x,y,s,pk){SH(c,x,y+10*s,18*s,6*s,.4);V(c,x-2.5*s,y-2*s,5*s,12*s,'#7a553a','#5a3d28',1);
 var d=pk?'#d68aa1':'#2c7440',a=pk?'#eaa5ba':'#3f9a52',b=pk?'#f8d2dd':'#6cc27a';
 O(c,d,x-7*s,y-5*s,9*s);O(c,d,x+7*s,y-5*s,9*s);O(c,a,x,y-9*s,11*s);O(c,b,x-3*s,y-13*s,6*s);
 for(var i=0;i<(pk?10:5);i++)O(c,pk?'#fff':'#8fdc96',x-8*s+rnd()*16*s,y-18*s+rnd()*16*s,1.2*s)}
function bed(c,x,y,n){E(c,'#4f9c58',x,y,26,11);E(c,'#6dba70',x,y-2,22,8);for(var i=0;i<n;i++)flower(c,x-20+rnd()*40,y-6+rnd()*11,2.6,FC[i%5])}
function lamp(c,x,y){SH(c,x,y+2,8,3,.3);R(c,'#4b3a44',x-1,y-26,2.4,28,1);R(c,'#c8923a',x-4,y-31,8,6,2);O(c,'#ffe08a',x,y-28,3)}
function awn(c,x,y,w,h,c1,c2){var n=Math.round(w/11),sw=w/n,i;for(i=0;i<n;i++)V(c,x+i*sw,y,sw+.5,h,i%2?c1:c2,i%2?c1:'#efe6d6',0);for(i=0;i<n;i++)O(c,i%2?c1:c2,x+i*sw+sw/2,y+h,sw/2)}
function chair(c,x,y){R(c,'rgba(20,35,20,.2)',x+1,y+6,8,3,1);R(c,'#f7f1e6',x,y,8,5,1.5);R(c,'#fff',x+.5,y-5,7,5,2);R(c,'#c8923a',x+3.5,y-5,1,5,0)}
// ===== buildings
function bld(c,b){var x=b.x,y=b.y,w=b.w,h=b.h,cx=x+w/2,i,a;
 SH(c,cx,y+h-1,w/2+10,10,.4);
 if(b.id==='profil'){
  V(c,x,y+h-18,w,18,'#f3ece0','#d8c9b0',6);R(c,'#d9c7ae',x+6,y+h-16,w-12,9,3);
  V(c,x+7,y+24,6,h-28,'#fff','#d9cfc0',2);V(c,x+w-13,y+24,6,h-28,'#fff','#d9cfc0',2);
  Pg(c,'#fdf7f0',[x-6,y+30,cx,y,x+w+6,y+30]);Pg(c,'#f3bccb',[cx,y,cx-18,y+30,cx-6,y+30]);Pg(c,'#f3bccb',[cx,y,cx+18,y+30,cx+6,y+30]);Pg(c,'rgba(0,0,0,.06)',[cx,y,x+w+6,y+30,cx,y+30]);
  for(i=0;i<8;i++)O(c,i%2?'#f6c9d6':'#fff',x-6+i*(w+12)/7,y+30,4.5);
  for(i=0;i<4;i++){flower(c,x+10,y+36+i*8,3,'#f29ab0');flower(c,x+w-10,y+38+i*8,3,'#fff')}
  O(c,'#d4546e',cx-2.5,y+40,3);O(c,'#d4546e',cx+2.5,y+40,3);Pg(c,'#d4546e',[cx-5.4,y+41,cx+5.4,y+41,cx,y+47])}
 else if(b.id==='acara'){
  V(c,x,y+h-28,w,28,'#d2a874','#a97f4e',4);c.strokeStyle='rgba(60,30,10,.18)';c.lineWidth=1;for(i=8;i<w;i+=10){c.beginPath();c.moveTo(x+i,y+h-27);c.lineTo(x+i,y+h-2);c.stroke()}
  R(c,'#e8dcc4',cx-24,y+h-4,48,4,1);R(c,'#f0e6d0',cx-18,y+h-1,36,3,1);
  V(c,x+12,y+40,9,h-66,'#fff','#d9cfc0',3);V(c,x+w-21,y+40,9,h-66,'#fff','#d9cfc0',3);
  Pg(c,'rgba(255,255,255,.55)',[x+16,y+30,x+36,y+36,x+28,y+h-30,x+14,y+h-30]);Pg(c,'rgba(255,255,255,.55)',[x+w-16,y+30,x+w-36,y+36,x+w-28,y+h-30,x+w-14,y+h-30]);
  c.strokeStyle='#fffaf4';c.lineWidth=7;c.beginPath();c.arc(cx,y+46,44,Math.PI,0);c.stroke();c.strokeStyle='#e0b060';c.lineWidth=1.4;c.beginPath();c.arc(cx,y+46,40.5,Math.PI,0);c.stroke();
  for(a=0;a<=14;a++){var an=Math.PI+a*Math.PI/14,px=cx+Math.cos(an)*44,py=y+46+Math.sin(an)*44;E(c,'#4a9a55',px-4,py+2,5,2);flower(c,px,py,4.6+rnd()*1.6,FC[a%5])}
  for(i=0;i<5;i++){flower(c,x+14,y+h-34-i*4,4.5,FC[i%5]);flower(c,x+w-14,y+h-34-i*4,4.5,FC[(i+2)%5])}
  R(c,'#fffaf4',cx-16,y+h-46,32,11,3);R(c,'#e8dcc4',cx-16,y+h-38,32,3,0);O(c,'#e8a5b5',cx,y+h-48,3);O(c,'#fff',cx-8,y+h-47,2.4);O(c,'#fff',cx+8,y+h-47,2.4);
  R(c,'#fff',cx-24,y+h-42,6,7,2);R(c,'#fff',cx+18,y+h-42,6,7,2);
  [-22,22].forEach(function(d){c.strokeStyle='#8a6a40';c.lineWidth=.8;c.beginPath();c.moveTo(cx+d,y+8+(d>0?3:3));c.lineTo(cx+d,y+22);c.stroke();R(c,'#e0b060',cx+d-3,y+22,6,8,2);O(c,'#ffe9a6',cx+d,y+26,1.8)})}
 else if(b.id==='galeri'){
  awn(c,x-4,y+2,w+8,13,'#e8a5b5','#fff');
  V(c,x+6,y+14,w-12,h-14,'#c79a68','#a67a4e',2);c.strokeStyle='rgba(60,30,10,.2)';for(i=14;i<w-6;i+=10){c.beginPath();c.moveTo(x+i,y+16);c.lineTo(x+i,y+h-2);c.stroke()}
  c.strokeStyle='#6b4a2f';c.lineWidth=1;c.beginPath();c.moveTo(x+8,y+22);c.quadraticCurveTo(cx,y+30,x+w-8,y+22);c.stroke();
  var pc=['#8fcbe8','#f6c9d6','#c9e3f3','#a7d49a','#f8d79a'];
  for(i=0;i<5;i++){var fx=x+12+i*15,fy=y+25+Math.sin(i*1.3)*2;R(c,'#fff',fx,fy,12,15,1);R(c,pc[i],fx+1.5,fy+1.5,9,9,0)}
  R(c,'#6b5260',cx-12,y+h-24,24,24,[4,4,0,0]);R(c,'#ffd98a',cx-9,y+h-21,18,21,[3,3,0,0]);
  flower(c,x+10,y+h-4,4,'#f29ab0');flower(c,x+w-10,y+h-4,4,'#fff');
  for(i=0;i<9;i++)O(c,'#ffe08a',x+2+i*(w-4)/8,y+14+(i%2)*2,1.6)}
 else{
  var gift=b.id==='hadiah';
  R(c,'#6b4a2f',x+4,y+18,4,h-22,1);R(c,'#6b4a2f',x+w-8,y+18,4,h-22,1);
  awn(c,x-4,y+2,w+8,16,gift?'#9b7fc4':'#c8923a','#fff');
  V(c,x+8,y+h-24,w-16,20,'#fffaf0','#e2d6bf',3);
  if(gift){[[x+16,'#e8a5b5','#fff',16],[x+34,'#e0b060','#b9546b',20],[x+56,'#8fbfe0','#fff',15]].forEach(function(q){R(c,q[1],q[0],y+h-24-q[3],q[3],q[3],2);R(c,q[2],q[0]+q[3]/2-1.2,y+h-24-q[3],2.4,q[3],0);R(c,q[2],q[0],y+h-24-q[3]/2-1.2,q[3],2.4,0)});
   R(c,'#b9546b',x+w-26,y+h-38,16,14,2);R(c,'#fff',x+w-22,y+h-37,8,2,1);O(c,'#f6e27a',x+w-18,y+h-31,2)}
  else{R(c,'#fff',x+14,y+h-32,22,9,1);R(c,'#e8a5b5',x+25,y+h-32,1,9,0);O(c,'#f29ab0',x+w-20,y+h-30,4);R(c,'#4a9a55',x+w-21,y+h-27,2,5,0);
   R(c,'#b9546b',cx-13,y+h-17,26,10,2);c.fillStyle='#fff';c.font='700 10px Gaegu,cursive';c.textAlign='center';c.fillText('RSVP',cx,y+h-9.5)}}
 c.font='700 13px Gaegu,cursive';c.textAlign='center';var tw=c.measureText(b.name).width+14;
 c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=5;R(c,'rgba(255,250,240,.95)',cx-tw/2,y+h+8,tw,15,7.5);c.restore();c.fillStyle='#3b2433';c.fillText(b.name,cx,y+h+19)}
function gate(c){var i;
 [20,212].forEach(function(s){R(c,'#e6dccd',s,574,128,2.5,1);R(c,'#e6dccd',s,581,128,2.5,1);for(var j=0;j<16;j++){R(c,'rgba(20,35,20,.18)',s+j*8+1.5,585,5,2,1);R(c,'#fffaf4',s+j*8,571,5.5,15,[2.7,2.7,0,0])}for(var m=0;m<8;m++)flower(c,s+8+m*16,589,2.6,FC[(m+(s>100?2:0))%5])});
 [148,196].forEach(function(gx){SH(c,gx+8,590,14,5,.35);V(c,gx,552,16,38,'#fffaf4','#d3c8b6',3);R(c,'#c8923a',gx-2,548,20,6,2);R(c,'#ffe9a6',gx+4,541,8,8,3);RG(c,gx+8,545,14,'255,226,140',.5)});
 c.strokeStyle='#fffaf4';c.lineWidth=6;c.beginPath();c.arc(180,556,24,Math.PI,0);c.stroke();c.strokeStyle='#e0b060';c.lineWidth=1.2;c.beginPath();c.arc(180,556,21,Math.PI,0);c.stroke();
 for(i=0;i<=12;i++){var an=Math.PI+i*Math.PI/12,ax=180+Math.cos(an)*24,ay=556+Math.sin(an)*24;E(c,'#4a9a55',ax-3,ay+2,4,1.8);flower(c,ax,ay,3.8+(i%2),FC[i%5])}
 c.strokeStyle='#8a6a40';c.lineWidth=1;c.beginPath();c.moveTo(160,526);c.lineTo(160,543);c.moveTo(200,526);c.lineTo(200,543);c.stroke();
 c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=5;R(c,'#fffaf4',142,509,76,17,6);c.restore();c.strokeStyle='#e0b060';c.lineWidth=1;c.beginPath();c.roundRect?c.roundRect(142,509,76,17,6):c.rect(142,509,76,17);c.stroke();
 c.fillStyle='#3b2433';c.font='700 12px Gaegu,cursive';c.textAlign='center';c.fillText('Welcome',180,521)}
function foodBooth(c){var x=266,y=246,w=66,h=56,cx=x+w/2,i;
 SH(c,cx,y+h-1,w/2+8,8,.4);
 V(c,x+12,y+14,w-12,h-14,'#c79a63','#a97f4e',3);
 c.strokeStyle='rgba(60,30,10,.18)';c.lineWidth=1;for(i=0;i<5;i++){c.beginPath();c.moveTo(x+14,y+20+i*7);c.lineTo(x+w-2,y+20+i*7);c.stroke()}
 awn(c,x+2,y+2,w-2,14,'#f08a3c','#fff');
 R(c,'#b9546b',x+20,y+20,w-30,11,3);var bx=x+20+(w-30)/2;c.fillStyle='#fff';c.beginPath();c.arc(bx,y+24.5,3.6,0,Math.PI);c.fill();E(c,'#fff',bx,y+24.5,3.6,1);
 V(c,x,y+h-24,18,24,'#8a5a38','#6b4a2f',3);R(c,'#fffaf0',x-3,y+h-29,22,7,2);R(c,'rgba(0,0,0,.12)',x-3,y+h-23,22,1.5,0);
 [[x+3,'#e0b060'],[x+11,'#e8a5b5']].forEach(function(q){R(c,'#fff',q[0]-1,y+h-35,6,6,3);O(c,q[1],q[0]+2,y+h-34,2.3)});
 R(c,'#3b3b44',x+28,y+h-26,16,12,3);E(c,'#e07a3a',x+36,y+h-26,8,2.6);E(c,'rgba(255,255,255,.6)',x+34,y+h-27,2,.8);
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.2;for(i=0;i<2;i++){c.beginPath();c.moveTo(x+32+i*6,y+h-30);c.quadraticCurveTo(x+30+i*6,y+h-35,x+33+i*6,y+h-39);c.stroke()}
 R(c,'#4a3a3a',x+48,y+h-22,16,9,2);for(i=0;i<3;i++){R(c,'#c8a06a',x+50+i*5,y+h-27,1,8,.5);O(c,'#8a4a2a',x+50.5+i*5,y+h-26,1.5)}
 }
// ===== peta statis
function buildStatic(){seed=11;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,bc.width,bc.height);k.setTransform(sc,0,0,sc,OX*sc,OY*sc);
 var i,j,gr=k.createLinearGradient(0,-OY,0,VH-OY);gr.addColorStop(0,'#a7d398');gr.addColorStop(1,'#82b977');k.fillStyle=gr;k.fillRect(-OX,-OY,VW,VH);
 for(i=0;i<Math.round(46*VW*VH/(W*H));i++)RG(k,-OX+rnd()*VW,-OY+rnd()*VH,40+rnd()*50,rnd()>.5?'255,255,170':'40,110,60',.12);
 for(i=-OY;i<VH-OY;i+=26)if(Math.floor((i+OY)/26)%2==0)R(k,'rgba(255,255,255,.04)',-OX,i,VW,26);
 k.strokeStyle='rgba(30,100,50,.35)';k.lineWidth=1;
 for(i=0;i<Math.round(260*VW*VH/(W*H));i++){var gx=-OX+rnd()*VW,gy=-OY+rnd()*VH;k.beginPath();k.moveTo(gx,gy);k.lineTo(gx-1.5,gy-4);k.moveTo(gx,gy);k.lineTo(gx+1.5,gy-4);k.stroke()}
 for(i=0;i<Math.round(50*VW*VH/(W*H));i++)flower(k,-OX+rnd()*VW,-OY+rnd()*VH,1.8,FC[i%5]);
 // kolam
 E(k,'#cdbfa4',70,350,52,32);E(k,'#e8dcc4',70,348,49,29);V(k,22,322,96,56,'#5fc4d4','#2f8fb0',28);E(k,'rgba(255,255,255,.18)',60,340,26,9);
 for(i=0;i<5;i++){E(k,'#3f9a52',36+i*16+(i%2)*6,352+(i%3)*6-4,6,3.4)}flower(k,56,344,3.4,'#f29ab0');flower(k,90,358,3.4,'#fff');
 
 
 var PT=[[180,136,180,VH-OY+20],[54,156,306,156],[54,142,54,156],[306,142,306,156],[68,480,68,502],[292,480,292,502],[68,502,292,502]];
 [['#cbb98f',34],['#f1e7d1',29]].forEach(function(s){k.strokeStyle=s[0];k.lineWidth=s[1];k.lineCap='round';PT.forEach(function(p){k.beginPath();k.moveTo(p[0],p[1]);k.lineTo(p[2],p[3]);k.stroke()})});
 for(i=0;i<220;i++){var pp=PT[i%PT.length],t=rnd();E(k,'rgba(170,150,110,.28)',pp[0]+(pp[2]-pp[0])*t+rnd()*20-10,pp[1]+(pp[3]-pp[1])*t+rnd()*10-5,1.8,1)}
 O(k,'#cbb98f',180,328,58);O(k,'#f1e7d1',180,328,53);k.strokeStyle='#ddcdaa';k.lineWidth=1.5;k.setLineDash([5,4]);[36,45].forEach(function(r){k.beginPath();k.arc(180,328,r,0,6.2832);k.stroke()});k.setLineDash([]);
 // karpet & kursi
 V(k,163,136,34,150,'#fffaf0','#efe3cf',0);R(k,'#e0b060',163,136,2,150,0);R(k,'#e0b060',195,136,2,150,0);
 for(i=0;i<26;i++)E(k,'rgba(242,154,176,.8)',166+rnd()*28,142+rnd()*140,2.2,1.2);
 for(i=0;i<9;i++){flower(k,158,148+i*15,3.2,FC[i%5]);flower(k,202,148+i*15,3.2,FC[(i+1)%5])}
 for(j=0;j<5;j++)for(i=0;i<6;i++){chair(k,40+i*15,182+j*14);chair(k,226+i*15,182+j*14)}
 // fountain
 E(k,'rgba(20,35,20,.3)',180,336,34,26);E(k,'#bfb8ae',180,328,32,25);E(k,'#e9e4dc',180,326,29,22);V(k,150,309,60,36,'#7fd6e6','#3d9bc0',18);
 E(k,'#cfc9c0',180,322,8,6);R(k,'#e9e4dc',177,306,6,18,2);E(k,'#e9e4dc',180,306,10,4);
 // heart photo spot
 for(i=0;i<34;i++){var t2=i/34*6.2832,hx=290+16*Math.pow(Math.sin(t2),3)*1.3,hy=350-(13*Math.cos(t2)-5*Math.cos(2*t2)-2*Math.cos(3*t2)-Math.cos(4*t2))*1.3;E(k,'#4a9a55',hx-3,hy+2,4,2);flower(k,hx,hy,4,FC[i%5])}
 bed(k,48,540,16);bed(k,312,540,16);bed(k,96,602,14);bed(k,264,602,14);bed(k,34,262,12);bed(k,326,262,12);
 for(i=0;i<11;i++){tree(k,18+i*32,26,.95,i%3==1);if(i<3||i>7)tree(k,18+i*32,H-20,.95,i%3==0)}
 for(i=0;i<14;i++){tree(k,12,86+i*38,.95,i%3==2);tree(k,W-12,86+i*38,.95,i%3==0)}
 var mm,xx,yy;
 for(mm=1;mm<=9;mm++){var tyT=26-34*mm,tyB=H-20+34*mm,off=(mm%2)*17,txL=12-34*mm,txR=W-12+34*mm;
  if(tyT>-OY-26)for(xx=-OX-40+off;xx<VW-OX+40;xx+=34)tree(k,xx,tyT,.95,((xx/34|0)+mm)%4==0);
  if(tyB<VH-OY+26)for(xx=-OX-40+off;xx<VW-OX+40;xx+=34)if(Math.abs(xx-180)>46)tree(k,xx,tyB,.95,((xx/34|0)+mm)%4==1);
  if(txL>-OX-26)for(yy=-OY-30+off;yy<VH-OY+30;yy+=34)tree(k,txL,yy,.95,(mm+(yy/34|0))%4==2);
  if(txR<VW-OX+26)for(yy=-OY-30+off;yy<VH-OY+30;yy+=34)tree(k,txR,yy,.95,(mm+(yy/34|0))%4==3)}
 lamp(k,134,292);lamp(k,226,292);lamp(k,134,380);lamp(k,226,380);lamp(k,134,560);lamp(k,226,560);
 foodBooth(k);PLACES.forEach(function(b){bld(k,b)});gate(k);
}
if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('700 13px Gaegu'),document.fonts.load('400 13px Gaegu')]).then(function(){dirty=true}).catch(function(){});
// vignette & cahaya
var vc=document.createElement('canvas');
function buildVig(){vc.width=Math.max(2,Math.round(VW));vc.height=Math.max(2,Math.round(VH));var c=vc.getContext('2d');
 var q=c.createRadialGradient(VW/2,VH/2,VH*.28,VW/2,VH/2,VH*.66);q.addColorStop(0,'rgba(20,40,30,0)');q.addColorStop(1,'rgba(20,35,30,.34)');c.fillStyle=q;c.fillRect(0,0,VW,VH);
 q=c.createLinearGradient(0,0,VW,VH*.7);q.addColorStop(0,'rgba(255,225,150,.2)');q.addColorStop(.6,'rgba(255,225,150,0)');c.fillStyle=q;c.fillRect(0,0,VW,VH)}
// ===== karakter
function gp(c,sy){c.beginPath();c.moveTo(-6.5,-29);c.lineTo(6.5,-29);c.quadraticCurveTo(8,-26,6.4,-21);c.quadraticCurveTo(9.2,-12,9.6+sy,0);c.lineTo(-9.6+sy,0);c.quadraticCurveTo(-9.2,-12,-6.4,-21);c.quadraticCurveTo(-8,-26,-6.5,-29);c.closePath()}
function leaf(c,x,y,a,l,col){c.save();c.translate(x,y);c.rotate(a);E(c,col,0,0,l,l*.38);c.restore()}
function hguest(c,dir,t,mv){var v=0;
 var sw=mv?Math.sin(t*.4):Math.sin(t*.05)*.3,up=dir==='up',ex=dir==='left'?-2:dir==='right'?2:0,SK='#f2c9a5',sy=sw*.8,i,LC='rgba(84,108,142,.95)';
 c.save();c.translate(0,mv?-Math.abs(sw)*1.0:0);
 if(v===2&&!up)Pg(c,'rgba(255,255,255,.5)',[-9,-42,9,-42,15+sy,0,-15+sy,0]);
 E(c,'#d9d1ca',-3.6,.7+(mv&&sw>0?-1.4*sw:0),3.5,1.9);E(c,'#fff',-3.6,.6+(mv&&sw>0?-1.4*sw:0),3.1,1.5);
 E(c,'#d9d1ca',3.6,.7+(mv&&sw<0?1.4*sw:0),3.5,1.9);E(c,'#fff',3.6,.6+(mv&&sw<0?1.4*sw:0),3.1,1.5);
 gp(c,sy);var gg=c.createLinearGradient(-10,0,10,0);gg.addColorStop(0,'#7c93ae');gg.addColorStop(.35,'#a9bdd2');gg.addColorStop(.7,'#9fb4cb');gg.addColorStop(1,'#7289a5');c.fillStyle=gg;c.fill();
 c.save();gp(c,sy);c.clip();
 for(i=0;i<8;i++){var ly=-27+i*2.7;leaf(c,-2.4,ly,-.8,2.6,LC);leaf(c,2.4,ly,.8,2.6,LC);leaf(c,-6,ly+1.2,-.3,2.2,LC);leaf(c,6,ly+1.2,.3,2.2,LC)}
 c.strokeStyle=LC;c.lineWidth=.7;c.beginPath();c.moveTo(0,-28);c.lineTo(0,-6);c.moveTo(-6,-26);c.quadraticCurveTo(-8,-14,-8,-6);c.moveTo(6,-26);c.quadraticCurveTo(8,-14,8,-6);c.stroke();
 for(i=0;i<30;i++)O(c,'#fff',-7+((i*37)%14),-28+((i*53)%22),.55);
 for(i=-4;i<=4;i++)O(c,LC,i*2.4,-5.4,1.3);
 Pg(c,'rgba(30,50,85,.2)',[3,-28,8,-28,9.6+sy,0,4,0]);
 c.restore();
 R(c,'#e4e6ee',-6.7,-22.2,13.4,1.5,.7);O(c,'#cfd3dc',0,-21.4,1.1);
 if(!holdBowl){R(c,'#98aec6',-10.3,-29+sw,4.6,14.5,2.3);R(c,'#98aec6',5.7,-29-sw,4.6,14.5,2.3);
 for(i=0;i<4;i++){leaf(c,-8,-27+sw+i*3.3,.5,1.6,LC);leaf(c,8,-27-sw+i*3.3,-.5,1.6,LC)}
 O(c,SK,-8,-13.8+sw,2);O(c,SK,8,-13.8-sw,2);}
 E(c,'#9db3ca',0,-33,10,10.8);Pg(c,'#9db3ca',[-10,-31,10,-31,13,-22,-13,-22]);E(c,'#9db3ca',0,-22,13,3.2);
 Pg(c,'rgba(30,50,85,.22)',[2,-31,10,-31,13,-22,4,-21]);
 c.strokeStyle='rgba(55,80,115,.45)';c.lineWidth=.7;c.beginPath();c.moveTo(-3,-30);c.quadraticCurveTo(-6,-25,-8,-20);c.moveTo(3,-30);c.quadraticCurveTo(6,-25,8,-20);c.stroke();
 for(i=0;i<6;i++)O(c,'#fff',-6+i*2.4,-23.5+(i%2),.6);
 if(!up){
  if(v===0){if(!holdBowl){R(c,'#fffdf8',6,-16.5,8,6,2);c.strokeStyle='#d6cdc4';c.lineWidth=.6;c.beginPath();c.roundRect?c.roundRect(6,-16.5,8,6,2):c.rect(6,-16.5,8,6);c.stroke();O(c,'#d8c9a8',10,-14,1)}}
  else{E(c,'#4a9a55',0,-12.5,5.5,2.2);O(c,'#fff',-2.6,-16.5,2.7);O(c,'#f6c9d6',2.6,-16.5,2.7);O(c,'#f29ab0',0,-18.3,2.7);O(c,'#fff',-1.3,-14.2,2.3);O(c,'#f8d79a',1.8,-14.2,2.2);R(c,'#e8a5b5',-1,-12,2,3.5,1)}
  E(c,SK,0,-32,6.3,6.9);c.strokeStyle='rgba(205,150,130,.45)';c.lineWidth=1;c.beginPath();c.ellipse(0,-32,6.3,6.9,0,0,6.2832);c.stroke();
  O(c,'#2b1a22',-2.6+ex,-32.5,1.15);O(c,'#2b1a22',2.6+ex,-32.5,1.15);O(c,'rgba(240,120,140,.45)',-4.5+ex,-30,1.5);O(c,'rgba(240,120,140,.45)',4.5+ex,-30,1.5);
  c.strokeStyle='#b9546b';c.lineWidth=.7;c.beginPath();c.arc(ex*.5,-30.2,1.4,.2,2.9);c.stroke()}
 if(v===1){for(i=0;i<9;i++){var an=Math.PI*(1.13+i*.093);O(c,'#fff',Math.cos(an)*10.2,-33+Math.sin(an)*10.6,1.15);O(c,'rgba(200,190,200,.8)',Math.cos(an)*10.2+.3,-33+Math.sin(an)*10.6+.3,.4)}
  O(c,'#e8a5b5',0,-44,1.6);O(c,'#fff',-2.6,-43.4,1.1);O(c,'#fff',2.6,-43.4,1.1);O(c,'#fff',0,-46,1.1);
  if(!up){O(c,'#d8c9a8',-7,-24,2);O(c,'#fff',-7,-24,1.2);O(c,'#fff',-5.2,-22.6,.8)}}
 if(v===2){flower(c,6.5,-39,2.9,'#f29ab0');flower(c,3.4,-41.4,2,'#fff');O(c,'#fff',9.2,-37,.9)}
 if(up&&v===2)Pg(c,'rgba(255,255,255,.6)',[-9,-42,9,-42,15+sy,0,-15+sy,0]);
 c.restore()}
function char(c,gd,dir,t,mv){
 if(gd==='h'){hguest(c,dir,t,mv);return}
 var sw=mv?Math.sin(t*.4):0,eyes=dir!=='up',ex=dir==='left'?-2:dir==='right'?2:0,SK='#f2c9a5',i;
 c.save();c.translate(0,mv?-Math.abs(sw)*1.2:0);
 if(gd==='m'){
  R(c,'#1d2a45',-5.5,-13+sw*1.5,5,13,2);R(c,'#1d2a45',.5,-13-sw*1.5,5,13,2);E(c,'#0d0d12',-3,-.5+sw*1.5,3.8,2.1);E(c,'#0d0d12',3,-.5-sw*1.5,3.8,2.1);
  V(c,-9,-28,18,19,'#34476b','#1d2a45',5);if(!holdBowl){R(c,'#26385a',-12,-27-sw,4.6,14,2.3);R(c,'#26385a',7.4,-27+sw,4.6,14,2.3);O(c,SK,-9.8,-12.5-sw,2.4);O(c,SK,9.8,-12.5+sw,2.4)}
  if(dir!=='up'){Pg(c,'#fff',[-3.6,-28,3.6,-28,0,-16]);Pg(c,'#8c2f44',[0,-26,1.9,-21.5,0,-16.5,-1.9,-21.5]);Pg(c,'#40557c',[-5,-28,-1.5,-28,-5,-18]);Pg(c,'#40557c',[5,-28,1.5,-28,5,-18]);R(c,'#fff',3.6,-22,3.6,2,.6);}
  O(c,SK,0,-34,7.2);O(c,SK,-7.1,-33.5,1.5);O(c,SK,7.1,-33.5,1.5);
  c.fillStyle='#2b1a22';c.beginPath();c.arc(0,-35,7.7,Math.PI,0);c.lineTo(5.6,-35);c.quadraticCurveTo(0,-37,-5.6,-34);c.fill();if(!eyes)O(c,'#2b1a22',0,-34,7.6);
  R(c,'rgba(255,255,255,.18)',-3,-41.5,5,1.5,.7)
 }else{
  var hj=gd==='h',GW=['#d0899f','#b9738b'];
  if(!hj){R(c,'#5a3a2a',-7.8,-39,15.6,19,6)}
  else Pg(c,'#f1ddd2',[-9,-35,9,-35,13,-19,-13,-19]);
  Pg(c,GW[0],[-5,-23,5,-23,11+sw*.8,-.5,-11+sw*.8,-.5]);Pg(c,GW[1],[0,-23,5,-23,11+sw*.8,-.5,0,-.5]);
  c.strokeStyle='#a85f78';c.lineWidth=1.4;c.beginPath();c.moveTo(-11+sw*.8,-.5);c.lineTo(11+sw*.8,-.5);c.stroke();
  for(i=-2;i<=2;i++)O(c,'#e9b5c4',i*5+sw*.8,-2.5,1.3);
  R(c,GW[0],-5.5,-29,11,10,3);R(c,'#e0b060',-6,-23.5,12,2.4,1);O(c,'#e0b060',0,-23.2,1.6);
  if(hj){R(c,'#fffaf4',-9,-28+sw,4,11,2);R(c,'#fffaf4',5,-28-sw,4,11,2);O(c,SK,-7,-16.5+sw,2);O(c,SK,7,-16.5-sw,2)}
  else{if(!holdBowl){R(c,GW[0],-9.2,-28+sw,4,9,2);R(c,GW[0],5.2,-28-sw,4,9,2);R(c,SK,-8.6,-20+sw,3,5,1.5);R(c,SK,5.6,-20-sw,3,5,1.5)}}
  if(!holdBowl){R(c,'#f4e9dc',5.5,-17.5,8,6,2);O(c,'#d8c9a8',9.5,-14.5,1)}
  if(hj){
   E(c,'#fff4ec',0,-33,9.4,10.4);
   if(eyes){E(c,SK,0,-32,6.2,6.8);c.strokeStyle='rgba(205,150,130,.5)';c.lineWidth=1;c.beginPath();c.ellipse(0,-32,6.2,6.8,0,0,6.2832);c.stroke()}
   Pg(c,'#fff4ec',[-9,-30,9,-30,12,-20,-12,-20]);c.strokeStyle='#e8d2c6';c.lineWidth=.8;c.beginPath();c.moveTo(-3,-30);c.lineTo(-5,-21);c.moveTo(3,-30);c.lineTo(5,-21);c.stroke();
   Pg(c,'rgba(255,255,255,.5)',[-9,-41,9,-41,15,-8,-15,-8]);
   O(c,'#f29ab0',6.3,-38,2.4);O(c,'#fff',4.4,-39.5,1.6);O(c,'#e0b060',-3,-41.5,1.2);O(c,'#e0b060',0,-42.2,1.2);O(c,'#e0b060',3,-41.5,1.2)
  }else{
   O(c,SK,0,-34,7.2);
   if(eyes){c.fillStyle='#5a3a2a';c.beginPath();c.arc(0,-35,7.7,Math.PI,0);c.lineTo(-3,-34);c.lineTo(-7.5,-32);c.fill();c.beginPath();c.moveTo(5,-39);c.lineTo(7.5,-32);c.lineTo(3,-35);c.fill()}else O(c,'#5a3a2a',0,-34,7.7);
   O(c,'#5a3a2a',0,-42,3.6);O(c,'#e0b060',3.2,-41,1.3);
   }
 }
 if(eyes){var fy=gd==='m'?-33.5:-32.5;O(c,'#2b1a22',-2.6+ex,fy,1.15);O(c,'#2b1a22',2.6+ex,fy,1.15);O(c,'rgba(240,120,140,.45)',-4.5+ex,fy+2.4,1.5);O(c,'rgba(240,120,140,.45)',4.5+ex,fy+2.4,1.5)}
 c.restore()}
document.querySelectorAll('#rpgpick canvas').forEach(function(cn,i){var c=cn.getContext('2d');c.translate(40,106);c.scale(2.1,2.1);SH(c,0,0,12,4,.3);char(c,['m','f','h','f'][i],'down',0,false)});
document.querySelectorAll('#rpgpick [data-g]').forEach(function(b){b.onclick=function(){gender=b.dataset.g;picked=true;open=false;pick.style.display='none';showTip()}});
function step(n){document.getElementById('rpgs1').style.display=n===1?'flex':'none';document.getElementById('rpgs2').style.display=n===2?'flex':'none';document.getElementById('rpgpback').style.display=n===2?'':'none';document.getElementById('rpgptitle').textContent=n===2?'Pilih tampilan wanita':'Pilih karakter Anda'}
document.querySelector('#rpgpick [data-w]').onclick=function(){step(2)};document.getElementById('rpgpback').onclick=function(){step(1)};
// ===== logika
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function blocked(r){
 if(r.x<20||r.y<30||r.x+r.w>W-20||r.y+r.h>H-26)return true;
 for(var i=0;i<PLACES.length;i++)if(hit(r,PLACES[i]))return true;
 for(i=0;i<OBST.length;i++)if(hit(r,OBST[i]))return true;
 return false}
function move(dx,dy){
 if(dx){var r={x:P.x-P.w/2+dx,y:P.y-P.h/2,w:P.w,h:P.h};if(!blocked(r))P.x+=dx}
 if(dy){var r2={x:P.x-P.w/2,y:P.y-P.h/2+dy,w:P.w,h:P.h};if(!blocked(r2))P.y+=dy}}
function faceTo(dx,dy){P.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}
var CS=8,GWc=Math.ceil(W/CS),GHc=Math.ceil(H/CS),navOK=null,path=null;
function inPondAt(x,y){var a=(x-70)/46,b=(y+4-350)/27;return a*a+b*b<1}
function okCell(cx,cy){if(cx<0||cy<0||cx>=GWc||cy>=GHc)return false;
 if(!navOK){navOK=new Uint8Array(GWc*GHc);for(var j=0;j<GHc;j++)for(var i=0;i<GWc;i++){var x=i*CS+CS/2,y=j*CS+CS/2;navOK[j*GWc+i]=(!blocked({x:x-P.w/2,y:y-P.h/2,w:P.w,h:P.h})&&!inPondAt(x,y))?1:0}}
 return navOK[cy*GWc+cx]===1}
function nearestOK(cx,cy){for(var r=0;r<14;r++){var best=null,bd=1e9;for(var j=cy-r;j<=cy+r;j++)for(var i=cx-r;i<=cx+r;i++){if(Math.max(Math.abs(i-cx),Math.abs(j-cy))!==r)continue;if(okCell(i,j)){var d=(i-cx)*(i-cx)+(j-cy)*(j-cy);if(d<bd){bd=d;best=[i,j]}}}if(best)return best}return null}
function lineClear(a,b){var d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/3);for(var i=1;i<=n;i++){var x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(blocked({x:x-P.w/2,y:y-P.h/2,w:P.w,h:P.h})||inPondAt(x,y))return false}return true}
function findPath(sx,sy,tx,ty){
 var s=nearestOK(Math.floor(sx/CS),Math.floor(sy/CS)),g2=nearestOK(Math.floor(tx/CS),Math.floor(ty/CS));if(!s||!g2)return [{x:tx,y:ty}];
 var N=GWc*GHc,gs=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N),opn=[],si=s[1]*GWc+s[0],gi=g2[1]*GWc+g2[0];
 function h(i){var a=Math.abs(i%GWc-g2[0]),b=Math.abs((i/GWc|0)-g2[1]);return Math.max(a,b)+.414*Math.min(a,b)}
 gs[si]=0;opn.push([h(si),si]);
 while(opn.length){var bi=0,q;for(q=1;q<opn.length;q++)if(opn[q][0]<opn[bi][0])bi=q;var cur=opn.splice(bi,1)[0][1];if(closed[cur])continue;closed[cur]=1;if(cur===gi)break;
  var cx=cur%GWc,cy=cur/GWc|0;
  for(var oy=-1;oy<=1;oy++)for(var ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;var nx=cx+ox,ny=cy+oy;if(!okCell(nx,ny))continue;if(ox&&oy&&(!okCell(cx+ox,cy)||!okCell(cx,cy+oy)))continue;
   var ni=ny*GWc+nx,ng=gs[cur]+(ox&&oy?1.414:1);if(ng<gs[ni]){gs[ni]=ng;from[ni]=cur;opn.push([ng+h(ni),ni])}}}
 if(from[gi]<0&&si!==gi)return [{x:tx,y:ty}];
 var pts=[],c=gi;while(c!==si&&c>=0){pts.push({x:(c%GWc)*CS+CS/2,y:(c/GWc|0)*CS+CS/2});c=from[c]}pts.reverse();
 var out=[],cu={x:sx,y:sy},i2=0;
 while(i2<pts.length){var far=i2;for(var k2=pts.length-1;k2>i2;k2--){if(lineClear(cu,pts[k2])){far=k2;break}}out.push(pts[far]);cu=pts[far];i2=far+1}
 if(out.length&&okCell(Math.floor(tx/CS),Math.floor(ty/CS)))out[out.length-1]={x:tx,y:ty};
 if(inPondAt(tx,ty))out.push({x:70+(tx-70)*.5,y:350+(ty-350)*.5});
 return out}
function setTarget(x,y){var b=null;PLACES.forEach(function(q){if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h+14)b=q});
 if(b){x=b.tx+b.tw/2;y=b.ty+b.th/2}else if(x>=262&&x<=336&&y>=244&&y<=312){x=299;y=311}
 target={x:x,y:y};path=null}
var tipEl=document.getElementById('rpgtip'),tipT=0;
function showTip(){tipEl.textContent=(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches)?'Klik layar atau tekan panah/WASD untuk berjalan':'Ketuk layar untuk berjalan';tipEl.style.display='block';tipEl.style.opacity=1;clearTimeout(tipT);tipT=setTimeout(hideTip,9000)}
function hideTip(){if(tipEl.style.display==='none')return;tipEl.style.opacity=0;clearTimeout(tipT);tipT=setTimeout(function(){tipEl.style.display='none'},450)}
var SK_='rpg_visited_'+location.pathname;
function loadV(){try{var v=JSON.parse(localStorage.getItem(SK_)||'{}');return v&&typeof v==='object'?v:{}}catch(e){return {}}}
function saveV(){try{localStorage.setItem(SK_,JSON.stringify(visited))}catch(e){}}
var holdBowl=false,fall=0,fx=0,fy=0,fat=0,eat=0,eatArmed=true,EZ={x:260,y:250,w:8,h:48},EZ2={x:262,y:300,w:72,h:12},eatDir='right';
function checkEat(){var pr={x:P.x-P.w/2,y:P.y-P.h/2,w:P.w,h:P.h},zd=hit(pr,EZ)?'right':(hit(pr,EZ2)?'down':null);
 if(zd&&eatArmed){eatArmed=false;eat=170;eatDir=zd;P.dir=zd;target=null;keys={};P.moving=false;hint.textContent='Nyam nyam…';hint.style.display='block';return true}
 if(!zd)eatArmed=true;return false}
function inPond(){var dx=(P.x-70)/44,dy=(P.y+4-350)/25;return dx*dx+dy*dy<1}
var actx=null;
function splashSound(){try{
 if(window.RPG_SPLASH_URL){var au=new Audio(window.RPG_SPLASH_URL);au.volume=.85;au.play().catch(function(){});return}
 var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!actx)actx=new AC();if(actx.state==='suspended')actx.resume();
 var t=actx.currentTime,len=Math.floor(actx.sampleRate*.7),buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0),i,k;
 for(i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);
 var src=actx.createBufferSource();src.buffer=buf;var f=actx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(300,t+.6);
 var gn=actx.createGain();gn.gain.setValueAtTime(.55,t);gn.gain.exponentialRampToValueAtTime(.001,t+.65);src.connect(f);f.connect(gn);gn.connect(actx.destination);src.start(t);
 var o=actx.createOscillator(),og=actx.createGain();o.type='sine';o.frequency.setValueAtTime(420,t+.05);o.frequency.exponentialRampToValueAtTime(140,t+.3);
 og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.35,t+.06);og.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(og);og.connect(actx.destination);o.start(t);o.stop(t+.4);
 for(k=0;k<3;k++){var b=actx.createOscillator(),bg=actx.createGain(),tb=t+.25+k*.11;b.type='sine';b.frequency.setValueAtTime(500+k*180,tb);b.frequency.exponentialRampToValueAtTime(900+k*250,tb+.08);
  bg.gain.setValueAtTime(.0001,tb);bg.gain.exponentialRampToValueAtTime(.12,tb+.02);bg.gain.exponentialRampToValueAtTime(.001,tb+.1);b.connect(bg);bg.connect(actx.destination);b.start(tb);b.stop(tb+.12)}
}catch(e){}}
function dive(){splashSound();fall=75;fx=P.x;fy=P.y+4;target=null;keys={};P.moving=false;hint.textContent=fat>0?'Byuur! Badanmu jadi langsing lagi':'Byuur! Kamu tercebur';hint.style.display='block'}
function respawn(){fat=0;P.x=134;P.y=352;P.dir='right';P.t=0;target=null;keys={};hint.style.display='none';armed=true}
function update(){if(fall>0){fall--;if(fall===0)respawn();return}if(eat>0){eat--;P.dir=eatDir;P.moving=false;if(eat===0){hint.style.display='none';fat=Math.min(6,fat+1)}return}var dx=0,dy=0;
 if(keys.left)dx--;if(keys.right)dx++;if(keys.up)dy--;if(keys.down)dy++;
 if(dx||dy)target=null;
 else if(target){if(!path)path=findPath(P.x,P.y,target.x,target.y);var wp=path[0];if(!wp){target=null;path=null}else{var tx=wp.x-P.x,ty=wp.y-P.y,d=Math.hypot(tx,ty);if(d<3){path.shift();if(!path.length){target=null;path=null}}else{dx=tx/d;dy=ty/d}}}
 if(dx&&dy&&!target){dx*=.707;dy*=.707}
 P.moving=!!(dx||dy);
 if(P.moving){var ox=P.x,oy=P.y;move(dx*sp,dy*sp);faceTo(dx,dy);P.t++;if(target&&Math.abs(P.x-ox)+Math.abs(P.y-oy)<.2){target=null;path=null}}
 after()}
function after(){if(!fall&&inPond()){dive();return}if(!eat&&checkEat())return;
 var pr={x:P.x-P.w/2,y:P.y-P.h/2,w:P.w,h:P.h},near=null;
 if(!open&&hit(pr,GZ)){if(gArm){gArm=false;greeted=true;show(GATE);return}}else if(!open)gArm=true;
 PLACES.forEach(function(b){if(hit(pr,{x:b.tx,y:b.ty,w:b.tw,h:b.th}))near=b});
 if(near){hint.style.display='block';hint.textContent=near.name;if(armed&&!open){armed=false;show(near)}}
 else{armed=true;hint.style.display='none'}}
var OPENCLS=(window.RPG_POPUP&&window.RPG_POPUP.open)||'inv-popup-open';
var CFG={targets:{gerbang:'#popup-greeting',profil:'#popup-pengantin',acara:'#popup-acara',galeri:'#popup-galeri',rsvp:'#popup-rsvp',hadiah:'#popup-amplop'}},extOpen=false;
var trig=document.createElement('span');trig.className=(window.RPG_POPUP&&window.RPG_POPUP.trigger)||'inv-hotspot';trig.style.display='none';trig.setAttribute('aria-hidden','true');wrapEl.appendChild(trig);
function openExternal(b){var sel=(window.RPG_TARGETS&&window.RPG_TARGETS[b.id])||CFG.targets[b.id],el=null;if(!sel)return false;
 try{el=document.querySelector(sel)}catch(e){}
 if(!el)return false;trig.setAttribute('data-target',sel);trig.click();
 extOpen=document.body.classList.contains(OPENCLS);return extOpen}
new MutationObserver(function(){if(extOpen&&!document.body.classList.contains(OPENCLS)){extOpen=false;keys={};open=!picked}}).observe(document.body,{attributes:true,attributeFilter:['class']});
function show(b){
 open=true;target=null;keys={};if(b.id!=='gerbang'){visited[b.id]=1;saveV()}box.className='rpg-box';
 var n=Object.keys(visited).length;
 document.getElementById('rpgprog').textContent=n+'/5';
 if(openExternal(b)){modal.classList.remove('on');return}
 box.innerHTML=b.html+'<div class="rpg-row"><button class="rpg-btn rpg-alt" id="rpgcl">Tutup</button></div>'+(n===5?'<p><b>Semua tempat sudah dikunjungi. Sampai jumpa di hari bahagia kami!</b></p>':'');
 modal.classList.add('on');document.getElementById('rpgcl').onclick=close;
 var f=document.getElementById('rpgrf');
 if(f)f.onsubmit=function(e){e.preventDefault();f.style.display='none';document.getElementById('rpgrok').style.display='block'};
 setTimeout(function(){var el=box.querySelector('input,button');el&&el.focus()},30)}
function close(){box.className='rpg-box';modal.classList.remove('on');open=!picked}
modal.addEventListener('click',function(e){if(e.target===modal)close()});
document.getElementById('rpgskip').onclick=function(){
 open=true;keys={};box.className='rpg-box rpg-menu';
 box.innerHTML='<h2>Langsung ke bagian</h2>'+[GATE].concat(PLACES).map(function(b,i){return '<button class="rpg-btn rpg-alt" data-i="'+i+'">'+b.name+'</button>'}).join('')+'<div class="rpg-row"><button class="rpg-btn" id="rpgcl">Kembali bermain</button></div>';
 modal.classList.add('on');document.getElementById('rpgcl').onclick=close;
 box.querySelectorAll('[data-i]').forEach(function(el){el.onclick=function(){show([GATE].concat(PLACES)[+el.dataset.i])}})};
var map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',A:'left',D:'right',W:'up',S:'down'};
addEventListener('keydown',function(e){if(open){if(e.key==='Escape'&&picked&&modal.classList.contains('on'))close();return}if(!inView||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;var kk=map[e.key];if(kk){keys[kk]=1;hideTip();e.preventDefault()}});
addEventListener('keyup',function(e){var kk=map[e.key];if(kk)keys[kk]=0});
document.querySelectorAll('#rpgpad button').forEach(function(b){var kk=b.dataset.k;
 b.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();keys[kk]=1});
 ['pointerup','pointerleave','pointercancel'].forEach(function(ev){b.addEventListener(ev,function(){keys[kk]=0})})});
var ptr=false,lx=-99,ly=-99;
function ptrPos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*VW/r.width-OX,y:(e.clientY-r.top)*VH/r.height-OY}}
cv.addEventListener('pointerdown',function(e){if(open)return;ptr=true;var p=ptrPos(e);lx=p.x;ly=p.y;setTarget(p.x,p.y);hideTip()});
cv.addEventListener('pointermove',function(e){if(!ptr||open)return;var p=ptrPos(e);if(Math.hypot(p.x-lx,p.y-ly)>7){lx=p.x;ly=p.y;setTarget(p.x,p.y)}});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){cv.addEventListener(ev,function(){ptr=false})});
// ===== render
var night=0,nightOn=false,ffl=[];for(var fi=0;fi<14;fi++)ffl.push({x:rnd()*W,y:60+rnd()*(H-120),ph:rnd()*6});
var nbtn=document.getElementById('rpgnite');nbtn.onclick=function(){nightOn=!nightOn;nbtn.textContent=nightOn?'☀️':'🌙';nbtn.setAttribute('aria-pressed',nightOn);nbtn.setAttribute('aria-label',nightOn?'Mode siang':'Mode malam')};
var petals=[];for(var pi=0;pi<16;pi++)petals.push({x:rnd()*W,y:rnd()*H,v:.25+rnd()*.35,ph:rnd()*6});
var LAMPS=[[134,292],[226,292],[134,380],[226,380],[134,560],[226,560]];
function eatFx(){var bite=(Math.sin(T*.28)+1)/2,yb=-17-bite*8,i,shx=gender==='m'?8.5:(gender==='h'?6.5:6.2),SL=gender==='m'?'#26385a':(gender==='h'?'#98aec6':'#d0899f'),FA=gender==='f'?'#f2c9a5':SL,hy=yb+1.8,elb=shx+2.8;
 g.save();g.translate(P.x,P.y+6);g.scale(.88*(1+fat*.1),.88*(1-fat*.012));g.lineCap='round';
 [-1,1].forEach(function(s){g.strokeStyle=SL;g.lineWidth=3.6;g.beginPath();g.moveTo(s*shx,-25);g.lineTo(s*elb,-18);g.stroke();g.strokeStyle=FA;g.lineWidth=3.2;g.beginPath();g.moveTo(s*elb,-18);g.lineTo(s*5.2,hy);g.stroke()});
 g.fillStyle='#fffaf0';g.beginPath();g.arc(0,yb,5.2,0,Math.PI);g.fill();g.strokeStyle='#5b86b8';g.lineWidth=.9;g.beginPath();g.arc(0,yb,5.2,.15,Math.PI-.15);g.stroke();
 E(g,'#fffaf0',0,yb,5.2,1.6);E(g,'#e07a3a',0,yb+.2,4.3,1.1);for(i=0;i<4;i++)O(g,i%2?'#f4c542':'#4a9a55',-2.4+i*1.6,yb-.2+(i%2)*.5,.6);
 O(g,'#f2c9a5',-5.4,hy,1.9);O(g,'#f2c9a5',5.4,hy,1.9);
 g.strokeStyle='rgba(255,255,255,'+(.55-bite*.3)+')';g.lineWidth=.9;for(i=0;i<2;i++){g.beginPath();g.moveTo(-1.5+i*3,yb-2);g.quadraticCurveTo(-3+i*3,yb-5,-1.5+i*3,yb-8);g.stroke()}
 if(bite<.45)E(g,'#7a2f3f',0,-30.3,1.3,.5+(.45-bite)*2.2);
 g.restore();
 var f=eat%40;g.font='700 12px Gaegu,cursive';g.textAlign='center';g.fillStyle='rgba(255,255,255,'+(1-f/40)+')';g.fillText('nyam',P.x+10+Math.sin(T*.2)*2,P.y-34-f*.4)}
function splash(){var tt=75-fall,i;
 if(tt<18){g.save();g.beginPath();g.rect(fx-24,fy-90,48,90);g.clip();g.translate(fx,fy+2+tt*1.6);g.scale(.88*(1+fat*.1),.88*(1-fat*.012));char(g,gender,P.dir,P.t,false);g.restore()}
 for(i=0;i<3;i++){var r=(tt-i*9)*.9;if(r>0&&r<46){g.strokeStyle='rgba(255,255,255,'+(1-r/46)*.8+')';g.lineWidth=1.5;g.beginPath();g.ellipse(fx,fy,r,r*.42,0,0,6.2832);g.stroke()}}
 if(tt<32)for(i=0;i<9;i++){var a=i*.7;O(g,'rgba(210,240,255,.95)',fx+Math.cos(a)*tt*.9,fy-(tt*2.4-tt*tt*.08)*(.5+((i*37)%5)/10),1.6)}
 if(tt<60){g.font='700 18px Gaegu,cursive';g.textAlign='center';g.strokeStyle='rgba(30,70,100,.8)';g.lineWidth=3;g.strokeText('Byuur!',fx,fy-34-tt*.3);g.fillStyle='#fff';g.fillText('Byuur!',fx,fy-34-tt*.3)}}
function draw(){
 if(dirty){dirty=false;cv.width=Math.round(VW*S);cv.height=Math.round(VH*S);bc.width=cv.width;bc.height=cv.height;sc=cv.width/VW;buildStatic();buildVig()}
 T++;g.setTransform(sc,0,0,sc,0,0);g.drawImage(bc,0,0,VW,VH);g.translate(OX,OY);var i;
 for(i=0;i<5;i++){var sx=40+((i*23+T*.12)%66),sy=336+Math.sin(T/30+i)*10;E(g,'rgba(255,255,255,'+(.25+.2*Math.sin(T/15+i))+')',sx,sy,5,1.2)}
 for(i=0;i<6;i++){var an=T/25+i*1.05;O(g,'rgba(255,255,255,.8)',180+Math.cos(an)*14,324+Math.sin(an)*8,1)}
 LAMPS.forEach(function(l,j){RG(g,l[0],l[1]-28,16+Math.sin(T/20+j)*2,'255,226,140',.5);O(g,'#fff6c8',l[0],l[1]-28,2.4)});
 [150,210].forEach(function(lx,j){RG(g,lx,72,10+Math.sin(T/17+j)*1.5,'255,226,140',.55)});
 PLACES.forEach(function(b){
  if(visited[b.id]){O(g,'#3f9a4c',b.x+b.w-2,b.y+4,8);g.fillStyle='#fff';g.font='700 10px sans-serif';g.textAlign='center';g.fillText('✓',b.x+b.w-2,b.y+8)}
  else if(picked){var p=.5+.5*Math.sin(T/12);E(g,'rgba(255,214,120,'+(.3+.25*p)+')',b.tx+22,b.ty+11,24+p*3,10);Pg(g,'#e0a030',[b.tx+17,b.ty-2+p*3,b.tx+27,b.ty-2+p*3,b.tx+22,b.ty+5+p*3])}});
 for(i=0;i<3;i++){var bx=70+i*110+Math.sin(T/50+i)*34,by=230+i*120+Math.cos(T/40+i*2)*20,fl=Math.abs(Math.sin(T/4+i))*3+.5;E(g,i%2?'#f6a24a':'#8ec5ff',bx-fl,by,fl+.5,2.2);E(g,i%2?'#f6a24a':'#8ec5ff',bx+fl,by,fl+.5,2.2)}
 if(picked&&!greeted){var ga=Math.sin(T/10)*3;Pg(g,'#e0a030',[172,580+ga,188,580+ga,180,567+ga])}
 holdBowl=eat>0;
 if(picked&&fall<=0){g.save();g.translate(P.x,P.y+6);SH(g,0,0,11+fat*1.6,4,.35);g.scale(.88*(1+fat*.1),.88*(1-fat*.012));char(g,gender,P.dir,P.t,P.moving);g.restore()}
 if(picked&&fall>0)splash();
 if(picked&&eat>0)eatFx();
 petals.forEach(function(q){q.y+=q.v;q.x+=Math.sin(T/40+q.ph)*.35;if(q.y>VH-OY+6){q.y=-OY-6;q.x=-OX+rnd()*VW}
  g.save();g.translate(q.x,q.y);g.rotate(T/30+q.ph);E(g,'rgba(248,176,196,.9)',0,0,3,1.5);g.restore()});
 night+=(nightOn?1:-1)*.03;night=Math.max(0,Math.min(1,night));
 if(night>.01){var a=night,q;
  g.save();
  g.globalCompositeOperation='multiply';g.fillStyle='rgb('+((255-a*150)|0)+','+((255-a*130)|0)+','+((255-a*70)|0)+')';g.fillRect(-OX,-OY,VW,VH);
  g.globalCompositeOperation='lighter';
  LAMPS.forEach(function(l,j){RG(g,l[0],l[1]-28,46+Math.sin(T/20+j)*3,'255,205,120',.55*a)});
  PLACES.forEach(function(b){RG(g,b.x+b.w/2,b.y+b.h-8,36,'255,200,120',.4*a)});
  [150,210].forEach(function(lx){RG(g,lx,72,26,'255,215,140',.55*a)});
  [156,204].forEach(function(lx){RG(g,lx,546,34,'255,215,140',.6*a)});
  RG(g,180,324,42,'120,200,255',.35*a);RG(g,290,350,52,'255,150,190',.3*a);RG(g,299,285,40,'255,170,90',.35*a);
  if(picked&&fall<=0)RG(g,P.x,P.y-8,58,'255,225,160',.45*a);
  ffl.forEach(function(f,j){var fx2=f.x+Math.sin(T/37+f.ph)*14,fy2=f.y+Math.cos(T/29+f.ph*1.3)*10,al=.5+.5*Math.sin(T/11+f.ph*3);RG(g,fx2,fy2,9,'200,255,120',.8*a*al);O(g,'rgba(255,255,200,'+(.9*a*al)+')',fx2,fy2,1.3)});
  g.restore()}
 g.globalAlpha=1-night*.7;g.drawImage(vc,-OX,-OY,VW,VH);g.globalAlpha=1}
var WCFG=window.RPG_WISHES||{},WISH={list:[],idx:0,seen:{}},DEMOW=!!(window.RPG_WISHES&&window.RPG_WISHES.demo);
var NAME_KEYS=['guest_name','name','guestName','nama','display_name'],MSG_KEYS=['message','ucapan','wish','comment','pesan','msg'];
function addWish(n,m){n=String(n||'').replace(/\s+/g,' ').trim();m=String(m||'').replace(/\s+/g,' ').trim();if(!m)return;var key=n+'|'+m;if(WISH.seen[key])return;WISH.seen[key]=1;WISH.list.push({n:n||'Tamu',m:m})}
function pickKey(o,keys){for(var i=0;i<keys.length;i++){var v=o[keys[i]];if(v!=null&&v!=='')return v}return ''}
function scanWishes(){
 var feeds=document.querySelectorAll(WCFG.feed||'.rsvpkit-response-feed');
 feeds.forEach(function(f){var j=f.getAttribute('data-initial-feed');if(j){try{var d=JSON.parse(j);(d.responses||[]).forEach(function(r){addWish(pickKey(r,NAME_KEYS),pickKey(r,MSG_KEYS))})}catch(e){}}});
 try{document.querySelectorAll(WCFG.item||'.rsvpkit-feed-item').forEach(function(it){var n=it.querySelector(WCFG.name||'.rsvpkit-feed-name'),m=it.querySelector(WCFG.msg||'.rsvpkit-feed-message');addWish(n&&n.textContent,m&&m.textContent)})}catch(e){}
 if(DEMOW&&!feeds.length&&!WISH.list.length)[['Ayu','Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah!'],['Budi','Barakallahu lakuma, bahagia selalu ya!'],['Citra',''],['Dimas K.','Happy wedding! Sampai jumpa di hari H'],['Eka',''],['Fajar','Doa terbaik untuk kalian berdua']].forEach(function(x){addWish(x[0],x[1])})}
scanWishes();setTimeout(scanWishes,1500);setTimeout(scanWishes,4500);setInterval(scanWishes,20000);
var wEl=document.getElementById('rpgwish'),wT=0,wCol=['#e07a8d','#7aa7d9','#6fb57a','#b58fd9','#e9974a'];
function wClip(s,n){return s.length>n?s.slice(0,n-1)+'…':s}
function wHide(){wEl.classList.remove('on')}
function wLoop(){clearTimeout(wT);
 if(!picked||open||!WISH.list.length){wHide();wT=setTimeout(wLoop,1500);return}
 var w=WISH.list[WISH.idx%WISH.list.length];WISH.idx++;
 var av=wEl.querySelector('.wav'),nm=wEl.querySelector('b'),tx=wEl.querySelector('span');
 var nn=wClip(w.n,18);av.textContent=nn.charAt(0).toUpperCase();av.style.background=wCol[(nn.charCodeAt(0)||0)%wCol.length];nm.textContent=nn;tx.textContent=wClip(w.m,90);
 wEl.classList.add('on');
 wT=setTimeout(function(){wHide();wT=setTimeout(wLoop,WISH.list.length>2?900:6000)},5200)}
wLoop();
var AUD=window.RPG_AUDIO||{},abtn=document.getElementById('rpgaud'),aEl=null;
function syncAudio(){var pl=!!aEl&&!aEl.paused&&!aEl.ended;abtn.textContent=pl?'⏸':'▶';abtn.setAttribute('aria-label',pl?'Jeda musik':'Putar musik');abtn.setAttribute('aria-pressed',pl)}
function findAudio(){if(aEl)return aEl;aEl=document.querySelector(AUD.audio||'audio.wdp-audio-player, audio#song');if(aEl){['play','pause','ended'].forEach(function(ev){aEl.addEventListener(ev,syncAudio)});abtn.style.display='';syncAudio()}return aEl}
abtn.onclick=function(){var a=findAudio();if(!a)return;var w=document.querySelector(AUD.button||'.wdp-audio-wrapper .elementor-icon')||a.closest('.wdp-audio-wrapper'),was=a.paused;
 if(w)w.click();
 setTimeout(function(){if(a.paused===was){if(was){var pr=a.play();if(pr&&pr.catch)pr.catch(function(){})}else a.pause()}syncAudio()},150)};
abtn.style.display='none';findAudio();var aT=setInterval(function(){if(findAudio())clearInterval(aT)},800);setTimeout(function(){clearInterval(aT)},30000);
function loop(){if(inView){if(!open)update();draw()}requestAnimationFrame(loop)}
loop();
})();
