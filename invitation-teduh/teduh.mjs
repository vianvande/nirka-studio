import { loadOrder, request, arrayValue, accountsFor, imageURL, audioURL, eventTimestamp } from './data-service.mjs?v=teduh-1';

/* Teduh: undangan Islami modern "Langit Sehari". Satu langit menyambung dari Subuh sampai sepertiga
   malam; tamu cukup menggulir. Navigasi = busur langit (kapsul di mobile, panel kiri di desktop). */

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desk = matchMedia('(min-width: 1024px)');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
};
const shortName = name => String(name || '').trim().split(/\s+/)[0] || '';
const initials = name => String(name || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const pad = n => String(n).padStart(2, '0');
const guestParam = () => (params.get('to') || '').trim().slice(0, 80);

let data, mode, audio = null, opened = false, wishes = [], wishShown = 3;

function dateLabel(value, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { ...opts, timeZone: 'Asia/Jakarta' }).format(date);
}
const mainDate = () => data.akadTgl || data.resepsiTgl || '';

/* ---------- Subuh ---------- */
function letters(word, start) {
  const frag = document.createDocumentFragment();
  [...word].forEach((ch, i) => {
    const span = el('span', 'ch', ch);
    span.style.setProperty('--d', (start + i * 0.07).toFixed(2) + 's');
    frag.append(span);
  });
  return frag;
}
function renderCover() {
  const a = shortName(data.pria), b = shortName(data.wanita);
  const h1 = $('cover-names');
  h1.setAttribute('aria-label', `${a} dan ${b}`);
  const first = el('span'), amp = el('span', 'amp', '&'), second = el('span');
  first.setAttribute('aria-hidden', 'true'); amp.setAttribute('aria-hidden', 'true'); second.setAttribute('aria-hidden', 'true');
  first.append(letters(a, 1.4)); second.append(letters(b, 1.6 + a.length * 0.07));
  h1.append(first, amp, second);
  if (Math.max(a.length, b.length) > 8) h1.classList.add('long');
  $('cover-date').textContent = dateLabel(mainDate());
  const guest = guestParam();
  $('guest-name').textContent = guest || 'Bapak/Ibu/Saudara/i';
  ['guest', 'open-button', 'skip-button', 'cover-date'].forEach((id, i) => {
    $(id).classList.add('fade-up');
    $(id).style.setProperty('--d', (2.2 + i * 0.2) + 's');
  });
  $('desk-names').innerHTML = '';
  $('desk-names').append(document.createTextNode(a + ' '), el('em', '', '&'), document.createTextNode(' ' + b));
  const place = (data.resepsiLokasi || data.akadLokasi || '').split(',').pop().trim();
  $('desk-date').textContent = [dateLabel(mainDate()), place].filter(Boolean).join(' · ');
  $('end-names').textContent = `${a} & ${b}`;
}

/* ---------- Duha ---------- */
function archFrame(src, name, cls = '') {
  const frame = el('div', 'arch-frame ' + cls);
  const arch = el('div', 'arch');
  const url = imageURL(src);
  if (url) {
    const img = el('img');
    img.src = url; img.alt = 'Foto ' + name; img.loading = 'lazy'; img.decoding = 'async';
    arch.append(img);
  } else {
    arch.append(el('span', 'initials', initials(name) || '♡'));
  }
  arch.append(el('span', 'lattice'), el('span', 'beam'));
  frame.append(arch);
  return frame;
}
function parentsLine(kind, father, mother) {
  const parents = [father, mother].filter(v => String(v || '').trim()).join(' & ');
  return parents ? `${kind} dari ${parents}` : '';
}
function renderDuha() {
  if (String(data.quote || '').trim()) {
    $('quote-text').textContent = '“' + data.quote.trim() + '”';
    $('quote-ref').textContent = data.quoteRef || '';
    $('quote').hidden = false;
  }
  const photosBoth = imageURL(data.wanitaPhoto) && imageURL(data.priaPhoto);
  // D1 kisi mashrabiya: kedua mempelai sama besar, bayangan kisi bintang delapan jatuh di foto.
  const person = (mount, name, photo, line) => {
    const frame = archFrame(photosBoth ? photo : '', name);
    const text = el('div');
    text.append(el('h3', '', name || ''));
    if (line) text.append(el('p', '', line));
    mount.append(frame, text);
  };
  person($('person-1'), data.pria, data.priaPhoto, parentsLine('Putra', data.priaFather, data.priaMother));
  person($('person-2'), data.wanita, data.wanitaPhoto, parentsLine('Putri', data.wanitaFather, data.wanitaMother));
}

