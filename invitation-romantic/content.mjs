// Romantic Doodle · renders the order and runs the sticker album.
// Every value from the URL or the database is written as text, never as HTML.
import { loadOrder, request, arrayValue, imageURL, webURL, audioURL, accountsFor, eventTimestamp } from './data-service.mjs?v=stiker-7';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const SVG = 'http://www.w3.org/2000/svg';
const ROTATIONS = [-6, 5, -3, 7, -5, 4, -8, 6, -4];
// Fixed spots around the swans in the closing collage (percent of the collage box).
const COLLAGE = [[4, 2], [30, 0], [58, 3], [82, 8], [0, 44], [84, 46], [10, 80], [44, 86], [76, 82]];
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

let current;
let countdown;
let wishes = [];
let wishesShown = 6;
let galleryImages = [];
let lightboxIndex = 0;
let lightboxTrigger;
let pageObserver;
let revealObserver;
const collected = new Set();
let collageBuilt = false;

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
};
const set = (id, value) => { $(id).textContent = value || ''; };
const setAll = (selector, value) => document.querySelectorAll(selector).forEach(node => { node.textContent = value; });
const shortName = name => String(name || '').trim().split(/\s+/)[0] || '';
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value + 'T12:00:00Z'));

export function sticker(name, outline = true) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', name === 'swans' ? '0 0 120 100' : '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('stk');
  for (const cut of outline ? [true, false] : [false]) {
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', '#s-' + name);
    if (cut) use.setAttribute('class', 'cut');
    svg.append(use);
  }
  return svg;
}
function dateLabel(value, style = 'full') {
  if (!validDate(value)) return '';
  const options = style === 'long' ? { day: 'numeric', month: 'long', year: 'numeric' } : { dateStyle: 'full' };
  return new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z'));
}
const dotDate = value => validDate(value) ? value.split('-').reverse().join(' · ') : '';

// ---------- Photo stickers ----------
function photoSticker(src, alt, fallback, shape) {
  const wrap = el('div', 'photo-sticker');
  const frame = el('div', 'photo-shape shape-' + shape);
  const mono = el('span', 'mono', fallback);
  mono.setAttribute('aria-hidden', 'true');
  frame.append(mono);
  const url = imageURL(src);
  if (url) {
    const img = el('img');
    img.alt = alt; img.loading = 'lazy'; img.decoding = 'async'; img.src = url;
    img.addEventListener('load', () => { mono.hidden = true; });
    img.addEventListener('error', () => { img.remove(); mono.hidden = false; });
    frame.append(img);
  }
  wrap.append(frame);
  return wrap;
}

// ---------- Halaman awal ----------
const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
function renderHero(data, day) {
  const cover = imageURL(data.cover);
  const hero = $('p-sapaan');
  hero.classList.toggle('with-photo', !!cover);
  $('hero-photo').hidden = !cover;
  $('hero-plain').hidden = !!cover;
  const img = $('hero-img');
  if (cover) {
    img.hidden = false;
    img.alt = 'Foto ' + [data.wanita, data.pria].filter(Boolean).join(' dan ');
    img.onload = () => { img.previousElementSibling.hidden = true; };
    img.onerror = () => { img.hidden = true; img.previousElementSibling.hidden = false; };
    if (img.getAttribute('src') !== cover) img.src = cover;
  } else img.removeAttribute('src');
  // Cover letter: a small round photo above the names when there is one.
  $('letter-photo').hidden = !cover;
  if (cover && $('letter-img').getAttribute('src') !== cover) $('letter-img').src = cover;
  // Desktop panel: the cover photo replaces the big swan sticker.
  $('album-photo').hidden = !cover;
  $('album-swans').hidden = !!cover;
  if (cover && $('album-img').getAttribute('src') !== cover) { $('album-img').src = cover; $('album-img').alt = img.alt; }
  const chips = $('date-chips');
  chips.replaceChildren();
  if (validDate(day)) {
    const [y, m, d] = day.split('-');
    [[String(+d), ''], [SHORT_MONTHS[+m - 1], ''], [y, '']].forEach(([value]) => chips.append(el('span', '', value)));
  }
  const guest = (params.get('to') || '').trim();
  $('t-sapaan').textContent = guest ? 'Hai, ' + shortName(guest).slice(0, 24) + '!' : 'Hai, kamu!';
}

