/* Runs only inside the opaque-origin preview frame. Never loaded by live invitations. */
function nirkaDraftRuntime(config) {
  'use strict';
  let data = config.data, version = config.version;
  const listeners = new Set();
  const send = (type,extra = {}) => parent.postMessage({channel:'nirka-draft',token:config.token,type,version,...extra},config.parentOrigin);
  const array = value => { if (Array.isArray(value)) return value; try { const result = JSON.parse(value); return Array.isArray(result) ? result : []; } catch { return []; } };
  // Older renderers use HTML templates. Keep their markup but strip executable
  // attributes/elements from dynamic HTML before it reaches the isolated DOM.
  const nativeHTML = Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  Object.defineProperty(Element.prototype,'innerHTML',{...nativeHTML,set(value) {
    const template = document.createElement('template'); nativeHTML.set.call(template,String(value));
    template.content.querySelectorAll('script,iframe,object,embed,base,meta,link,template').forEach(node => node.remove());
    for (const node of template.content.querySelectorAll('*')) for (const attr of [...node.attributes]) {
      if (/^on/i.test(attr.name) || attr.name === 'srcdoc' || (['href','src','xlink:href','action','formaction'].includes(attr.name) && !/^(https?:|data:image\/|#|\/|\.\/|\.\.\/)/i.test(attr.value))) node.removeAttribute(attr.name);
    }
    nativeHTML.set.call(this,nativeHTML.get.call(template));
  }});
  function resetLegacy() {
    if (['invitation-romantic','invitation-kala','invitation-laras','invitation-jejak','invitation-rilisan','invitation-teduh','invitation-dreamy','invitation-sekar','invitation-warta'].includes(config.folder)) return;
    const blank = ['hero-date','overlay-date','akad-datetime','akad-lokasi','resepsi-datetime','resepsi-lokasi','rsvp-deadline','quote-text','quote-ref','pria-ig','wanita-ig','gift-address-text','gift-address-name'];
    blank.forEach(id => { const node = document.getElementById(id); if (node) node.textContent = ''; });
    document.querySelectorAll('.hero-date,.overlay-date').forEach(node => node.textContent = '');
    ['love-story-container','gallery-container','gift-accounts-container','wishes-container'].forEach(id => document.getElementById(id)?.replaceChildren());
    for (const [id,field] of [['pria-photo','priaPhoto'],['wanita-photo','wanitaPhoto'],['closing-photo','cover']]) {
      const node = document.getElementById(id); if (node) { node.hidden = !data[field]; node.removeAttribute('src'); node.alt = field === 'cover' ? 'Foto cover pasangan' : data[field === 'priaPhoto' ? 'pria' : 'wanita'] || 'Foto pasangan'; }
    }
    document.querySelectorAll('.hero-arch img').forEach(node => { node.hidden = !data.cover; node.removeAttribute('src'); node.alt = 'Foto cover pasangan'; });
    document.querySelectorAll('.overlay-bg,.closing-bg').forEach(node => node.style.backgroundImage = 'none');
    for (const key of ['akad','resepsi']) {
      const button = document.getElementById(key+'-map-btn'); if (button) { button.disabled = !data[key+'Link']; button.onclick = null; }
    }
  }
  function rendered() {
    if (!['invitation-romantic','invitation-kala','invitation-laras','invitation-jejak','invitation-rilisan','invitation-teduh','invitation-dreamy','invitation-sekar','invitation-warta'].includes(config.folder)) {
      if (!data.pria) { const node = document.getElementById('pria-name'); if (node) node.textContent = 'Nama pria belum diisi'; }
      if (!data.wanita) { const node = document.getElementById('wanita-name'); if (node) node.textContent = 'Nama wanita belum diisi'; }
      const story = document.getElementById('love-story-section'); if (story) story.style.display = array(data.stories).length ? 'block' : 'none';
      const gallery = document.getElementById('gallery'); if (gallery) gallery.style.display = array(data.gallery).length ? 'block' : 'none';
      const hasAccounts = array(data.giftAcc).length || (typeof data.giftAcc === 'string' && data.giftAcc.trim() && !data.giftAcc.trim().startsWith('['));
      const gifts = document.getElementById('gift-accounts-container'); if (gifts) gifts.hidden = !hasAccounts;
      document.querySelectorAll('.countdown,.countdown-editorial-bar').forEach(node => { node.hidden = !data.akadTgl && !data.resepsiTgl; });
    }
    send('rendered');
  }
  window.NirkaDraftPreview = Object.freeze({active:true,get data() { return data; },subscribe:fn => listeners.add(fn),prepare:resetLegacy,rendered});
  window.addEventListener('message',event => {
    if (event.source !== parent || event.origin !== config.parentOrigin || event.data?.token !== config.token || event.data.channel !== 'nirka-draft') return;
    if (event.data.type === 'pause') { document.querySelectorAll('audio,video').forEach(node => node.pause()); window.dispatchEvent(new Event('nirka-preview-pause')); return; }
    if (event.data.type !== 'update' || event.data.version <= version) return;
    data = event.data.data; version = event.data.version;
    listeners.forEach(fn => fn());
  });
  document.addEventListener('submit',event => { event.preventDefault(); event.stopImmediatePropagation(); send('notice',{message:'RSVP tidak dikirim dari preview draf.'}); },true);
  window.open = () => { send('notice',{message:'Tautan eksternal tidak dibuka dari preview draf.'}); return null; };
  document.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (link) {
      event.preventDefault(); event.stopImmediatePropagation();
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) document.getElementById(href.slice(1))?.scrollIntoView({block:'start'});
      else send('notice',{message:'Tautan eksternal tidak dibuka dari preview draf.'});
    }
    const item = event.target.closest('.gallery-item');
    if (item?.querySelector('img') && window.openLightbox) window.openLightbox(item.querySelector('img').src);
  },true);
  document.addEventListener('DOMContentLoaded',() => {
    document.querySelectorAll('form').forEach(form => {
      const note = document.createElement('p'); note.textContent = 'Preview draf · RSVP dan ucapan tidak dikirim.'; note.setAttribute('role','note'); form.prepend(note);
      form.querySelectorAll('[type=submit]').forEach(button => { button.disabled = true; button.title = 'Pengiriman dinonaktifkan di preview'; });
    });
    send('ready');
  });
  window.addEventListener('unhandledrejection',() => send('error',{message:'Preview belum dapat diperbarui. Coba muat ulang preview.'}));
  window.addEventListener('error',event => { if (event.error) send('error',{message:'Renderer preview mengalami kendala. Muat ulang preview untuk mencoba lagi.'}); });
}
