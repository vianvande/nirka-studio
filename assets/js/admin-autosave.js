/* Durable local drafts + a conditional, serialized cloud queue. */
(() => {
  'use strict';
  const {SyncEngine,restTransport,payload,matches,revision,FIELDS} = NirkaSyncCore;
  const $ = id => document.getElementById(id);
  const clone = value => JSON.parse(JSON.stringify(value));
  const DRAFT = 'ns_draft_v1:';
  let engine, hooks, active = null, editorBase, modalBase, epoch = 0, timer, retryTimer, uploads = 0, formError = '', changedFields = new Set();
  const bases = new Map();
  const restoredKeys = new Set();
  const fieldIds = {pria:'ed-pria',wanita:'ed-wanita',akadTgl:'ed-akad-tgl',akadJam:'ed-akad-jam',akadLokasi:'ed-akad-lokasi',akadLink:'ed-akad-link',resepsiTgl:'ed-resepsi-tgl',resepsiJam:'ed-resepsi-jam',resepsiLokasi:'ed-resepsi-lokasi',resepsiLink:'ed-resepsi-link',music:'ed-music',quote:'ed-quote',quoteRef:'ed-quote-ref',priaFather:'ed-pria-father',priaMother:'ed-pria-mother',wanitaFather:'ed-wanita-father',wanitaMother:'ed-wanita-mother',priaIg:'ed-pria-ig',wanitaIg:'ed-wanita-ig',giftAddress:'ed-gift-address'};
  const labels = {pria:'Nama pria',wanita:'Nama wanita',akadTgl:'Tanggal akad',akadJam:'Waktu akad',akadLink:'Link peta akad',resepsiTgl:'Tanggal resepsi',resepsiJam:'Waktu resepsi',resepsiLink:'Link peta resepsi',music:'Musik',cover:'Foto utama',priaPhoto:'Foto pria',wanitaPhoto:'Foto wanita',giftAcc:'Rekening hadiah',stories:'Cerita',gallery:'Galeri'};
  function stateText(state) {
    return ({queued:'Tersimpan lokal. Menunggu sinkronisasi…',syncing:'Tersimpan lokal. Menyinkronkan ke cloud…',synced:'Tersimpan di cloud.',offline:'Tersimpan lokal. Offline — akan dikirim saat koneksi pulih.',conflict:'Versi cloud berbeda. Perubahan lokal tetap disimpan; tinjau sebelum melanjutkan.',setup:'Tersimpan lokal. Pemeriksaan versi server belum siap.',error:'Tersimpan lokal. Sinkronisasi gagal; perubahan tetap ada.',discarded:'Versi cloud dimuat. Salinan lokal disimpan sebagai cadangan.'})[state?.phase] || 'Belum ada perubahan pada form.';
  }
  function renderState() {
    if (!engine) return;
    const pendingButton = $('workspace-pending-sync');
    if (pendingButton) { const ids = [...new Set([...engine.jobs.values()].map(job => job.payload.id))]; pendingButton.hidden = !ids.length; pendingButton.textContent = `${ids.length} pesanan belum tersinkron`; }
    if (!active) return;
    const state = engine.states.get(active), text = $('workspace-editor-save-status');
    text.textContent = uploads ? 'Memproses unggahan. Tunggu hingga selesai sebelum keluar.' : formError || stateText(state);
    $('workspace-sync-retry').hidden = !state || !['error','offline','setup'].includes(state.phase);
    $('workspace-sync-review').hidden = state?.phase !== 'conflict';
    $('workspace-draft-export').hidden = !formError && state?.phase !== 'conflict';
    text.dataset.phase = formError ? 'draft' : state?.phase || 'idle';
    $('workspace-sync-detail').textContent = state?.error || '';
    $('workspace-sync-detail').hidden = !state?.error;
  }
  function cache() {
    try { localStorage.setItem('ns_pesanan',JSON.stringify(pesanan)); return true; }
    catch { return false; }
  }
  function draftKey(id) { return DRAFT+engine.owner+':'+encodeURIComponent(id); }
  function saveDraft(candidate) {
    let current = {};
    try { current = JSON.parse(localStorage.getItem('ns_pesanan') || '[]').find(row => row.id === candidate.id) || {}; } catch { /* Draft still includes all non-default fields. */ }
    const all = payload(candidate), existing = payload(current);
    const patch = Object.fromEntries(FIELDS.filter(key => key === 'id' || JSON.stringify(all[key]) !== JSON.stringify(existing[key])).map(key => [key,all[key]]));
    const base = candidate.id === active ? editorBase : bases.get(candidate.id);
    localStorage.setItem(draftKey(candidate.id),JSON.stringify({owner:engine.owner,updatedAt:Date.now(),patch,fields:[...changedFields],baseRevision:base?.revision}));
  }
  function validate(candidate) {
    const errors = [];
    for (const field of changedFields) {
      const value = candidate[field];
      if (['pria','wanita'].includes(field) && !String(value || '').trim()) errors.push({field,message:`${labels[field]} tidak boleh kosong.`});
      if (field.endsWith('Tgl') && value && !NirkaAdminCore.validDate(value)) errors.push({field,message:'Tanggal acara belum valid.'});
      if (field.endsWith('Jam') && value && !NirkaAdminCore.validTime(value,['Special 05 (Romantic Doodle)','Kala','Laras','Jejak','Rilisan','Teduh','Dreamy','Sekar','Warta'].includes(candidate.template))) errors.push({field,message:'Isi waktu seperti 09:00 WIB, 10:00 WITA, atau 11:00 WIT.'});
      if (field.endsWith('Link') && value && !NirkaAdminCore.validWebURL(value)) errors.push({field,message:'Gunakan URL peta lengkap dengan https:// atau http://.'});
      if (field === 'music' && value && !NirkaAdminCore.validWebURL(value) && !/^data:audio\//i.test(value)) errors.push({field,message:'Link atau file musik belum valid.'});
    }
    for (const [field,id] of Object.entries(fieldIds)) {
      const input = $(id); input.removeAttribute('aria-invalid');
      if (changedFields.has(field) && input.validity?.badInput) errors.push({field,message:'Lengkapi nilai input ini.'});
    }
    for (const error of errors) $(fieldIds[error.field])?.setAttribute('aria-invalid','true');
    return errors;
  }
  function changed(target) {
    if (!active) return;
    const field = Object.keys(fieldIds).find(key => fieldIds[key] === target?.id);
    if (field) changedFields.add(field);
    const media = {'ed-file-pria':'priaPhoto','ed-file-wanita':'wanitaPhoto','ed-file-cover':'cover','ed-file-gallery':'gallery'}[target?.id];
    if (media) changedFields.add(media);
    if (target?.closest('.story-editor-item') || /addStoryItem/.test(target?.getAttribute('onclick') || '')) changedFields.add('stories');
    if (target?.closest('.gift-account-editor-item') || /addGiftAccountItem/.test(target?.getAttribute('onclick') || '')) ['giftAcc','giftBank','giftName'].forEach(key => changedFields.add(key));
    const candidate = collectEditorData();
    if (!candidate) return;
    clearTimeout(timer);
    try {
      saveDraft(candidate);
      if (!uploads) hooks.onLocalSaved();
      formError = 'Draf tersimpan di perangkat ini. Menunggu jeda mengetik…';
    } catch { formError = 'Draf belum tersimpan: penyimpanan perangkat penuh. Input tetap ada di halaman; ekspor salinan sebelum keluar.'; }
    renderState();
    timer = setTimeout(() => {
      if (uploads) { changed(); return; }
      if (active === candidate.id) window.saveEditorData();
    },1000);
  }
  function commit(candidate) {
    clearTimeout(timer);
    if (!candidate || uploads) { renderState(); return false; }
    const errors = validate(candidate);
    if (errors.length) {
      try { saveDraft(candidate); hooks.onLocalSaved(); formError = 'Draf lokal tersimpan. '+errors[0].message+' Belum dikirim ke cloud.'; }
      catch { formError = 'Draf belum tersimpan di perangkat. '+errors[0].message; }
      renderState(); return false;
    }
    const saved = saveOrder(candidate,changedFields);
    if (!saved) return false;
    localStorage.removeItem(draftKey(candidate.id));
    for (const key of restoredKeys) localStorage.removeItem(key);
    restoredKeys.clear();
    changedFields.clear(); formError = ''; hooks.onLocalSaved();
    renderState(); return true;
  }
  function saveOrder(order,keys) {
    if (!order) return cache();
    const base = modalBase?.id === order.id && $('modal-overlay').classList.contains('open') ? modalBase : order.id === active ? editorBase : bases.get(order.id);
    const expected = base ? base.revision : order._nsNew ? null : order.revision;
    try {
      engine.enqueue(order,expected,base || {},keys);
      const index = pesanan.findIndex(row => row.id === order.id);
      if (index >= 0) pesanan[index] = {...pesanan[index],...order}; else pesanan.push(order);
      cache(); // The durable queue also recovers the payload if the cache is full.
      setTimeout(() => engine.flush(order.id),active === order.id ? 1000 : 0);
      return true;
    } catch {
      formError = 'Perubahan belum tersimpan: penyimpanan perangkat penuh. Ekspor salinan sebelum keluar.';
      renderState(); return false;
    }
  }
  function overlay(rows) {
    const merged = rows.map(row => ({...row}));
    const ids = new Set([...engine.jobs.values()].map(job => job.payload.id));
    for (const id of ids) {
      const jobs = engine.pending(id), index = merged.findIndex(row => row.id === id);
      let row = index >= 0 ? merged[index] : {id};
      for (const job of jobs) row = {...row,...job.payload};
      row.revision = jobs[0].baseRevision;
      if (jobs[0].baseRevision === null) row._nsNew = true;
      if (index >= 0) merged[index] = row; else merged.push(row);
    }
    return merged;
  }
  function mergeCloud(cloud,local) {
    for (const row of cloud) bases.set(row.id,clone(row));
    const result = local.map(row => ({...row}));
    for (const row of cloud) {
      const index = result.findIndex(existing => existing.id === row.id);
      if (index >= 0) result[index] = {...result[index],...row}; else result.push(row);
    }
    return overlay(result);
  }
  function acknowledge({id,row,job}) {
    const previous = bases.get(id);
    bases.set(id,clone(row));
    if (active === id && (job.owner === engine.owner || (editorBase && matches(editorBase,job.payload)))) editorBase = clone(row);
    const index = pesanan.findIndex(order => order.id === id);
    if (index >= 0) {
      // Acknowledgements update metadata; newer queued/input values win.
      const local = pesanan[index];
      if (matches(local,job.payload)) pesanan[index] = {...local,...row};
      else pesanan[index] = {...local,revision:row.revision};
      delete pesanan[index]._nsNew;
    }
    pesanan = overlay(pesanan); cache();
    // Do not reload the editor or its dynamic lists while the user is typing.
    if (!previous && active === id) renderState();
  }
  function exportDraft() {
    const data = active ? collectEditorData() : null;
    if (!data) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = `${data.id}-salinan-lokal.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  function summarize(value) {
    if (Array.isArray(value)) return `${value.length} item`;
    const text = typeof value === 'object' ? JSON.stringify(value) : String(value ?? '');
    return text.startsWith('data:') ? 'File media tersimpan' : text.length > 180 ? text.slice(0,180)+'…' : text || 'Kosong';
  }
  function review() {
    clearTimeout(timer);
    if (changedFields.size) commit(collectEditorData());
    const state = engine.states.get(active), job = state?.job;
    if (!job || state.phase !== 'conflict') return;
    const dialog = $('workspace-sync-dialog');
    $('workspace-sync-differences').replaceChildren();
    const remote = state.remote || job.remote;
    for (const field of Object.keys(job.payload).filter(field => field !== 'id' && JSON.stringify(job.payload[field]) !== JSON.stringify(remote?.[field]))) {
      const row = document.createElement('div'); row.className = 'workspace-conflict-row';
      for (const text of [labels[field] || field,summarize(job.payload[field]),summarize(remote?.[field])]) { const cell = document.createElement('div'); cell.textContent = text; row.append(cell); }
      $('workspace-sync-differences').append(row);
    }
    $('workspace-use-local').hidden = !remote || job.baseRevision === null;
    $('workspace-sync-conflict-note').textContent = remote ? 'Pilih versi untuk field yang berbeda. Data lain di cloud tidak akan ditimpa. Jika cloud berubah lagi, pemeriksaan diulang.' : 'Pesanan tidak ditemukan atau tidak dapat diakses di cloud. Perubahan lokal tetap aman; ekspor salinannya sebelum memuat ulang.';
    $('workspace-use-local').onclick = async () => {
      dialog.close();
      try { await engine.useLocal(job.key); } catch (error) { formError = error.message; renderState(); }
    };
    $('workspace-use-cloud').onclick = async () => {
      try {
        const current = await engine.transport.read(active);
        const rawDraft = localStorage.getItem(draftKey(active));
        if (rawDraft) localStorage.setItem('ns_backup_draft_v1:'+crypto.randomUUID(),rawDraft);
        engine.backupAndDiscard(active);
        localStorage.removeItem(draftKey(active));
        const index = pesanan.findIndex(order => order.id === active);
        if (current) {
          bases.set(active,clone(current));
          if (index >= 0) pesanan[index] = {...pesanan[index],...current};
          cache(); formError = ''; changedFields.clear(); hooks.onLocalSaved();
          loadEditorData(active); NirkaEditor.load(current); editorBase = clone(current);
        } else if (index >= 0) { pesanan.splice(index,1); cache(); hooks.onLocalSaved(); location.hash = '#pesanan'; }
        dialog.close(); renderState();
      } catch { $('workspace-sync-conflict-note').textContent = 'Belum bisa membuat cadangan atau memuat cloud. Data lokal tidak dihapus. Ekspor salinan dan coba lagi.'; }
    };
    dialog.showModal();
  }
  function restore(draft,key) {
    const index = pesanan.findIndex(row => row.id === active), real = pesanan[index];
    if (!real) return;
    const candidate = {...real,...draft.patch};
    pesanan[index] = candidate;
    try { loadEditorData(active); NirkaEditor.load(candidate); } finally { pesanan[index] = real; }
    changedFields = new Set(draft.fields);
    // Restore the expected version, not the newer cloud version seen on login.
    editorBase = {...(bases.get(active) || real),revision:draft.baseRevision};
    $('workspace-draft-recovery').hidden = true;
    restoredKeys.add(key);
    changed(); // Delete the recovery snapshot only after a successful durable commit.
  }
  function load(order) {
    epoch++; active = order.id; formError = ''; changedFields.clear(); restoredKeys.clear();
    for (const input of $('page-editor').querySelectorAll('input[type=file]')) input.value = '';
    if (!bases.has(order.id)) bases.set(order.id,clone(order));
    editorBase = {...clone(bases.get(order.id)),revision:order.revision};
    $('workspace-draft-recovery').hidden = true;
    let latest;
    for (let i=0;i<localStorage.length;i++) {
      const key = localStorage.key(i); if (!key.startsWith(DRAFT)) continue;
      try { const draft = JSON.parse(localStorage.getItem(key)); if (draft.patch.id === active && (!latest || draft.updatedAt > latest.draft.updatedAt)) latest = {draft,key}; } catch { /* Preserve unrecognized drafts. */ }
    }
    if (latest) {
      $('workspace-draft-recovery').hidden = false;
      $('workspace-restore-draft').onclick = () => restore(latest.draft,latest.key);
      $('workspace-ignore-draft').onclick = () => { $('workspace-draft-recovery').hidden = true; };
    }
    renderState();
  }
  function leave() {
    if (active && timer) {
      clearTimeout(timer); timer = null;
      const candidate = collectEditorData(); if (candidate && !uploads) commit(candidate);
    }
    active = null;
  }
  function setup(callbacks) {
    hooks = callbacks;
    const footer = $('workspace-editor-save-status').parentElement;
    const actions = document.createElement('div'); actions.className = 'workspace-sync-actions';
    actions.innerHTML = '<button class="workspace-secondary" id="workspace-sync-retry" hidden>Coba sinkronkan</button><button class="workspace-secondary" id="workspace-sync-review" hidden>Tinjau konflik</button><button class="workspace-secondary" id="workspace-draft-export" hidden>Ekspor salinan lokal</button>';
    footer.insertBefore(actions,$('workspace-editor-save'));
    const detail = document.createElement('p'); detail.id = 'workspace-sync-detail'; detail.className = 'workspace-sync-detail'; detail.hidden = true; footer.prepend(detail);
    const recovery = document.createElement('div'); recovery.id = 'workspace-draft-recovery'; recovery.className = 'workspace-notice'; recovery.hidden = true;
    recovery.innerHTML = '<p>Ada draf lokal dari sesi sebelumnya. Pulihkan untuk melanjutkan perubahan yang belum dikirim.</p><button class="workspace-secondary" id="workspace-restore-draft">Pulihkan draf</button><button class="workspace-secondary" id="workspace-ignore-draft">Lanjutkan tanpa memulihkan</button>';
    $('workspace-editor-layout').before(recovery);
    const dialog = document.createElement('dialog'); dialog.id = 'workspace-sync-dialog'; dialog.className = 'workspace-sync-dialog'; dialog.setAttribute('aria-labelledby','workspace-conflict-title');
    dialog.innerHTML = '<h2 id="workspace-conflict-title">Tinjau perubahan pesanan</h2><p id="workspace-sync-conflict-note"></p><div class="workspace-conflict-row workspace-conflict-head"><div>Field</div><div>Versi lokal</div><div>Versi cloud</div></div><div id="workspace-sync-differences"></div><div class="workspace-actions"><button class="workspace-secondary" id="workspace-conflict-export">Ekspor salinan lokal</button><button class="workspace-secondary" id="workspace-use-cloud">Muat versi cloud + cadangkan lokal</button><button class="workspace-primary" id="workspace-use-local">Kirim field versi lokal</button><button class="workspace-secondary" id="workspace-close-conflict">Tutup</button></div>';
    document.body.append(dialog); $('workspace-close-conflict').onclick = () => dialog.close(); $('workspace-conflict-export').onclick = exportDraft;
    const pendingButton = document.createElement('button'); pendingButton.id = 'workspace-pending-sync'; pendingButton.className = 'workspace-secondary'; pendingButton.hidden = true;
    document.querySelector('.topbar').append(pendingButton);
    pendingButton.onclick = () => { const job = [...engine.jobs.values()][0]; if (job) location.hash = '#pesanan/'+encodeURIComponent(job.payload.id)+'/editor'; };
    engine = new SyncEngine({storage:localStorage,transport:restTransport({base:SUPABASE_URL,key:SUPABASE_KEY}),online:() => navigator.onLine,onAck:acknowledge,onState:state => {
      renderState();
      if (state.phase === 'error' && state.retryable !== false) { clearTimeout(retryTimer); retryTimer = setTimeout(() => engine.flushAll(),15000); }
    }});
    $('workspace-sync-retry').onclick = () => engine.flushAll(true); $('workspace-sync-review').onclick = review; $('workspace-draft-export').onclick = exportDraft;
    const originalCompress = compressImage;
    compressImage = function(file,width,height,quality,callback) {
      const token = epoch; uploads++; renderState();
      originalCompress(file,width,height,quality,result => {
        try {
          if (token === epoch && typeof result === 'string') callback(result);
          else if (token === epoch) showToast('⚠️','Gambar tidak bisa diproses. Pilih file gambar lain.');
        } finally { uploads--; if (active) changed(); renderState(); }
      });
    };
    save = saveOrder;
    syncPesananToSupabase = order => { if (saveOrder(order)) return engine.flush(order.id); };
    const originalModal = openModal;
    openModal = id => { modalBase = id ? clone(pesanan.find(row => row.id === id) || {}) : null; return originalModal(id); };
    const originalDelete = deletePesanan;
    deletePesanan = id => {
      if (engine.pending(id).length || engine.running.has(id)) { showToast('⚠️','Selesaikan sinkronisasi atau tinjau konflik sebelum menghapus pesanan.'); return; }
      return originalDelete(id);
    };
    window.addEventListener('online',() => { engine.recover(); engine.flushAll(); });
    window.addEventListener('offline',renderState);
    window.addEventListener('storage',event => { if (event.key?.startsWith(NirkaSyncCore.PREFIX)) { engine.recover(); renderState(); } });
    setInterval(() => { if (navigator.onLine) engine.flushAll(); },30000);
  }
  window.NirkaAutosave = Object.freeze({setup,changed,commit,load,leave,mergeCloud,prepare:() => { engine.recover(); pesanan = overlay(pesanan); cache(); },start:() => engine.flushAll(),get epoch() { return epoch; }});
})();
