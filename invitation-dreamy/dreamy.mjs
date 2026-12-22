import { loadOrder, request, arrayValue, accountsFor, imageURL, audioURL, eventTimestamp } from './data-service.mjs?v=17';

/* Dreamy: undangan berbentuk mimpi. Pintu dibuka sekali di depan; setelah itu tiap ruang adalah pulau di langit yang digeser.
   Semua isi ada di HTML; adegan 3D (scene.mjs) dimuat menyusul dan boleh gagal. */

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desk = matchMedia('(min-width: 1024px)');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = String(text); return node; };
const button = (className, text, click) => { const b = el('button', className, text); b.type = 'button'; b.addEventListener('click', click); return b; };
const text = v => String(v ?? '').trim();
const shortName = name => text(name).split(/\s+/)[0] || '';
const guest = text(params.get('to')).slice(0, 80);

let data, mode, stage = null, rooms = [], current = 'depan', busy = false, audio = null, wishes = [], wishIndex = -1, photos = [], events = [], stories = [];

/* ---------- Isi ruang ---------- */
function dateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date);
}
function renderNames() {
  const a = shortName(data.pria), b = shortName(data.wanita), h = $('front-names');
  h.append(`${a} &`, el('br'), b); if (Math.max(a.length, b.length) > 8) h.classList.add('long');
  $('front-guest').textContent = 'Untuk ' + (guest || 'kamu');
  $('panel-names').textContent = $('end-names').textContent = `${a} & ${b}`;
  $('end-text').textContent = `Terima kasih sudah berjalan bersama kami${guest ? ', ' + guest : ''}. Sampai jumpa di hari bahagia kami.`;
}
const portraits = () => { const both = [imageURL(data.priaPhoto), imageURL(data.wanitaPhoto)]; return both.every(Boolean) ? both : []; };
function renderPeople() {
  const faces = portraits(); if (faces.length) document.body.classList.add('portraits');
  for (const [i, [name, kind, father, mother]] of [[data.pria, 'Putra', data.priaFather, data.priaMother], [data.wanita, 'Putri', data.wanitaFather, data.wanitaMother]].entries()) {
    const box = el('div', 'person'), parents = [father, mother].map(text).filter(Boolean).join(' dan ');
    box.append(el('h3', '', text(name))); if (parents) box.append(el('p', '', `${kind} dari ${parents}`)); 
    if (faces[i]) { const wrap = el('div', 'portrait'), img = el('img'); img.src = faces[i]; img.alt = `Foto ${text(name)}`; img.decoding = 'async'; img.onerror = () => img.remove(); wrap.append(img, box); $('people').append(wrap); } else $('people').append(box);
  }
  if (text(data.quote)) { $('quote-text').textContent = '“' + text(data.quote) + '”'; $('quote-ref').textContent = text(data.quoteRef); $('quote-ref').hidden = !text(data.quoteRef); $('quote').hidden = false; }
}
function readEvents() {
  return [['akad', 'Akad'], ['resepsi', 'Resepsi']].map(([kind, title]) => {
    const date = data[kind + 'Tgl'], jam = text(data[kind + 'Jam']), place = text(data[kind + 'Lokasi']); if (!date && !place) return null;
    const times = (jam.match(/\d{1,2}[.:]\d{2}/g) || []).map(v => v.replace(':', '.').padStart(5, '0')), zone = (jam.match(/WITA|WIT\b|WIB/i) || [''])[0].toUpperCase(), start = eventTimestamp(date, jam);
    let end = start && start + 2 * 3600e3; if (start && times[1]) { const e = eventTimestamp(date, times[1] + ' ' + zone); if (e > start) end = e; }
    return { kind, title, date, jam, place, times, zone, start, end };
  }).filter(Boolean);
}
function calendarFile() {
  const stamp = v => new Date(v).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), esc = v => text(v).replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
  const couple = `${shortName(data.pria)} & ${shortName(data.wanita)}`, body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Dreamy//ID'];
  for (const e of events.filter(e => e.start)) body.push('BEGIN:VEVENT', `UID:${e.start}-${e.kind}@dreamy.nirka`, 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(e.start), 'DTEND:' + stamp(e.end), 'SUMMARY:' + esc(`${e.title} ${couple}`), 'LOCATION:' + esc(e.place), 'END:VEVENT');
  return URL.createObjectURL(new Blob([[...body, 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }));
}
function showEvent(i) { // satu alarm menyala, jam 3D mengikuti
  const e = events[i], [from] = e.times; showEvent.at = i;
  $('event-date').textContent = dateLabel(e.date) || e.title;
  const left = e.start ? e.start - Date.now() : null, days = left === null ? 0 : Math.ceil(left / 864e5);
  $('event-count').textContent = left === null ? '' : left > 0 ? (days > 1 ? `Alarm berbunyi ${days} hari lagi` : 'Alarm berbunyi kurang dari sehari lagi') : Date.now() < e.end ? 'Sedang berlangsung' : 'Sudah berlangsung. Terima kasih atas doanya.';
  [...$('alarms').children].forEach((card, k) => { const on = k === i; card.classList.toggle('on', on); card.firstElementChild.setAttribute('aria-expanded', String(on)); card.lastElementChild.hidden = !on; });
  if (from) stage?.clock(...from.split('.').map(Number));
}
function renderEvents() {
  events = readEvents(); if (!events.length) return false; const file = events.some(e => e.start) ? calendarFile() : '';
  events.forEach((e, i) => {
    const card = el('div', 'alarm'), head = button('alarm-head', undefined, () => showEvent(i)), info = el('span', 'alarm-info'), body = el('div', 'alarm-body'), acts = el('div', 'acts'), [from, to] = e.times;
    info.append(el('span', 'alarm-title', e.title), el('strong', from ? 'clock' : 'clock words', from || e.jam || 'Jam menyusul')); const until = from ? (to ? `sampai ${to} ${e.zone}` : e.zone) : ''; if (until) info.append(el('span', 'soft', until));
    head.append(info, el('span', 'switch')); body.id = 'alarm-' + e.kind; head.setAttribute('aria-controls', body.id);
    if (e.place) { body.append(el('p', 'place', e.place)); const map = el('a', 'btn', 'Buka peta'); map.target = '_blank'; map.rel = 'noopener noreferrer'; map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.place); acts.append(map); }
    if (file) { const save = el('a', 'btn ghost', 'Simpan ke kalender'); save.href = file; save.download = 'acara-dreamy.ics'; acts.append(save); }
    body.append(acts); card.append(head, body); $('alarms').append(card);
  });
  showEvent(0); return true;
}
function splitTitle(title) {
  const parts = text(title).split(/\s*[·•|—–]\s*|\s+-\s+/).filter(Boolean), year = parts.find(p => /^\d{4}$/.test(p));
  return { year: year || '', place: parts.filter(p => p !== year).join(', ') };
}
function showStory(i) {
  if (!stories[i]) return; const s = stories[i], body = $('story'); showStory.at = i; body.replaceChildren(); $('story-card').classList.toggle('has-photo', !!s.photo); $('story-card').dataset.tone = i % 4;
  if (s.photo) { const img = el('img'); img.src = s.photo; img.alt = `Foto cerita ${s.place || s.year}`.trim(); img.decoding = 'async'; img.onerror = () => { img.remove(); $('story-card').classList.remove('has-photo'); }; body.append(img); }
  const words = el('div', 'story-words'); if (s.year) words.append(el('span', 'story-year', s.year)); if (s.place) words.append(el('h3', '', s.place)); if (s.desc) words.append(el('p', '', s.desc)); body.append(words);
  if (!calm) words.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  [...$('steps').children].forEach((b, k) => { b.classList.toggle('past', k <= i); b.setAttribute('aria-pressed', String(k === i)); });
  $('story-prev').disabled = i === 0; $('story-next').disabled = i === stories.length - 1; stage?.step(i);
}
function renderStories() {
  stories = arrayValue(data.stories).filter(s => s && (text(s.title) || text(s.desc))).map((s, i) => { const { year, place } = splitTitle(s.title); return { year, place, desc: text(s.desc), photo: imageURL(s.photo || s.image), label: year || `cerita ${i + 1}`, short: year || String(i + 1) }; });
  if (!stories.length) return false; const card = $('story-card'), turn = n => showStory(showStory.at + n);
  if (stories.length > 1) stories.forEach((s, i) => { const b = button('', undefined, () => showStory(i)); b.setAttribute('aria-label', [s.label, s.place].filter(Boolean).join(', ')); $('steps').append(b); }); else $('steps').hidden = $('story-turn').hidden = true;
  $('story-prev').addEventListener('click', () => turn(-1)); $('story-next').addEventListener('click', () => turn(1));
  card.addEventListener('click', e => { if (e.target.closest('button') || String(getSelection())) return; const r = card.getBoundingClientRect(); turn(e.clientX - r.left < r.width * .33 ? -1 : 1); }); // ketuk kanan atau kiri, seperti story
  sideSwipe(card, turn); showStory(0); return true;
}
function sideSwipe(node, turn) {
  let from = null; node.addEventListener('touchstart', e => { from = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  node.addEventListener('touchend', e => { if (!from) return; const x = e.changedTouches[0].clientX - from[0], y = e.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) { e.preventDefault(); turn(x < 0 ? 1 : -1); } });
}
function showPhoto(i) { showPhoto.at = (i + photos.length) % photos.length; $('lb-img').src = photos[showPhoto.at]; $('lb-img').alt = `Foto ${showPhoto.at + 1}`; $('lb-count').textContent = `${showPhoto.at + 1} dari ${photos.length}`; }
function openPhoto(i) { showPhoto(i); $('lightbox').showModal(); }
function renderGallery() {
  photos = arrayValue(data.gallery).map(v => imageURL(typeof v === 'string' ? v : v?.url || v?.src)).filter(Boolean); if (!photos.length) return false;
  photos = [...new Set(photos)]; const pads = $('pads'); let at = 0;
  photos.forEach((url, i) => { const b = button('', undefined, () => i === at ? openPhoto(i) : slideTo(i)), img = el('img'); b.setAttribute('aria-label', `Lihat foto ${i + 1} dari ${photos.length}`); img.src = url; img.alt = ''; img.loading = i > 2 ? 'lazy' : 'eager'; img.decoding = 'async'; b.append(img); pads.append(b); });
  const step = () => photos.length > 1 ? pads.children[1].offsetLeft - pads.children[0].offsetLeft : 1, slideTo = i => pads.scrollTo({ left: i * step(), behavior: calm ? 'instant' : 'smooth' });
  const place = () => { const x = pads.scrollLeft / step(); at = Math.max(0, Math.min(photos.length - 1, Math.round(x))); [...pads.children].forEach((b, i) => b.style.setProperty('--d', Math.max(-1, Math.min(1, i - x)).toFixed(3))); $('pads-at').textContent = `${at + 1} dari ${photos.length}`; $('pads-prev').disabled = at === 0; $('pads-next').disabled = at === photos.length - 1; };
  pads.addEventListener('scroll', place, { passive: true }); new ResizeObserver(place).observe(pads); $('pads-prev').addEventListener('click', () => slideTo(at - 1)); $('pads-next').addEventListener('click', () => slideTo(at + 1)); $('pads-turn').hidden = photos.length < 2;
  const box = $('lightbox'); $('lb-close').addEventListener('click', () => box.close()); $('lb-prev').addEventListener('click', () => showPhoto(showPhoto.at - 1)); $('lb-next').addEventListener('click', () => showPhoto(showPhoto.at + 1));
  $('lb-prev').hidden = $('lb-next').hidden = photos.length < 2;
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPhoto(showPhoto.at - 1); if (e.key === 'ArrowRight') showPhoto(showPhoto.at + 1); });
  let x = null; $('lb-img').addEventListener('pointerdown', e => { x = e.clientX; e.preventDefault(); }); box.addEventListener('pointerup', e => { if (x !== null && Math.abs(e.clientX - x) > 50) showPhoto(showPhoto.at + (e.clientX < x ? 1 : -1)); x = null; });
  return true;
}

