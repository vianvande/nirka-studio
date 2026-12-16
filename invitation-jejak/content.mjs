import { loadOrder, request, arrayValue, imageURL, webURL, audioURL, accountsFor, eventTimestamp } from './data-service.mjs?v=jejak-1';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let current, countdownTimer, wishes = [], lightboxTrigger, revealObserver, coupleNames = '';

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
};
const set = (id, value) => { $(id).textContent = value || ''; };
const pad = n => String(n).padStart(2, '0');
const shortName = name => String(name || '').trim().split(/\s+/)[0] || '';
const initials = name => String(name || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();

function dateLabel(value, style = 'full') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { dateStyle: style, timeZone: 'Asia/Jakarta' }).format(date);
}
function dotDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  return m ? `${m[3]} · ${m[2]} · ${m[1]}` : '';
}
function photo(src, alt, onFailure) {
  const url = imageURL(src);
  if (!url) return null;
  const img = el('img'); img.src = url; img.alt = alt; img.loading = 'lazy'; img.decoding = 'async';
  img.addEventListener('error', () => { img.remove(); onFailure?.(); });
  return img;
}

/* Page 2 · Passport data page */
function person(data, gender) {
  const name = data[gender] || '';
  const card = el('article', 'dp-person');
  const frame = el('div', 'dp-photo'), ghost = el('div', 'dp-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  const mono = el('span', 'mono', initials(name) || '—'), ghostMono = el('span', 'mono', initials(name) || '—');
  frame.append(mono); ghost.append(ghostMono);
  const img = photo(data[gender + 'Photo'], name, () => { mono.hidden = false; ghostMono.hidden = false; ghost.querySelector('img')?.remove(); });
  if (img) { mono.hidden = true; ghostMono.hidden = true; frame.append(img); const copy = img.cloneNode(); copy.alt = ''; ghost.append(copy); }
  const fields = el('dl', 'dp-fields');
  const row = (label, value, cls) => { const d = el('div'); const dd = el('dd', cls || '', value); d.append(el('dt', '', label), dd); fields.append(d); return dd; };
  const nameDD = row('Nama / Name', name, 'dp-name'); nameDD.dataset.type = name; nameDD.setAttribute('aria-label', name);
  const parents = [data[gender + 'Father'], data[gender + 'Mother']].filter(Boolean);
  if (parents.length) row(gender === 'wanita' ? 'Putri dari' : 'Putra dari', parents.join(' & '));
  row('Peran', gender === 'wanita' ? 'Mempelai wanita' : 'Mempelai pria');
  const sign = row('Tanda tangan', shortName(name), 'dp-sign'); sign.setAttribute('aria-hidden', 'true');
  card.append(frame, fields, ghost);
  return card;
}
const mrzLine = (name, tail) => ('P<IDN' + String(name || '').toUpperCase().replace(/[^A-Z]+/g, '<') + '<'.repeat(44)).slice(0, 36 - tail.length) + tail;
function renderProfiles(data) {
  const list = [];
  if (data.wanita) list.push(person(data, 'wanita'));
  if (data.wanita && data.pria) { const join = el('div', 'dp-join'); join.setAttribute('aria-hidden', 'true'); join.append(el('span', 'dp-emboss', '&')); list.push(join); }
  if (data.pria) list.push(person(data, 'pria'));
  $('profiles').replaceChildren(...list);
  $('mempelai').hidden = !list.length;
  const date = (data.akadTgl || data.resepsiTgl || '').replace(/^\d{2}(\d{2})-(\d{2})-(\d{2})$/, '$1$2$3');
  set('mrz', [data.wanita && mrzLine(data.wanita, '<<' + date), data.pria && mrzLine(data.pria, '<<' + date)].filter(Boolean).join('\n'));
}

/* Page 3 · Entry stamps */
const SHAPES = ['circle', 'rect', 'oval', 'ticket'], INKS = ['teal', 'navy', 'red', 'violet'], TILTS = [-9, 7, -4, 10, -7, 5];
let sheetTrigger;
function renderStories(data) {
  const list = arrayValue(data.stories).filter(s => s && (s.title || s.desc)).slice(0, 6);
  $('kisah').hidden = !list.length;
  const field = $('route');
  field.querySelectorAll('.estamp').forEach(n => n.remove());
  field.classList.toggle('single', list.length === 1);
  list.forEach((item, i) => {
    const dest = i === list.length - 1;
    const [place, year] = String(item.title || '').split('·').map(s => s.trim());
    const b = el('button', 'estamp ' + (dest ? 'circle dest ink-red' : SHAPES[i % 4] + ' ink-' + INKS[i % 4]));
    b.type = 'button';
    b.style.setProperty('--r', TILTS[i % 6] + 'deg');
    b.style.setProperty('--d', i * 280 + 'ms');
    if (!dest) { b.style.setProperty('--x', (i % 2 ? -4 : 6) + 'px'); b.style.setProperty('--y', (i % 2 ? 30 : 0) + 'px'); }
    b.append(el('small', '', dest && list.length > 1 ? 'Tujuan' : 'Arrival · ' + pad(i + 1)), el('b', '', place || 'Pemberhentian ' + (i + 1)));
    if (year) b.append(el('span', '', year));
    b.setAttribute('aria-label', 'Cerita ' + (i + 1) + ': ' + (item.title || 'tanpa judul') + '. Buka cerita');
    b.addEventListener('click', () => openStory(item, b, i, dest && list.length > 1));
    field.append(b);
  });
  layoutRoute();
}
function layoutRoute() {
  const field = $('route'), svg = $('stamp-route');
  const stamps = [...field.querySelectorAll('.estamp')];
  const box = field.getBoundingClientRect();
  if (!box.width || stamps.length < 2) { $('stamp-path').setAttribute('d', ''); $('stamp-mask-path').setAttribute('d', ''); return; }
  const pts = stamps.map(s => { const r = s.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]; });
  let d = 'M' + pts[0].map(Math.round).join(' ');
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${Math.round((x0 + x1) / 2 + (i % 2 ? 40 : -40))} ${Math.round((y0 + y1) / 2)} ${Math.round(x1)} ${Math.round(y1)}`;
  }
  svg.setAttribute('viewBox', `0 0 ${Math.round(box.width)} ${Math.round(box.height)}`);
  $('stamp-path').setAttribute('d', d); $('stamp-mask-path').setAttribute('d', d);
}
if ('ResizeObserver' in window) new ResizeObserver(() => layoutRoute()).observe($('route'));
function openStory(item, trigger, i, dest) {
  sheetTrigger = trigger;
  set('sheet-kicker', dest ? 'Tujuan berikutnya' : 'Cap ' + pad(i + 1) + ' · catatan perjalanan');
  set('sheet-place', item.title || 'Pemberhentian ' + (i + 1));
  set('sheet-text', item.desc || '');
  const box = $('sheet-photo'); box.replaceChildren(); box.hidden = true;
  const img = photo(item.photo, item.title || 'Momen kami', () => { box.hidden = true; });
  if (img) { box.append(img); box.hidden = false; }
  $('story-sheet').showModal();
}
$('sheet-close').addEventListener('click', () => $('story-sheet').close());
$('story-sheet').addEventListener('click', event => { if (event.target === $('story-sheet')) $('story-sheet').close(); });
$('story-sheet').addEventListener('close', () => sheetTrigger?.focus());

/* Page 4 · Departure board */
function buildFlaps() {
  const box = $('flaps'); box.replaceChildren();
  [['Hari', 3], ['Jam', 2], ['Menit', 2]].forEach(([label, n]) => {
    const unit = el('div', 'unit'); const digits = el('div', 'digits');
    for (let i = 0; i < n; i++) { const f = el('div', 'flap'); f.append(el('span', '', '0')); digits.append(f); }
    unit.append(digits, el('small', '', label)); box.append(unit);
  });
}
function setFlaps(values) {
  const units = $('flaps').querySelectorAll('.unit');
  values.forEach((v, i) => {
    const flaps = units[i].querySelectorAll('.flap');
    const str = String(v).padStart(flaps.length, '0').slice(-flaps.length);
    flaps.forEach((f, j) => {
      const span = f.firstChild;
      if (span.textContent !== str[j]) { span.textContent = str[j]; if (!reduced) { f.classList.remove('flip'); void f.offsetWidth; f.classList.add('flip'); } }
    });
  });
}
const clockFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
function renderCountdown(data) {
  clearInterval(countdownTimer);
  const key = eventTimestamp(data.akadTgl, data.akadJam) !== null ? 'akad' : 'resepsi';
  const target = eventTimestamp(data[key + 'Tgl'], data[key + 'Jam']);
  $('countdown').hidden = target === null;
  set('board-date', dateLabel(data[key + 'Tgl']));
  $('calendar-link').hidden = target === null;
  const tickClock = () => set('dep-clock', clockFmt.format(new Date()).replace('.', ':'));
  tickClock();
  if (target === null) { countdownTimer = setInterval(tickClock, 15000); return; }
  buildFlaps();
  const tick = () => {
    tickClock();
    const s = Math.floor((target - Date.now()) / 1000);
    const sameDay = new Date(target).toDateString() === new Date().toDateString();
    if (s <= 0) {
      const after = !sameDay || s < -12 * 3600;
      $('flaps').replaceChildren(el('div', 'board-word', after ? 'Arrived' : 'Boarding now'));
      set('board-status', after ? 'Landed' : 'Boarding');
      set('countdown-text', after ? 'Acara telah berlangsung. Terima kasih atas doanya.' : 'Hari ini hari bahagia kami.');
      $('calendar-link').hidden = after;
      return;
    }
    const d = Math.min(999, Math.floor(s / 86400)), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    setFlaps([d, h, m]);
    set('countdown-text', `${d} hari ${h} jam ${m} menit lagi menuju hari bahagia kami.`);
  };
  tick(); countdownTimer = setInterval(tick, 1000);
  const escapeICS = v => String(v || '').replace(/\\/g, '\\\\').replace(/\r/g, '').replace(/\n/g, '\\n').replace(/[,;]/g, c => '\\' + c);
  const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Jejak//ID', 'BEGIN:VEVENT',
    'UID:' + encodeURIComponent(data.id || 'jejak') + '-' + key + '@nirka-studio', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(target),
    'SUMMARY:' + escapeICS((key === 'akad' ? 'Akad Nikah' : 'Resepsi') + ' — ' + [data.wanita, data.pria].filter(Boolean).join(' & ')),
    'LOCATION:' + escapeICS(data[key + 'Lokasi']), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  $('calendar-link').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}
const flapText = (tag, cls, text) => { const n = el(tag, 'solari ' + cls, text); n.dataset.text = text; return n; };
function solari(node, delay) {
  const final = node.dataset.text || ''; if (reduced || !final) return;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  setTimeout(() => {
    let frame = 0;
    const timer = setInterval(() => {
      frame++;
      node.textContent = [...final].map((c, i) => /[\s.:·—-]/.test(c) || frame > i * 1.3 + 5 ? c : chars[Math.random() * chars.length | 0]).join('');
      if (frame > final.length * 1.3 + 5) { clearInterval(timer); node.textContent = final; }
    }, 45);
  }, delay);
}
function renderEvents(data) {
  const list = $('event-list'); list.replaceChildren();
  ['akad', 'resepsi'].forEach((key, i) => {
    if (![data[key + 'Tgl'], data[key + 'Jam'], data[key + 'Lokasi']].some(Boolean)) return;
    const title = key === 'akad' ? 'Akad nikah' : 'Resepsi';
    const row = el('article', 'dep-row'); row.style.setProperty('--d', i * 300 + 'ms');
    row.setAttribute('aria-label', [title, dateLabel(data[key + 'Tgl']), data[key + 'Jam'], data[key + 'Lokasi']].filter(Boolean).join(', '));
    const time = ((data[key + 'Jam'] || '').match(/\d{1,2}[.:]\d{2}/) || ['--.--'])[0].replace(':', '.');
    row.append(flapText('span', 'dep-time', time));
    const main = el('div', 'dep-main'); main.append(flapText('b', 'dep-title', title.toUpperCase()));
    if (data[key + 'Lokasi']) main.append(el('span', '', data[key + 'Lokasi']));
    const when = [dateLabel(data[key + 'Tgl']), data[key + 'Jam']].filter(Boolean).join(' · ');
    if (when) main.append(el('span', '', when));
    const side = el('div', 'dep-side');
    const ts = eventTimestamp(data[key + 'Tgl'], data[key + 'Jam']);
    side.append(el('span', 'dep-status', ts !== null && ts < Date.now() - 6 * 3600e3 ? 'Landed' : 'On time'));
    const mapURL = webURL(data[key + 'Link']) || (data[key + 'Lokasi'] ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(data[key + 'Lokasi']) : '');
    if (mapURL) {
      const a = el('a', 'dep-map', 'Gate ↗'); a.href = mapURL; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', 'Lihat lokasi ' + title.toLowerCase() + ' di peta'); side.append(a);
    }
    row.append(main, side); list.append(row);
  });
  $('acara').hidden = !list.children.length && $('countdown').hidden;
}

/* Page 5 · Scrapbook */
function renderGallery(data) {
  const grid = $('gallery-grid'); grid.replaceChildren();
  const images = arrayValue(data.gallery).map(imageURL).filter(Boolean).slice(0, 8);
  $('galeri').hidden = !images.length;
  const tilts = [-3, 4, 2, -4, 3, -2], tape = [-6, 5, -3, 8];
  images.forEach((src, i) => {
    const b = el('button', 'snap ' + (images.length === 1 ? 'solo' : 'abcd'[i % 4])); b.type = 'button';
    b.setAttribute('aria-label', 'Perbesar foto ' + (i + 1));
    b.style.setProperty('--r', tilts[i % tilts.length] + 'deg'); b.style.setProperty('--tr', tape[i % 4] + 'deg'); b.style.setProperty('--d', (i % 4) * 140 + 'ms');
    const img = photo(src, 'Momen bersama ' + (i + 1), () => { b.remove(); if (!grid.children.length) $('galeri').hidden = true; });
    b.append(img);
    b.addEventListener('click', () => { lightboxTrigger = b; $('lightbox-image').src = src; $('lightbox-image').alt = 'Momen bersama ' + (i + 1); $('lightbox').showModal(); });
    grid.append(b);
  });
}

/* Page 7 · Luggage tags */
function renderGifts(data) {
  const list = $('gift-list'); list.replaceChildren();
  const accounts = accountsFor(data);
  $('hadiah').hidden = !accounts.length && !data.giftAddress;
  const hang = (i, ...children) => {
    const wrap = el('div', 'tag-wrap'); wrap.style.setProperty('--d', i * 260 + 'ms');
    const tag = el('article', 'tag'); const hole = el('span', 'tag-hole'); hole.setAttribute('aria-hidden', 'true');
    tag.append(hole, ...children); wrap.append(tag); list.append(wrap); return tag;
  };
  accounts.forEach((account, i) => {
    const tag = hang(i, el('span', 'tag-kicker', 'Bagasi · ' + (account.bank || 'Rekening')), el('b', 'acc', account.acc || ''), el('span', 'who', 'a.n. ' + (account.name || '')));
    if (account.acc && current.mode !== 'demo') {
      const b = el('button', 'copy-btn', 'Salin nomor'); b.type = 'button';
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(String(account.acc)); b.textContent = 'Tersalin ✓'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'Salin nomor'; b.classList.remove('ok'); }, 2000); }
        catch { b.textContent = 'Salin manual'; }
      });
      tag.append(b);
    }
    if (current.mode === 'demo') tag.append(el('small', 'sample-caption', 'Contoh tampilan · bukan rekening pembayaran'));
    const bars = el('span', 'barcode'); bars.setAttribute('aria-hidden', 'true'); tag.append(bars);
  });
  if (data.giftAddress) hang(accounts.length, el('span', 'tag-kicker', 'Kirim kado ke'), el('p', '', data.giftAddress));
}

/* Page 8 · Postcard deck */
let wishIndex = 0;
function pcard(wish, cls) {
  const card = el('article', 'pcard' + (cls ? ' ' + cls : ''));
  card.append(el('p', 'pcard-msg', wish.message || 'Terima kasih, sampai jumpa di hari bahagia!'));
  const side = el('div', 'pcard-side');
  const st = el('span', 'pcard-stamp' + (/tidak/i.test(wish.attendance || '') ? ' absent' : ''), '♥'); st.setAttribute('aria-hidden', 'true');
  const pm = el('span', 'pcard-postmark', wish.attendance || 'Pos cinta'); pm.setAttribute('aria-hidden', 'true');
  const lines = el('div', 'pcard-lines'); lines.append(el('span', '', 'Kepada: ' + coupleNames), el('span', '', 'Dari: ' + (wish.name || 'Tamu')));
  side.append(st, pm, lines); card.append(side);
  return card;
}
function renderWishes(newFirst) {
  const deck = $('wishes-list'); deck.replaceChildren();
  set('wish-total', wishes.length ? wishes.length + ' kartu terkirim' : '');
  deck.classList.toggle('single', wishes.length <= 1);
  if (!wishes.length) {
    const card = el('article', 'pcard empty'); card.append(el('p', 'pcard-msg', 'Belum ada kartu pos. Jadilah yang pertama mengirim doa.'));
    const go = el('button', 'btn ghost', 'Isi kartu kedatangan'); go.type = 'button';
    go.addEventListener('click', () => goTo(pages.findIndex(p => p.id === 'p-checkin')));
    card.append(go); deck.append(card); $('deck-nav').hidden = true; $('album').hidden = true; $('send-card').hidden = true; return;
  }
  if (newFirst) wishIndex = 0; else wishIndex = Math.min(wishIndex, wishes.length - 1);
  deck.append(pcard(wishes[wishIndex], newFirst ? 'new' : ''));
  $('send-card').hidden = false; renderAlbum();
  $('deck-nav').hidden = wishes.length < 2;
  set('wish-count', (wishIndex + 1) + ' / ' + wishes.length);
}
let tossing = false;
function showWish(step) {
  if (wishes.length < 2 || tossing) return;
  const deck = $('wishes-list'), card = deck.querySelector('.pcard');
  const swap = () => {
    wishIndex = (wishIndex + step + wishes.length) % wishes.length;
    deck.replaceChildren(pcard(wishes[wishIndex], reduced ? '' : 'enter'));
    set('wish-count', (wishIndex + 1) + ' / ' + wishes.length); tossing = false; markAlbum();
  };
  if (reduced || !card) { swap(); return; }
  tossing = true; card.classList.add(step > 0 ? 'leave' : 'leave-back'); setTimeout(swap, 360);
}
const isAbsent = wish => /tidak/i.test(wish.attendance || '');
function renderAlbum() {
  const grid = $('album-grid'); grid.replaceChildren();
  $('album').hidden = !wishes.length;
  const out = wishes.filter(isAbsent).length;
  set('album-tally', (wishes.length - out) + ' hadir · ' + out + ' berhalangan');
  wishes.forEach((wish, i) => {
    const b = el('button', 'mini' + (isAbsent(wish) ? ' absent' : '')); b.type = 'button';
    b.style.setProperty('--r', ((i * 37) % 9 - 4) + 'deg');
    b.setAttribute('aria-label', 'Kartu dari ' + (wish.name || 'Tamu') + (wish.attendance ? ', ' + wish.attendance : ''));
    b.addEventListener('click', () => { if (i !== wishIndex) showWish(i - wishIndex); });
    grid.append(b);
  });
  markAlbum();
}
function markAlbum() {
  $('album-grid').querySelectorAll('.mini').forEach((b, i) => { b.classList.toggle('on', i === wishIndex); b.setAttribute('aria-pressed', String(i === wishIndex)); });
}
$('send-card').addEventListener('click', () => goTo(pages.findIndex(p => p.id === 'p-checkin')));
$('wish-next').addEventListener('click', () => showWish(1));
$('wish-prev').addEventListener('click', () => showWish(-1));
async function fetchWishes() {
  $('wishes-retry').hidden = true;
  try {
    wishes = await request('ucapan', { order_id: 'eq.' + current.data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '50' });
    renderWishes();
  } catch {
    $('wishes-list').replaceChildren(el('p', 'status', 'Ucapan belum dapat dimuat.'));
    $('wishes-retry').hidden = false;
  }
}

/* Passport pages */
let pages = [], pageIndex = 0, turning = false, flipped = false;
function renderPager() {
  pages = [...document.querySelectorAll('.page')];
  pages.forEach(page => { page.hidden = ![...page.querySelectorAll(':scope > .sec')].some(sec => !sec.hidden); });
  pages = pages.filter(page => !page.hidden);
  pages.forEach((page, i) => {
    page.querySelector('.page-foot')?.remove();
    const foot = el('footer', 'page-foot'); foot.setAttribute('aria-hidden', 'true');
    foot.append(el('span', '', 'Paspor cinta'), el('span', '', 'Hal. ' + pad(i + 1)));
    page.append(foot);
  });
  const links = withNumber => pages.map((page, i) => {
    const a = el('a'); a.href = '#' + page.id; a.dataset.page = i;
    if (withNumber) a.append(el('span', '', pad(i + 1)));
    a.prepend(document.createTextNode(page.dataset.title));
    a.addEventListener('click', event => { event.preventDefault(); closeIndex(); if (!$('closed').hidden) reopenBook(); goTo(i); });
    return a;
  });
  $('page-index').replaceChildren(...links(true));
  document.querySelector('.side-nav').replaceChildren(...links(false));
  goTo(Math.min(pageIndex, pages.length - 1), true);
}
function goTo(next, instant) {
  if (next < 0 || next >= pages.length || (turning && !instant)) return;
  const from = pages[pageIndex], to = pages[next], forward = next > pageIndex;
  const changed = from !== to;
  pageIndex = next;
  document.querySelectorAll('.page.current').forEach(p => p !== to && p !== from && p.classList.remove('current'));
  if (changed && !instant && !reduced && from?.classList.contains('current')) {
    turning = true;
    const mover = forward ? from : to;
    mover.classList.add('turning', forward ? 'turn-out' : 'turn-in');
    to.classList.add('current'); to.scrollTop = 0;
    let done = false;
    const finish = () => {
      if (done) return; done = true; clearTimeout(fallback);
      mover.classList.remove('turning', 'turn-out', 'turn-in');
      if (pages[pageIndex] !== from) from.classList.remove('current');
      turning = false; afterTurn(to);
    };
    const fallback = setTimeout(finish, 900);
    mover.addEventListener('animationend', event => { if (event.target === mover) finish(); });
  } else {
    if (changed) from?.classList.remove('current');
    to.classList.add('current'); if (changed) to.scrollTop = 0; afterTurn(to, instant);
  }
  if (changed && !instant && !flipped) { flipped = true; $('page-corner').classList.remove('nudge'); }
  $('prev-page').disabled = next === 0;
  $('next-page').disabled = next === pages.length - 1;
  const last = next === pages.length - 1;
  $('page-corner').setAttribute('aria-label', last ? 'Tutup paspor' : 'Balik ke halaman berikutnya');
  set('page-num', pad(next + 1) + ' / ' + pad(pages.length));
  set('page-name', to.dataset.title);
  document.querySelectorAll('[data-page]').forEach(a => {
    const on = Number(a.dataset.page) === next;
    a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function afterTurn(page, quiet) {
  layoutRoute(); flushReveals(page);
  if (quiet) return;
  set('announcement', 'Halaman ' + (pageIndex + 1) + ' dari ' + pages.length + ': ' + page.dataset.title);
  page.focus({ preventScroll: true });
}
function closeIndex() { $('page-index').hidden = true; $('page-label').setAttribute('aria-expanded', 'false'); }
$('prev-page').addEventListener('click', () => goTo(pageIndex - 1));
$('next-page').addEventListener('click', () => goTo(pageIndex + 1));
$('page-corner').addEventListener('click', () => (pageIndex === pages.length - 1 ? closeBook() : goTo(pageIndex + 1)));
function closeBook() {
  if (turning || $('story').hidden) return;
  closeIndex(); turning = true;
  dispatchEvent(new Event('invitation-closing'));
  const story = $('story'), closed = $('closed');
  const show = () => {
    story.classList.remove('shutting', 'shut'); turning = false;
    story.hidden = true; closed.hidden = false; scrollTo({ top: 0, behavior: 'instant' });
    if (!reduced) { closed.classList.remove('is-entering'); void closed.offsetWidth; closed.classList.add('is-entering'); }
    set('announcement', 'Paspor ditutup. Terima kasih.');
    $('reopen-button').focus({ preventScroll: true });
  };
  if (reduced) { show(); return; }
  story.classList.add('shutting');
  setTimeout(() => story.classList.add('shut'), 2900);
  setTimeout(show, 4000);
}
$('close-passport').addEventListener('click', closeBook);
$('reopen-button').addEventListener('click', () => reopenBook());
function reopenBook() {
  $('closed').hidden = true; $('closed').classList.remove('is-entering'); $('story').hidden = false;
  goTo(0, true); pages[0]?.focus({ preventScroll: true }); layoutRoute();
  set('announcement', 'Paspor dibuka lagi: ' + pages[0]?.dataset.title);
  dispatchEvent(new Event('invitation-reopened'));
}
// Reduced motion: keep the drifting map planes still too (SMIL ignores CSS).
if (reduced) document.querySelectorAll('svg').forEach(svg => svg.pauseAnimations?.());
$('page-label').addEventListener('click', () => {
  const open = $('page-index').hidden; $('page-index').hidden = !open; $('page-label').setAttribute('aria-expanded', String(open));
  if (open) $('page-index').querySelector('[aria-current]')?.focus();
});
document.addEventListener('click', event => { if (!event.target.closest('#pager')) closeIndex(); });
document.addEventListener('keydown', event => {
  if ($('story').hidden || $('lightbox').open) return;
  if (event.key === 'Escape') { closeIndex(); return; }
  if (event.target.closest?.('input, textarea, select') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight') goTo(pageIndex + 1);
  if (event.key === 'ArrowLeft') goTo(pageIndex - 1);
});
let swipe = null;
$('book').addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' || event.target.closest?.('input, textarea')) return;
  swipe = { x: event.clientX, y: event.clientY };
});
$('book').addEventListener('pointercancel', () => { swipe = null; });
$('book').addEventListener('pointerup', event => {
  if (!swipe) return;
  const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) goTo(pageIndex + (dx < 0 ? 1 : -1));
});

/* Reveal choreography */
function typewrite(node) {
  const full = node.dataset.type || ''; if (!full || reduced) return;
  node.textContent = ''; node.classList.add('caret'); let i = 0;
  const timer = setInterval(() => { node.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(timer); node.classList.remove('caret'); } }, 55);
}
function splitWords(node) {
  const words = (node.textContent || '').split(/\s+/).filter(Boolean);
  node.setAttribute('aria-label', node.textContent);
  node.replaceChildren(...words.flatMap((w, i) => { const s = el('span', 'w', w); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); return [s, document.createTextNode(' ')]; }));
}
function reveal(node) {
  node.classList.remove('pending');
  if (node.classList.contains('reveal-stamp')) node.classList.add('stamped');
  if (node.classList.contains('word-reveal')) node.classList.add('on');
  if (node.classList.contains('dp-person')) node.querySelectorAll('[data-type]').forEach(typewrite);
  if (node.classList.contains('dep-row')) node.querySelectorAll('.solari').forEach((n, i) => solari(n, parseInt(node.style.getPropertyValue('--d')) + i * 120 || i * 120));
  if (node.classList.contains('tag-wrap') && !reduced) node.classList.add('swing');
  if (node.classList.contains('dp-join') && !reduced) node.classList.add('pressed');
  if (node.id === 'route') {
    layoutRoute();
    const stamps = node.querySelectorAll('.estamp').length;
    setTimeout(() => { node.classList.add('drawn'); if (!reduced) try { $('stamp-motion').beginElement(); } catch {} }, reduced ? 0 : stamps * 280 + 450);
  }
  if (node.classList.contains('sky')) { node.classList.add('fly'); if (!reduced) setTimeout(() => { try { $('plane-motion').beginElement(); } catch {} }, 800); }
}
const OWN_MOTION = '.back-pocket, .reveal-stamp, .word-reveal, .sky, .stamp-field, .tag-wrap, .snap, .visa-attach, .dp-join';
const deferred = new Set();
function flushReveals(page) {
  deferred.forEach(node => {
    if (!page.contains(node)) return;
    const r = node.getBoundingClientRect();
    if (!r.height || r.bottom <= 0 || r.top >= innerHeight - 30) return;
    deferred.delete(node); reveal(node); revealObserver?.unobserve(node);
  });
}
function setupReveals() {
  revealObserver?.disconnect(); deferred.clear();
  const targets = document.querySelectorAll('.visa-attach, .visa-sticker, .visa-text, .visa-quote, .reveal-stamp, .word-reveal, .dp-person, .dp-join, .stamp-field, .dep-countdown, .dep-row, .snap, .arrival-card, .tag-wrap, .pcard, .sky, .closing-text, .closing-names, .back-pocket');
  if (reduced || !('IntersectionObserver' in window)) { targets.forEach(reveal); return; }
  revealObserver = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) { deferred.delete(e.target); return; }
    // A page still sliding in under the turning sheet is not visible yet: wait for it to settle.
    if (turning || !e.target.closest('.page.current')) { deferred.add(e.target); return; }
    reveal(e.target); revealObserver.unobserve(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -30px 0px' });
  targets.forEach(node => {
    if (!node.matches(OWN_MOTION)) node.classList.add('reveal');
    node.classList.add('pending'); revealObserver.observe(node);
  });
}

/* Render */
function render(data) {
  const first = shortName(data.wanita), second = shortName(data.pria);
  const names = [first, second].filter(Boolean).join(' & ');
  coupleNames = names;
  document.title = names + ' · Jejak · Nirka Studio';
  document.querySelectorAll('.couple-names').forEach(n => { n.textContent = names; });
  $('cover-names').replaceChildren(document.createTextNode(first), el('br'), document.createTextNode((second ? '& ' : '') + second));
  const mainDate = data.akadTgl || data.resepsiTgl;
  set('cover-date', dotDate(mainDate));
  set('ticket-dest', names ? 'Pernikahan ' + names : 'Hari bahagia kami');
  set('ticket-date', dotDate(mainDate) || '—');
  document.querySelector('.side-date').textContent = dotDate(mainDate);
  const stories = arrayValue(data.stories).filter(s => s && s.title);
  const last = stories[stories.length - 1]?.title || '';
  const [city, year] = last.split('·').map(s => s.trim());
  set('cover-stamp-city', city || 'Tujuan'); set('cover-stamp-year', year ? 'Destination · ' + year : (mainDate || '').slice(0, 4));
  set('visa-no', [initials(data.wanita), initials(data.pria)].filter(Boolean).join('-') + '-' + (mainDate || '').slice(0, 4));
  set('visa-date', dateLabel(mainDate, 'long') || '—');
  set('visa-holder', (params.get('to') || '').trim().slice(0, 60) || 'Tamu kehormatan');
  set('visa-stamp-date', dotDate(mainDate) || 'Visa kebahagiaan');
  set('quote-text', data.quote); set('quote-source', data.quoteRef);
  $('quote-block').hidden = !data.quote;
  if (data.quote) splitWords($('quote-text'));
  set('closing-names', names);
  const pocket = $('closing-pocket'); $('closing-photo').replaceChildren(); pocket.hidden = true;
  const cimg = photo(data.cover, 'Foto ' + names, () => { pocket.hidden = true; });
  if (cimg) { $('closing-photo').append(cimg); pocket.hidden = false; }
  set('arrived-city', city || 'Tujuan'); set('arrived-date', dotDate(mainDate));
  set('stub-guest', (params.get('to') || '').trim().slice(0, 60) || 'Tamu kehormatan');
  set('stub-route', 'Pernikahan ' + names);
  set('closed-couple', [names, dotDate(mainDate)].filter(Boolean).join(' · '));
  set('closed-stamp-date', dotDate(mainDate));
  set('closing-caption', [city, year].filter(Boolean).join(' · ') || dotDate(mainDate));
  const attach = $('visa-attach'), visaStamp = document.querySelector('.visa-stamp'), visaPhoto = $('visa-photo');
  visaPhoto.querySelector('img')?.remove(); attach.hidden = true;
  const detach = () => { attach.hidden = true; $('pembuka').insertBefore(visaStamp, attach); };
  const vimg = photo(data.cover, 'Foto ' + names, detach);
  if (vimg) { visaPhoto.append(vimg); attach.hidden = false; attach.append(visaStamp); } else detach();

  renderProfiles(data); renderStories(data); renderCountdown(data); renderEvents(data); renderGallery(data); renderGifts(data);
  wishes = arrayValue(data.ucapan); wishIndex = 0; renderWishes();
  if (current.mode === 'live') void fetchWishes();
  $('rsvp-name').value = (params.get('to') || '').slice(0, 100);
  set('rsvp-note', current.mode === 'live' ? 'Bantu kami menyiapkan tempat untukmu.' : current.mode === 'draft' ? 'Pengiriman RSVP dinonaktifkan di preview draf.' : 'Coba formulir ini. Data hanya tampil di preview, tidak dikirim.');
  $('mode-banner').hidden = current.mode === 'live';
  set('mode-banner', current.mode === 'demo' ? 'Preview desain · data contoh' : current.mode === 'draft' ? 'Preview draf · RSVP tidak dikirim' : 'Preview lokal · RSVP tidak dikirim');
  $('demo-options').hidden = current.mode !== 'demo';
  $('demo-with-photos').setAttribute('aria-current', params.get('demo') === 'photos' ? 'page' : 'false');
  $('demo-without-photos').setAttribute('aria-current', params.get('demo') !== 'photos' ? 'page' : 'false');
  renderPager(); setupReveals();
  window.NirkaDraftPreview?.rendered?.();
  window.dispatchEvent(new CustomEvent('invitation-ready', { detail: { names, music: audioURL(data.music), demo: current.mode === 'demo' } }));
}

async function init() {
  $('load-status').hidden = false; $('retry-load').hidden = true; $('open-button').disabled = true; $('cover').style.visibility = 'hidden';
  set('load-message', 'Menyiapkan paspor…');
  try {
    current = window.NirkaDraftPreview ? { data: window.NirkaDraftPreview.data, mode: 'draft' } : await loadOrder(params);
    render(current.data);
    $('cover').style.visibility = ''; $('load-status').hidden = true; $('open-button').disabled = false;
  } catch (error) {
    set('load-message', error.message || 'Undangan belum dapat dimuat.');
    $('retry-load').hidden = false;
  }
}

window.NirkaDraftPreview?.subscribe?.(() => { current = { data: window.NirkaDraftPreview.data, mode: 'draft' }; render(current.data); });
addEventListener('invitation-opened', () => { closeIndex(); goTo(0, true); if (!flipped) $('page-corner').classList.add('nudge'); requestAnimationFrame(() => { pages[0]?.focus({ preventScroll: true }); layoutRoute(); }); });
$('retry-load').addEventListener('click', init);
$('wishes-retry').addEventListener('click', fetchWishes);
$('lightbox-close').addEventListener('click', () => $('lightbox').close());
$('lightbox').addEventListener('close', () => lightboxTrigger?.focus());
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
  const input = $('guest-count'); input.value = Math.min(10, Math.max(1, (Number(input.value) || 1) + Number(b.dataset.step)));
}));
document.querySelectorAll('input[name="attendance"]').forEach(r => r.addEventListener('change', () => {
  const hadir = document.querySelector('input[name="attendance"]:checked').value === 'Hadir';
  document.querySelector('.guest-field').hidden = !hadir;
  set('rsvp-submit', hadir ? 'Cap & kirim' : 'Kirim doa');
}));
$('rsvp-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!current || $('rsvp-submit').disabled) return;
  const name = $('rsvp-name').value.trim();
  if (!name) { set('rsvp-status', 'Nama wajib diisi.'); $('rsvp-name').focus(); return; }
  const attendance = document.querySelector('input[name="attendance"]:checked').value;
  const guests = attendance === 'Hadir' ? Math.min(10, Math.max(1, Number($('guest-count').value) || 1)) : 0;
  const wish = { order_id: current.data.id, name, attendance, guests, message: $('rsvp-message').value.trim() };
  $('rsvp-submit').disabled = true; set('rsvp-status', 'Menyimpan check-in…');
  try {
    if (current.mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) });
    if (wish.message) { wishes.unshift(wish); renderWishes(true); }
    set('rsvp-status', current.mode === 'live' ? 'Terima kasih! Check-in kamu sudah tersimpan.' : 'Berhasil dicoba! Data ini tidak dikirim ke database.');
    set('gp-name', name);
    set('gp-seat', attendance === 'Hadir' ? guests + ' kursi · ' + ($('board-date').textContent || '') : 'Doa kalian ikut terbang bersama kami');
    $('gp-stamp').querySelector('b').textContent = attendance === 'Hadir' ? 'Checked in' : 'Terima kasih';
    set('ac-stamp-note', attendance === 'Hadir' ? 'Checked in' : 'Doa diterima');
    const st = $('ac-stamp'); st.hidden = true; void st.offsetWidth; st.hidden = false;
    const gp = $('guest-pass'); gp.hidden = true; void gp.offsetWidth; gp.hidden = false;
    $('rsvp-message').value = '';
  } catch { set('rsvp-status', 'Belum berhasil disimpan. Isianmu tetap ada; silakan coba lagi.'); }
  finally { $('rsvp-submit').disabled = false; }
});
void init();
