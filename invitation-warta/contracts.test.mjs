import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const preview=require('../assets/js/admin-preview-core.js');
const admin=require('../assets/js/admin-workspace-core.js');
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('Warta and the old Special 04 / Editorial Minimal names map to the Warta renderer',()=>{
 for (const name of ['Warta','Special 04','Special 04 (Editorial Minimal)','Special 04 (No Photo)','Minimalist Modern']) assert.equal(preview.folderFor(name),'invitation-warta');
 const order={template:'Warta',pria:'Bima',wanita:'Kirana',akadTgl:'2027-06-19',akadJam:'08:00 WIB',akadLokasi:'Bandung',resepsiTgl:'2027-06-19',resepsiJam:'11:00 WIB',resepsiLokasi:'Bandung'};
 assert.equal(admin.checklist(order).complete,true,'foto tidak wajib');
});

test('Warta owns its rendering in the admin preview',()=>{
 const runtime=read('../assets/js/admin-preview-runtime.js');
 assert.equal(runtime.match(/'invitation-warta'/g)?.length,2);
});

test('the old folder only redirects to Warta and keeps the query and hash',()=>{
 const old=read('../invitation-special-04/index.html');
 assert.match(old,/location\.replace\('\.\.\/invitation-warta\/index\.html' \+ location\.search \+ location\.hash\)/);
 assert.doesNotMatch(old,/<script src=/);
});

test('demo data stays fictional and photo-free: no order id, sample banks',()=>{
 const data=JSON.parse(read('./data.json'));
 assert.equal('id' in data,false,'id membuat RSVP demo masuk ke tabel ucapan');
 for (const account of data.giftAcc) assert.match(account.bank,/Contoh/);
 for (const key of ['cover','priaPhoto','wanitaPhoto','gallery']) assert.equal(key in data,false);
});

test('copy keeps the agreed wording: no "Kami Menikah", cover says "Kabar Bahagia"',()=>{
 const html=read('./index.html');
 assert.doesNotMatch(html,/kami menikah/i);
 assert.doesNotMatch(html.replace(/<!--[\s\S]*?-->/g,''),/>[^<]*\bmenikah\b/i);
 assert.match(html,/Kabar<br>Bahagia\./);
 assert.match(html,/Satu hari, satu cerita\./);
});

test('markup has no inline handlers and keeps the ids the preview runtime knows',()=>{
 const html=read('./index.html');
 assert.doesNotMatch(html,/\son[a-z]+=/i);
 for (const id of ['quote','couple','event','love-story-section','gift','rsvp','wishes','closing','rsvp-form','gift-accounts-container','wishes-container'])
  assert.match(html,new RegExp(`id="${id}"`));
});

test('an unknown order id never falls back to the demo couple',()=>{
 assert.match(read('./script.js'),/return \{ record: null, how: 'missing' \}/);
});

test('Nirka Studio lives on its own page, linked from the colophon',()=>{
 const page=read('./index.html'), studio=read('./studio.html');
 assert.match(page,/id="made-by" href="studio\.html"/);
 assert.match(read('./script.js'),/'studio\.html' \+ location\.search/);
 assert.match(studio,/href="\.\.\/order\.html\?design=warta"/);
 assert.match(studio,/'index\.html' \+ location\.search/);
});