/* ---------- Zuhur ---------- */
// Satu berkas .ics berisi semua acara (akad + resepsi) untuk satu tombol "Simpan ke kalender".
function icsFile(events) {
  const stamp = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = v => String(v || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Teduh//ID'];
  for (const ev of events) body.push('BEGIN:VEVENT', 'UID:' + ev.start + '-' + ev.kind + '@teduh.nirka', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(ev.start), 'DTEND:' + stamp(ev.end), 'SUMMARY:' + esc(ev.title), 'LOCATION:' + esc(ev.location), 'END:VEVENT');
  body.push('END:VCALENDAR');
  return URL.createObjectURL(new Blob([body.join('\r\n')], { type: 'text/calendar' }));
}
function endTime(date, jam, start) {
  const times = String(jam || '').match(/\d{1,2}[.:]\d{2}/g) || [];
  if (times.length > 1) {
    const zone = (String(jam).match(/WITA|WIT\b|WIB/i) || ['WIB'])[0];
    const end = eventTimestamp(date, times[1] + ' ' + zone);
    if (end && end > start) return end;
  }
  return start + 2 * 3600e3;
}
function renderZuhur() {
  const same = data.akadTgl && data.resepsiTgl && data.akadTgl === data.resepsiTgl;
  const only = !data.resepsiTgl || !data.akadTgl;
  const d = mainDate();
  if ((same || only) && d) {
    const day = dateLabel(d, { weekday: 'long' });
    const num = dateLabel(d, { day: 'numeric' });
    const my = dateLabel(d, { month: 'long', year: 'numeric' });
    const wrap = $('bigdate');
    const right = el('div', 'my');
    right.append(el('span', '', day), el('b', '', my));
    wrap.append(el('span', 'd', num), right);
  } else $('bigdate').remove();
  // Z2 papan jadwal: panel seperti papan jadwal salat, jam besar di kanan.
  const board = el('div', 'board rv');
  const head = el('div', 'board-top');
  const zones = [data.akadJam, data.resepsiJam].map(j => (String(j || '').match(/WITA|WIT\b|WIB/i) || [''])[0].toUpperCase()).filter(Boolean);
  head.append(el('span', '', 'Jadwal hari bahagia'), el('span', '', zones[0] || ''));
  board.append(head);
  const maps = el('div', 'board-btns');
  const cal = [];
  for (const [kind, title, mapLabel] of [['akad', 'Akad nikah', 'Buka peta akad'], ['resepsi', 'Resepsi', 'Buka peta resepsi']]) {
    const tgl = data[kind + 'Tgl'], jam = data[kind + 'Jam'], lokasi = data[kind + 'Lokasi'];
    if (!tgl && !lokasi) continue;
    const row = el('div', 'board-row');
    const name = el('div', 'board-name');
    name.append(el('h3', '', title));
    if (!(same || only) && tgl) name.append(el('p', 'date', dateLabel(tgl)));
    if (lokasi) name.append(el('p', 'place', lokasi));
    row.append(name);
    const times = String(jam || '').match(/\d{1,2}[.:]\d{2}/g) || [];
    const clock = el('div', 'board-clock');
    if (times.length) {
      clock.append(el('b', '', times[0].replace(':', '.')));
      if (times[1]) clock.append(el('small', '', 's.d. ' + times[1].replace(':', '.')));
    } else if (jam) clock.append(el('small', '', jam));
    if (clock.childElementCount) row.append(clock);
    board.append(row);
    if (lokasi) {
      const map = el('a', 'btn ghost', '');
      map.append(pinIcon(), document.createTextNode(mapLabel));
      map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lokasi);
      map.target = '_blank'; map.rel = 'noopener noreferrer';
      maps.append(map);
    }
    const start = eventTimestamp(tgl, jam);
    if (start) cal.push({ kind, start, end: endTime(tgl, jam, start), location: lokasi, title: `${title} ${shortName(data.pria)} & ${shortName(data.wanita)}` });
  }
  if (board.childElementCount < 2) return false;
  board.append(el('p', 'board-foot', 'Insyaallah, kami menanti kehadiran Anda'));
  $('events').append(board);
  if (maps.childElementCount === 1) maps.classList.add('one');
  if (cal.length) {
    const save = el('a', 'btn full', '');
    save.append(calIcon(), document.createTextNode('Simpan ke kalender'));
    save.href = icsFile(cal);
    save.download = 'acara-teduh.ics';
    maps.append(save);
  }
  if (maps.childElementCount) { maps.classList.add('rv'); $('events').append(maps); }
  return true;
}
function pinIcon() {
  const svg = svgEl('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' });
  svg.append(svgEl('path', { d: 'M10 18s6-5.6 6-10A6 6 0 0 0 4 8c0 4.4 6 10 6 10z', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }), svgEl('circle', { cx: 10, cy: 8, r: 2, fill: 'currentColor' }));
  return svg;
}
function calIcon() {
  const svg = svgEl('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' });
  svg.append(svgEl('rect', { x: 3, y: 4.5, width: 14, height: 12.5, rx: 2, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }), svgEl('path', { d: 'M3 8.5h14M7 2.5v4M13 2.5v4', stroke: 'currentColor', 'stroke-width': 1.5 }));
  return svg;
}