/* ---------- Kehadiran ---------- */
let guests = 1;
const answer = () => document.querySelector('input[name="attendance"]:checked')?.value;
function syncRsvp() {
  const a = answer(); $('rsvp-more').hidden = !a; $('rsvp-hint').hidden = !!a; $('guest-field').hidden = a !== 'Hadir';
  $('g-count').textContent = guests; $('g-minus').disabled = guests <= 1; $('g-plus').disabled = guests >= 5; stage?.call(!$('thanks').hidden ? 'down' : a ? 'up' : 'ring');
}
function bindRsvp() {
  $('rsvp-name').value = guest; $('rsvp-note').textContent = mode === 'live' ? '' : 'Ini halaman contoh, jadi jawabanmu tidak dikirim ke mana pun.'; $('rsvp-note').hidden = mode === 'live';
  $('rsvp-form').addEventListener('change', syncRsvp);
  $('g-minus').addEventListener('click', () => { guests = Math.max(1, guests - 1); syncRsvp(); }); $('g-plus').addEventListener('click', () => { guests = Math.min(5, guests + 1); syncRsvp(); });
  $('thanks-edit').addEventListener('click', () => { $('thanks').hidden = true; $('rsvp-form').hidden = false; $('rsvp-title').textContent = 'Kamu datang, kan?'; syncRsvp(); $('rsvp-name').focus(); });
  $('rsvp-form').addEventListener('submit', async event => {
    event.preventDefault(); const submit = $('rsvp-submit'), status = $('rsvp-status'), name = text($('rsvp-name').value); if (submit.disabled || !answer()) return;
    if (!name) { status.textContent = 'Tulis namamu dulu, ya.'; $('rsvp-name').focus(); return; }
    const going = answer() === 'Hadir', wish = { order_id: data.id, name, attendance: going ? 'Hadir' : 'Tidak Hadir', guests: going ? guests : 0, message: text($('rsvp-message').value) };
    submit.disabled = true; submit.textContent = 'Mengirim…'; status.textContent = '';
    try { if (mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) }); }
    catch { status.textContent = 'Jawabanmu belum terkirim. Periksa koneksi, lalu coba lagi. Isianmu masih ada.'; submit.textContent = 'Coba kirim lagi'; submit.disabled = false; return; }
    submit.disabled = false; submit.textContent = 'Kirim jawaban';
    if (wish.message) { wishes.unshift({ ...wish, created_at: new Date().toISOString() }); $('rsvp-message').value = ''; renderWishes(); }
    $('rsvp-title').textContent = going ? 'Sampai ketemu, ya!' : 'Terima kasih sudah menjawab.';
    $('thanks-body').textContent = (going ? `Kami siapkan tempat untuk ${wish.guests} orang.` : 'Kami tetap senang kamu ikut mendoakan.') + (wish.message ? ' Ucapanmu sudah jadi gelembung di ruang berikutnya.' : '') + (mode === 'live' ? '' : ' Ini halaman contoh, jadi tidak ada yang dikirim.');
    $('rsvp-form').hidden = true; $('thanks').hidden = false; syncRsvp(); $('rsvp-title').focus({ preventScroll: true });
  });
  syncRsvp();
}