// Small stickers that float in the corners of each page: [sticker, side, top %, rotation].
const DECOS = {
  'p-kutipan': [['flower', 'l', 14, -12], ['butterfly', 'r', 64, 10]],
  'p-pasangan': [['star', 'r', 6, 12], ['flower', 'l', 70, -8]],
  'p-mundur': [['heart', 'l', 10, -10], ['star', 'r', 58, 14]],
  'p-acara': [['butterfly', 'l', 6, -10], ['heart', 'r', 86, 8]],
  'p-cerita': [['flower', 'r', 8, 10], ['heart', 'r', 78, -6]],
  'p-galeri': [['star', 'r', 4, 10], ['butterfly', 'l', 88, -14]],
  'p-hadiah': [['bow', 'r', 8, 12], ['heart', 'l', 76, -8]],
  'p-rsvp': [['flower', 'r', 5, 10], ['star', 'l', 40, -10], ['butterfly', 'r', 82, 8]],
  'p-penutup': [['butterfly', 'r', 4, 12], ['flower', 'l', 6, -10]]
};
function decorate() {
  for (const [id, list] of Object.entries(DECOS)) {
    const page = $(id);
    if (!page || page.querySelector(':scope > .deco')) continue;
    list.forEach(([name, side, top, rotation], i) => {
      const deco = sticker(name);
      deco.classList.add('deco', side === 'l' ? 'deco-l' : 'deco-r');
      deco.style.top = top + '%';
      deco.style.setProperty('--r', rotation + 'deg');
      deco.style.setProperty('--float-delay', (i * 1.3 + (top % 7) * .2).toFixed(1) + 's');
      page.prepend(deco);
    });
  }
}

// ---------- Couple ----------
function profile(data, gender) {
  const name = data[gender] || '';
  const card = el('article', 'profile');
  card.append(el('h3', '', name));
  const parents = [data[gender + 'Father'], data[gender + 'Mother']].filter(Boolean);
  if (parents.length) card.append(el('p', '', (gender === 'wanita' ? 'Putri dari ' : 'Putra dari ') + parents.join(' & ')));
  const handle = String(data[gender + 'Ig'] || '').trim();
  if (handle) {
    const url = handle.startsWith('http') ? webURL(handle) : 'https://www.instagram.com/' + encodeURIComponent(handle.replace(/^@/, ''));
    if (url) {
      const link = el('a', '', '@' + handle.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '') + ' ↗');
      link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      card.append(link);
    }
  }
  return card;
}
function renderCouple(data) {
  const photos = $('couple-photos');
  photos.replaceChildren(
    photoSticker(data.wanitaPhoto, data.wanita ? 'Foto ' + data.wanita : 'Foto mempelai wanita', shortName(data.wanita).slice(0, 1) || '♡', 1),
    photoSticker(data.priaPhoto, data.pria ? 'Foto ' + data.pria : 'Foto mempelai pria', shortName(data.pria).slice(0, 1) || '♡', 2)
  );
  const heart = sticker('heart'); heart.classList.add('couple-heart'); photos.append(heart);
  $('profiles').replaceChildren(profile(data, 'wanita'), profile(data, 'pria'));
}