/* ---------- Asar ---------- */
// A1 bayangan memanjang: tiap babak punya busur kecil (matahari bergeser pagi → sore)
// dan tahun besar dengan bayangan yang makin panjang.
function splitTitle(title) {
  const parts = String(title || '').split(/\s*[·•|—–-]\s*/).filter(Boolean);
  const year = parts.find(p => /^\d{4}$/.test(p));
  const place = parts.filter(p => p !== year).join(' · ');
  return { year: year || '', place: place || (year ? '' : String(title || '')) };
}
function miniArc(t) {
  const svg = svgEl('svg', { viewBox: '0 0 100 60', 'aria-hidden': 'true' });
  const a = Math.PI * (1 - t);
  svg.append(
    svgEl('path', { class: 'track', d: 'M6 56 A44 44 0 0 1 94 56' }),
    svgEl('line', { class: 'ground', x1: 0, y1: 56, x2: 100, y2: 56 }),
    svgEl('circle', { class: 'sun', cx: (50 + 44 * Math.cos(a)).toFixed(1), cy: (56 - 44 * Math.sin(a)).toFixed(1), r: 7 })
  );
  return svg;
}
function renderKisah() {
  const stories = arrayValue(data.stories).filter(s => s && (String(s.title || '').trim() || String(s.desc || '').trim()));
  if (!stories.length) return false;
  const n = stories.length;
  stories.forEach((s, i) => {
    const t = n === 1 ? 0.5 : 0.12 + (0.76 * i) / (n - 1);
    const { year, place } = splitTitle(s.title);
    const li = el('li', 'rv');
    li.style.setProperty('--len', Math.round(36 + (n === 1 ? 60 : (110 * i) / (n - 1))) + 'px');
    const sky = el('div', 'k-sky');
    sky.append(miniArc(t), el('span', 'k-no', `Babak ${i + 1}`));
    const body = el('div', 'k-body');
    if (year) { const y = el('div', 'k-year'); y.append(el('b', '', year), el('span', 'k-shadow')); body.append(y); }
    if (place) body.append(el('h3', '', place));
    if (s.desc) body.append(el('p', '', s.desc));
    const url = imageURL(s.photo || s.image);
    if (url) {
      const ph = el('div', 'k-photo');
      const img = el('img'); img.src = url; img.alt = place || year || 'Foto kisah'; img.loading = 'lazy'; img.decoding = 'async';
      ph.append(img);
      body.append(ph);
    }
    li.append(sky, body);
    $('babak').append(li);
  });
  return true;
}
let photos = [], lbIndex = 0;
function renderGaleri() {
  photos = arrayValue(data.gallery).map(v => imageURL(typeof v === 'string' ? v : v?.url || v?.src)).filter(Boolean);
  if (!photos.length) return false;
  // Kolase sore: pola berulang tinggi · kecil · kecil · lebar; sisa satu foto dibuat lebar.
  const grid = $('gal-grid');
  const shape = i => {
    const left = photos.length - (i - i % 4);
    if (left === 1) return 'wide';
    if (left === 2) return 'half';
    return ['tall', '', '', 'wide'][i % 4];
  };
  photos.forEach((url, i) => {
    const button = el('button', 'g rv ' + shape(i));
    button.type = 'button';
    button.setAttribute('aria-label', `Perbesar foto ${i + 1} dari ${photos.length}`);
    const img = el('img'); img.src = url; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    button.append(img);
    button.addEventListener('click', () => openLightbox(i));
    grid.append(button);
  });
  bindLightbox();
  return true;
}
function showPhoto(i) {
  lbIndex = (i + photos.length) % photos.length;
  $('lb-img').src = photos[lbIndex];
  $('lb-count').textContent = `${lbIndex + 1} / ${photos.length}`;
}
function openLightbox(i) { showPhoto(i); $('lightbox').showModal(); }
function bindLightbox() {
  const box = $('lightbox');
  $('lb-close').addEventListener('click', () => box.close());
  $('lb-prev').addEventListener('click', () => showPhoto(lbIndex - 1));
  $('lb-next').addEventListener('click', () => showPhoto(lbIndex + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1); if (e.key === 'ArrowRight') showPhoto(lbIndex + 1); });
  let start = null;
  box.addEventListener('pointerdown', e => { start = { x: e.clientX, y: e.clientY }; });
  box.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
  });
}