/* ---------- Ucapan ---------- */
const bubbleName = w => { const n = text(w.name) || 'Tamu'; return n.length > 14 ? n.slice(0, 13).trim() + '…' : n; };
const attendanceLabel = w => w.attendance === 'Hadir' ? 'Hadir' : 'Belum bisa hadir';
function renderWishes() {
  wishIndex = -1; const n = wishes.length;
  $('wish').replaceChildren(el('p', 'soft', n ? 'Pecahkan satu gelembung untuk membaca isinya.' : 'Belum ada ucapan. Jadi yang pertama mengirim doa, yuk.'));
  $('wish-pop').textContent = n ? 'Pecahkan gelembung' : 'Kirim ucapan'; $('wish-all').hidden = !n; $('wish-all').textContent = $('wishes').hidden ? `Lihat semua ${n} ucapan` : 'Tutup daftar ucapan';
  $('wishes').replaceChildren(...wishes.map(w => { const li = el('li'); li.append(el('strong', '', text(w.name) || 'Tamu'), el('span', '', attendanceLabel(w)), el('p', '', text(w.message))); return li; }));
  stage?.wishes(wishes.map(bubbleName));
}
function popWish(i) {
  const w = wishes[i]; if (!w) return; wishIndex = i; stage?.pop(i);
  $('wish').replaceChildren(el('strong', '', text(w.name) || 'Tamu'), el('p', '', text(w.message)));
}
function bindWishes() {
  $('wish-pop').addEventListener('click', () => wishes.length ? popWish((wishIndex + 1) % wishes.length) : go('kehadiran'));
  $('wish-all').addEventListener('click', () => { const open = $('wishes').hidden; $('wishes').hidden = !open; $('wish-all').setAttribute('aria-expanded', String(open)); $('wish-all').textContent = open ? 'Tutup daftar ucapan' : `Lihat semua ${wishes.length} ucapan`; });
  $('wish-retry').addEventListener('click', fetchWishes);
}
async function fetchWishes() {
  $('wish-retry').hidden = true;
  try { const rows = await request('ucapan', { order_id: 'eq.' + data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '200' }); wishes = rows.filter(w => text(w.message)); renderWishes(); }
  catch { $('wish').replaceChildren(el('p', 'soft', 'Ucapan belum bisa dimuat. Periksa koneksi, lalu muat ulang.')); $('wish-retry').hidden = false; }
}

