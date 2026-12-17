import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Sekar and the old Special 03 names map to the Sekar renderer',()=>{
 for (const name of ['Sekar','Special 03','Special 03 (Premium)','Elegant Gold']) assert.equal(preview.folderFor(name),'invitation-sekar');
 const order={template:'Sekar',pria:'Arya',wanita:'Kinanti',akadTgl:'2027-06-12',akadJam:'08:00 WIB',akadLokasi:'Yogyakarta'};
 assert.equal(admin.checklist(order).complete,true,'foto tidak wajib');
});

test('Sekar owns its rendering in the admin preview',()=>{
 const runtime=read('../assets/js/admin-preview-runtime.js');
 assert.equal(runtime.match(/'invitation-sekar'/g)?.length,2);
});

test('demo data stays fictional: no order id, photos only in the photo version',()=>{
 const plain=JSON.parse(read('./data.json'));
 const photos=JSON.parse(read('./data-photos.json'));
 for (const data of [plain,photos]) {
  assert.equal('id' in data,false,'id membuat RSVP demo masuk ke tabel ucapan');
  for (const account of data.giftAcc) assert.match(account.bank,/Contoh/);
 }
 for (const key of ['cover','priaPhoto','wanitaPhoto']) {
  assert.equal(plain[key] ?? '','');
  assert.match(photos[key],/^assets\/demo\//);
 }
 assert.ok(photos.gallery.length>0);
});

test('markup has no inline handlers and generated images survive the preview sanitizer',()=>{
 const html=read('./index.html'), script=read('./script.js');
 assert.doesNotMatch(html,/\son[a-z]+=/i);
 // Preview admin membuang src relatif tanpa ./ di HTML yang dibuat skrip.
 assert.doesNotMatch(script,/src="assets\//);
});

test('an unknown order id never falls back to the demo couple',()=>{
 assert.match(read('./script.js'),/return \{ record: null, how: 'missing' \}/);
});

test('Nirka Studio lives on its own page, linked from the end of the invitation',()=>{
 const page=read('./index.html'), studio=read('./studio.html');
 assert.doesNotMatch(page,/class="nirka"/);
 assert.match(page,/id="made-by" href="studio\.html"/);
 assert.match(read('./script.js'),/'studio\.html' \+ location\.search/);
 assert.match(studio,/href="\.\.\/order\.html\?design=sekar"/);
 assert.match(studio,/'index\.html' \+ location\.search/);
});