/* ---------- Magrib ---------- */
function renderCountdown() {
  const target = eventTimestamp(data.akadTgl, data.akadJam) || eventTimestamp(data.resepsiTgl, data.resepsiJam);
  const box = $('countdown');
  const finish = text => { box.classList.add('done'); box.replaceChildren(el('p', '', text)); $('cd-caption').hidden = true; };
  if (!target) { finish('Insyaallah, kita bertemu di hari bahagia.'); return; }
  const tick = () => {
    const left = Math.floor((target - Date.now()) / 1000);
    if (left <= 0) {
      const day = 86400 * 1000;
      finish(Date.now() - target < day ? 'Alhamdulillah, hari bahagia telah tiba.' : 'Alhamdulillah, hari bahagia telah berlalu. Terima kasih atas doanya.');
      clearInterval(timer);
      return;
    }
    $('cd-d').textContent = Math.floor(left / 86400);
    $('cd-h').textContent = pad(Math.floor(left % 86400 / 3600));
    $('cd-m').textContent = pad(Math.floor(left % 3600 / 60));
    $('cd-s').textContent = pad(left % 60);
  };
  const timer = setInterval(tick, 1000);
  tick();
}
function sunsetFrame() {
  const box = $('sunset');
  if (!box || reduced) return;
  const r = box.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * 0.4)));
  box.style.setProperty('--sunY', (p * 96).toFixed(1) + 'px');
}

