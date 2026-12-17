import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {loadOrder,request,eventTimestamp,accountsFor} from './data-service.mjs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Teduh maps to its own renderer and follows the Laras data contract',()=>{
 assert.equal(preview.folderFor('Teduh'),'invitation-teduh');
 const order={template:'Teduh',pria:'Raka',wanita:'Nadia',akadTgl:'2027-05-15',akadJam:'08:00 WIB',akadLokasi:'Bandung'};
 assert.equal(admin.checklist(order).complete,true);
 assert.equal(admin.checklist({...order,akadJam:'08:00'}).complete,false);
 assert.equal(admin.checklist({...order,cover:'javascript:alert(1)'}).complete,false);
});

test('Teduh is offered on the order page, the homepage and the admin',()=>{
 assert.match(read('../order.html'),/name="design" value="teduh"/);
 assert.match(read('../assets/js/order.js'),/teduh:\s*\{\s*name:\s*'Teduh',\s*template:\s*'Teduh'\s*\}/);
 assert.match(read('../index.html'),/href="order\.html\?design=teduh"/);
 assert.match(read('../admin.html'),/<option value="Teduh">/);
});

test('demo data carries no RSVP deadline and only sample gift accounts',async()=>{
 for (const file of ['data.json','data-photos.json']) {
  const data=JSON.parse(read('./'+file));
  assert.equal('rsvpDeadline' in data,false);
  for (const account of accountsFor(data)) assert.match(account.bank,/Contoh/);
 }
});

test('missing Teduh orders never fall back to demo or unrelated local orders',async()=>{
 const original=globalThis.fetch;
 try {
  globalThis.fetch=async()=>({ok:true,json:async()=>[]});
  await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/tidak ditemukan/);
  globalThis.fetch=async()=>{throw Error('offline')};
  await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/offline/);
  await assert.rejects(loadOrder(new URLSearchParams('id=missing&preview=local'),{getItem:()=>JSON.stringify([{id:'other'}])}),/tidak ditemukan/);
 } finally { globalThis.fetch=original; }
});

test('failed RSVP save rejects; event timezone and empty gifts are explicit',async()=>{
 const original=globalThis.fetch;
 try { globalThis.fetch=async()=>({ok:false,status:403}); await assert.rejects(request('ucapan',{},{method:'POST',body:'{}'}),/403/); }
 finally { globalThis.fetch=original; }
 assert.equal(eventTimestamp('2027-05-15','08:00 WIB'),Date.parse('2027-05-15T01:00:00Z'));
 assert.equal(eventTimestamp('2027-05-15','08:00'),null);
 assert.deepEqual(accountsFor({giftAcc:'[]'}),[]);
});

test('photo demo only applies without an order ID',async()=>{
 const original=globalThis.fetch,paths=[];
 try {
  globalThis.fetch=async url=>{paths.push(String(url));return {ok:true,json:async()=>String(url).startsWith('data-')?{id:'DEMO-RILISAN-PHOTOS'}:[{id:'real-order'}]};};
  const demo=await loadOrder(new URLSearchParams('demo=photos'));
  assert.equal(demo.mode,'demo'); assert.equal(paths[0],'data-photos.json');
  const live=await loadOrder(new URLSearchParams('id=real-order&demo=photos'));
  assert.equal(live.mode,'live'); assert.equal(live.data.id,'real-order');
  assert.match(paths[1],/\/pesanan\?/);
 } finally { globalThis.fetch=original; }
});

test('Teduh pauses music for the admin preview and ships in the Netlify package',()=>{
 assert.match(read('./teduh.mjs'),/nirka-preview-pause/);
 assert.match(read('../scripts/package-netlify-preview.py'),/'invitation-teduh'/);
 assert.match(read('../scripts/package-netlify-preview.py'),/'studio\.html'/);
 assert.match(read('../assets/js/admin-preview-runtime.js'),/'invitation-teduh'/);
});

test('Nirka Studio page is separate from the invitation and linked from its end',()=>{
 const page=read('./index.html');
 assert.doesNotMatch(page,/id="nirka"/);
 assert.match(page,/id="made-by" href="studio\.html"/);
 const studio=read('./studio.html');
 assert.match(studio,/href="\.\.\/order\.html\?design=teduh"/);
 assert.match(studio,/'index\.html' \+ location\.search/);
});
