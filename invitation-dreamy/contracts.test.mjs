import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadOrder,request,eventTimestamp,accountsFor} from './data-service.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('demo data is fictional: no RSVP deadline, sample banks, photos only in the photo demo',()=>{
 for (const file of ['data.json','data-photos.json']) {
  const data=JSON.parse(read('./'+file));
  assert.match(data.id,/^DEMO-DREAMY/); assert.equal('rsvpDeadline' in data,false);
  for (const account of accountsFor(data)) assert.match(account.bank,/Contoh/);
 }
 const plain=JSON.parse(read('./data.json')); assert.deepEqual([plain.gallery,plain.cover,plain.priaPhoto,plain.wanitaPhoto],[[],'','','']);
 assert.ok(JSON.parse(read('./data-photos.json')).gallery.length>0);
});

test('missing Dreamy orders never fall back to demo or unrelated local orders',async()=>{
 const original=globalThis.fetch;
 try {
  globalThis.fetch=async()=>({ok:true,json:async()=>[]});
  await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/tidak ditemukan/);
  await assert.rejects(loadOrder(new URLSearchParams('id=missing&preview=local'),{getItem:()=>JSON.stringify([{id:'other'}])}),/tidak ditemukan/);
 } finally { globalThis.fetch=original; }
});

test('failed RSVP save rejects; event timezone and empty gifts are explicit',async()=>{
 const original=globalThis.fetch;
 try { globalThis.fetch=async()=>({ok:false,status:403}); await assert.rejects(request('ucapan',{},{method:'POST',body:'{}'}),/403/); }
 finally { globalThis.fetch=original; }
 assert.equal(eventTimestamp('2027-05-15','08:00 WIB'),Date.parse('2027-05-15T01:00:00Z'));
 assert.equal(eventTimestamp('2027-05-15','08:00'),null); assert.deepEqual(accountsFor({giftAcc:'[]'}),[]);
});

test('RSVP is only sent for live orders and the invitation never depends on 3D',()=>{
 const script=read('./dreamy.mjs');
 assert.match(script,/if \(mode === 'live'\) await request\('ucapan'/);
 assert.match(script,/await import\('\.\/scene\.mjs/); assert.doesNotMatch(script,/^import .*scene\.mjs/m);
 assert.match(script,/nirka-preview-pause/); assert.doesNotMatch(script,/innerHTML = [^;]*\$\{/);
 assert.doesNotMatch(read('./index.html'),/\son[a-z]+=/);
});

test('Nirka Studio page is separate and keeps the invitation query',()=>{
 assert.match(read('./index.html'),/id="made-by" href="studio\.html"/);
 const studio=read('./studio.html'); assert.match(studio,/order\.html\?design=dreamy/); assert.match(studio,/'index\.html' \+ location\.search/);
});

test('demo offers both photo versions; live orders never load demo photos',async()=>{
 const html=read('./index.html'); assert.match(html,/id="demo-without-photos"/); assert.match(html,/id="demo-with-photos" href="index\.html\?demo=photos"/); assert.match(html,/id="demo-options"[^>]*hidden/);
 const original=globalThis.fetch, urls=[];
 try {
  globalThis.fetch=async url=>{urls.push(String(url)); return {ok:true,json:async()=>[{id:'real-order'}]};};
  assert.equal((await loadOrder(new URLSearchParams('id=real-order&demo=photos'))).mode,'live'); assert.ok(urls.every(u=>!u.includes('data-photos')));
 } finally { globalThis.fetch=original; }
});

test('Dreamy is offered on the homepage, order page and admin, and ships in the Netlify package',()=>{
 assert.match(read('../assets/js/koleksi-data.js'),/id: 'dreamy'.*demo: 'invitation-dreamy\/index\.html'/);
 assert.match(read('../admin.html'),/<option value="Dreamy">/); assert.match(read('../admin.html'),/tmplName === 'Dreamy'\) return 'invitation-dreamy'/);
 for (const file of ['../assets/js/admin-preview-core.js','../assets/js/admin-preview-runtime.js','../scripts/package-netlify-preview.py']) assert.match(read(file),/'invitation-dreamy'/);
});

test('the groom always comes first',()=>{
 const script=read('./dreamy.mjs'); assert.match(script,/\[\[data\.pria, 'Putra'/); assert.doesNotMatch(script,/data\.wanita\)\} & /);
});