// ---------- Countdown ----------
function renderCountdown(data) {
  clearInterval(countdown);
  const akad = eventTimestamp(data.akadTgl, data.akadJam);
  const target = akad ?? eventTimestamp(data.resepsiTgl, data.resepsiJam);
  $('p-mundur').hidden = target === null;
  if (target === null) return;
  const kind = akad !== null ? 'akad' : 'resepsi';
  const zone = (String(data[kind + 'Jam']).match(/WITA|WIT\b|WIB/i) || [''])[0].toUpperCase();
  const time = (String(data[kind + 'Jam']).match(/\d{1,2}[.:]\d{2}/) || [''])[0];
  const ids = ['days', 'hours', 'minutes', 'seconds'];
  let lastMinute;
  const tick = () => {
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
    [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      .forEach((value, i) => set(ids[i], String(value).padStart(2, '0')));
    const minute = Math.floor(seconds / 60);
    if (lastMinute !== undefined && minute !== lastMinute && !reduced.matches) {
      const box = $('minutes').parentElement; box.classList.remove('tick'); void box.offsetWidth; box.classList.add('tick');
    }
    lastMinute = minute;
    if (!seconds) { set('countdown-note', 'Hari bahagia sudah tiba ♡'); clearInterval(countdown); }
    else set('countdown-note', 'Menuju ' + (kind === 'akad' ? 'akad nikah' : 'resepsi') + ' · ' + dateLabel(data[kind + 'Tgl']) + ' · ' + time + ' ' + zone);
  };
  tick();
  countdown = setInterval(tick, 1000);
}

// ---------- Events ----------
function circle() {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 38 30'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', 'M6 19C1 9 13 2 24 3s13 10 8 17-21 9-27 1');
  svg.append(path);
  return svg;
}
function calendar(year, month, days) {
  const box = el('div', 'calendar');
  box.append(el('h3', '', MONTHS[month] + ' ' + year));
  const grid = el('div', 'cal-grid');
  grid.setAttribute('role', 'presentation');
  ['S', 'S', 'R', 'K', 'J', 'S', 'M'].forEach(d => grid.append(el('span', 'wd', d)));
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  for (let i = 0; i < first; i++) grid.append(el('span'));
  for (let d = 1; d <= count; d++) {
    const cell = el('span', days.has(d) ? 'on' : '', d);
    if (days.has(d)) cell.append(circle());
    grid.append(cell);
  }
  box.append(grid);
  return box;
}
const icsText = value => String(value || '').replace(/\\/g, '\\\\').replace(/[;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
export function icsFor(data, kind, names) {
  const date = data[kind + 'Tgl'];
  if (!validDate(date)) return null;
  const jam = String(data[kind + 'Jam'] || '');
  const start = eventTimestamp(date, jam);
  const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  let when;
  if (start !== null) {
    const times = jam.match(/\d{1,2}[.:]\d{2}/g) || [];
    const zone = (jam.match(/WITA|WIT\b|WIB/i) || [''])[0];
    let end = times[1] ? eventTimestamp(date, times[1] + ' ' + zone) : null;
    if (end === null || end <= start) end = start + 2 * 3600e3;
    when = ['DTSTART:' + stamp(start), 'DTEND:' + stamp(end)];
  } else {
    const next = new Date(date + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    when = ['DTSTART;VALUE=DATE:' + date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + next.toISOString().slice(0, 10).replace(/-/g, '')];
  }
  const title = (kind === 'akad' ? 'Akad Nikah ' : 'Resepsi ') + names;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Romantic Doodle//ID', 'BEGIN:VEVENT',
    'UID:' + (data.id || 'demo') + '-' + kind + '@nirka.studio', 'DTSTAMP:' + stamp(Date.now()), ...when,
    'SUMMARY:' + icsText(title), 'LOCATION:' + icsText(data[kind + 'Lokasi']), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
function renderEvents(data, names) {
  const list = $('event-list');
  list.replaceChildren();
  const months = new Map();
  ['akad', 'resepsi'].forEach(kind => {
    if (![data[kind + 'Tgl'], data[kind + 'Jam'], data[kind + 'Lokasi']].some(Boolean)) return;
    const card = el('article', 'event');
    const top = el('div', 'event-top');
    top.append(el('h3', '', kind === 'akad' ? 'Akad Nikah' : 'Resepsi'), el('span', 'label', String(data[kind + 'Jam'] || '').trim()));
    card.append(top);
    if (validDate(data[kind + 'Tgl'])) {
      card.append(el('p', '', dateLabel(data[kind + 'Tgl'])));
      const [y, m, d] = data[kind + 'Tgl'].split('-').map(Number);
      const key = y + '-' + m;
      if (!months.has(key)) months.set(key, { y, m: m - 1, days: new Set() });
      months.get(key).days.add(d);
    }
    if (data[kind + 'Lokasi']) card.append(el('p', 'venue', data[kind + 'Lokasi']));
    const actions = el('div', 'event-actions');
    const map = webURL(data[kind + 'Link']);
    if (map) { const a = el('a', 'btn btn-line', 'Buka peta ↗'); a.href = map; a.target = '_blank'; a.rel = 'noopener noreferrer'; actions.append(a); }
    if (validDate(data[kind + 'Tgl'])) {
      const save = el('button', 'btn btn-line', '+ Kalender'); save.type = 'button';
      save.setAttribute('aria-label', 'Simpan ' + (kind === 'akad' ? 'akad nikah' : 'resepsi') + ' ke kalender');
      save.addEventListener('click', () => {
        const text = icsFor(data, kind, names);
        if (!text) return;
        const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
        const a = el('a'); a.href = url; a.download = 'undangan-' + kind + '.ics'; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      });
      actions.append(save);
    }
    if (actions.children.length) card.append(actions);
    if (!map && current.mode === 'demo') card.append(el('span', 'sample', 'Lokasi contoh · peta belum ditambahkan'));
    list.append(card);
  });
  const cals = $('calendars');
  cals.replaceChildren(...[...months.values()].sort((a, b) => a.y - b.y || a.m - b.m).map(c => calendar(c.y, c.m, c.days)));
  const pin = sticker('pin'); pin.classList.add('event-pin');
  (cals.lastElementChild || list.firstElementChild)?.append(pin);
  cals.classList.toggle('two', cals.children.length > 1);
  $('p-acara').hidden = !list.children.length;
}

// ---------- Story ----------
function renderStories(data) {
  const list = arrayValue(data.stories).filter(s => s && (s.title || s.desc));
  const box = $('chapters');
  box.replaceChildren();
  const icons = ['heart', 'star', 'flower'];
  list.forEach((item, i) => {
    const li = el('li', 'chapter');
    const mark = el('div', 'chapter-mark');
    mark.setAttribute('aria-hidden', 'true');
    if (imageURL(item.photo)) {
      const photo = photoSticker(item.photo, '', String(i + 1), 3);
      photo.querySelector('img')?.setAttribute('alt', '');
      mark.append(photo);
    } else mark.append(sticker(icons[i % icons.length]));
    li.append(mark, el('h3', '', item.title || 'Bab ' + (i + 1)));
    if (item.desc) li.append(el('p', '', item.desc));
    box.append(li);
  });
  $('p-cerita').hidden = !list.length;
}

// ---------- Gallery + lightbox ----------
function renderGallery(data, showAll = false) {
  const grid = $('gallery-grid');
  grid.replaceChildren();
  galleryImages = arrayValue(data.gallery).map(item => imageURL(typeof item === 'string' ? item : item?.url || item?.src)).filter(Boolean);
  const shown = showAll ? galleryImages : galleryImages.slice(0, 6);
  shown.forEach((src, index) => {
    const button = el('button', 'gallery-item'); button.type = 'button';
    button.setAttribute('aria-label', 'Perbesar foto ' + (index + 1) + ' dari ' + galleryImages.length);
    button.append(photoSticker(src, 'Momen bersama ' + (index + 1), '♡', (index % 5) + 1));
    button.addEventListener('click', () => openLightbox(index, button));
    grid.append(button);
  });
  const more = $('gallery-more');
  more.hidden = showAll || galleryImages.length <= 6;
  more.textContent = 'Lihat semua (' + galleryImages.length + ')';
  if (!galleryImages.length && current.mode === 'demo') {
    ['heart', 'camera', 'flower', 'butterfly'].forEach((icon, i) => {
      const tile = el('div', 'gallery-placeholder photo-sticker');
      const frame = el('div', 'photo-shape shape-' + (i + 1));
      frame.append(sticker(icon, false), el('small', '', 'TEMPAT FOTO'));
      tile.append(frame);
      grid.append(tile);
    });
  }
  $('p-galeri').hidden = !grid.children.length;
}
function showLightbox() {
  $('lightbox-image').src = galleryImages[lightboxIndex];
  $('lightbox-image').alt = 'Momen bersama ' + (lightboxIndex + 1) + ' dari ' + galleryImages.length;
  const single = galleryImages.length < 2;
  $('lightbox-prev').hidden = single; $('lightbox-next').hidden = single;
}
function openLightbox(index, trigger) {
  lightboxIndex = index; lightboxTrigger = trigger;
  showLightbox();
  $('lightbox').showModal();
  $('lightbox-close').focus();
}
const stepLightbox = step => { lightboxIndex = (lightboxIndex + step + galleryImages.length) % galleryImages.length; showLightbox(); };

// ---------- Gifts ----------
async function copyText(button, text, card) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  try {
    await navigator.clipboard.writeText(String(text));
    button.textContent = 'Tersalin ✓';
    card.classList.add('copied');
  } catch {
    button.textContent = 'Salin manual';
    const target = card.querySelector('[data-copy]');
    if (target) { const range = document.createRange(); range.selectNodeContents(target); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); }
  }
  setTimeout(() => { button.textContent = original; card.classList.remove('copied'); }, 2400);
}
function renderGifts(data) {
  const list = $('gift-list');
  list.replaceChildren();
  accountsFor(data).forEach(account => {
    const card = el('article', 'gift');
    card.append(el('p', 'label', [account.bank || 'Rekening', account.name ? 'a.n. ' + account.name : ''].filter(Boolean).join(' · ')));
    const row = el('div', 'gift-row');
    const number = el('span', 'gift-number', account.acc || ''); number.dataset.copy = '';
    row.append(number);
    if (account.acc && current.mode !== 'demo') {
      const button = el('button', 'btn copy', 'Salin'); button.type = 'button';
      button.setAttribute('aria-label', 'Salin nomor rekening ' + (account.bank || ''));
      button.addEventListener('click', () => copyText(button, account.acc, card));
      row.append(button);
    }
    card.append(row);
    if (current.mode === 'demo') card.append(el('span', 'sample', 'Contoh tampilan · bukan rekening pembayaran'));
    list.append(card);
  });
  if (data.giftAddress) {
    const card = el('article', 'gift');
    const address = el('p', 'address', data.giftAddress); address.dataset.copy = '';
    card.append(el('p', 'label', 'Kirim kado'), address);
    if (current.mode !== 'demo') {
      const button = el('button', 'btn copy', 'Salin alamat'); button.type = 'button';
      button.addEventListener('click', () => copyText(button, data.giftAddress, card));
      card.append(button);
    }
    list.append(card);
  }
  $('p-hadiah').hidden = !list.children.length;
}

// ---------- Wishes ----------
function renderWishes(fresh = false) {
  const list = $('wishes-list');
  list.replaceChildren();
  if (!wishes.length) { list.append(el('p', 'empty', 'Jadilah yang pertama menitipkan doa ♡')); $('wishes-more').hidden = true; return; }
  wishes.slice(0, wishesShown).forEach((wish, i) => {
    const bubble = el('article', 'bubble' + (fresh && i === 0 ? ' new' : ''));
    const status = wish.attendance || wish.status || '';
    bubble.append(el('b', '', (wish.name || 'Tamu') + (status ? ' · ' + (status === 'Tidak Hadir' ? 'Belum bisa hadir' : status) : '')));
    bubble.append(el('p', '', wish.message || 'Terima kasih atas konfirmasinya.'));
    list.append(bubble);
  });
  $('wishes-more').hidden = wishes.length <= wishesShown;
}
async function fetchWishes() {
  $('wishes-retry').hidden = true;
  try {
    wishes = await request('ucapan', { order_id: 'eq.' + current.data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '50' });
    renderWishes();
  } catch {
    $('wishes-list').replaceChildren(el('p', 'empty', 'Ucapan belum dapat dimuat.'));
    $('wishes-retry').hidden = false;
  }
}

// ---------- Album: slots, sheet, collage ----------
const visiblePages = () => [...document.querySelectorAll('.page[data-sticker]')].filter(page => !page.hidden);
function slotFor(name, rotation) {
  const slot = el('span', 'slot');
  slot.style.setProperty('--r', rotation + 'deg');
  slot.append(sticker(name));
  return slot;
}
function albumButton(page, i, n) {
  const li = el('li');
  const button = el('button', 'slot-button'); button.type = 'button';
  button.dataset.target = page.id;
  button.append(slotFor(page.dataset.sticker, ROTATIONS[i % ROTATIONS.length]), el('span', '', page.dataset.label));
  button.addEventListener('click', () => jump(page.id));
  li.append(button);
  return li;
}
function buildAlbum() {
  const pages = visiblePages();
  const n = pages.length;
  pages.forEach((page, i) => {
    page.querySelector('.page-no').textContent = 'Stiker ' + (i + 1) + ' / ' + n;
    const slot = page.querySelector('.page-head .slot');
    slot.style.setProperty('--r', ROTATIONS[i % ROTATIONS.length] + 'deg');
    slot.replaceChildren(sticker(page.dataset.sticker));
    page.classList.toggle('stuck', collected.has(page.id));
  });
  for (const id of [...collected]) if (!pages.some(page => page.id === id)) collected.delete(id);
  $('album-desk').replaceChildren(...pages.map((page, i) => albumButton(page, i, n)));
  $('album-sheet').replaceChildren(...pages.map((page, i) => albumButton(page, i, n)));
  updateAlbum();
}
function updateAlbum() {
  const pages = visiblePages();
  document.querySelectorAll('.slot-button').forEach(button => {
    const page = $(button.dataset.target);
    const has = collected.has(button.dataset.target);
    button.querySelector('.slot').classList.toggle('stuck', has);
    button.setAttribute('aria-label', 'Ke bagian ' + page.dataset.label + (has ? ' (stiker terkumpul)' : ' (stiker belum terkumpul)'));
  });
  setAll('.sticker-count', collected.size + ' / ' + pages.length);
  const stack = $('stack');
  const last = pages.filter(page => collected.has(page.id)).slice(-2);
  stack.replaceChildren(...(last.length ? last.map(page => sticker(page.dataset.sticker)) : [el('span', 'empty-stack')]));
}
function collect(page, fresh = true) {
  if (!page || collected.has(page.id) || page.hidden) return;
  collected.add(page.id);
  page.classList.add('stuck');
  const animate = fresh && !reduced.matches;
  const slots = [page.querySelector('.page-head .slot'), ...document.querySelectorAll(`.slot-button[data-target="${page.id}"] .slot`)];
  slots.forEach(slot => { if (slot) { slot.classList.toggle('fresh', animate); slot.classList.add('stuck'); } });
  updateAlbum();
}
function setCurrent(page) {
  document.querySelectorAll('.slot-button').forEach(button => {
    const on = button.dataset.target === page.id;
    button.classList.toggle('current-btn', on);
    button.querySelector('.slot').classList.toggle('current', on && !collected.has(page.id));
    if (on) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
  });
}
function fillCollage() {
  const pages = visiblePages();
  pages.forEach(page => collect(page, true));
  if (collageBuilt) return;
  collageBuilt = true;
  const box = $('collage');
  box.querySelectorAll('.piece').forEach(node => node.remove());
  pages.forEach((page, i) => {
    const piece = sticker(page.dataset.sticker);
    const [x, y] = COLLAGE[i % COLLAGE.length];
    piece.classList.add('piece');
    if (!reduced.matches) piece.classList.add('fresh');
    piece.style.left = x + '%'; piece.style.top = y + '%';
    piece.style.setProperty('--r', ROTATIONS[(i + 3) % ROTATIONS.length] * 1.6 + 'deg');
    piece.style.setProperty('--delay', (i * .09) + 's');
    box.append(piece);
  });
}
function resetAlbum() {
  collected.clear();
  collageBuilt = false;
  $('collage').querySelectorAll('.piece').forEach(node => node.remove());
  document.querySelectorAll('.page').forEach(page => { page.classList.remove('stuck'); });
  buildAlbum();
  observePages();
}
function jump(id) {
  const page = $(id);
  if (!page) return;
  if ($('sheet').open) $('sheet').close();
  page.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
  page.querySelector('.page-title, h2')?.focus({ preventScroll: true });
}
function observePages() {
  pageObserver?.disconnect();
  revealObserver?.disconnect();
  if (!('IntersectionObserver' in window)) { visiblePages().forEach(page => collect(page, false)); return; }
  // A page counts as read once it crosses the middle band of the screen.
  pageObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (entry.target.id === 'p-penutup') { fillCollage(); return; }
      collect(entry.target); setCurrent(entry.target);
    });
  }, { rootMargin: '-35% 0px -45% 0px', threshold: 0 });
  [...visiblePages(), $('p-penutup')].forEach(page => pageObserver.observe(page));
  if (reduced.matches) return;
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('pending'); entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  document.querySelectorAll('.page:not([hidden])').forEach((page, i) => {
    if (page.classList.contains('revealed')) return;
    if (i === 0) { page.classList.add('revealed'); return; }
    page.classList.add('pending');
    revealObserver.observe(page);
  });
}

