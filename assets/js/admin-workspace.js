/* Order workspace, priority dashboard and template-specific completeness. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {escapeHTML: escape, orderRoute: routeFor, displayDate, filterOrders, isListHash,checklist,dashboard,businessToday,DEFAULT_TIME_ZONE} = NirkaAdminCore;
  const businessTimeZone = window.NirkaAdminConfig?.timeZone || DEFAULT_TIME_ZONE;
  const today = () => businessToday(new Date(),businessTimeZone);
  const checklistRoute = (id,field) => `${routeFor(id,'editor')}?field=${encodeURIComponent(field)}`;
  let showAllPriorities = false;
  const tabs = [['ringkasan','Ringkasan'],['editor','Editor'],['tamu','Tamu'],['rsvp','RSVP'],['ucapan','Ucapan'],['invoice','Invoice']];
  let currentId = null;
  let listRoute = '#pesanan';
  let ready = false;
  let restoring = false;
  let editorDirty = false;
  let stableHash = '';
  const originalGoPage = goPage;
  const originalRenderAll = renderAll;
  const originalInitApp = initApp;
  const originalSaveEditor = saveEditorData;
  const icons = {
    dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    pesanan:'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 12h8 M8 16h5',
    template:'M3 4h18v16H3z M3 9h18 M9 9v11',
    keuangan:'M3 6h18v14H3z M3 6V4h15 M16 12h5v4h-5z'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
  function setListURL() {
    if (restoring) return;
    const query = new URLSearchParams();
    for (const [key,id] of [['q','search-pesanan'],['bayar','workspace-payment'],['urut','workspace-sort'],['deadline','workspace-due'],['data','workspace-completeness']]) {
      const value = $(id).value;
      if (value && value !== 'semua' && value !== 'terbaru') query.set(key,value);
    }
    if (filterStatus !== 'semua') query.set('status',filterStatus);
    listRoute = '#pesanan' + (query.size ? `?${query}` : '');
    if (!currentId && isListHash(location.hash)) history.replaceState(null,'',listRoute);
  }
  function renderOrders() {
    const q = $('search-pesanan').value.trim().toLocaleLowerCase('id');
    const payment = $('workspace-payment').value;
    const order = $('workspace-sort').value;
    const data = filterOrders(pesanan,{query:q,status:filterStatus,payment,sort:order,due:$('workspace-due').value,completeness:$('workspace-completeness').value,today:today()});
    $('workspace-results').textContent = `${data.length} dari ${pesanan.length} pesanan`;
    $('pesanan-tbody').innerHTML = data.map(p => `<tr>
      <td data-label="Pasangan" class="td-name">${escape(p.pria || 'Belum diisi')} &amp; ${escape(p.wanita || 'Belum diisi')}<span class="workspace-sub">${escape(p.id)}</span></td>
      <td data-label="Template">${escape(p.template || 'Belum dipilih')}<span class="workspace-sub">${escape(p.paket || '')}</span></td>
      <td data-label="Deadline">${escape(displayDate(p.deadline))}</td>
      <td data-label="Progres">${safeBadge(p.status)}${completenessLabel(p)}</td>
      <td data-label="Pembayaran">${safeBadge(p.bayar,'bayar')}</td>
      <td data-label="Aksi"><a class="workspace-secondary workspace-open" href="${routeFor(p.id)}">Buka pesanan <span aria-hidden="true">→</span><span class="sr-only"> ${escape(p.pria)} dan ${escape(p.wanita)}</span></a></td>
    </tr>`).join('');
    $('empty-pesanan').style.display = data.length ? 'none' : 'block';
    $('empty-pesanan').innerHTML = `<div class="workspace-empty"><h2>${pesanan.length ? 'Tidak ada pesanan yang cocok' : 'Mulai dari pesanan pertama'}</h2><p>${pesanan.length ? 'Coba kata pencarian lain atau reset filter.' : 'Tambahkan pasangan dan pilih template untuk mulai bekerja.'}</p><button type="button" class="workspace-secondary" id="workspace-empty-action">${pesanan.length ? 'Reset filter' : 'Tambah pesanan'}</button></div>`;
    $('workspace-empty-action').onclick = () => pesanan.length ? resetFilters() : openModal();
    setListURL();
  }
  function safeBadge(value, type = 'status') {
    const allowed = type === 'status' ? ['Baru','Proses','Revisi','Selesai'] : ['Belum','DP','Lunas'];
    return allowed.includes(value) ? badgeHtml(value,type) : '<span class="badge">Perlu diperiksa</span>';
  }
  function completenessLabel(p) {
    const data = checklist(p);
    if (!data.known) return '<span class="workspace-sub">Aturan data belum tersedia</span>';
    return `<span class="workspace-sub">${data.done}/${data.total} data wajib${data.complete ? ' · Lengkap' : data.done === data.total ? ' · Periksa tautan' : ''}</span>`;
  }
  function checklistMarkup(p) {
    const data = checklist(p);
    if (!data.known) return '<h2>Kelengkapan undangan</h2><p class="workspace-note">Aturan kelengkapan belum tersedia untuk template ini. Periksa konten melalui editor sebelum membagikan undangan.</p>';
    return `<div class="workspace-checklist-heading"><h2>Kelengkapan undangan</h2><span class="workspace-checklist-count">${data.done}/${data.total}</span></div>
      <progress class="workspace-completeness-bar" value="${data.done}" max="${data.total}" aria-label="${data.done} dari ${data.total} data wajib lengkap"></progress>
      <p class="workspace-muted workspace-checklist-caption">${data.complete ? 'Data wajib lengkap. Periksa preview sebelum dibagikan.' : `${data.missing.length} data perlu dilengkapi atau diperiksa. Klik untuk membuka field terkait.`}</p>
      <ul class="workspace-checklist">${data.items.map(item => `<li class="${item.valid ? 'is-complete' : 'is-missing'}"><span class="workspace-check-mark" aria-hidden="true">${item.valid ? '✓' : '!'}</span><div>${item.valid ? `<span>${escape(item.label)}${item.required ? '' : ' (opsional)'}</span><span class="sr-only">: lengkap</span>` : `<a href="${checklistRoute(p.id,item.field)}">${escape(item.label)}${item.required ? '' : ' (opsional)'}</a><small>${escape(item.hint)}</small>`}</div></li>`).join('')}</ul>
      <p class="workspace-checklist-caption workspace-muted">Foto, cerita, musik, dan hadiah mengikuti kebutuhan template. Checklist membantu pemeriksaan dan tidak memblokir undangan lama.</p>`;
  }
  function renderDashboard() {
    const data = dashboard(pesanan,today());
    const state = window.NirkaAdminLoadState || {status:'local',failed:false};
    const unavailable = state.failed && !pesanan.length;
    const cards = [
      ['Pesanan aktif',data.active,'#pesanan?status=aktif','Baru, proses, dan revisi'],
      ['Deadline ≤3 hari',data.soon,'#pesanan?deadline=soon','Hari ini hingga tiga hari ke depan'],
      ['Menunggu data',data.incomplete,'#pesanan?status=aktif&data=kurang','Pesanan aktif yang perlu dilengkapi'],
      ['Belum lunas',data.unpaid,'#pesanan?bayar=belum-lunas','Belum bayar atau masih DP']
    ];
    $('workspace-dashboard-cards').innerHTML = cards.map(([label,count,href,description]) => `<${unavailable ? 'div' : 'a'} class="workspace-metric" ${unavailable ? 'aria-disabled="true"' : `href="${href}"`}><span>${label}</span><strong>${unavailable ? '—' : count}</strong><small>${description}</small>${unavailable ? '' : '<span class="workspace-metric-arrow" aria-hidden="true">↗</span>'}</${unavailable ? 'div' : 'a'}>`).join('');
    $('workspace-dashboard-date').textContent = `${displayDate(data.today)} · Zona bisnis ${businessTimeZone}`;
    $('workspace-dashboard-notice').hidden = !state.failed;
    $('workspace-dashboard-notice').textContent = unavailable ? 'Data cloud belum bisa dimuat dan belum ada salinan pesanan di perangkat ini. Coba muat ulang untuk memeriksa pekerjaan terbaru.' : 'Data cloud belum bisa diperbarui. Ringkasan memakai salinan pesanan di perangkat ini dan mungkin belum mencerminkan perubahan terbaru.';
    $('page-dashboard').querySelector('.chart-row').hidden = !pesanan.length;
    $('workspace-dashboard-flags').innerHTML = `${data.overdue ? `<a class="workspace-priority-pill danger" href="#pesanan?deadline=overdue">${data.overdue} pesanan terlambat →</a>` : ''}${data.unknown ? `<a class="workspace-priority-pill" href="#pesanan?status=aktif&data=unknown">${data.unknown} aturan template belum tersedia →</a>` : ''}`;
    $('workspace-priority-total').textContent = unavailable ? 'Data belum tersedia' : `${data.priorities.length} pesanan perlu perhatian`;
    const rows = showAllPriorities ? data.priorities : data.priorities.slice(0,8);
    $('workspace-priority-list').innerHTML = unavailable ? '<div class="workspace-empty"><h3>Belum bisa memeriksa pekerjaan</h3><p>Ringkasan akan ditampilkan setelah data pesanan berhasil dimuat.</p><button class="workspace-secondary" id="workspace-dashboard-retry">Coba muat ulang</button></div>'
      : !rows.length ? `<div class="workspace-empty"><h3>${pesanan.length ? 'Tidak ada pekerjaan mendesak' : 'Belum ada pesanan'}</h3><p>${pesanan.length ? 'Tidak ada pesanan yang memenuhi daftar perhatian saat ini.' : 'Tambahkan pesanan pertama untuk mulai mengelola undangan.'}</p><a class="workspace-secondary workspace-open" href="#pesanan">Buka daftar pesanan</a></div>`
      : rows.map(({order:p,reasons}) => `<article class="workspace-priority-row"><div><a class="workspace-priority-name" href="${routeFor(p.id)}">${escape(p.pria || 'Belum diisi')} &amp; ${escape(p.wanita || 'Belum diisi')}</a><span class="workspace-sub">${escape(p.id)} · ${escape(p.template)}</span></div><div class="workspace-priority-reasons">${reasons.map(reason => `<span class="workspace-priority-pill ${reason.kind}">${escape(reason.label)}</span>`).join('')}</div><div class="workspace-priority-deadline"><span class="workspace-sub">Deadline</span>${escape(displayDate(p.deadline))}</div><a class="workspace-secondary workspace-open" href="${routeFor(p.id)}">Buka pesanan<span class="sr-only"> ${escape(p.pria)} dan ${escape(p.wanita)}</span></a></article>`).join('');
    const toggle = $('workspace-priority-toggle');
    toggle.hidden = data.priorities.length <= 8 || unavailable;
    toggle.textContent = showAllPriorities ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${data.priorities.length})`;
    toggle.setAttribute('aria-expanded',String(showAllPriorities));
    $('workspace-dashboard-retry')?.addEventListener('click',() => initApp());
  }
  function focusChecklistField(p,query) {
    document.querySelectorAll('.workspace-field-focus').forEach(el => { el.classList.remove('workspace-field-focus'); el.removeAttribute('aria-describedby'); });
    $('workspace-field-help')?.remove();
    const field = new URLSearchParams(query).get('field');
    const item = checklist(p).items.find(row => row.field === field);
    if (!item) return;
    let target = $(item.target);
    if (target?.id.startsWith('ed-preview-')) target = target.parentElement.querySelector('button');
    if (!target) return;
    NirkaEditor.reveal(target);
    const help = document.createElement('p'); help.id = 'workspace-field-help'; help.className = 'workspace-field-help'; help.setAttribute('role','status'); help.textContent = item.hint || `Periksa ${item.label.toLowerCase()}.`;
    (target.closest('.form-group') || target.parentElement).append(help);
    target.classList.add('workspace-field-focus'); target.setAttribute('aria-describedby',help.id);
    target.scrollIntoView({block:'center',behavior:'instant'}); target.focus({preventScroll:true});
  }
  function resetFilters() {
    $('search-pesanan').value = '';
    $('workspace-status').value = 'semua';
    $('workspace-payment').value = 'semua';
    $('workspace-sort').value = 'terbaru';
    $('workspace-due').value = 'semua';
    $('workspace-completeness').value = 'semua';
    filterStatus = 'semua';
    renderOrders();
  }
  function applyListQuery(query) {
    const values = new URLSearchParams(query);
    restoring = true;
    $('search-pesanan').value = values.get('q') || '';
    for (const [key,id] of [['status','workspace-status'],['bayar','workspace-payment'],['urut','workspace-sort'],['deadline','workspace-due'],['data','workspace-completeness']]) {
      const el = $(id), value = values.get(key);
      el.value = [...el.options].some(o => o.value === value) ? value : el.options[0].value;
    }
    filterStatus = $('workspace-status').value;
    restoring = false;
  }
  function renderSummary(p) {
    const item = (label,value,wide=false) => `<div${wide ? ' class="wide"' : ''}><dt>${label}</dt><dd>${escape(value || 'Belum diisi')}</dd></div>`;
    $('page-detail').innerHTML = `<div class="workspace-grid">
      <section class="workspace-panel"><h2>Informasi pesanan</h2><dl class="workspace-data">
      ${item('Nama pasangan',`${p.pria || '—'} & ${p.wanita || '—'}`)}${item('WhatsApp',p.wa)}${item('Template',p.template)}${item('Paket',p.paket)}${item('Tanggal pesan',displayDate(p.tglpesan))}${item('Deadline',displayDate(p.deadline))}${item('Tanggal pernikahan',displayDate(p.tglnikah))}${item('Catatan',p.catatan,true)}</dl>
      <div class="workspace-actions"><button class="workspace-primary" id="workspace-edit">Edit detail pesanan</button><button class="workspace-secondary" id="workspace-invoice">Buka invoice</button><button class="workspace-secondary workspace-danger" id="workspace-delete">Hapus pesanan</button></div></section>
      <section class="workspace-panel">${checklistMarkup(p)}
      <div class="workspace-actions"><a class="workspace-primary workspace-open" href="${routeFor(p.id,'editor')}">Edit undangan</a><a class="workspace-secondary workspace-open" href="${routeFor(p.id,'tamu')}">Kelola tamu</a></div>
      <p class="workspace-note" style="margin-top:24px">Gunakan tombol Simpan di editor setelah mengubah isi undangan. Periksa kembali preview sebelum membagikan tautan kepada tamu.</p></section></div>`;
    $('workspace-edit').onclick = () => openModal(p.id);
    $('workspace-invoice').onclick = () => openInvoice(p.id);
    $('workspace-delete').onclick = () => deletePesanan(p.id);
  }
  function contextHeader(p, tab) {
    const header = $('workspace-detail-header');
    header.hidden = false;
    header.innerHTML = `<a class="workspace-link workspace-open workspace-back" href="${escape(listRoute)}">← Kembali ke pesanan</a>
      <div class="workspace-detail-title"><div><div class="workspace-breadcrumb">Pesanan / ${escape(p.id)}</div><h1 tabindex="-1">${escape(p.pria || 'Belum diisi')} &amp; ${escape(p.wanita || 'Belum diisi')}</h1><div class="workspace-detail-meta">${safeBadge(p.status)}${safeBadge(p.bayar,'bayar')}<span>${escape(p.template)}</span><span>Deadline: ${escape(displayDate(p.deadline))}</span></div></div><button class="workspace-secondary" id="workspace-live">Lihat undangan ↗</button></div>
      <nav class="workspace-tabs" aria-label="Bagian pesanan">${tabs.map(([key,label]) => `<a href="${routeFor(p.id,key)}" ${key === tab ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
    $('workspace-live').onclick = () => window.open(getInviteLink(p.id,''),'_blank','noopener');
  }
  function markNav(name) {
    document.querySelectorAll('.nav-item').forEach(el => {
      const active = el.dataset.page === name;
      el.classList.toggle('active',active);
      if (active) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current');
    });
  }
  function closeSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebar').inert = window.innerWidth < 1200;
    $('workspace-scrim').classList.remove('open');
    document.querySelector('.mobile-menu-btn').setAttribute('aria-expanded','false');
  }
  function showRoute() {
    if (!ready) return;
    if (editorDirty && location.hash !== stableHash) {
      if (!confirm('Perubahan editor belum disimpan. Tinggalkan halaman dan buang perubahan ini?')) {
        history.replaceState(null,'',stableHash);
        return;
      }
      editorDirty = false;
    }
    NirkaAutosave.leave();
    NirkaPreview.leave();
    const raw = location.hash.slice(1) || 'dashboard';
    const [path,query=''] = raw.split('?');
    const parts = path.split('/');
    currentId = null;
    $('workspace-detail-header').hidden = true;
    document.body.classList.remove('workspace-context');
    if (parts[0] === 'pesanan' && parts[1]) {
      let id;
      try { id = decodeURIComponent(parts[1]); } catch { id = null; }
      const p = pesanan.find(row => row.id === id);
      const tab = parts[2] || 'ringkasan';
      if (!p || !tabs.some(([key]) => key === tab)) {
        originalGoPage('detail');
        $('page-detail').innerHTML = '<div class="workspace-panel workspace-empty"><h2>Pesanan atau halaman tidak ditemukan</h2><p>Periksa tautan atau buka kembali dari daftar pesanan.</p><a class="workspace-secondary workspace-open" href="#pesanan">Kembali ke pesanan</a></div>';
        $('page-title').textContent = 'Pesanan tidak ditemukan';
      } else {
        currentId = id;
        document.body.classList.add('workspace-context');
        // Reset old selectors before initialization so a previous order is never fetched here.
        for (const selectId of ['ed-select-pesanan','tamu-select-pesanan','rsvp-select-pesanan','ucapan-select-pesanan']) $(selectId).value = '';
        if (tab === 'tamu') currentTamuPesananId = null;
        originalGoPage(['ringkasan','invoice'].includes(tab) ? 'detail' : tab);
        contextHeader(p,tab);
        $('page-title').textContent = 'Ruang kerja pesanan';
        if (tab === 'ringkasan') renderSummary(p);
        if (tab === 'invoice') {
          $('page-detail').innerHTML = '<section class="workspace-panel"><h2>Invoice pesanan</h2><p class="workspace-note">Buka invoice pasangan ini untuk memeriksa rincian dan mencetaknya. Invoice dibuka pada tab terpisah.</p><div class="workspace-actions"><button class="workspace-primary" id="workspace-invoice">Buka invoice</button></div></section>';
          $('workspace-invoice').onclick = () => openInvoice(id);
        }
        const loaders = {editor:['ed-select-pesanan',loadEditorData],tamu:['tamu-select-pesanan',loadTamuPage],rsvp:['rsvp-select-pesanan',loadRSVPPage],ucapan:['ucapan-select-pesanan',loadUcapanPage]};
        if (loaders[tab]) {
          const [select,load] = loaders[tab]; $(select).value = id; load(id);
          if (tab === 'editor') { NirkaEditor.load(p); NirkaAutosave.load(p); }
          if (tab === 'rsvp') renderRSVPTable();
          if (tab === 'ucapan') renderUcapanTable();
        }
      }
      markNav('pesanan');
    } else {
      const page = ['dashboard','pesanan','template','keuangan'].includes(path) ? path : 'dashboard';
      if (page === 'pesanan') { applyListQuery(query); listRoute = location.hash || '#pesanan'; }
      originalGoPage(page);
      if (page === 'keuangan') $('page-title').textContent = 'Keuangan';
      markNav(page);
    }
    closeSidebar();
    stableHash = location.hash;
    window.scrollTo(0,0);
    const title = document.querySelector('#workspace-detail-header:not([hidden]) h1, .page.active h1');
    if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
    if (currentId && parts[2] === 'editor') focusChecklistField(pesanan.find(p => p.id === currentId),query);
  }
  function setup() {
    $('sidebar').setAttribute('aria-label','Navigasi utama');
    $('sidebar').innerHTML = `<div class="sidebar-logo"><div class="logo-brand">nirka<span style="color:var(--gold)">.</span> studio</div><div class="logo-tag">Ruang kerja admin</div></div><div class="nav-section">STUDIO</div>${[['dashboard','Dashboard'],['pesanan','Pesanan'],['template','Template'],['keuangan','Keuangan']].map(([key,label]) => `<button type="button" class="nav-item" data-page="${key}">${icon(key)}${label}${key === 'pesanan' ? '<span class="nav-badge" id="badge-baru">0</span>' : ''}</button>`).join('')}<div class="sidebar-bottom"><div class="workspace-note" style="font-size:12px;margin-bottom:12px">Satu ruang untuk setiap cerita pasangan.</div><button class="logout-btn" id="workspace-logout">Keluar akun <span aria-hidden="true">↗</span></button><details><summary style="font-size:12px;color:var(--text-mid);padding:12px;cursor:pointer">Pemeliharaan perangkat</summary><button class="logout-btn workspace-danger-text" id="workspace-clear">Bersihkan memori lokal</button></details></div>`;
    document.querySelectorAll('[data-page]').forEach(el => el.onclick = () => goPage(el.dataset.page));
    $('workspace-logout').onclick = () => {
      if (editorDirty && !confirm('Perubahan editor belum disimpan. Keluar dan buang perubahan ini?')) return;
      NirkaAutosave.leave();
      NirkaPreview.leave(); editorDirty = false; ready = false; doLogout();
    };
    $('workspace-clear').onclick = clearStorageAndReset;
    const scrim = document.createElement('button');
    scrim.id = 'workspace-scrim'; scrim.className = 'workspace-scrim'; scrim.setAttribute('aria-label','Tutup navigasi'); scrim.onclick = closeSidebar;
    $('app').prepend(scrim);
    const menu = document.querySelector('.mobile-menu-btn');
    menu.setAttribute('aria-label','Buka navigasi'); menu.setAttribute('aria-controls','sidebar'); menu.setAttribute('aria-expanded','false');
    menu.onclick = () => {
      const open = $('sidebar').classList.toggle('open');
      $('sidebar').inert = !open && window.innerWidth < 1200;
      scrim.classList.toggle('open',open); menu.setAttribute('aria-expanded',String(open));
      if (open) $('sidebar').querySelector('button').focus();
    };
    window.addEventListener('resize',() => { if (window.innerWidth >= 1200) closeSidebar(); else $('sidebar').inert = !$('sidebar').classList.contains('open'); });
    document.addEventListener('keydown',event => {
      if (event.key === 'Escape' && $('sidebar').classList.contains('open')) { closeSidebar(); menu.focus(); }
      if (event.key === 'Tab' && $('sidebar').classList.contains('open') && window.innerWidth < 1200) {
        const controls = [...$('sidebar').querySelectorAll('button,summary')].filter(el => el.getClientRects().length);
        if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
        if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
      }
    });
    const header = document.createElement('div'); header.id = 'workspace-detail-header'; header.className = 'workspace-detail-header'; header.hidden = true;
    document.querySelector('.topbar').after(header);
    const detail = document.createElement('div'); detail.id = 'page-detail'; detail.className = 'page'; header.after(detail);
    const loading = document.createElement('div'); loading.id = 'page-workspace-loading'; loading.className = 'page'; loading.innerHTML = '<div class="workspace-panel" role="status"><h2>Menyiapkan ruang kerja…</h2><p class="workspace-note">Memuat pesanan dan memeriksa data terbaru.</p></div>'; detail.after(loading);
    const heading = document.createElement('div'); heading.className = 'workspace-heading'; heading.innerHTML = '<div><div class="workspace-eyebrow">PESANAN</div><h1>Setiap pasangan, satu ruang kerja.</h1><p>Temukan pesanan dan lanjutkan pekerjaan dari satu tempat.</p></div><button class="add-btn" id="workspace-add">+ Tambah pesanan</button>';
    $('page-pesanan').prepend(heading); $('workspace-add').onclick = () => openModal();
    const dashboardHeading = document.createElement('div'); dashboardHeading.className = 'workspace-heading'; dashboardHeading.innerHTML = '<div><div class="workspace-eyebrow">STUDIO OVERVIEW</div><h1>Ringkasan studio</h1><p>Pantau pesanan dan lanjutkan pekerjaan terbaru.</p></div><button class="add-btn" id="workspace-dashboard-add">+ Tambah pesanan</button>';
    $('page-dashboard').prepend(dashboardHeading); $('workspace-dashboard-add').onclick = () => openModal();
    $('page-dashboard').querySelector('.stats-grid').remove();
    dashboardHeading.insertAdjacentHTML('afterend','<p class="workspace-dashboard-date" id="workspace-dashboard-date"></p><p class="workspace-notice" id="workspace-dashboard-notice" role="status" hidden></p><div class="workspace-metrics" id="workspace-dashboard-cards"></div><div class="workspace-dashboard-flags" id="workspace-dashboard-flags"></div><section class="workspace-panel workspace-priority-panel" aria-labelledby="workspace-priority-title"><div class="workspace-priority-heading"><div><h2 id="workspace-priority-title">Perlu dikerjakan</h2><p id="workspace-priority-total" class="workspace-muted"></p></div><span class="workspace-priority-sort">Terlambat → deadline → data → pembayaran</span></div><div id="workspace-priority-list"></div><div class="workspace-priority-footer"><button class="workspace-link" id="workspace-priority-toggle" aria-controls="workspace-priority-list" hidden></button></div></section>');
    $('workspace-priority-toggle').onclick = () => { showAllPriorities = !showAllPriorities; renderDashboard(); };
    const charts = $('page-dashboard').querySelector('.chart-row');
    charts.classList.add('workspace-secondary-charts'); $('page-dashboard').append(charts);
    const templateHeading = document.createElement('div'); templateHeading.className = 'workspace-heading'; templateHeading.innerHTML = '<div><div class="workspace-eyebrow">TEMPLATE</div><h1>Koleksi template</h1><p>Lihat penggunaan template pada pesanan studio.</p></div>';
    $('page-template').prepend(templateHeading);
    const toolbar = $('page-pesanan').querySelector('.table-toolbar');
    toolbar.querySelectorAll('.filter-btn,.add-btn').forEach(el => el.remove());
    $('search-pesanan').setAttribute('aria-label','Cari nama pasangan, ID, atau template');
    toolbar.insertAdjacentHTML('beforeend',`<div class="workspace-filters"><label>Status produksi<select id="workspace-status">${['semua','Baru','Proses','Revisi','Selesai'].map(v=>`<option value="${v}">${v === 'semua' ? 'Semua status' : v}</option>`).join('')}</select></label><label>Pembayaran<select id="workspace-payment">${['semua','Belum','DP','Lunas'].map(v=>`<option value="${v}">${v === 'semua' ? 'Semua pembayaran' : v}</option>`).join('')}</select></label><label>Urutkan<select id="workspace-sort"><option value="terbaru">Pesanan terbaru</option><option value="deadline">Deadline terdekat</option></select></label><button class="workspace-secondary" id="workspace-reset">Reset filter</button></div>`);
    $('workspace-status').options.add(new Option('Pesanan aktif','aktif'),1);
    $('workspace-payment').options.add(new Option('Belum lunas (Belum + DP)','belum-lunas'),1);
    const filters = toolbar.querySelector('.workspace-filters');
    const extraFilters = document.createElement('div'); extraFilters.className = 'workspace-filters workspace-filters-extra';
    extraFilters.innerHTML = '<label>Deadline (pesanan aktif)<select id="workspace-due"><option value="semua">Semua deadline</option><option value="soon">Deadline ≤3 hari</option><option value="overdue">Terlambat</option><option value="missing">Belum diatur</option><option value="invalid">Tanggal perlu diperiksa</option></select></label><label>Kelengkapan data<select id="workspace-completeness"><option value="semua">Semua kelengkapan</option><option value="kurang">Data belum lengkap / perlu diperiksa</option><option value="lengkap">Data lengkap</option><option value="unknown">Aturan belum tersedia</option></select></label>';
    filters.after(extraFilters); extraFilters.append($('workspace-reset'));
    toolbar.insertAdjacentHTML('afterend','<div class="workspace-count" id="workspace-results" role="status" aria-live="polite"></div>');
    $('workspace-reset').onclick = resetFilters;
    ['workspace-status','workspace-payment','workspace-sort','workspace-due','workspace-completeness'].forEach(id => $(id).onchange = () => { filterStatus = $('workspace-status').value; renderOrders(); });
    $('page-pesanan').querySelector('thead').innerHTML = '<tr><th scope="col">Pasangan</th><th scope="col">Template</th><th scope="col">Deadline</th><th scope="col">Progres</th><th scope="col">Pembayaran</th><th scope="col">Aksi</th></tr>';
    const editorBack = document.querySelector('#page-editor button[onclick*="showPage"]');
    if (editorBack) { editorBack.textContent = 'Kembali ke ringkasan'; editorBack.onclick = () => { location.hash = currentId ? routeFor(currentId) : '#pesanan'; }; }
    const notice = document.createElement('div'); notice.className = 'workspace-notice'; notice.textContent = 'Form disimpan otomatis setelah jeda mengetik. Perubahan yang tersinkron dapat langsung tampil pada undangan aktif.';
    $('page-editor').querySelector('.sec-header').after(notice);
    NirkaEditor.setup();
    NirkaAutosave.setup({onLocalSaved:() => { editorDirty = false; }});
    const markEditorDirty = target => { editorDirty = true; NirkaAutosave.changed(target); };
    $('page-editor').addEventListener('input',event => { if (event.target.matches('input:not([type=file]),textarea,select')) markEditorDirty(event.target); });
    $('page-editor').addEventListener('change',event => { if (event.target.matches('input[type=file]') && event.target.files.length) markEditorDirty(event.target); });
    $('page-editor').addEventListener('click',event => {
      const button = event.target.closest('button');
      if (button && /addStoryItem\(|addGiftAccountItem\(|this\.parentElement\.remove\(/.test(button.getAttribute('onclick') || '')) {
        editorDirty = true;
        // Capture the list after the button has added/removed its row.
        const parent = button.closest('.story-editor-item,.gift-account-editor-item');
        const hint = document.createElement('button');
        hint.setAttribute('onclick',parent?.classList.contains('story-editor-item') ? 'addStoryItem()' : parent ? 'addGiftAccountItem()' : button.getAttribute('onclick'));
        queueMicrotask(() => markEditorDirty(hint));
      }
    },true);
    window.addEventListener('beforeunload',event => { if (editorDirty) { event.preventDefault(); event.returnValue = ''; } });
    // The existing recent-orders link used an index into the old sidebar.
    document.querySelector('#page-dashboard .sec-action').onclick = () => goPage('pesanan');
    document.querySelectorAll('#page-editor .form-label, #modal-overlay .form-label').forEach(label => {
      const input = label.nextElementSibling;
      if (input?.matches('input[id],textarea[id],select[id]')) label.htmlFor = input.id;
    });
    $('l-user').previousElementSibling.setAttribute('for','l-user');
    $('l-pass').previousElementSibling.setAttribute('for','l-pass');
    closeSidebar();
  }
  setup();
  updateMockPreview = NirkaEditor.refresh;
  renderStats = renderDashboard;
  renderPesananTable = renderOrders;
  renderRecentTable = function() {
    const recent = [...pesanan].sort((a,b) => String(b.tglpesan || '').localeCompare(String(a.tglpesan || ''))).slice(0,5);
    $('recent-tbody').innerHTML = recent.map(p => `<tr><td class="td-id">${escape(p.id)}</td><td class="td-name">${escape(p.pria)} &amp; ${escape(p.wanita)}</td><td>${escape(p.template)}</td><td>${escape(displayDate(p.tglpesan))}</td><td>${safeBadge(p.status)}</td><td>${safeBadge(p.bayar,'bayar')}</td><td><a class="workspace-secondary workspace-open" href="${routeFor(p.id)}">Buka pesanan</a></td></tr>`).join('');
  };
  goPage = function(name) {
    if (currentId && ['editor','tamu','rsvp','ucapan'].includes(name)) location.hash = routeFor(currentId,name);
    else { const hash = name === 'pesanan' ? listRoute : `#${name}`; if (location.hash === hash) showRoute(); else location.hash = hash; }
  };
  initApp = async function() {
    ready = false;
    NirkaAutosave.prepare();
    if (isListHash(location.hash)) applyListQuery(location.hash.split('?')[1] || '');
    document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
    $('workspace-detail-header').hidden = true;
    $('page-workspace-loading').classList.add('active');
    $('page-title').textContent = 'Memuat pesanan';
    await originalInitApp();
    ready = true; showRoute();
    NirkaAutosave.start();
  };
  renderAll = function() {
    originalRenderAll();
    if (ready && currentId) {
      const p = pesanan.find(row => row.id === currentId);
      if (!p) { editorDirty = false; location.hash = listRoute; return; }
      const tab = (location.hash.split('/')[2] || 'ringkasan').split('?')[0];
      contextHeader(p,tab);
      if (tab === 'ringkasan') renderSummary(p);
    }
  };
  saveEditorData = function() {
    return originalSaveEditor();
  };
  window.addEventListener('hashchange',showRoute);
  setInterval(() => {
    if (!ready) return;
    if ($('page-dashboard').classList.contains('active')) renderDashboard();
    if ($('page-pesanan').classList.contains('active')) renderOrders();
  },60000);
  window.addEventListener('storage',event => {
    if (!ready || event.key !== 'ns_pesanan') return;
    if ($('page-editor').classList.contains('active')) {
      $('page-editor').querySelector('.workspace-notice').textContent = 'Data diperbarui di tab lain. Input Anda tetap di halaman ini; periksa data terbaru sebelum menyimpan perubahan.';
      return;
    }
    showRoute();
  });
})();
