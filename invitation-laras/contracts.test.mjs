import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {loadOrder,request,eventTimestamp,accountsFor} from './data-service.mjs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
test('Laras maps to its own renderer and allows a complete order without photos',()=>{
 assert.equal(preview.folderFor('Laras'),'invitation-laras');
 const order={template:'Laras',pria:'Bagas',wanita:'Sekar',akadTgl:'2026-12-20',akadJam:'08:00 WIB',akadLokasi:'Bandung'};
 assert.equal(admin.checklist(order).complete,true);
 assert.equal(admin.checklist({...order,akadJam:'08:00'}).complete,false);
 assert.equal(admin.checklist({...order,cover:'javascript:alert(1)'}).complete,false);
});
test('missing Laras orders never fall back to demo or unrelated local orders',async()=>{
 const original=globalThis.fetch;
 try {
 globalThis.fetch=async()=>({ok:true,json:async()=>[]});
 await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/tidak ditemukan/);
 globalThis.fetch=async()=>{throw Error('offline')};
 await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/offline/);
 await assert.rejects(loadOrder(new URLSearchParams('id=missing&preview=local'),{getItem:()=>JSON.stringify([{id:'other'}])}),/tidak ditemukan/);
 }finally{globalThis.fetch=original}
});
test('failed RSVP save rejects; event timezone and empty gifts are explicit',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async()=>({ok:false,status:403});await assert.rejects(request('ucapan',{}, {method:'POST',body:'{}'}),/403/)}finally{globalThis.fetch=original}
 assert.equal(eventTimestamp('2026-12-20','08:00 WIB'),Date.parse('2026-12-20T01:00:00Z'));
 assert.equal(eventTimestamp('2026-12-20','08:00'),null);
 assert.deepEqual(accountsFor({giftAcc:'[]'}),[]);
});
test('photo demo only applies without an order ID',async()=>{
 const original=globalThis.fetch,paths=[];
 try{
  globalThis.fetch=async url=>{paths.push(String(url));return {ok:true,json:async()=>String(url).startsWith('data-')?{id:'DEMO-LARAS-PHOTOS'}:[{id:'real-order'}]};};
  const demo=await loadOrder(new URLSearchParams('demo=photos'));
  assert.equal(demo.mode,'demo');assert.equal(paths[0],'data-photos.json');
  const live=await loadOrder(new URLSearchParams('id=real-order&demo=photos'));
  assert.equal(live.mode,'live');assert.equal(live.data.id,'real-order');
  assert.match(paths[1],/\/pesanan\?/);
 }finally{globalThis.fetch=original}
});
