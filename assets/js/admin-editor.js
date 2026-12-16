/* Organize the existing editor without recreating inputs on section/view changes. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const groups = [
    ['pasangan','Pasangan','Nama, orang tua, dan akun Instagram pasangan.'],
    ['acara','Acara','Atur tanggal, waktu, lokasi, dan peta acara.'],
    ['foto','Foto & galeri','Kelola foto pasangan, cover, dan galeri undangan.'],
    ['cerita','Cerita','Tambahkan momen atau kutipan singkat perjalanan pasangan.'],
    ['musik','Musik & kutipan','Pilih musik latar dan kutipan pembuka.'],
    ['hadiah','Hadiah','Atur rekening hadiah dan alamat pengiriman kado.']
  ];
  let active = 'pasangan', lastOrder = null, sequence = 0, initialized = false;
  let tabs, form, preview, layout, status, formScroll = 0, formFocus = null;
  const panels = new Map(), buttons = new Map();

  function setSection(key, focus = false) {
    if (!panels.has(key) || buttons.get(key).hidden) return;
    active = key;
    for (const [name,panel] of panels) {
      panel.hidden = name !== key;
      buttons.get(name).setAttribute('aria-selected',String(name === key));
      buttons.get(name).tabIndex = name === key ? 0 : -1;
    }
    if (tabs.scrollWidth > tabs.clientWidth) buttons.get(key).scrollIntoView({block:'nearest',inline:'nearest'});
    if (focus) buttons.get(key).focus();
  }
  function setView(view, focus = false) {
    const previous = layout.dataset.view;
    if (previous === 'form' && view === 'preview') formScroll = window.scrollY;
    layout.dataset.view = view;
    for (const button of document.querySelectorAll('[data-editor-view]')) button.setAttribute('aria-pressed',String(button.dataset.editorView === view));
    NirkaPreview.visibility(view === 'preview' || matchMedia('(min-width:1200px)').matches);
    if (view === 'preview') refresh();
    if (focus) {
      const heading = view === 'preview' ? $('workspace-preview-title') : panels.get(active).querySelector('h2');
      heading.tabIndex = -1;
      if (view === 'form' && previous === 'preview') {
        const target = formFocus?.isConnected && !formFocus.closest('[hidden]') ? formFocus : heading;
        target.focus({preventScroll:true}); window.scrollTo({top:formScroll,behavior:'instant'});
      } else { heading.focus({preventScroll:true}); heading.scrollIntoView({block:'start'}); }
    }
  }
  function bindLabels() {
    for (const group of form.querySelectorAll('.form-group')) {
      const label = group.querySelector('label.form-label');
      const input = group.querySelector('input:not([type=file]),textarea,select');
      if (!label || !input) continue;
      if (!input.id) input.id = 'workspace-editor-field-'+(++sequence);
      label.htmlFor = input.id;
    }
    for (const button of form.querySelectorAll('.story-editor-item>button,.gift-account-editor-item>button')) button.setAttribute('aria-label',button.closest('.story-editor-item') ? 'Hapus cerita' : 'Hapus rekening');
  }
  function refresh() {
    if (!initialized) return;
    NirkaPreview.refresh();
  }
  function setup() {
    if (initialized) return;
    const page = $('page-editor');
    layout = [...page.children].find(el => el.style.display === 'grid');
    layout.id = 'workspace-editor-layout'; layout.classList.add('workspace-editor-layout');
    [form,preview] = layout.children;
    form.id = 'workspace-editor-form'; form.classList.add('workspace-editor-form');
    preview.id = 'workspace-editor-preview'; preview.classList.add('workspace-editor-preview');
    const [couple,events,stories,gallery,gifts] = [...form.children];
    const photos = ['ed-preview-pria','ed-preview-wanita','ed-preview-cover'].map(id => $(id).closest('.form-group'));
    const music = $('ed-music').closest('.form-group');
    const quotes = $('ed-quote').closest('.form-row');
    photos.forEach(node => node.remove()); music.remove(); quotes.remove();
    tabs = document.createElement('div'); tabs.className = 'workspace-editor-sections'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label','Bagian isi undangan');
    for (const [key,label,description] of groups) {
      const button = document.createElement('button'); button.type = 'button'; button.id = 'editor-tab-'+key;
      button.textContent = label; button.setAttribute('role','tab'); button.setAttribute('aria-controls','editor-section-'+key);
      button.onclick = () => setSection(key);
      const panel = document.createElement('section'); panel.id = 'editor-section-'+key; panel.className = 'workspace-editor-section workspace-panel'; panel.dataset.editorSection = key;
      panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',button.id);
      const heading = document.createElement('h2'); heading.textContent = label;
      const hint = document.createElement('p'); hint.textContent = description; hint.className = 'workspace-editor-description';
      panel.append(heading,hint); panels.set(key,panel); buttons.set(key,button); tabs.append(button);
    }
    function contents(card,key) {
      card.querySelector(':scope>.sec-title')?.remove();
      panels.get(key).append(...card.childNodes); card.remove();
    }
    contents(couple,'pasangan'); contents(events,'acara'); contents(stories,'cerita');
    const storyHint = panels.get('cerita').querySelector('[style*="color:#aaa"]');
    if (storyHint) storyHint.remove();
    panels.get('cerita').querySelector('button[onclick="addStoryItem()"]').textContent = '+ Tambah cerita';
    panels.get('foto').append(...photos);
    const galleryTitle = document.createElement('h3'); galleryTitle.textContent = 'Galeri foto (maksimal 5)'; panels.get('foto').append(galleryTitle);
    contents(gallery,'foto'); panels.get('musik').append(music,quotes); contents(gifts,'hadiah');
    form.replaceChildren(tabs,...panels.values());
    tabs.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      const visible = [...buttons.keys()].filter(key => !buttons.get(key).hidden);
      const index = visible.indexOf(active);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length-1 : (index+(event.key === 'ArrowRight' ? 1 : -1)+visible.length)%visible.length;
      event.preventDefault(); setSection(visible[next],true);
    });
    const viewbar = document.createElement('div'); viewbar.className = 'workspace-editor-viewbar'; viewbar.setAttribute('role','group'); viewbar.setAttribute('aria-label','Tampilan editor');
    for (const [key,label] of [['form','Form'],['preview','Preview']]) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.dataset.editorView = key;
      button.setAttribute('aria-controls',key === 'form' ? form.id : preview.id); button.onclick = () => setView(key,true); viewbar.append(button);
    }
    layout.before(viewbar);
    preview.setAttribute('role','region'); preview.setAttribute('aria-labelledby','workspace-preview-title');
    NirkaPreview.setup(preview);
    const headingActions = page.querySelector('button[onclick="exportActiveOrderData()"]').parentElement;
    const exportButton = headingActions.querySelector('button[onclick="exportActiveOrderData()"]');
    exportButton.textContent = 'Ekspor data tersimpan'; exportButton.className = 'workspace-secondary'; exportButton.style.removeProperty('background');
    const save = headingActions.querySelector('button[onclick="saveEditorData()"]'); save.id = 'workspace-editor-save'; save.textContent = 'Simpan perubahan';
    const footer = document.createElement('div'); footer.className = 'workspace-editor-savebar';
    status = document.createElement('p'); status.id = 'workspace-editor-save-status'; status.setAttribute('role','status'); status.setAttribute('aria-live','polite'); status.textContent = 'Belum ada perubahan pada form.';
    footer.append(status,save); page.append(footer);
    form.addEventListener('focusin',event => { if (event.target.matches('input,textarea,select')) formFocus = event.target; });
    matchMedia('(min-width:1200px)').addEventListener('change',event => NirkaPreview.visibility(event.matches || layout.dataset.view === 'preview'));
    page.addEventListener('input',refresh);
    page.addEventListener('change',refresh);
    new MutationObserver(refresh).observe(form,{childList:true,subtree:true,attributes:true,attributeFilter:['data-photo','style']});
    new MutationObserver(bindLabels).observe(form,{childList:true,subtree:true});
    initialized = true; setSection(active); setView('form'); bindLabels();
  }
  function load(order) {
    const photoFree = NirkaAdminCore.TEMPLATE_RULES[order.template] === 'editorial';
    layout.dataset.photoFree = String(photoFree);
    buttons.get('foto').hidden = photoFree;
    if (lastOrder !== order.id) { formScroll = 0; formFocus = null; }
    if (lastOrder !== order.id || buttons.get(active).hidden) setSection('pasangan');
    lastOrder = order.id; NirkaPreview.load(collectEditorData() || order); setView('form'); refresh(); bindLabels();
    status.textContent = 'Belum ada perubahan pada form.';
  }
  function reveal(target) {
    const panel = target.closest('[data-editor-section]');
    if (panel) setSection(panel.dataset.editorSection);
    setView('form');
  }
  function dirty() { status.textContent = 'Perubahan form belum disimpan.'; }
  function saved(ok) { status.textContent = ok ? 'Tersimpan di perangkat ini. Periksa notifikasi sinkronisasi cloud.' : 'Belum tersimpan di perangkat ini. Coba simpan lagi.'; }
  window.NirkaEditor = Object.freeze({setup,load,reveal,refresh,dirty,saved});
})();
