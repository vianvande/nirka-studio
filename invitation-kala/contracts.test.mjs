import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {loadOrder,request,eventTimestamp,accountsFor} from './data-service.mjs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
test('Kala routes to its renderer and requires photos plus an explicit event timezone',()=>{
 assert.equal(preview.folderFor('Kala'),'invitation-kala');
 const order={template:'Kala',pria:'Raka',wanita:'Alya',akadTgl:'2026-12-20',akadJam:'08:00 WIB',akadLokasi:'Bandung',cover:'https://example.com/a.jpg',priaPhoto:'https://example.com/b.jpg',wanitaPhoto:'https://example.com/c.jpg'};
 assert.equal(admin.checklist(order).complete,true);
 assert.equal(admin.checklist({...order,cover:''}).complete,false);
 assert.equal(admin.checklist({...order,akadJam:'08:00'}).complete,false);
 assert.equal(admin.checklist({...order,cover:'assets/demo.jpg'}).complete,false);
});
test('missing IDs and cloud errors never fall back to sample or another order',async()=>{
 const original=globalThis.fetch;
 try {
 globalThis.fetch=async()=>({ok:true,json:async()=>[]});
 await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/tidak ditemukan/);
 globalThis.fetch=async()=>{throw Error('offline')};
 await assert.rejects(loadOrder(new URLSearchParams('id=missing')),/offline/);
 const local={getItem:()=>JSON.stringify([{id:'other'}])};
 await assert.rejects(loadOrder(new URLSearchParams('id=missing&preview=local'),local),/tidak ditemukan/);
 }finally{globalThis.fetch=original}
});
test('failed RSVP writes reject instead of reporting a successful save',async()=>{
 const original=globalThis.fetch;try{globalThis.fetch=async()=>({ok:false,status:403});await assert.rejects(request('ucapan',{}, {method:'POST',body:'{}'}),/403/)}finally{globalThis.fetch=original}
});
test('calendar/countdown resolve the same absolute moment and empty accounts stay empty',()=>{
 assert.equal(eventTimestamp('2026-12-20','08:00 WIB'),Date.parse('2026-12-20T01:00:00Z'));
 assert.equal(eventTimestamp('2026-12-20','09:00 WITA'),eventTimestamp('2026-12-20','08:00 WIB'));
 assert.equal(eventTimestamp('2026-12-20','08:00'),null);
 assert.deepEqual(accountsFor({giftAcc:'[]'}),[]);
});