/* ---------- Hadiah ---------- */
function copyButton(name, value, done) {
  const b = button('btn ghost', name, async () => { try { await navigator.clipboard.writeText(value); b.textContent = done; } catch { b.textContent = 'Tekan lama untuk menyalin'; } setTimeout(() => { b.textContent = name; }, 2200); }); return b;
}
const BOW = '<svg viewBox="0 0 84 46" aria-hidden="true"><path d="M40 27 30 45l7-2 5 3 0-19zM44 27l10 18-7-2-5 3 0-19z" opacity=".75"/><path d="M42 24C32 4 10-2 6 10s14 22 36 14zM42 24C52 4 74-2 78 10S64 32 42 24z"/><rect x="34" y="16" width="16" height="15" rx="6"/></svg>';
function present(title, sub, value, copy) { // satu kado: tutup, pita, dan kartu yang isinya langsung terbaca
  const box = el('article', 'present'), bow = el('span', 'bow'), card = el('div', 'present-card'); bow.innerHTML = BOW;
  if (sub) card.append(el('p', 'soft', sub)); card.append(value, copy); box.append(bow, el('h3', '', title), card); $('gifts').append(box);
}
function renderGifts() {
  const accounts = accountsFor(data).filter(a => text(a.acc)), address = text(data.giftAddress);
  for (const a of accounts) { const wallet = /dompet|dana|ovo|gopay|shopee|link ?aja/i.test(a.bank || ''); present(text(a.bank) || 'Rekening', text(a.name) && 'atas nama ' + text(a.name), el('p', 'num', text(a.acc)), copyButton(wallet ? 'Salin nomor' : 'Salin nomor rekening', text(a.acc).replace(/\s+/g, ''), 'Nomor tersalin')); }
  if (address) present('Alamat kado', '', el('p', 'address', address), copyButton('Salin alamat', address, 'Alamat tersalin'));
  return accounts.length > 0 || !!address;
}