// ---------- Render ----------
function render(data) {
  const names = [shortName(data.wanita), shortName(data.pria)].filter(Boolean).join(' & ') || 'Kami berdua';
  setAll('.couple-names', names);
  document.title = names + ' · Nirka Studio';
  const guest = (params.get('to') || '').trim().slice(0, 160) || 'Bapak/Ibu/Saudara/i';
  setAll('.guest-name', guest);
  const day = data.akadTgl || data.resepsiTgl;
  set('cover-date', dotDate(day));
  set('hero-date', dateLabel(day));
  renderHero(data, day);
  setAll('.event-day', dateLabel(day, 'long'));
  set('quote-text', data.quote);
  $('quote-text').classList.toggle('long', String(data.quote || '').length > 180);
  set('quote-source', data.quoteRef);
  $('p-kutipan').hidden = !data.quote;
  renderCouple(data);
  renderCountdown(data);
  renderEvents(data, names);
  renderStories(data);
  renderGallery(data);
  renderGifts(data);
  $('mode-banner').hidden = current.mode === 'live';
  set('mode-banner', current.mode === 'demo' ? 'Preview desain · data contoh' : current.mode === 'draft' ? 'Preview draf · RSVP tidak dikirim' : 'Preview lokal · RSVP tidak dikirim');
  if (current.mode === 'demo') {
    // Let visitors compare the photo and photo-free versions of the demo.
    const next = new URLSearchParams(location.search);
    const photos = next.get('demo') === 'photos';
    if (photos) next.delete('demo'); else next.set('demo', 'photos');
    next.set('open', '1');
    const toggle = el('a', 'banner-link', photos ? 'Versi tanpa foto' : 'Versi dengan foto');
    toggle.href = '?' + next.toString();
    $('mode-banner').append(' · ', toggle);
  }
  set('rsvp-note', current.mode === 'live' ? 'Konfirmasi dan doa baikmu berarti bagi kami.' : current.mode === 'draft' ? 'Pengiriman RSVP dinonaktifkan di preview draf.' : 'Coba formulir ini. Balasan hanya tampil sementara di preview ini.');
  if (!$('rsvp-name').value) $('rsvp-name').value = (params.get('to') || '').trim().slice(0, 100);
  $('made-by').href = 'studio.html' + location.search;
  wishes = arrayValue(data.ucapan); renderWishes();
  if (current.mode === 'live') void fetchWishes();
  decorate();
  buildAlbum();
  observePages();
  window.NirkaDraftPreview?.rendered();
  window.dispatchEvent(new CustomEvent('invitation-ready', { detail: { names, music: audioURL(data.music), demo: current.mode === 'demo' } }));
}