/* ---------- RSVP ---------- */
const attending = () => document.querySelector('input[name="attendance"]:checked').value === 'Hadir';
let guests = 1;
function syncRsvp() {
  const going = attending();
  $('guest-field').hidden = !going;
  $('g-count').textContent = guests;
  $('g-minus').disabled = guests <= 1;
  $('g-plus').disabled = guests >= 5;
}
function bindRsvp() {
  $('rsvp-name').value = guestParam();
  $('rsvp-note').textContent = mode === 'live'
    ? 'Mohon konfirmasi agar kami dapat menyiapkan tempat.'
    : 'Silakan dicoba. Isian di halaman contoh ini tidak dikirim ke mana pun.';
  $('rsvp-form').addEventListener('change', syncRsvp);
  $('g-minus').addEventListener('click', () => { guests = Math.max(1, guests - 1); syncRsvp(); });
  $('g-plus').addEventListener('click', () => { guests = Math.min(5, guests + 1); syncRsvp(); });
  $('thanks-edit').addEventListener('click', () => { $('thanks').hidden = true; $('rsvp-form').hidden = false; $('rsvp-name').focus(); });
  $('rsvp-form').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = $('rsvp-submit'), status = $('rsvp-status');
    if (submit.disabled) return;
    const name = $('rsvp-name').value.trim();
    if (!name) { status.textContent = 'Mohon tulis nama Anda terlebih dahulu.'; $('rsvp-name').focus(); return; }
    const attendance = attending() ? 'Hadir' : 'Tidak Hadir';
    const wish = { order_id: data.id, name, attendance, guests: attendance === 'Hadir' ? guests : 0, message: $('rsvp-message').value.trim() };
    submit.disabled = true;
    submit.textContent = 'Mengirim…';
    status.textContent = '';
    try {
      if (mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) });
      showThanks(wish);
      if (wish.message) addWish({ ...wish, created_at: new Date().toISOString() });
      $('rsvp-message').value = '';
    } catch {
      status.textContent = 'Konfirmasi belum terkirim. Isian Anda masih ada, silakan coba kirim lagi.';
      submit.textContent = 'Coba kirim lagi';
      submit.disabled = false;
      return;
    }
    submit.disabled = false;
    submit.textContent = 'Kirim konfirmasi';
  });
  syncRsvp();
}
function showThanks(wish) {
  const going = wish.attendance === 'Hadir';
  $('thanks-kicker').textContent = going ? `Insyaallah hadir · ${wish.guests} orang` : 'Doa dari jauh';
  $('thanks-title').textContent = 'Jazakumullah khairan, ' + shortName(wish.name) + '.';
  $('thanks-body').textContent = mode === 'live'
    ? (going ? 'Konfirmasi Anda sudah tercatat. Sampai jumpa di hari bahagia.' : 'Doa dan salam Anda sudah kami terima.')
    : 'Berhasil dicoba. Di halaman contoh, data ini tidak dikirim.';
  $('thanks-star').hidden = !wish.message;
  $('rsvp-form').hidden = true;
  const box = $('thanks');
  box.hidden = false;
  box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');
  box.focus({ preventScroll: true });
  box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
}

/* ---------- Isya: bintang ucapan ---------- */
function hash(text) { let h = 2166136261; for (const c of String(text)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function starPos(wish, i) {
  const h = hash((wish.name || '') + '|' + (wish.created_at || i));
  return { x: 7 + (h % 860) / 10, y: 8 + ((h >>> 10) % 470) / 10 };
}
function makeStar(wish, i, fresh = false) {
  const star = el('button', 'star' + (fresh ? ' new' : ''));
  star.type = 'button';
  const { x, y } = starPos(wish, i);
  star.style.left = x + '%'; star.style.top = y + '%';
  star.style.setProperty('--s', (i === 0 ? 7 : 3 + (hash(wish.name) % 3)) + 'px');
  star.style.setProperty('--d', (0.15 * i).toFixed(2) + 's');
  star.style.setProperty('--t', (-(hash(wish.message || '') % 30) / 10) + 's');
  star.setAttribute('aria-label', 'Baca doa dari ' + (wish.name || 'tamu'));
  star.addEventListener('click', () => openBubble(wish, star));
  return star;
}
function openBubble(wish, star) {
  document.querySelectorAll('.star.on').forEach(s => s.classList.remove('on'));
  star.classList.add('on');
  $('bubble-name').textContent = wish.name || 'Tamu';
  $('bubble-text').textContent = wish.message || '';
  const bubble = $('bubble');
  bubble.hidden = false;
  bubble.classList.remove('enter'); void bubble.offsetWidth; bubble.classList.add('enter');
}
function renderStars() {
  const field = $('starfield');
  field.querySelectorAll('.star').forEach(s => s.remove());
  wishes.slice(0, 40).forEach((w, i) => field.insertBefore(makeStar(w, i), $('bubble')));
  $('star-empty').hidden = wishes.length > 0;
  $('star-hint').hidden = !wishes.length;
  $('bubble').hidden = true;
  $('wish-count').textContent = wishes.length ? `Doa dari kalian · ${wishes.length} ucapan` : 'Doa dari kalian';
}
function wishItem(w) {
  const li = el('li');
  const top = el('div', 'w-top');
  top.append(el('b', '', w.name || 'Tamu'), el('small', '', w.attendance === 'Hadir' ? 'Hadir' : 'Doa dari jauh'));
  li.append(top, el('p', '', w.message || ''));
  return li;
}
function renderWishList() {
  $('wishes').replaceChildren(...wishes.slice(0, wishShown).map(wishItem));
  const more = $('wish-more');
  more.hidden = wishes.length <= wishShown;
  more.textContent = `Tampilkan semua ucapan (${wishes.length})`;
}
function addWish(wish) {
  wishes.unshift(wish);
  const field = $('starfield');
  field.classList.add('in');
  const star = makeStar(wish, 0, !reduced);
  field.insertBefore(star, $('bubble'));
  $('star-empty').hidden = true; $('star-hint').hidden = false;
  $('wish-count').textContent = `Doa dari kalian · ${wishes.length} ucapan`;
  renderWishList();
  $('wishes').firstElementChild?.classList.add('enter');
  setTimeout(() => openBubble(wish, star), reduced ? 0 : 1400);
}
async function fetchWishes() {
  $('wish-retry').hidden = true;
  try {
    const rows = await request('ucapan', { order_id: 'eq.' + data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '200' });
    wishes = rows.filter(w => String(w.message || '').trim());
    renderStars(); renderWishList();
  } catch {
    $('star-empty').textContent = 'Ucapan belum bisa dimuat. Silakan coba lagi.';
    $('star-empty').hidden = false;
    $('wish-retry').hidden = false;
  }
}

/* ---------- Tanda kasih ---------- */
function copyButton(label, value, doneLabel) {
  const button = el('button', 'btn', label);
  button.type = 'button';
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(value); button.textContent = doneLabel + ' ✓'; }
    catch { button.textContent = 'Tekan lama nomor untuk menyalin'; }
    setTimeout(() => { button.textContent = label; }, 2200);
  });
  return button;
}
function renderGift() {
  const accounts = accountsFor(data).filter(a => String(a.acc || '').trim());
  const address = String(data.giftAddress || '').trim();
  if (!accounts.length && !address) return false;
  const list = $('gift-list');
  for (const account of accounts) {
    const card = el('article', 'acct rv');
    const wallet = /dompet|dana|ovo|gopay|shopee|link ?aja/i.test(account.bank || '');
    card.append(el('p', 'kicker', account.bank || 'Rekening'), el('p', 'num', account.acc), el('p', 'who', account.name ? 'a.n. ' + account.name : ''));
    const button = copyButton(wallet ? 'Salin nomor' : 'Salin nomor rekening', String(account.acc).replace(/\s+/g, ''), 'Nomor tersalin');
    button.setAttribute('aria-label', `${button.textContent} ${account.bank || ''} ${account.acc}`.trim());
    card.append(button);
    list.append(card);
  }
  if (address) {
    const card = el('article', 'acct rv');
    card.append(el('p', 'kicker', 'Kirim kado'), el('p', 'addr', address), copyButton('Salin alamat', address, 'Alamat tersalin'));
    card.lastChild.classList.add('ghost');
    list.append(card);
  }
  return true;
}

