(function(root) {
  'use strict';
  const isListHash = hash => /^#pesanan(?:\?|$)/.test(hash);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const orderRoute = (id, tab = 'ringkasan') => `#pesanan/${encodeURIComponent(id)}/${tab}`;
  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value+'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
  }
  function displayDate(value) {
    if (!value) return 'Belum diatur';
    if (!validDate(value)) return 'Tanggal perlu diperiksa';
    return new Date(value+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  }
  const DEFAULT_TIME_ZONE = 'Asia/Jakarta';
  const ACTIVE_STATUSES = Object.freeze(['Baru','Proses','Revisi']);
  // Explicit aliases follow the current getTemplateFolder() mapping. Unknown names
  // must not inherit a permissive rule from that function's fallback.
  const TEMPLATE_RULES = Object.freeze(Object.fromEntries([
    // Sekar (dulu Special 03) dan alias lamanya: foto opsional, acara kosong disembunyikan.
    ['Sekar','laras'], ['Special 03','laras'], ['Special 03 (Premium)','laras'], ['Elegant Gold','laras'],
    ['Nusantara Heritage','laras'], ['Floral Romance','laras'], ['Bold Contemporary','laras'],
    // Warta (dulu Special 04 / Editorial Minimal) dan alias lamanya: tanpa foto.
    ['Warta','editorial'], ['Special 04','editorial'], ['Special 04 (No Photo)','editorial'], ['Special 04 (Editorial Minimal)','editorial'],
    ['Minimalist Modern','editorial'], ['Special 05 (Romantic Doodle)','doodle'], ['Kala','kala'], ['Laras','laras'], ['Jejak','laras'], ['Rilisan','laras'], ['Teduh','laras'], ['Dreamy','laras']
  ]));
  const text = value => typeof value === 'string' ? value.trim() : '';
  const isActive = order => ACTIVE_STATUSES.includes(order.status);
  const isUnpaid = order => ['Belum','DP'].includes(order.bayar);
  function businessToday(now = new Date(), timeZone = DEFAULT_TIME_ZONE) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p => [p.type,p.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  }
  function deadlineInfo(order, today = businessToday()) {
    if (!order.deadline) return {kind:'missing',days:null};
    if (!validDate(order.deadline) || !validDate(today)) return {kind:'invalid',days:null};
    const days = Math.round((Date.parse(order.deadline+'T00:00:00Z') - Date.parse(today+'T00:00:00Z')) / 86400000);
    return {kind:days < 0 ? 'overdue' : days <= 3 ? 'soon' : 'future',days};
  }
  function validWebURL(value) {
    try { return ['http:','https:'].includes(new URL(text(value)).protocol); } catch { return false; }
  }
  function validImage(value,allowRelative = false) {
    const input = text(value);
    return validWebURL(input) || /^data:image\/(png|jpe?g|webp|avif|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(input)
      || (allowRelative && !input.includes(':') && !input.startsWith('//') && /^(?:\.{0,2}\/)?[\w./% -]+\.(?:png|jpe?g|webp|avif|gif)(?:\?[^\s]*)?$/i.test(input));
  }
  function validTime(value, requireZone = false) {
    const input = text(value);
    const match = input.match(/^(?:pukul\s+)?(\d{1,2})[.:](\d{2})(?=$|\s|[â€“â€”-])/i);
    if (!match || +match[1] > 23 || +match[2] > 59) return false;
    return !requireZone || /\b(?:WIB|WITA|WIT)\b/i.test(input);
  }
  function checklist(order) {
    const name = text(order.template);
    const rule = Object.hasOwn(TEMPLATE_RULES,name) ? TEMPLATE_RULES[name] : null;
    if (!rule) return {known:false,items:[],missing:[],done:0,total:0,complete:false};
    const items = [];
    function add(field,label,valid,hint,required = true,target = `ed-${field}`) {
      items.push({field,label,valid,required,target,hint:valid ? '' : hint});
    }
    add('pria','Nama pasangan pria',!!text(order.pria),'Isi nama pasangan pria.');
    add('wanita','Nama pasangan wanita',!!text(order.wanita),'Isi nama pasangan wanita.');
    const eventKeys = ['akad','resepsi'];
    // Doodle hides completely empty events; the other renderers retain both cards.
    let events = ['doodle','kala','laras'].includes(rule) ? eventKeys.filter(key => ['Tgl','Jam','Lokasi','Link'].some(suffix => !!text(order[key+suffix]))) : eventKeys;
    if (!events.length) events = ['akad']; // Minimum one event; guide to the first event form.
    for (const key of events) {
      const label = key === 'akad' ? 'Akad' : 'Resepsi';
      add(key+'Tgl',`Tanggal ${label.toLowerCase()}`,validDate(order[key+'Tgl']),'Isi tanggal acara yang valid.',true,`ed-${key}-tgl`);
      add(key+'Jam',`Waktu ${label.toLowerCase()}`,validTime(order[key+'Jam'],['doodle','kala','laras'].includes(rule)),['doodle','kala','laras'].includes(rule) ? 'Contoh: 09:00 WIB, 10:00 WITA, atau 11:00 WIT.' : 'Contoh: 09:00 WIB atau 09.00 - selesai.',true,`ed-${key}-jam`);
      add(key+'Lokasi',`Lokasi ${label.toLowerCase()}`,!!text(order[key+'Lokasi']),'Isi nama lokasi acara.',true,`ed-${key}-lokasi`);
    }
    if (['photo','kala'].includes(rule)) {
      for (const [field,label,target] of [['cover','Foto utama','ed-preview-cover'],['priaPhoto','Foto pasangan pria','ed-preview-pria'],['wanitaPhoto','Foto pasangan wanita','ed-preview-wanita']]) {
        add(field,label,validImage(order[field],rule === 'photo'),'Unggah foto milik pasangan ini atau gunakan URL gambar yang valid.',true,target);
      }
    }
    if (['doodle','laras'].includes(rule)) {
      for (const [field,label,target] of [['cover','Foto utama','ed-preview-cover'],['priaPhoto','Foto pasangan pria','ed-preview-pria'],['wanitaPhoto','Foto pasangan wanita','ed-preview-wanita']]) {
        if (text(order[field])) add(field,label,validImage(order[field]),'Gunakan URL gambar lengkap atau unggah foto pasangan.',false,target);
      }
    }
    // Optional map/music links do not affect the required-field denominator,
    // but a provided invalid link still needs correction before sharing.
    for (const key of eventKeys) {
      if (text(order[key+'Link'])) add(key+'Link',`Link peta ${key}`,validWebURL(order[key+'Link']),'Gunakan URL lengkap dengan https:// atau http://.',false,`ed-${key}-link`);
    }
    if (text(order.music)) add('music','Link musik',validWebURL(order.music) || /^data:audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|x-m4a|aac|webm);base64,[A-Za-z0-9+/=\s]+$/i.test(text(order.music)),'Gunakan URL audio yang valid.',false,'ed-music');
    const required = items.filter(item => item.required);
    const missing = items.filter(item => !item.valid);
    return {known:true,items,missing,done:required.filter(item => item.valid).length,total:required.length,complete:missing.length === 0};
  }
  function attention(order, today = businessToday()) {
    const active = isActive(order), due = deadlineInfo(order,today), data = checklist(order);
    const reasons = [];
    if (active && due.kind === 'overdue') reasons.push({rank:0,label:`Terlambat ${Math.abs(due.days)} hari`,kind:'danger'});
    if (active && due.kind === 'soon') reasons.push({rank:1,label:due.days === 0 ? 'Deadline hari ini' : `Deadline ${due.days} hari lagi`,kind:'warning'});
    if (active && data.known && !data.complete) reasons.push({rank:2,label:`${data.missing.length} data perlu dilengkapi/diperiksa`,kind:'warning'});
    if (isUnpaid(order)) reasons.push({rank:3,label:order.bayar === 'DP' ? 'Menunggu pelunasan' : 'Belum bayar',kind:'muted'});
    if (active && ['missing','invalid'].includes(due.kind)) reasons.push({rank:4,label:due.kind === 'missing' ? 'Deadline belum diatur' : 'Deadline perlu diperiksa',kind:'muted'});
    return {order,reasons,rank:reasons[0]?.rank ?? 99,due,data};
  }
  function dashboard(orders, today = businessToday()) {
    const evaluated = orders.map(order => attention(order,today));
    const priorities = evaluated.filter(row => row.reasons.length).sort((a,b) => a.rank-b.rank
      || (a.rank <= 1 ? a.due.days-b.due.days : 0)
      || String(a.order.tglpesan || '').localeCompare(String(b.order.tglpesan || ''))
      || String(a.order.id).localeCompare(String(b.order.id)));
    return {today,priorities,active:orders.filter(isActive).length,
      soon:evaluated.filter(row => isActive(row.order) && row.due.kind === 'soon').length,
      overdue:evaluated.filter(row => isActive(row.order) && row.due.kind === 'overdue').length,
      incomplete:evaluated.filter(row => isActive(row.order) && row.data.known && !row.data.complete).length,
      unknown:evaluated.filter(row => isActive(row.order) && !row.data.known).length,
      unpaid:orders.filter(isUnpaid).length};
  }
  function filterOrders(orders, {query = '',status = 'semua',payment = 'semua',sort = 'terbaru',due = 'semua',completeness = 'semua',today = businessToday()} = {}) {
    const q = query.trim().toLocaleLowerCase('id');
    const result = orders.filter(p => [p.pria,p.wanita,p.id,p.template].join(' ').toLocaleLowerCase('id').includes(q)
      && (status === 'semua' || (status === 'aktif' ? isActive(p) : p.status === status))
      && (payment === 'semua' || (payment === 'belum-lunas' ? isUnpaid(p) : p.bayar === payment))
      && (due === 'semua' || (isActive(p) && deadlineInfo(p,today).kind === due))
      && (completeness === 'semua' || (() => {
        const data = checklist(p);
        return completeness === 'unknown' ? !data.known : data.known && (completeness === 'lengkap' ? data.complete : !data.complete);
      })()));
    const deadline = p => validDate(p.deadline) ? p.deadline : '9999';
    return result.sort((a,b) => sort === 'deadline'
      ? deadline(a).localeCompare(deadline(b)) || String(a.id).localeCompare(String(b.id))
      : String(b.tglpesan || '').localeCompare(String(a.tglpesan || '')) || String(a.id).localeCompare(String(b.id)));
  }
  function editorAccounts(order) {
    const parse = value => {
      try {
        const parsed = typeof value === 'string' ? JSON.parse(value) : value;
        return (Array.isArray(parsed) ? parsed : parsed && typeof parsed === 'object' ? [parsed] : []).filter(item => item && typeof item === 'object');
      } catch { return []; }
    };
    const accounts = parse(order.giftAcc), old = parse(order.rekening);
    if (accounts.length || old.length) return JSON.parse(JSON.stringify(accounts.length ? accounts : old));
    const number = [order.giftAcc,order.rekening].find(value => typeof value === 'string' && value.trim() && !/^[\[{]/.test(value.trim())) || '';
    return number || order.giftBank || order.giftName ? [{bank:order.giftBank || '',acc:number,name:order.giftName || '',logo:order.giftLogo || ''}] : [];
  }
  const api = Object.freeze({editorAccounts,isListHash,escapeHTML,orderRoute,validDate,displayDate,filterOrders,DEFAULT_TIME_ZONE,TEMPLATE_RULES,isActive,isUnpaid,businessToday,deadlineInfo,validTime,validWebURL,validImage,checklist,attention,dashboard});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NirkaAdminCore = api;
})(globalThis);
