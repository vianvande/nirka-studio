/* Host for actual template renderers; draft data stays in memory. */
(() => {
  'use strict';
  const {folderFor,draft,scriptJSON,accepts} = NirkaPreviewCore;
  const $ = id => document.getElementById(id);
  const sources = new Map();
  let frame, container, viewport, status, retry, token, currentId, folder, latest, signature, version = 0, generation = 0, timer, timeout, ready = false, started = false;
  let size = 'mobile', visible = true;
  function message(text,failed = false) {
    status.textContent = text; status.dataset.error = String(failed); retry.hidden = !failed;
  }
  async function source(path) {
    if (!sources.has(path)) sources.set(path,fetch(path).then(response => {
      if (!response.ok) throw new Error('Aset template belum dapat dimuat.'); return response.text();
    }).catch(error => { sources.delete(path); throw error; }));
    return sources.get(path);
  }
  const inline = text => text.replace(/<\/script/gi,'<\\/script');
  async function documentFor(path,config) {
    const base = new URL(path+'/',location.href).href;
    const doc = new DOMParser().parseFromString(await source(base+'index.html'),'text/html');
    doc.querySelectorAll('base,meta[http-equiv="Content-Security-Policy"]').forEach(node => node.remove());
    const baseTag = doc.createElement('base'); baseTag.href = base; doc.head.prepend(baseTag);
    const policy = doc.createElement('meta'); policy.httpEquiv = 'Content-Security-Policy';
    policy.content = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https: http:; img-src https: http: data: blob:; font-src https: http: data:; media-src https: http: data: blob:; connect-src 'none'; form-action 'none'; object-src 'none'";
    doc.head.prepend(policy);
    const hiddenStyle = doc.createElement('style'); hiddenStyle.textContent = '[hidden]{display:none!important}'; doc.head.append(hiddenStyle);
    for (const node of [...doc.querySelectorAll('script')]) {
      const src = node.getAttribute('src');
      if (!src || !['script.js','content.mjs'].includes(src.split('?')[0])) { node.remove(); continue; }
      let code = await source(base+src.split('?')[0]);
      if (src.startsWith('content.mjs')) {
        const service = (await source(base+'data-service.mjs')).replace(/^export /gm,'');
        code = service+'\n'+code.replace(/^import .*from ['"].*['"];?\s*$/m,'');
      }
      node.removeAttribute('src'); node.removeAttribute('type'); node.textContent = inline(code);
    }
    const bootstrap = doc.createElement('script');
    bootstrap.textContent = `(${nirkaDraftRuntime.toString()})(${scriptJSON(config)});`;
    // The bootstrap precedes every renderer, including classic scripts in body.
    doc.head.append(bootstrap);
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  function post(type) {
    if (!frame?.contentWindow || !token) return;
    frame.contentWindow.postMessage({channel:'nirka-draft',token,type,version,data:latest},'*');
  }
  function send() {
    if (!ready) return;
    message('Memperbarui preview draf…'); post('update');
    clearTimeout(timeout); timeout = setTimeout(() => message('Preview belum merespons. Coba muat ulang.',true),12000);
  }
  async function mount() {
    const request = ++generation;
    ready = false; clearTimeout(timeout); token = crypto.randomUUID();
    message('Memuat template untuk preview draf…');
    frame?.remove(); frame = null;
    try {
      const html = await documentFor(folder,{data:latest,version,token,folder,parentOrigin:location.origin});
      if (request !== generation) return;
      frame = document.createElement('iframe'); frame.id = 'workspace-template-frame'; frame.title = 'Preview draf undangan '+currentId;
      frame.setAttribute('sandbox','allow-scripts'); frame.setAttribute('referrerpolicy','no-referrer');
      frame.srcdoc = html; viewport.replaceChildren(frame);
      timeout = setTimeout(() => message('Template belum selesai dimuat. Coba muat ulang preview.',true),15000);
    } catch (error) { if (request === generation) message(error.message || 'Preview belum dapat dimuat.',true); }
  }
  function resize() {
    const width = size === 'desktop' ? 1280 : 390;
    const available = Math.max(200,viewport.clientWidth);
    const scale = Math.min(1,available/width);
    viewport.style.setProperty('--preview-width',width+'px');
    viewport.style.setProperty('--preview-scale',scale);
    viewport.style.setProperty('--preview-height',Math.round(640/scale)+'px');
    for (const button of container.querySelectorAll('[data-preview-size]')) button.setAttribute('aria-pressed',String(button.dataset.previewSize === size));
  }
  function setup(region) {
    container = region; container.replaceChildren(); container.style.removeProperty('position'); container.style.removeProperty('top');
    const card = document.createElement('div'); card.className = 'workspace-preview-card';
    card.innerHTML = '<h2 id="workspace-preview-title">Preview draf undangan</h2><p class="workspace-editor-description">Mengikuti input editor, termasuk perubahan yang belum tersinkron. RSVP dan tautan eksternal dinonaktifkan di preview.</p><div class="workspace-preview-toolbar" role="group" aria-label="Ukuran preview"><button class="workspace-secondary" type="button" data-preview-size="mobile" aria-pressed="true">Mobile · 390 px</button><button class="workspace-secondary" type="button" data-preview-size="desktop" aria-pressed="false">Desktop · 1280 px</button></div><p id="workspace-template-status" role="status" aria-live="polite"></p><button id="workspace-preview-retry" type="button" class="workspace-secondary" hidden>Muat ulang preview</button><div class="workspace-template-viewport" id="workspace-template-viewport"></div><button type="button" class="workspace-secondary workspace-preview-live">Buka undangan aktif ↗</button>';
    container.append(card); viewport = $('workspace-template-viewport'); status = $('workspace-template-status'); retry = $('workspace-preview-retry');
    card.querySelector('.workspace-preview-live').onclick = () => viewLiveInvitation();
    for (const button of card.querySelectorAll('[data-preview-size]')) button.onclick = () => { size = button.dataset.previewSize; resize(); };
    retry.onclick = () => { if (folder) mount(); };
    new ResizeObserver(resize).observe(viewport);
    window.addEventListener('message',event => {
      if (!accepts(event,frame?.contentWindow,token)) return;
      if (event.data.type === 'ready') { ready = true; resize(); post('update'); if (!visible) post('pause'); }
      if (event.data.type === 'rendered' && event.data.version === version) { clearTimeout(timeout); message('Preview mengikuti draf editor.'); }
      if (event.data.type === 'notice') message(event.data.message);
      if (event.data.type === 'error') { clearTimeout(timeout); message(event.data.message,true); }
    });
    started = true; resize();
  }
  function load(order) {
    if (!started) return;
    visible = true;
    const nextFolder = folderFor(order.template);
    if (!nextFolder) {
      ++generation; clearTimeout(timer); clearTimeout(timeout); frame?.remove(); frame = null;
      folder = null; currentId = order.id; signature = null;
      message('Preview belum tersedia untuk template ini. Pilih template yang didukung.',false); return;
    }
    const changed = currentId !== order.id || folder !== nextFolder;
    currentId = order.id; folder = nextFolder;
    latest = draft(order); signature = JSON.stringify(latest); version++;
    if (changed || !frame) mount(); else send();
  }
  function refresh() {
    if (!started || !folder || !currentId || currentEdPesananId !== currentId) return;
    const candidate = collectEditorData(); if (!candidate) return;
    const data = draft(candidate), next = JSON.stringify(data);
    if (signature === next) return;
    latest = data; signature = next; version++;
    clearTimeout(timer); timer = setTimeout(send,350);
  }
  function visibility(show) { visible = show; if (!show) post('pause'); else resize(); }
  function leave() { clearTimeout(timer); visibility(false); }
  window.NirkaPreview = Object.freeze({setup,load,refresh,visibility,leave});
})();