/* ---------- Langit + navigasi busur ---------- */
let sections = [], current = -1, lastY = 0, awayTimer;
const ARC = { cx: 150, cy: 108, rx: 138, ry: 94 };
const onArc = t => { const a = Math.PI * (1 - t); return [ARC.cx + ARC.rx * Math.cos(a), ARC.cy - ARC.ry * Math.sin(a)]; };
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
function buildArc(svg) {
  const n = sections.length;
  svg.replaceChildren(
    svgEl('path', { class: 'track', d: `M${ARC.cx - ARC.rx} ${ARC.cy} A${ARC.rx} ${ARC.ry} 0 0 1 ${ARC.cx + ARC.rx} ${ARC.cy}` }),
    svgEl('line', { class: 'ground', x1: 0, y1: ARC.cy, x2: 300, y2: ARC.cy })
  );
  sections.forEach((sec, i) => {
    const [x, y] = onArc(n > 1 ? i / (n - 1) : .5);
    const dot = svgEl('circle', { class: 'dot', cx: x.toFixed(1), cy: y.toFixed(1), r: 5 });
    dot.addEventListener('click', () => goTo(i));
    svg.append(dot);
  });
  svg.append(svgEl('circle', { class: 'orb', cx: ARC.cx, cy: ARC.cy - ARC.ry, r: 11 }));
}
function buildList(list) {
  list.replaceChildren(...sections.map((sec, i) => {
    const li = el('li');
    const button = el('button');
    button.type = 'button';
    const [name, desc] = sec.dataset.label.split(' · ');
    button.append(el('i'), el('b', '', name), el('span', '', desc || ''));
    button.addEventListener('click', () => goTo(i));
    li.append(button);
    return li;
  }));
}
function goTo(i) {
  const sheet = $('sheet');
  if (sheet.open) sheet.close();
  const target = sections[i];
  if (!target) return;
  const y = target.getBoundingClientRect().top + scrollY + (i === 0 ? 0 : 60);
  scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
const color = (sec, prop) => getComputedStyle(sec).getPropertyValue(prop).trim();
function frame() {
  if (!sections.length) return;
  const ref = innerHeight * 0.45;
  let i = 0, f = 0;
  sections.forEach((sec, j) => {
    const r = sec.getBoundingClientRect();
    if (r.top <= ref) { i = j; f = Math.min(1, Math.max(0, (ref - r.top) / r.height)); }
  });
  const n = sections.length;
  const t = Math.min(1, (i + f * 0.98) / Math.max(1, n - 1));
  const nk = $('nirka');
  const nirka = !!nk && !nk.hidden && nk.getBoundingClientRect().top < innerHeight * 0.6;
  const moon = sections[i].dataset.waktu === 'isya' || sections[i].dataset.waktu === 'malam';
  for (const svg of [$('desk-arc'), $('sheet-arc')]) {
    const orb = svg.querySelector('.orb');
    if (!orb) continue;
    const [x, y] = onArc(t);
    orb.setAttribute('cx', x.toFixed(1)); orb.setAttribute('cy', y.toFixed(1));
    orb.classList.toggle('moon', moon);
  }
  const a = Math.PI * (1 - t);
  $('pill-sun').setAttribute('cx', (20 + 17 * Math.cos(a)).toFixed(1));
  $('pill-sun').setAttribute('cy', (19 - 15 * Math.sin(a)).toFixed(1));
  document.querySelector('.pill-arc').classList.toggle('moon', moon);
  if (i !== current) setCurrent(i);
  if (opened) {
    const dock = $('dock');
    const down = scrollY > lastY + 6;
    if (nirka) dock.classList.add('away');
    else if (down && scrollY - lastY > 40) {
      dock.classList.add('away');
      clearTimeout(awayTimer);
      awayTimer = setTimeout(() => dock.classList.remove('away'), 700);
    } else if (!down) dock.classList.remove('away');
  }
  lastY = scrollY;
  sunsetFrame();
}
function setCurrent(i) {
  current = i;
  const sec = sections[i];
  const label = $('pill-label');
  label.style.opacity = 0;
  setTimeout(() => { label.textContent = sec.dataset.label.replace(/ & .*/, ''); label.style.opacity = 1; }, reduced ? 0 : 250);
  for (const list of [$('desk-list'), $('sheet-list')]) {
    [...list.querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
  }
  for (const svg of [$('desk-arc'), $('sheet-arc')]) [...svg.querySelectorAll('.dot')].forEach((d, j) => d.classList.toggle('on', j === i));
  $('desk-clock').textContent = sec.dataset.clock;
  const panel = $('desk-panel');
  panel.style.setProperty('--p-top', color(sec, '--top'));
  panel.style.setProperty('--p-bot', color(sec, '--bot'));
  const night = sec.classList.contains('night');
  panel.classList.toggle('night', night); panel.classList.toggle('day', !night);
}
function bindNav() {
  sections = [...document.querySelectorAll('.waktu[data-waktu]')];
  // Setiap waktu memulai gradiennya dari warna akhir waktu sebelumnya: satu langit menyambung.
  const all = [...document.querySelectorAll('.waktu')];
  all.forEach((sec, i) => { if (i) sec.style.setProperty('--from', color(all[i - 1], '--bot')); });
  buildArc($('desk-arc')); buildArc($('sheet-arc'));
  buildList($('desk-list')); buildList($('sheet-list'));
  const sheet = $('sheet');
  $('pill').addEventListener('click', () => { sheet.showModal(); $('pill').setAttribute('aria-expanded', 'true'); frame(); });
  $('sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('close', () => $('pill').setAttribute('aria-expanded', 'false'));
  let sy = null;
  sheet.addEventListener('pointerdown', e => { sy = e.clientY; });
  sheet.addEventListener('pointerup', e => { if (sy !== null && e.clientY - sy > 70) sheet.close(); sy = null; });
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } }, { passive: true });
  addEventListener('resize', frame);
  // Halaman Nirka Studio terpisah (studio.html); bawa query agar tombol kembali membuka undangan yang sama.
  $('made-by').href = 'studio.html' + location.search;
  $('to-top').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  $('desk-panel').classList.add('locked');
  frame();
}