async function init() {
  $('load-status').hidden = false;
  set('load-message', 'Menyiapkan album cerita…');
  $('retry-load').hidden = true;
  $('open-button').disabled = true;
  $('cover').style.visibility = 'hidden';
  try {
    current = window.NirkaDraftPreview ? { data: window.NirkaDraftPreview.data, mode: 'draft' } : await loadOrder(params);
    render(current.data);
    $('cover').style.visibility = '';
    $('load-status').hidden = true;
    $('open-button').disabled = false;
  } catch (error) {
    set('load-message', error.message || 'Undangan belum dapat dimuat.');
    $('retry-load').hidden = false;
  }
}

window.NirkaDraftPreview?.subscribe(() => { current = { data: window.NirkaDraftPreview.data, mode: 'draft' }; render(current.data); });
window.addEventListener('invitation-opened', () => { observePages(); });
window.addEventListener('invitation-replay', resetAlbum);
$('retry-load').addEventListener('click', init);
$('wishes-retry').addEventListener('click', fetchWishes);
$('wishes-more').addEventListener('click', () => { wishesShown += 6; renderWishes(); });
$('gallery-more').addEventListener('click', () => { renderGallery(current.data, true); });
$('lightbox-close').addEventListener('click', () => $('lightbox').close());
$('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
$('lightbox-next').addEventListener('click', () => stepLightbox(1));
$('lightbox').addEventListener('keydown', event => {
  if (galleryImages.length < 2) return;
  if (event.key === 'ArrowLeft') stepLightbox(-1);
  if (event.key === 'ArrowRight') stepLightbox(1);
});
$('lightbox').addEventListener('click', event => { if (event.target === $('lightbox')) $('lightbox').close(); });
$('lightbox').addEventListener('close', () => lightboxTrigger?.focus());

const form = $('rsvp-form');
const attendance = () => form.querySelector('input[name="attendance"]:checked')?.value || 'Hadir';
form.addEventListener('change', event => { if (event.target.name === 'attendance') $('guests').hidden = attendance() !== 'Hadir'; });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!current || $('rsvp-submit').disabled) return;
  const status = $('rsvp-status');
  const name = $('rsvp-name').value.trim();
  if (!name) { status.textContent = 'Nama wajib diisi.'; status.classList.add('bad'); $('rsvp-name').focus(); return; }
  const going = attendance() === 'Hadir';
  const guests = Number(form.querySelector('input[name="guests"]:checked')?.value) || 1;
  const wish = { order_id: current.data.id, name: name.slice(0, 100), attendance: going ? 'Hadir' : 'Tidak Hadir', guests: going ? Math.min(10, Math.max(1, guests)) : 0, message: $('rsvp-message').value.trim().slice(0, 1500) };
  $('rsvp-submit').disabled = true;
  status.classList.remove('bad');
  status.textContent = 'Menempelkan balasan…';
  try {
    if (current.mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) });
    wishes.unshift(wish); renderWishes(true);
    status.textContent = current.mode === 'live' ? 'Terima kasih! Balasanmu sudah tertempel ♡' : 'Berhasil dicoba! Balasan ini hanya tampil di preview, tidak dikirim.';
    $('rsvp-message').value = '';
  } catch {
    status.textContent = 'Belum berhasil disimpan. Isianmu tetap ada; silakan coba lagi.';
    status.classList.add('bad');
  } finally { $('rsvp-submit').disabled = false; }
});

void init();