/* ---------- Musik ---------- */
const musicButtons = () => document.querySelectorAll('[data-music]');
const setPlaying = on => { musicButtons().forEach(b => { b.setAttribute('aria-label', on ? 'Matikan musik' : 'Putar musik'); b.setAttribute('aria-pressed', String(on)); }); stage?.music(on); };
const play = () => audio?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
const pause = () => { if (audio) { audio.pause(); setPlaying(false); } };
const toggleMusic = () => audio && (audio.paused ? play() : pause());
function setupMusic() {
  const src = audioURL(data.music); if (!src) return;
  audio = new Audio(); audio.preload = 'none'; audio.loop = true; audio.src = src; musicButtons().forEach(b => { b.hidden = false; b.addEventListener('click', toggleMusic); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('pagehide', pause); addEventListener('nirka-preview-pause', pause);
}

/* ---------- Pindah ruang ---------- */
const section = id => document.querySelector(`.room[data-room="${id}"]`);
const nameOf = id => id === 'depan' ? 'Depan' : section(id).dataset.name;
function swap(id) { // ganti isi HTML saja
  current = id; const front = id === 'depan';
  document.body.classList.toggle('at-front', front); document.body.classList.remove('leaving'); document.body.dataset.room = id;
  $('front').hidden = !front; $('main').hidden = $('dock').hidden = front; document.querySelectorAll('.room').forEach(r => { r.hidden = r.dataset.room !== id; });
  document.querySelectorAll('[data-go]').forEach(b => { if (b.dataset.go === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  scrollTo(0, 0); $('main').scrollTop = 0;
}
function show(id) { swap(id); if (id === 'depan') stage?.front(); else stage?.show(id); stage?.awake(true); }
const slide = (id, from, to, ms, easing) => section(id)?.firstElementChild.animate([{ opacity: from ? 0 : 1, transform: `translateX(${from}px)` }, { opacity: to ? 0 : 1, transform: `translateX(${to}px)` }], { duration: ms, easing, fill: to ? 'forwards' : 'none' });
async function drift(id) { // antar ruang: isi dan pulau bergeser ke arah yang sama
  const dir = rooms.indexOf(id) > rooms.indexOf(current) ? 1 : -1, old = slide(current, 0, -dir * 48, 260, 'ease-in');
  if (scrollY > 0 && !desk.matches) scrollTo({ top: 0, behavior: 'instant' }); stage?.awake(true);
  const enter = () => { old?.cancel(); swap(id); slide(id, dir * 48, 0, 380, 'cubic-bezier(.2,.7,.3,1)'); };
  const trip = stage?.glide(id, dir, .85, enter); if (trip) return trip;
  $('scene').classList.add('fade'); await wait(260); enter(); stage?.show(id); $('scene').classList.remove('fade'); await wait(260);
}
let queued = null;
async function go(id, { plain = false, history: push = true } = {}) {
  if (busy) { queued = [id, { plain, history: push }]; return; } if (id === current) return; busy = true;
  const veil = $('veil'), opening = current === 'depan'; if (opening) play();
  if (push) history.pushState({ room: id }, '', id === 'depan' ? location.pathname + location.search : '#' + id);
  if (calm) show(id);
  else if (!opening && id !== 'depan') await drift(id);
  else {
    veil.classList.add('busy'); if (opening && stage && !plain) { document.body.classList.add('leaving'); await stage.open(2.3); }
    veil.classList.add('on'); await wait(280); show(id); veil.classList.remove('on', 'busy');
  }
  busy = false; if (queued) { const next = queued; queued = null; if (next[0] !== current) return go(...next); }
  (id === 'depan' ? $('front-names') : section(id).querySelector('h2')).focus({ preventScroll: true });
}
const beside = n => { const i = rooms.indexOf(current); if (i >= 0 && rooms[i + n]) go(rooms[i + n]); };
function bindSwipe() {
  let start = null;
  document.addEventListener('touchstart', e => { start = e.touches.length === 1 && current !== 'depan' && !document.querySelector('dialog[open]') && !e.target.closest('input, textarea, .story, .pads') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (!start) return; const x = e.changedTouches[0].clientX - start[0], y = e.changedTouches[0].clientY - start[1]; start = null; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.8) beside(x < 0 ? 1 : -1); }, { passive: true });
  document.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || current === 'depan' || document.querySelector('dialog[open]') || e.target.closest?.('input, textarea')) return; if (e.key === 'ArrowRight') beside(1); if (e.key === 'ArrowLeft') beside(-1); });
}
const icons = {
  mempelai: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="12" rx="4.6" ry="7"/><ellipse cx="16.5" cy="12" rx="4.6" ry="7"/></svg>',
  acara: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 1.8M4 5.5 6.4 3.6M20 5.5l-2.4-1.9"/></svg>',
  cerita: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20v-4h5.4v-4.6h5.3V7H20v13Z"/></svg>',
  galeri: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4.5" width="16" height="15" rx="4"/><path d="m5 17 4.6-4.6 3.6 3.4 2.6-2.4 3.6 3.4"/><circle cx="15" cy="9" r="1.2"/></svg>',
  kehadiran: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 4.2 10 8.4 8.2 10.6c1 2.3 2.9 4.200 5.200 5.200l2.200-1.800 4.200 2.400c-.3 2.400-1.900 3.700-4 3.500C9.600 19.300 4.700 14.400 4.100 8.200 3.900 6.100 5.200 4.500 7.600 4.200Z"/></svg>',
  ucapan: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="13.500" r="6.500"/><circle cx="18.500" cy="6" r="2.700"/><path d="M7 11.800a3.500 3.500 0 0 1 2-1.800"/></svg>',
  hadiah: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11.500h14V20H5ZM3.800 7.800h16.400v3.700H3.800ZM12 7.800V20M12 7.800C8 7.800 7 3.600 9.400 3.600S12 7.800 12 7.800s.2-4.200 2.600-4.200S16 7.800 12 7.800Z"/></svg>',
  bangun: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18.500h18M6.500 15a5.500 5.500 0 0 1 11 0M12 4v2.500M4.500 8.500l1.800 1.600M19.500 8.500l-1.800 1.600"/></svg>'
};
function bindRooms(has) {
  document.querySelectorAll('.room').forEach(r => { if (has[r.dataset.room] === false) r.remove(); });
  rooms = [...document.querySelectorAll('.room')].map(r => r.dataset.room);
  rooms.forEach((id, i) => { const next = rooms[i + 1]; if (next) section(id).firstElementChild.append(button('btn next', 'Lanjut ke ' + nameOf(next), () => go(next))); });
  $('panel-ring').append(...['depan', ...rooms].map(id => { const b = button('', nameOf(id), () => go(id)); b.dataset.go = id; return b; }));
  $('stones').append(...rooms.map(id => { const b = button('', undefined, () => go(id)); b.dataset.go = id; b.setAttribute('aria-label', nameOf(id)); b.innerHTML = icons[id]; b.append(el('span', '', nameOf(id))); return b; })); bindSwipe();
  $('open-button').addEventListener('click', () => go(rooms[0])); $('skip-button').addEventListener('click', () => go('acara', { plain: true })); $('skip-button').hidden = !rooms.includes('acara');
  $('end-event').hidden = !rooms.includes('acara'); $('end-event').addEventListener('click', () => go('acara')); $('end-restart').addEventListener('click', () => go('depan'));
  $('veil').addEventListener('click', () => stage?.skip());
  addEventListener('popstate', () => { const id = location.hash.slice(1); if (busy) stage?.skip(); go(rooms.includes(id) ? id : 'depan', { plain: true, history: false }); });
  addEventListener('resize', () => { if (desk.matches || scrollY < $('scene').offsetHeight) stage?.awake(true); });
  addEventListener('scroll', () => { if (!desk.matches && current !== 'depan' && !busy) stage?.awake(scrollY < $('scene').offsetHeight); }, { passive: true }); // pulau sudah tergulir lewat: berhenti menggambar
}

/* ---------- Mulai ---------- */
async function loadStage() {
  try {
    if (params.get('3d') === '0') throw new Error('Dimatikan lewat tautan.');
    const { createStage } = await import('./scene.mjs?v=17');
    const made = await createStage({ canvas: $('scene'), guest: 'Untuk ' + (guest || 'kamu'), names: [data.pria, data.wanita], portraits: portraits().length > 0, steps: stories.map(s => s.short), gallery: photos, calm,
      onPick(kind, i) { if (busy && kind !== 'lost') return; if (kind === 'door' && current === 'depan') go(rooms[0]); if (kind === 'step') showStory(i); if (kind === 'photo') openPhoto(i); if (kind === 'wish') popWish(i); if (kind === 'music') toggleMusic(); if (kind === 'lost') { stage = null; document.body.classList.replace('has3d', 'no3d'); } } });
    while (busy) await wait(50);
    stage = made; document.body.classList.add('has3d'); if (current === 'depan') stage.front(); else stage.show(current);
    if (events.length) showEvent(showEvent.at); if (stories.length) stage.step(showStory.at); stage.wishes(wishes.map(bubbleName)); syncRsvp(); stage.music(!!audio && !audio.paused);
  } catch (error) { console.warn('Adegan 3D tidak bisa dimuat, undangan tetap berjalan tanpa 3D.', error); document.body.classList.add('no3d'); }
}
function demoOptions() { // hanya di halaman contoh: pilih tampilan dengan atau tanpa foto, nama tamu tetap terbawa
  if (mode !== 'demo') return; const withPhotos = params.get('demo') === 'photos';
  const link = photos => { const next = new URLSearchParams(params); if (photos) next.set('demo', 'photos'); else next.delete('demo'); return location.pathname + (next.size ? '?' + next : ''); };
  for (const [id, photos] of [['demo-without-photos', false], ['demo-with-photos', true]]) { $(id).href = link(photos); if (photos === withPhotos) $(id).setAttribute('aria-current', 'page'); }
  $('demo-options').hidden = false;
  const a = el('a', '', withPhotos ? 'Lihat versi tanpa foto' : 'Lihat versi dengan foto'); a.href = link(!withPhotos); $('demo-note').append('Data di undangan ini contoh. ', a); $('demo-note').hidden = false;
}
async function boot() {
  $('retry-load').addEventListener('click', () => location.reload());
  try { ({ data, mode } = await loadOrder(params)); } catch (error) { $('load-message').textContent = error.message || 'Undangan belum bisa dimuat.'; $('retry-load').hidden = false; return; }
  data ||= {}; document.title = `${shortName(data.pria)} & ${shortName(data.wanita)} · Dreamy`;
  renderNames(); renderPeople(); const has = { acara: renderEvents(), cerita: renderStories(), galeri: renderGallery(), hadiah: renderGifts() };
  wishes = arrayValue(data.ucapan).filter(w => w && text(w.message)); bindWishes(); renderWishes(); bindRsvp(); setupMusic(); demoOptions(); $('made-by').href = 'studio.html' + location.search;
  bindRooms(has); if (mode === 'live') void fetchWishes();
  const hash = location.hash.slice(1); show(rooms.includes(hash) ? hash : params.get('open') === '1' ? rooms[0] : 'depan'); $('load').hidden = true; void loadStage();
}
boot().catch(error => { console.error(error); $('load').hidden = false; $('load-message').textContent = 'Undangan belum bisa ditampilkan. Coba muat ulang halaman ini.'; $('retry-load').hidden = false; });