/* ---------- Muncul pelan ---------- */
function bindReveal() {
  const io = new IntersectionObserver(entries => {
    let k = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      if (e.target.classList.contains('rv')) e.target.style.setProperty('--d', (k++ * 0.12).toFixed(2) + 's');
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv, .ayah, .starfield, .arch, .w-head').forEach(node => io.observe(node));
}

/* ---------- Musik ---------- */
function setPlaying(playing) {
  $('music-button').setAttribute('aria-pressed', String(playing));
  $('music-button').setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
  $('desk-music').setAttribute('aria-pressed', String(playing));
  $('desk-music').textContent = playing ? '❚❚ Jeda musik' : '▶ Putar musik';
}
function setupMusic() {
  const src = audioURL(data.music);
  if (!src) return;
  audio = new Audio(src);
  audio.loop = true;
  audio.preload = 'none';
  for (const button of [$('music-button'), $('desk-music')]) {
    button.hidden = false;
    button.addEventListener('click', () => audio.paused ? play() : pause());
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  window.addEventListener('nirka-preview-pause', pause);
  setPlaying(false);
}
const play = () => audio?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
const pause = () => { audio?.pause(); if (audio) setPlaying(false); };

/* ---------- Pembuka ---------- */
function finishOpening(scroll = true) {
  if (opened) return;
  opened = true;
  document.body.classList.remove('is-closed', 'opening');
  $('desk-panel').classList.remove('locked');
  const dock = $('dock');
  dock.hidden = false;
  dock.classList.add('enter');
  if (scroll) {
    const y = $('duha').getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }
  setTimeout(frame, 50);
}
async function openInvitation() {
  if (opened) return;
  $('open-button').disabled = true;
  play();
  document.body.classList.add('opening');
  if (!reduced) await wait(1500);
  finishOpening();
}

/* ---------- Boot ---------- */
function demoNote() {
  if (mode !== 'demo') return;
  const note = $('demo-note');
  const withPhotos = params.get('demo') === 'photos';
  const link = el('a', '', withPhotos ? 'Lihat versi tanpa foto' : 'Lihat versi dengan foto');
  const next = new URLSearchParams(params);
  if (withPhotos) next.delete('demo'); else next.set('demo', 'photos');
  link.href = '?' + next.toString();
  link.style.color = 'inherit';
  note.append(document.createTextNode('Prototipe Teduh · data contoh · '), link);
  note.hidden = false;
}
async function boot() {
  $('retry-load').addEventListener('click', () => location.reload());
  let loaded;
  try {
    loaded = await loadOrder(params);
  } catch (error) {
    $('load-message').textContent = error.message || 'Undangan belum bisa dimuat.';
    $('retry-load').hidden = false;
    return;
  }
  data = loaded.data || {};
  mode = loaded.mode;
  document.title = `${shortName(data.pria)} & ${shortName(data.wanita)} · Teduh`;
  renderCover();
  renderDuha();
  if (!renderZuhur()) $('zuhur').remove();
  const hasKisah = renderKisah(), hasGaleri = renderGaleri();
  if (!hasKisah) $('kisah').remove();
  if (!hasGaleri) $('galeri').remove();
  if (!hasKisah && !hasGaleri) $('asar').remove();
  renderCountdown();
  wishes = arrayValue(data.ucapan).filter(w => w && String(w.message || '').trim());
  renderStars(); renderWishList();
  $('wish-more').addEventListener('click', () => { wishShown = wishes.length; renderWishList(); });
  $('wish-retry').addEventListener('click', fetchWishes);
  if (mode === 'live') void fetchWishes();
  if (!renderGift()) $('gift').remove();
  bindRsvp();
  setupMusic();
  demoNote();

  $('load-status').hidden = true;
  $('invitation').hidden = false;
  bindNav();
  bindReveal();
  $('open-button').addEventListener('click', openInvitation);
  $('skip-button').addEventListener('click', () => finishOpening());
  $('open-button').disabled = false;
  if (params.get('open') === '1') finishOpening(false);
}
boot();
