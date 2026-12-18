const {test} = require('node:test');
const assert = require('node:assert/strict');
const core = require('../assets/js/admin-workspace-core.js');

test('list URL detection preserves deep links on initialization', () => {
  assert.equal(core.isListHash('#pesanan'),true);
  assert.equal(core.isListHash('#pesanan?q=Rani&status=Revisi'),true);
  for (const hash of ['#pesanan/NS-001/editor','#pesanan/NS-002/ringkasan','#pesanann','#dashboard']) assert.equal(core.isListHash(hash),false);
});
test('order IDs cannot escape the route segment', () => {
  const id = 'NS /?&#ü';
  const route = core.orderRoute(id,'tamu');
  assert.equal(route.split('/').length,3);
  assert.equal(decodeURIComponent(route.split('/')[1]),id);
});
test('combined filters match either partner without mutating source', () => {
  const rows = [{id:'1',pria:'Bima',wanita:'RANI',status:'Revisi',bayar:'DP'}, {id:'2',wanita:'Rani',status:'Proses',bayar:'DP'}, {id:'3',pria:'Rani',status:'Revisi',bayar:'Lunas'}];
  assert.deepEqual(core.filterOrders(rows,{query:' rani ',status:'Revisi',payment:'DP'}).map(p=>p.id),['1']);
  assert.deepEqual(rows.map(p=>p.id),['1','2','3']);
});
test('deadline sort puts missing and malformed dates after valid dates', () => {
  const rows = [{id:'1'},{id:'2',deadline:'2026-02-30'},{id:'3',deadline:'2026-10-18'},{id:'4',deadline:'2026-10-17'}];
  assert.deepEqual(core.filterOrders(rows,{sort:'deadline'}).map(p=>p.id),['4','3','1','2']);
});
test('legacy orders with missing dates and unknown statuses remain searchable', () => {
  const rows = [{id:'old',template:'Special 03'}, {id:'new',tglpesan:'2026-10-16'}];
  assert.deepEqual(core.filterOrders(rows).map(p=>p.id),['new','old']);
  assert.equal(core.filterOrders(rows,{query:'special 03'})[0].id,'old');
  assert.equal(core.displayDate(null),'Belum diatur');
  assert.equal(core.displayDate('2026-02-30'),'Tanggal perlu diperiksa');
  assert.equal(core.validDate('2028-02-29'),true);
});
test('order content is escaped before insertion into workspace HTML', () => {
  assert.equal(core.escapeHTML('<img src=x onerror="x"> & \'name\''),'&lt;img src=x onerror=&quot;x&quot;&gt; &amp; &#39;name&#39;');
});

