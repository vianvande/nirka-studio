import { loadOrder, request, arrayValue, imageURL, webURL, audioURL, accountsFor, eventTimestamp } from './data-service.mjs?v=laras-3';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let current;
let countdown;
let wishes = [];
let lightboxTrigger;
let sectionObserver;
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
};
const set = (id, value) => { $(id).textContent = value || ''; };
const shortName = name => String(name || '').trim().split(/\s+/)[0];
function dateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' }).format(date);
}
function photo(src, label, fallbackText, onFailure) {
  const wrap = el('div', 'portrait');
  const fallback = el('span', 'photo-placeholder', fallbackText);
  wrap.append(fallback);
  const url = imageURL(src);
  if (url) {
    const img = el('img'); img.src = url; img.alt = label; img.loading = 'lazy';
    img.addEventListener('load', () => { fallback.hidden = true; });
    img.addEventListener('error', () => { img.remove(); fallback.hidden = false; if (wrap.isConnected) onFailure?.(wrap); });
    wrap.append(img);
  }
  return wrap;
}
function makeProfile(data, gender) {
  const name = data[gender] || '';
  const card = el('article', 'profile-card');
  if (imageURL(data[gender + 'Photo'])) card.append(photo(data[gender + 'Photo'], name, shortName(name).slice(0, 1), wrap => { wrap.remove(); card.classList.add('text-profile'); updatePhotoLayout(); }));
  else card.classList.add('text-profile');
  card.append(el('span', 'eyebrow', gender === 'wanita' ? 'MEMPELAI WANITA' : 'MEMPELAI PRIA'));
  card.append(el('h3', '', name));
  const parents = [data[gender + 'Father'], data[gender + 'Mother']].filter(Boolean);
  if (parents.length) card.append(el('p', '', (gender === 'wanita' ? 'Putri dari ' : 'Putra dari ') + parents.join(' & ')));
  const handle = String(data[gender + 'Ig'] || '').trim();
  if (handle) {
    const link = el('a', 'text-link', 'Instagram ↗');
    const url = handle.startsWith('http') ? webURL(handle) : 'https://www.instagram.com/' + encodeURIComponent(handle.replace(/^@/, ''));
    if (url) { link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link); }
  }
  return card;
}
function renderEvents(data) {
  $('event-list').replaceChildren();
  ['akad', 'resepsi'].forEach((key, i) => {
    if (![data[key + 'Tgl'], data[key + 'Jam'], data[key + 'Lokasi']].some(Boolean)) return;
    const card = el('article', 'event-card');
    card.append(el('span', 'event-number', '0' + (i + 1)), el('h3', '', i ? 'Resepsi' : 'Akad Nikah'));
    card.append(el('p', 'event-date', dateLabel(data[key + 'Tgl'])), el('p', '', data[key + 'Jam'] || ''), el('p', 'venue', data[key + 'Lokasi'] || ''));
    const url = webURL(data[key + 'Link']);
    if (url) { const a = el('a', 'outline-button', 'Lihat lokasi ↗'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.append(a); }
    else if (current.mode === 'demo') card.append(el('span', 'sample-caption', 'Lokasi contoh · peta belum ditambahkan'));
    const starts = eventTimestamp(data[key + 'Tgl'], data[key + 'Jam']);
    if (starts !== null) {
      const escapeICS = value => String(value || '').replace(/\\/g, '\\\\').replace(/\r/g, '').replace(/\n/g, '\\n').replace(/[,;]/g, c => '\\' + c);
      const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nirka Studio//Laras//ID','BEGIN:VEVENT',
        'UID:' + encodeURIComponent(data.id || 'laras') + '-' + key + '@nirka-studio', 'DTSTAMP:' + stamp(Date.now()),
        'DTSTART:' + stamp(starts), 'SUMMARY:' + escapeICS((i ? 'Resepsi' : 'Akad Nikah') + ' — ' + [data.pria,data.wanita].filter(Boolean).join(' & ')),
        'LOCATION:' + escapeICS(data[key + 'Lokasi']), 'END:VEVENT','END:VCALENDAR'].join('\r\n');
      const save = el('a', 'outline-button', 'Simpan tanggal ↓');
      save.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); save.download = 'laras-' + key + '.ics'; card.append(save);
    }
    $('event-list').append(card);
  });
  $('events-section').hidden = !$('event-list').children.length;
  clearInterval(countdown);
  const target = eventTimestamp(data.akadTgl, data.akadJam) ?? eventTimestamp(data.resepsiTgl, data.resepsiJam);
  $('countdown-section').hidden = target === null;
  if (target === null) return;
  const tick = () => {
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
    [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].forEach((value, i) => set(['days', 'hours', 'minutes', 'seconds'][i], String(value).padStart(2, '0')));
    if (!seconds) { set('countdown-note', 'Hari yang dinantikan telah tiba.'); clearInterval(countdown); }
    else set('countdown-note', 'Menuju hari bahagia kami');
  };
  countdown = setInterval(tick, 1000); tick();
}
function renderStories(data) {
  const list = arrayValue(data.stories).filter(s => s && (s.title || s.desc)).slice(0, 3);
  $('love-story').hidden = !list.length;
  $('chapters').replaceChildren();
  list.forEach((item, i) => {
    const card = el('article', 'chapter');
    card.append(el('span', 'chapter-number', String(i + 1).padStart(2, '0')));
    const storyPhoto = imageURL(item.photo);
    if (storyPhoto) card.append(photo(storyPhoto, item.title || 'Cerita kami', 'LARAS'));
    card.append(el('h3', '', item.title || ''), el('p', '', item.desc || ''));
    $('chapters').append(card);
  });
}
function renderGallery(data) {
  $('gallery-grid').replaceChildren();
  const images = arrayValue(data.gallery).map(imageURL).filter(Boolean);
  $('gallery-section').hidden = !images.length;
  images.forEach((src, index) => {
    const button = el('button', 'gallery-item'); button.type = 'button'; button.setAttribute('aria-label', 'Perbesar foto ' + (index + 1));
    button.append(photo(src, 'Momen bersama ' + (index + 1), 'LARAS'));
    button.addEventListener('click', () => { lightboxTrigger = button; $('lightbox-image').src = src; $('lightbox-image').alt = 'Momen bersama ' + (index + 1); $('lightbox').showModal(); });
    $('gallery-grid').append(button);
  });

}
function renderGifts(data) {
  $('gift-list').replaceChildren();
  const accounts = accountsFor(data);
  $('gift-section').hidden = !accounts.length && !data.giftAddress;
  accounts.forEach(account => {
    const card = el('article', 'gift-card');
    card.append(el('span', 'eyebrow', account.bank || 'Rekening'), el('strong', 'account-number', account.acc || ''), el('p', '', account.name || ''));
    if (account.acc && current.mode !== 'demo') {
      const button = el('button', 'outline-button', 'Salin nomor rekening'); button.type = 'button';
      button.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(String(account.acc)); button.textContent = 'Tersalin ✓'; }
        catch { button.textContent = 'Gagal menyalin — salin nomor di atas'; }
      }); card.append(button);
    } else if (current.mode === 'demo') card.append(el('small', 'sample-caption', 'Contoh tampilan · bukan rekening pembayaran'));
    $('gift-list').append(card);
  });
  if (data.giftAddress) { const address = el('article', 'gift-card'); address.append(el('span', 'eyebrow', 'KIRIM TANDA KASIH'), el('p', '', data.giftAddress)); $('gift-list').append(address); }
}
function renderWishes() {
  $('wishes-list').replaceChildren();
  $('wishes-section').hidden = false;
  if (!wishes.length) { $('wishes-list').append(el('p', 'empty-state', 'Belum ada ucapan. Jadilah yang pertama mengirim doa baik.')); return; }
  wishes.slice(0, 50).forEach(wish => {
    const card = el('article', 'wish-card');
    card.append(el('strong', '', wish.name || 'Tamu'), el('span', 'wish-attendance', wish.attendance || wish.status || ''), el('p', '', wish.message || 'Terima kasih atas konfirmasinya.'));
    $('wishes-list').append(card);
  });
}
async function fetchWishes() {
  $('wishes-retry').hidden = true;
  try {
    wishes = await request('ucapan', { order_id: 'eq.' + current.data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '50' });
    renderWishes();
  } catch {
    $('wishes-section').hidden = false;
    $('wishes-list').replaceChildren(el('p', 'empty-state', 'Ucapan belum dapat dimuat.'));
    $('wishes-retry').hidden = false;
  }
}
function updatePhotoLayout() {
  const count = $('profiles').querySelectorAll('.portrait').length;
  $('profiles').dataset.photos = String(count);
  document.querySelector('.profiles-spread').classList.toggle('with-photos', count > 0);
}
function render(data) {
  const first = shortName(data.pria), second = shortName(data.wanita);
  const names = [first, second].filter(Boolean).join(' & ');
  document.querySelectorAll('.couple-names').forEach(node => { node.textContent = names; });
  document.title = names + ' · Nirka Studio';
  set('closing-names', names);
  set('cover-first', first);
  set('cover-second', second);
  $('cover').classList.toggle('compact-names', first.length + second.length > 18);
  set('hero-date', dateLabel(data.akadTgl || data.resepsiTgl));
  set('cover-date', dateLabel(data.akadTgl || data.resepsiTgl));
  set('quote-text', data.quote);
  set('quote-source', data.quoteRef);
  $('quote-section').hidden = !data.quote;
  $('profiles').replaceChildren(makeProfile(data, 'pria'), makeProfile(data, 'wanita'));
  updatePhotoLayout();
  const desktopCover = imageURL(data.cover);
  const coverSlot = $('cover-photo-slot');
  coverSlot.replaceChildren(); coverSlot.hidden = !desktopCover;
  $('cover').classList.toggle('with-photo', !!desktopCover);
  if (desktopCover) coverSlot.append(photo(desktopCover, 'Foto pasangan', '', wrap => { wrap.remove(); coverSlot.hidden = true; $('cover').classList.remove('with-photo'); }));
  const gallery = arrayValue(data.gallery).map(imageURL).filter(Boolean);
  $('welcome-photo').replaceChildren(photo(gallery[1] || gallery[0] || data.cover, 'Foto bersama pasangan', '', wrap => { wrap.remove(); $('welcome-photo').hidden = true; $('welcome').classList.remove('has-photo'); document.querySelector('.intro-spread').classList.remove('with-photo'); }));
  $('closing-photo').replaceChildren(photo(data.cover, 'Foto penutup pasangan', '', wrap => { wrap.remove(); $('closing-photo').hidden = true; }));
  $('welcome-photo').hidden = !gallery[0] && !desktopCover;
  $('closing-photo').hidden = !desktopCover;
  renderEvents(data); renderStories(data); renderGallery(data); renderGifts(data);
  $('celebration').hidden = $('events-section').hidden && $('countdown-section').hidden;
  $('welcome').classList.toggle('has-photo', !$('welcome-photo').hidden);
  document.querySelector('.intro-spread').classList.toggle('with-photo', !$('welcome-photo').hidden);
  document.querySelectorAll('.section-nav a').forEach(link => {
    const target = document.getElementById(link.hash.slice(1));
    link.hidden = !target || target.hidden;
  });
  $('mode-banner').hidden = current.mode === 'live';
  $('demo-options').hidden = current.mode !== 'demo';
  $('demo-with-photos').setAttribute('aria-current', params.get('demo') === 'photos' ? 'page' : 'false');
  $('demo-without-photos').setAttribute('aria-current', params.get('demo') !== 'photos' ? 'page' : 'false');
  set('mode-banner', current.mode === 'demo' ? 'PREVIEW DESAIN · DATA CONTOH' : current.mode === 'draft' ? 'PREVIEW DRAF · RSVP TIDAK DIKIRIM' : 'PREVIEW LOKAL · RSVP TIDAK DIKIRIM');
  set('rsvp-note', current.mode === 'live' ? 'Konfirmasi dan doa baikmu berarti bagi kami.' : current.mode === 'draft' ? 'Pengiriman RSVP dinonaktifkan di preview draf.' : 'Coba formulir ini. Pesan hanya tampil sementara di preview ini.');
  $('rsvp-name').value = (params.get('to') || '').slice(0, 100);
  wishes = arrayValue(data.ucapan); renderWishes();
  if (current.mode === 'live') void fetchWishes();
  window.NirkaDraftPreview?.rendered();
  window.dispatchEvent(new CustomEvent('invitation-ready', { detail: { names, music: audioURL(data.music), demo: current.mode === 'demo' } }));
  sectionObserver?.disconnect();
  document.querySelectorAll('.reveal-pending').forEach(node => node.classList.remove('reveal-pending'));
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending'); entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .06, rootMargin: '0px 0px -20px 0px' });
    const targets = document.querySelectorAll('.section-pad > .eyebrow, .section-title, .section-pad > .section-subtitle, .welcome-photo, .welcome-copy > *, .quote-section blockquote, .profile-card, .chapter, .countdown-grid, .event-card, .gallery-item, .gift-card, #rsvp-form, .wishes-section, .closing-copy');
    targets.forEach(node => {
      if (node.closest('[hidden]') && !node.closest('#story')) return;
      node.classList.remove('reveal-visible'); node.classList.add('motion-item', 'reveal-pending');
      const siblings = [...node.parentElement.children].filter(child => child.matches('.chapter,.gallery-item,.event-card,.gift-card'));
      node.style.setProperty('--reveal-delay', Math.max(0, siblings.indexOf(node) % 3) * 180 + 'ms');
      observer.observe(node);
    });
  }
}
async function init() {
  $('load-status').hidden = false;
  $('load-message').textContent = 'Menyiapkan cerita bahagia…';
  $('retry-load').hidden = true;
  $('open-button').disabled = true;
  $('cover').style.visibility = 'hidden';
  try {
    current = window.NirkaDraftPreview ? {data:window.NirkaDraftPreview.data,mode:'draft'} : await loadOrder(params);
    render(current.data);
    $('cover').style.visibility = '';
    $('load-status').hidden = true;
    $('open-button').disabled = false;
  } catch (error) {
    $('load-message').textContent = error.message || 'Undangan belum dapat dimuat.';
    $('retry-load').hidden = false;
  }
}
window.NirkaDraftPreview?.subscribe(() => { current = {data:window.NirkaDraftPreview.data,mode:'draft'}; render(current.data); });
$('retry-load').addEventListener('click', init);
$('wishes-retry').addEventListener('click', fetchWishes);
$('lightbox-close').addEventListener('click', () => $('lightbox').close());
$('lightbox').addEventListener('close', () => lightboxTrigger?.focus());
$('attendance').addEventListener('change', () => { $('guest-count').disabled = $('attendance').value !== 'Hadir'; });
$('rsvp-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!current || !form.reportValidity() || $('rsvp-submit').disabled) return;
  const name = $('rsvp-name').value.trim();
  if (!name) { $('rsvp-status').textContent = 'Nama wajib diisi.'; $('rsvp-name').focus(); return; }
  const attendance = $('attendance').value;
  const wish = { order_id: current.data.id, name, attendance, guests: attendance === 'Hadir' ? Math.min(10, Math.max(1, Number($('guest-count').value) || 1)) : 0, message: $('rsvp-message').value.trim() };
  $('rsvp-submit').disabled = true; set('rsvp-status', 'Menyimpan konfirmasi…');
  try {
    if (current.mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) });
    wishes.unshift(wish); renderWishes();
    set('rsvp-status', current.mode === 'live' ? 'Terima kasih! Konfirmasi kamu sudah tersimpan.' : 'Berhasil dicoba! Pesan ini hanya tampil di preview, tidak dikirim ke database.');
    $('rsvp-message').value = '';
  } catch { set('rsvp-status', 'Belum berhasil disimpan. Isianmu tetap ada; silakan coba lagi.'); }
  finally { $('rsvp-submit').disabled = false; }
});
void init();
