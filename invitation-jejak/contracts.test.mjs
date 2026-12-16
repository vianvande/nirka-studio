import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {loadOrder,request,eventTimestamp,accountsFor} from './data-service.mjs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Jejak maps to its own renderer and follows the Laras data contract',()=>{
 assert.equal(preview.folderFor('Jejak'),'invitation-jejak');
 const order={template:'Jejak',pria:'Raka',wanita:'Nadia',akadTgl:'2027-05-15',akadJam:'08:00 WIB',akadLokasi:'Bandung'};
 assert.equal(admin.checklist(order).complete,true);
 assert.equal(admin.checklist({...order,akadJam:'08:00'}).complete,false);
 assert.equal(admin.checklist({...order,cover:'javascript:alert(1)'}).complete,false);
});

test('Jejak is offered on the order page, the homepage and the admin',()=>{
 assert.match(read('../order.html'),/name="design" value="jejak"/);
 assert.match(read('../assets/js/order.js'),/jejak:\s*\{\s*name:\s*'Jejak',\s*template:\s*'Jejak'\s*\}/);
 assert.match(read('../index.html'),/href="order\.html\?design=jejak"/);
 assert.match(read('../admin.html'),/<option value="Jejak">/);
});

test('demo data carries no RSVP deadline and only sample gift accounts',async()=>{
 for (const file of ['data.json','data-photos.json']) {
  const data=JSON.parse(read('./'+file));
  assert.equal('rsvpDeadline' in data,false);
  for (const account of accountsFor(data)) assert.match(account.bank,/Contoh/);
 }
});

test('missing Jejak orders never fall back to demo or unrelated local orders',async()=>{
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
  globalThis.fetch=async url=>{paths.push(String(url));return {ok:true,json:async()=>String(url).startsWith('data-')?{id:'DEMO-JEJAK-PHOTOS'}:[{id:'real-order'}]};};
  const demo=await loadOrder(new URLSearchParams('demo=photos'));
  assert.equal(demo.mode,'demo'); assert.equal(paths[0],'data-photos.json');
  const live=await loadOrder(new URLSearchParams('id=real-order&demo=photos'));
  assert.equal(live.mode,'live'); assert.equal(live.data.id,'real-order');
  assert.match(paths[1],/\/pesanan\?/);
 } finally { globalThis.fetch=original; }
});