const completeDoodle = {
  id:'NS-test',template:'Special 05 (Romantic Doodle)',pria:'Bima',wanita:'Rani',
  akadTgl:'2026-10-20',akadJam:'09:00 WIB',akadLokasi:'Balai kota',status:'Proses',bayar:'Lunas',deadline:'2026-10-18'
};
const today = '2026-10-16';
test('business day uses the configured timezone across midnight and month boundaries', () => {
  const now = new Date('2026-01-31T17:30:00Z');
  assert.equal(core.businessToday(now),'2026-02-01');
  assert.equal(core.businessToday(now,'UTC'),'2026-01-31');
  assert.equal(core.businessToday(new Date('2026-10-16T16:59:59Z')),'2026-10-16');
});
test('deadline includes today and the third day; separates overdue, invalid and missing', () => {
  for (const [deadline,kind,days] of [['2026-10-15','overdue',-1],['2026-10-16','soon',0],['2026-10-19','soon',3],['2026-10-20','future',4],['2026-02-30','invalid',null],[null,'missing',null]]) {
    assert.deepEqual(core.deadlineInfo({deadline},today),{kind,days});
  }
  assert.equal(core.deadlineInfo({deadline:'2027-01-02'},'2026-12-30').days,3);
});
test('doodle requires one event but does not require photos or optional stories/gifts', () => {
  const data = core.checklist(completeDoodle);
  assert.equal(data.complete,true);
  assert.equal(data.done,5); assert.equal(data.total,5);
  assert.equal(data.items.some(item => item.field === 'resepsiTgl'),false);
  const receptionOnly = {...completeDoodle,akadTgl:'',akadJam:'',akadLokasi:'',resepsiTgl:'2026-10-20',resepsiJam:'12.00 WITA',resepsiLokasi:'Gedung resepsi'};
  assert.equal(core.checklist(receptionOnly).complete,true);
  assert.equal(core.checklist({...completeDoodle,resepsiLokasi:'Gedung'}).missing.length,2);
});
test('an empty doodle event guides to date, time and location of the first event', () => {
  const data = core.checklist({template:completeDoodle.template,pria:'  ',wanita:'Rani'});
  assert.equal(data.done,1); assert.equal(data.total,5);
  assert.deepEqual(data.missing.map(item=>item.target),['ed-pria','ed-akad-tgl','ed-akad-jam','ed-akad-lokasi']);
});
test('Warta and its editorial aliases keep both events required without requiring photos', () => {
  for (const template of ['Warta','Special 04','Special 04 (Editorial Minimal)']) {
    const data = core.checklist({...completeDoodle,template});
    assert.equal(data.total,8); assert.equal(data.done,5);
    assert.deepEqual(data.missing.map(item=>item.field),['resepsiTgl','resepsiJam','resepsiLokasi']);
    assert.equal(data.items.some(item => item.field === 'cover'),false);
  }
});
test('Sekar and its legacy aliases treat photos as optional; aliases use the renderer they map to', () => {
  const laras = core.checklist({...completeDoodle,template:'Laras'});
  for (const template of ['Sekar','Special 03','Elegant Gold']) {
    const data = core.checklist({...completeDoodle,template});
    assert.equal(data.total,laras.total);
    assert.equal(data.missing.some(item => item.field === 'cover'),false);
  }
  assert.equal(core.checklist({...completeDoodle,template:'Minimalist Modern'}).total,8);
  assert.equal(core.validImage('assets/cover.jpg',true),true);
  assert.equal(core.validImage('javascript:alert(1)',true),false);
});
test('unknown or inherited object-key templates never report 100% complete', () => {
  for (const template of ['Unregistered','',null,'toString','__proto__']) {
    const data = core.checklist({...completeDoodle,template});
    assert.equal(data.known,false); assert.equal(data.total,0); assert.equal(data.complete,false);
  }
});
test('invalid optional links need review without changing required denominator', () => {
  const data = core.checklist({...completeDoodle,akadLink:'javascript:alert(1)'});
  assert.equal(data.done,5); assert.equal(data.total,5); assert.equal(data.complete,false);
  assert.equal(data.missing[0].required,false); assert.equal(data.missing[0].target,'ed-akad-link');
  assert.equal(core.checklist({...completeDoodle,akadLink:'https://maps.google.com/?q=venue'}).complete,true);
});
test('time validation follows the doodle renderer timezone requirement', () => {
  assert.equal(core.validTime('09:00 - selesai'),true);
  assert.equal(core.validTime('09:00 - selesai',true),false);
  assert.equal(core.validTime('09.00 WITA',true),true);
  assert.equal(core.validTime('Pukul 09:00 WIT',true),true);
  for (const value of ['24:00 WIB','09:60 WIB','09:000 WIB','9 WIB','09:00abc WIB']) assert.equal(core.validTime(value,true),false);
});
test('priority list deduplicates reasons and excludes completed production work', () => {
  const rows = [
    {...completeDoodle,id:'late',deadline:'2026-10-15',bayar:'Belum',pria:''},
    {...completeDoodle,id:'soon',deadline:'2026-10-19',bayar:'DP'},
    {...completeDoodle,id:'done',status:'Selesai',deadline:'2026-10-01',pria:''},
    {...completeDoodle,id:'done-unpaid',status:'Selesai',deadline:'2026-10-01',bayar:'DP'}
  ];
  const result = core.dashboard(rows,today);
  assert.equal(result.active,2); assert.equal(result.overdue,1); assert.equal(result.soon,1);
  assert.equal(result.incomplete,1); assert.equal(result.unpaid,3);
  assert.deepEqual(result.priorities.map(row=>row.order.id),['late','soon','done-unpaid']);
  assert.equal(result.priorities[0].reasons.length,3);
  assert.deepEqual(result.priorities[2].reasons.map(reason=>reason.label),['Menunggu pelunasan']);
});
test('priority ordering is deadline-first within urgency then stable by date and ID', () => {
  const rows = [
    {...completeDoodle,id:'soon3',deadline:'2026-10-19'},
    {...completeDoodle,id:'today',deadline:today},
    {...completeDoodle,id:'oldlate',deadline:'2026-10-10'},
    {...completeDoodle,id:'late',deadline:'2026-10-15'},
    {...completeDoodle,id:'missingB',deadline:'2026-11-01',pria:'',tglpesan:'2026-10-01'},
    {...completeDoodle,id:'missingA',deadline:'2026-11-01',pria:'',tglpesan:'2026-10-01'}
  ];
  assert.deepEqual(core.dashboard(rows,today).priorities.map(row=>row.order.id),['oldlate','late','today','soon3','missingA','missingB']);
});
test('dashboard card counts equal their linked filters', () => {
  const rows = [completeDoodle,{...completeDoodle,id:'incomplete',pria:''},{...completeDoodle,id:'late',deadline:'2026-10-01'},{...completeDoodle,id:'paid',status:'Selesai',bayar:'DP'},{...completeDoodle,id:'unknown',template:'Future'}];
  const data = core.dashboard(rows,today);
  assert.equal(core.filterOrders(rows,{today,status:'aktif'}).length,data.active);
  assert.equal(core.filterOrders(rows,{today,due:'soon'}).length,data.soon);
  assert.equal(core.filterOrders(rows,{today,due:'overdue'}).length,data.overdue);
  assert.equal(core.filterOrders(rows,{today,status:'aktif',completeness:'kurang'}).length,data.incomplete);
  assert.equal(core.filterOrders(rows,{today,payment:'belum-lunas'}).length,data.unpaid);
  assert.equal(core.filterOrders(rows,{today,status:'aktif',completeness:'unknown'}).length,data.unknown);
});
test('deadline, completeness, payment and search combine with AND', () => {
  const rows = [{...completeDoodle,id:'match',pria:'Bima',wanita:'',bayar:'DP'},{...completeDoodle,id:'paid',pria:'Bima',wanita:''},{...completeDoodle,id:'done',status:'Selesai',pria:'Bima',wanita:'',bayar:'DP'}];
  assert.deepEqual(core.filterOrders(rows,{today,query:'bima',due:'soon',completeness:'kurang',payment:'belum-lunas'}).map(p=>p.id),['match']);
});
test('empty data has no manufactured orders or percentages', () => {
  const data = core.dashboard([],today);
  assert.equal(data.active,0); assert.equal(data.incomplete,0); assert.equal(data.unknown,0);
  assert.deepEqual(data.priorities,[]);
});


test('editor gift accounts do not turn serialized empty arrays into a default bank', () => {
  const {editorAccounts} = require('../assets/js/admin-workspace-core.js');
  assert.deepEqual(editorAccounts({giftAcc:'[]'}),[]);
  assert.deepEqual(editorAccounts({giftAcc:'123',giftBank:'Mandiri',giftName:'Pemilik'}),[{bank:'Mandiri',acc:'123',name:'Pemilik',logo:''}]);
  const source = {giftAcc:[{bank:'BCA',acc:'456'}]}; const result = editorAccounts(source); result[0].bank = 'New'; assert.equal(source.giftAcc[0].bank,'BCA');
});
