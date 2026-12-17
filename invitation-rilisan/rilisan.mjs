import { loadOrder, request, arrayValue, accountsFor, imageURL, webURL, audioURL, eventTimestamp } from './data-service.mjs?v=rilisan-1';

/* Rilisan v3: a skena zine. Cover (pull the record out), Side A (liner notes, LINE UP poster,
   akad ticket), flip the record, Side B (release party ticket, diskografi crate, contact sheet,
   guestlist ticket, guest mixtape, merch-table cassettes), encore, and a taped setlist as nav. */

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desk = matchMedia('(min-width: 1024px)');
const lite = (navigator.hardwareConcurrency || 8) <= 4 || navigator.connection?.saveData === true;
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

let data, audio = null, side = 'a', opened = false, opening = false, flipping = false, countdownTimer;

function dateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date);
}
const parts = value => /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const dotDate = (value, year = true) => { const m = parts(value); return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${year ? ' ' + m[1] : ''}` : ''; };
const startTime = jam => { const m = String(jam || '').match(/(\d{1,2})[.:](\d{2})/); return m ? `${pad(m[1])}:${m[2]}` : ''; };
function splitPlace(lokasi) {
  const [head, ...rest] = String(lokasi || '').split(',').map(s => s.trim()).filter(Boolean);
  // Pick the town, not a street: 'Place, Street, Town, Province' -> Town.
  const city = rest.length >= 2 ? rest[rest.length - 2] : rest[0] || '';
  return { place: head || '', city };
}

function photo(src, alt, onFailure) {
  const url = imageURL(src);
  if (!url) return null;
  const img = el('img'); img.src = url; img.alt = alt; img.loading = 'lazy'; img.decoding = 'async';
  img.addEventListener('error', () => { img.remove(); onFailure?.(); });
  return img;
}
/* A photocopied photo, or a blackletter monogram when there is no photo (or it fails). */
function copyOrMono(src, alt, mono) {
  const box = el('div', 'copy-photo');
  const fallback = () => { box.className = 'mono-mark'; box.textContent = mono; box.setAttribute('aria-hidden', 'true'); };
  const img = photo(src, alt, fallback);
  if (img) box.append(img); else fallback();
  return box;
}

/* ---------- Render ---------- */
function renderCover() {
  const p = shortName(data.pria), w = shortName(data.wanita);
  const names = $('cover-names');
  // Names as cut paper strips laid over the sleeve photo.
  names.replaceChildren(...[p ? p + ' &' : '', w].filter(Boolean).map(line => el('span', 'nstrip', line)));
  names.setAttribute('aria-label', [p, w].filter(Boolean).join(' dan '));
  if (Math.max(p.length, w.length) > 7) names.classList.add('long');
  const deskNames = $('desk-names');
  deskNames.replaceChildren(document.createTextNode(p ? p + ' &' : ''), el('br'), document.createTextNode(w));
  deskNames.className = names.className;
  const main = data.resepsiTgl ? 'resepsi' : 'akad';
  const date = data[main + 'Tgl'] || data.akadTgl || '';
  $('cover-when').textContent = dateLabel(date);
  $('cover-when').hidden = !date;
  $('desk-date').textContent = dotDate(date);
  const { place, city } = splitPlace(data[main + 'Lokasi']);
  $('info-place').textContent = place || 'Tempat acara';
  $('info-date').textContent = dotDate(date);
  $('info-time').textContent = startTime(data[main + 'Jam']) || '—';
  $('info-city').textContent = city || '—';
  const guest = (params.get('to') || '').trim().slice(0, 80);
  $('guest-name').textContent = guest || 'Tamu kehormatan';
  const img = photo(data.cover, '', () => { $('sleeve-mono').hidden = false; });
  $('sleeve-mono').textContent = initials([p, w].join(' ')) || 'R';
  if (img) { $('sleeve-photo').append(img); $('sleeve-mono').hidden = true; }
  $('cover-label').textContent = 'Side A';
}

function renderLiner() {
  const quote = String(data.quote || '').trim();
  $('quote-block').hidden = !quote;
  $('quote-text').textContent = quote ? '“' + quote + '”' : '';
  $('quote-source').textContent = data.quoteRef ? '— ' + data.quoteRef : '';
  const p = shortName(data.pria), w = shortName(data.wanita);
  $('spec-artist').textContent = [p, w].filter(Boolean).join(' & ') || '—';
  $('spec-date').textContent = dotDate(data.resepsiTgl || data.akadTgl) || 'segera';
  $('press-sign').textContent = '— ' + [p, w].filter(Boolean).map(n => n[0]).join(' & ') + ' ♥';
}

/* Ransom-note titles: each letter cut from a different "magazine". Screen readers get the word. */
function ransom(node, seed = 0) {
  const text = node.textContent.trim();
  node.replaceChildren(el('span', 'sr-only', text));
  const letters = el('span', 'letters');
  letters.setAttribute('aria-hidden', 'true');
  text.split(/\s+/).forEach((word, w) => {
    const wrap = el('span', 'w');
    [...word].forEach((ch, i) => {
      const k = (i * 7 + w * 3 + seed * 5) % 5;
      const s = el('span', 'l f' + k, k === 2 ? ch.toLowerCase() : ch.toUpperCase());
      s.style.setProperty('--r', (((i * 37 + seed * 11 + w * 5) % 13) - 6) + 'deg');
      s.style.setProperty('--y', (((i * 17 + w) % 5) - 2) + 'px');
      s.style.setProperty('--i', letters.querySelectorAll('.l').length + wrap.children.length);
      wrap.append(s);
    });
    letters.append(wrap);
  });
  node.append(letters);
  node.style.setProperty('--n', Math.max(...text.split(/\s+/).map(w => w.length)));
}

/* A2: the couple as headliners on a LINE UP gig poster. */
function renderLineup() {
  // Each act: a medium promo photo with the name cut out and pasted beside it.
  const acts = [];
  ['wanita', 'pria'].forEach(gender => {
    const name = String(data[gender] || '').trim();
    if (!name) return;
    const act = el('article', 'act ' + (acts.length ? 'second' : 'first'));
    const promo = el('div', 'promo');
    promo.append(copyOrMono(data[gender + 'Photo'], 'Foto ' + name, initials(name)), el('span', 'gaffer'), el('span', 'billing', acts.length ? 'Co-headliner' : 'Headliner'));
    const h3 = el('h3');
    name.split(/\s+/).forEach(word => h3.append(el('span', '', word)));
    h3.style.setProperty('--n', Math.max(...name.split(/\s+/).map(w => w.length)));
    const text = el('div', 'act-text');
    text.append(h3);
    const parents = [data[gender + 'Father'], data[gender + 'Mother']].filter(Boolean);
    if (parents.length) text.append(el('p', 'credit', (gender === 'wanita' ? 'Putri dari ' : 'Putra dari ') + parents.join(' & ')));
    act.append(promo, text);
    acts.push(act);
  });
  if (acts.length === 2) acts.splice(1, 0, el('p', 'feat', 'feat.'));
  $('acts').replaceChildren(...acts);
  if (!acts.length) $('a-credits').remove();
}

function icsFile(title, start, location) {
  const stamp = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = s => String(s || '').replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Rilisan//ID', 'BEGIN:VEVENT', 'UID:' + start + '@rilisan.nirka', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(start), 'DTEND:' + stamp(start + 2 * 3600e3), 'SUMMARY:' + esc(title), 'LOCATION:' + esc(location), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
}

/* A3 / B1: the event as a gig ticket with a tear-off stub. */
let ticketCount = 0;
function renderEvent(kind, mount, title) {
  const tgl = data[kind + 'Tgl'], jam = data[kind + 'Jam'], lokasi = data[kind + 'Lokasi'];
  if (!tgl && !lokasi) return false;
  const { place } = splitPlace(lokasi);
  const ticket = el('article', 'ticket ' + kind);
  ticket.setAttribute('aria-label', 'Tiket ' + title);
  const main = el('div', 'main');
  main.append(el('p', 't', (kind === 'akad' ? 'Admit all · sesi sakral' : 'Admit all · release party')), el('h3', '', place || title));
  const dl = el('dl');
  const row = (k, v) => { if (v) dl.append(el('dt', '', k), el('dd', '', v)); };
  row('Hari', dateLabel(tgl));
  row('Doors', jam);
  row('HTM', 'Doa restu');
  row('Venue', lokasi);
  main.append(dl);
  const stub = el('div', 'stub');
  stub.setAttribute('aria-hidden', 'true');
  stub.append(el('b', '', dotDate(tgl, false) || '✶'), el('span', '', 'No. ' + String(++ticketCount).padStart(3, '0')));
  ticket.append(main, stub);
  const actions = el('div', 'ticket-actions');
  if (lokasi) {
    const map = el('a', 'sticker-btn', '↗ Lihat lokasi');
    map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lokasi);
    map.target = '_blank'; map.rel = 'noopener noreferrer';
    actions.append(map);
  }
  const start = eventTimestamp(tgl, jam);
  if (start) {
    const cal = el('a', 'sticker-btn alt', '+ Simpan ke kalender');
    cal.href = icsFile(`${title} ${shortName(data.pria)} & ${shortName(data.wanita)}`, start, lokasi);
    cal.download = kind + '-rilisan.ics';
    actions.append(cal);
  }
  mount.replaceChildren(ticket, actions);
  return true;
}

/* Diskografi: DEMO / EP / ALBUM PERDANA from the order of the stories. */
let stories = [], selected = 0;
const releaseLabel = (i, n) => (n === 1 || i === n - 1) ? 'Album perdana' : i === 0 ? 'Demo' : 'EP';
const catalog = i => 'RLS-' + pad(i + 1);
function renderCrate() {
  stories = (Array.isArray(data.stories) ? data.stories : []).filter(s => s && (s.title || s.desc)).slice(0, 6);
  if (!stories.length) { $('b-disko').remove(); return; }
  const section = $('b-disko');
  section.classList.toggle('single', stories.length === 1);
  const crate = $('crate');
  crate.replaceChildren(...stories.map((story, i) => {
    const card = el('button', 'sleeve-card');
    card.type = 'button';
    card.setAttribute('role', 'option');
    card.id = 'rls-' + i;
    card.setAttribute('aria-selected', 'false');
    card.setAttribute('aria-label', `${catalog(i)}, ${releaseLabel(i, stories.length)}: ${story.title || ''}`);
    card.tabIndex = -1;
    const art = copyOrMono(story.photo, '', catalog(i).slice(-2));
    art.classList.add('art');
    art.querySelector('img')?.setAttribute('loading', 'eager'); // lazy images inside a horizontal scroller can stay blank
    const cat = el('span', 'cat');
    cat.append(el('b', '', catalog(i)), document.createTextNode(releaseLabel(i, stories.length)));
    card.append(art, cat);
    card.addEventListener('click', () => selectStory(i, true));
    return card;
  }));
  $('crate-hint').textContent = 'Geser, lalu ketuk sampul untuk memutar';
  selectStory(0, false);
}
function selectStory(i, animate) {
  if (i < 0 || i >= stories.length) return;
  selected = i;
  const story = stories[i];
  [...$('crate').children].forEach((card, j) => card.setAttribute('aria-selected', String(j === i)));
  $('crate').setAttribute('aria-activedescendant', 'rls-' + i);
  $('story-no').textContent = catalog(i);
  $('story-meta').textContent = `${catalog(i)} · ${releaseLabel(i, stories.length)}`;
  $('story-title').textContent = story.title || '';
  $('story-desc').textContent = story.desc || '';
  $('crate-prev').disabled = i === 0;
  $('crate-next').disabled = i === stories.length - 1;
  const card = $('crate').children[i];
  if (animate) {
    card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    const box = $('story');
    box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');
    $('story-record').classList.toggle('spin', !reduced);
  }
}
function bindCrate() {
  $('crate-prev').addEventListener('click', () => selectStory(selected - 1, true));
  $('crate-next').addEventListener('click', () => selectStory(selected + 1, true));
  $('crate').addEventListener('keydown', event => {
    const move = { ArrowRight: 1, ArrowLeft: -1, Home: -selected, End: stories.length - 1 - selected }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    selectStory(selected + move, true);
  });
}

/* ---------- Countdown at the flip ---------- */
function renderCountdown() {
  const target = eventTimestamp(data.akadTgl, data.akadJam) ?? eventTimestamp(data.resepsiTgl, data.resepsiJam);
  const box = $('countdown'), label = $('countdown-label');
  if (!target) { label.hidden = true; box.hidden = true; return; }
  const units = [['hari', 86400], ['jam', 3600], ['menit', 60], ['detik', 1]];
  const cells = units.map(([name]) => { const u = el('div', 'unit'); const b = el('b', '', '00'); b.setAttribute('aria-hidden', 'true'); u.append(b, el('span', '', name)); return u; });
  box.replaceChildren(...cells);
  const tick = () => {
    const left = Math.floor((target - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(countdownTimer);
      const today = new Date().toDateString() === new Date(target).toDateString();
      label.textContent = today ? 'Side B diputar hari ini' : 'Sudah dirilis ' + dotDate(data.akadTgl || data.resepsiTgl);
      box.hidden = true;
      return;
    }
    const values = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
    values.forEach((v, i) => { cells[i].firstChild.textContent = i ? pad(v) : String(v); });
    box.setAttribute('aria-label', `${values[0]} hari ${values[1]} jam ${values[2]} menit lagi`);
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

/* ---------- B3 Booklet: film contact sheet ---------- */
let booklet = [], pageIndex = 0, lightboxTrigger = null;
function renderBooklet() {
  booklet = arrayValue(data.gallery).map(imageURL).filter(Boolean).slice(0, 12);
  const strips = $('contact-strips');
  const frames = [];
  booklet.forEach((src, i) => {
    const button = el('button', 'fr' + (i === 0 ? ' picked' : ''));
    button.style.setProperty('--k', i);
    button.type = 'button';
    button.setAttribute('aria-label', `Cetak frame ${i + 1} dari ${booklet.length} berwarna`);
    const img = photo(src, '', () => { button.remove(); if (!strips.querySelector('.fr')) { $('b-booklet').remove(); renderTracklist(); } });
    if (!img) return;
    button.append(img, el('i', '', String(i + 1)));
    button.addEventListener('click', () => { lightboxTrigger = button; showPage(i); $('lightbox').showModal(); });
    frames.push(button);
  });
  const rows = [];
  for (let i = 0; i < frames.length; i += 3) { const strip = el('div', 'strip'); strip.append(...frames.slice(i, i + 3)); rows.push(strip); }
  strips.replaceChildren(...rows);
  $('contact-count').textContent = `${frames.length} frame`;
  return frames.length > 0;
}
function showPage(i) {
  pageIndex = (i + booklet.length) % booklet.length;
  $('lightbox-image').src = booklet[pageIndex];
  $('lightbox-image').alt = `Cetakan frame ${pageIndex + 1}`;
  $('lightbox-count').textContent = `Frame ${pageIndex + 1} / ${booklet.length} · dicetak berwarna`;
  $('lightbox-prev').hidden = $('lightbox-next').hidden = booklet.length < 2;
}
function bindBooklet() {
  const box = $('lightbox');
  $('lightbox-close').addEventListener('click', () => box.close());
  $('lightbox-prev').addEventListener('click', () => showPage(pageIndex - 1));
  $('lightbox-next').addEventListener('click', () => showPage(pageIndex + 1));
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPage(pageIndex + 1);
    if (event.key === 'ArrowLeft') showPage(pageIndex - 1);
  });
  box.addEventListener('close', () => lightboxTrigger?.focus({ preventScroll: true }));
}

/* ---------- B4 Guestlist ticket + B5 Mixtape tamu ---------- */
const MIX_STEP = 12;
let wishes = [], mixShown = MIX_STEP, mode = 'demo';
const absent = wish => /tidak/i.test(wish.attendance || '');
// A "song length" from the message length, purely decorative.
const duration = text => { const s = Math.min(599, Math.max(42, String(text).length * 2)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
function renderMix(fresh = null) {
  const shown = wishes.slice(0, mixShown);
  const going = wishes.filter(w => !absent(w)).length;
  $('mix-count').textContent = wishes.length ? `C-60 · ${wishes.length} lagu` : 'C-60 · kosong';
  $('mix-label').textContent = `untuk ${shortName(data.pria)} & ${shortName(data.wanita)}`;
  const song = (wish, n) => {
    const li = el('li', wish === fresh ? 'fresh' : '');
    li.style.setProperty('--k', Math.min(n, 12));
    const body = el('div', 'song');
    body.append(el('q', '', wish.message), el('span', 'who', wish.name || 'Tamu'));
    li.append(el('b', '', pad(n)), body, el('span', 'dur', duration(wish.message)));
    return li;
  };
  const a = shown.filter(w => !absent(w)), b = shown.filter(absent);
  $('mix-a').replaceChildren(...a.map((w, i) => song(w, i + 1)));
  $('mix-b').replaceChildren(...b.map((w, i) => song(w, i + 1)));
  $('mix-side-a').hidden = !a.length;
  $('mix-side-b').hidden = !b.length;
  $('mix-empty').hidden = shown.length > 0;
  $('mix-more').hidden = wishes.length <= mixShown;
  $('jcard').setAttribute('aria-label', wishes.length ? `${wishes.length} pesan: ${going} dari tamu yang datang, ${wishes.length - going} titip salam` : 'Belum ada pesan');
}
async function fetchWishes() {
  $('mix-retry').hidden = true;
  try {
    const rows = await request('ucapan', { order_id: 'eq.' + data.id, select: 'name,message,attendance,created_at', order: 'created_at.desc', limit: '200' });
    wishes = rows.filter(w => String(w.message || '').trim());
    renderMix();
  } catch {
    $('mix-empty').textContent = 'Kaset belum bisa diputar. Coba muat lagi.';
    $('mix-empty').hidden = false;
    $('mix-retry').hidden = false;
  }
}
function bindMix() {
  $('mix-more').addEventListener('click', () => {
    mixShown += MIX_STEP;
    renderMix();
    $('jcard').tabIndex = -1;
    $('jcard').focus({ preventScroll: true });
  });
  $('mix-retry').addEventListener('click', fetchWishes);
}
const attending = () => document.querySelector('input[name="attendance"]:checked').value === 'Hadir';
const guestCount = () => Number(document.querySelector('input[name="guests"]:checked')?.value) || 1;
function syncTicket() {
  const going = attending();
  $('guest-field').hidden = !going;
  $('rsvp-submit').textContent = going ? 'Sobek & kirim ✂' : 'Kirim salam ✂';
  const n = guestCount();
  $('holes').querySelectorAll('input').forEach(input => input.parentElement.classList.toggle('punched', Number(input.value) <= n));
}
function bindGuestlist() {
  $('rsvp-name').value = (params.get('to') || '').trim().slice(0, 100);
  $('ticket-no').textContent = 'No. ' + String(wishes.length + 1).padStart(3, '0');
  $('rsvp-note').textContent = mode === 'live'
    ? 'Tulis namamu supaya kami bisa menyiapkan tempat.'
    : 'Coba isi tiket ini. Isiannya hanya tampil di halaman ini, tidak dikirim.';
  $('rsvp-form').addEventListener('change', syncTicket);
  $('kept-edit').addEventListener('click', () => { $('kept').hidden = true; $('rsvp-form').hidden = false; $('rsvp-name').focus(); });
  $('rsvp-form').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = $('rsvp-submit'), status = $('rsvp-status');
    if (submit.disabled) return;
    const name = $('rsvp-name').value.trim();
    if (!name) { status.textContent = 'Tulis namamu dulu di tiket.'; $('rsvp-name').focus(); return; }
    const attendance = attending() ? 'Hadir' : 'Tidak Hadir';
    const guests = attendance === 'Hadir' ? guestCount() : 0;
    const wish = { order_id: data.id, name, attendance, guests, message: $('rsvp-message').value.trim() };
    submit.disabled = true;
    status.textContent = 'Menyobek tiket…';
    try {
      if (mode === 'live') await request('ucapan', {}, { method: 'POST', body: JSON.stringify(wish) });
      status.textContent = '';
      if (wish.message) { wishes.unshift(wish); renderMix(wish); }
      showKept(wish);
      $('rsvp-message').value = '';
    } catch {
      status.textContent = 'Tiket belum tersobek (gagal tersimpan). Isianmu tetap ada; coba lagi.';
    } finally {
      submit.disabled = false;
    }
  });
  syncTicket();
}
function showKept(wish) {
  const going = wish.attendance === 'Hadir';
  $('kept-kicker').textContent = going ? `Tiket tamu · ${wish.guests} orang` : 'Tiket salam · dari jauh';
  $('kept-name').textContent = wish.name;
  $('kept-seat').textContent = going
    ? `${dotDate(data.resepsiTgl || data.akadTgl).replace(/\.(\d{2})$/, '.20$1')} · ${splitPlace(data.resepsiLokasi || data.akadLokasi).place}`
    : 'Doamu ikut diputar di hari itu';
  $('kept-no').textContent = $('ticket-no').textContent.replace('No. ', '');
  $('kept-stamp').textContent = going ? 'On the list' : 'Salam diterima';
  $('kept-status').textContent = mode === 'live'
    ? (going ? 'Namamu sudah masuk guestlist.' : 'Salam dan doamu sudah kami terima.')
    : 'Berhasil dicoba! Data ini tidak dikirim ke database.';
  $('rsvp-form').hidden = true;
  const kept = $('kept');
  kept.classList.toggle('out', !going);
  kept.hidden = false;
  kept.classList.remove('enter'); void kept.offsetWidth; kept.classList.add('enter');
  $('kept-ticket').focus({ preventScroll: true });
  kept.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
}

/* ---------- B6 Lapak: one cassette per account ---------- */
function renderLapak() {
  const shop = $('lapak');
  const accounts = accountsFor(data).filter(a => String(a.acc || '').trim());
  const address = String(data.giftAddress || '').trim();
  shop.replaceChildren();
  accounts.forEach((account, i) => {
    const item = el('article', 'merch');
    const kase = el('div', 'case');
    const spine = el('span', 'spine', 'Tanda kasih · ' + (account.bank || 'rekening'));
    spine.setAttribute('aria-hidden', 'true');
    const tape = el('div', 'tape');
    const label = el('div', 't-label');
    const side = el('b', 'side', i % 2 ? 'B' : 'A'); side.setAttribute('aria-hidden', 'true');
    label.append(side, el('small', '', (account.bank || 'Rekening') + (account.name ? ' · a.n.' : '')), el('span', 'who', account.name || ''), el('span', 'num', String(account.acc)));
    const win = el('div', 't-window'); win.setAttribute('aria-hidden', 'true'); win.append(el('i'), el('i'));
    tape.append(label, win);
    kase.append(spine, tape);
    const keys = el('div', 'deck-keys');
    const rew = el('span', '', '⧉'); rew.setAttribute('aria-hidden', 'true');
    const copy = el('button', '', 'Salin nomor rekening');
    copy.type = 'button';
    copy.setAttribute('aria-label', `Salin nomor ${account.bank || 'rekening'} ${account.acc}`);
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(String(account.acc).replace(/\s+/g, ''));
        copy.textContent = '✓ Nomor tersalin';
        item.classList.add('recorded');
      } catch {
        copy.textContent = 'Gagal, salin manual ya';
      }
      setTimeout(() => { copy.textContent = 'Salin nomor rekening'; item.classList.remove('recorded'); }, 2200);
    });
    keys.append(rew, copy);
    item.append(kase, keys);
    shop.append(item);
  });
  if (address) {
    const mail = el('article', 'mailer');
    mail.append(el('span', 'postmark', 'Kirim via pos'), el('p', 'scrawl', 'kado fisik? kirim ke:'), el('p', 'mail-address', address));
    shop.append(mail);
  }
  return shop.children.length > 0;
}

function renderNirka() {
  document.querySelectorAll(".nk-catalog li").forEach((li, i) => li.style.setProperty("--k", i));
}
function renderEncore() {
  renderNirka();
  const p = shortName(data.pria), w = shortName(data.wanita);
  const date = data.resepsiTgl || data.akadTgl || '';
  $('encore-names').textContent = [p, w].filter(Boolean).join(' & ');
  $('cr-produced').textContent = [data.pria, data.wanita].filter(Boolean).join(' & ') || '—';
  $('cr-venue').textContent = splitPlace(data.resepsiLokasi || data.akadLokasi).place || '—';
  $('encore-date').textContent = dateLabel(date) || '—';
  $('cr-guest').textContent = (params.get('to') || '').trim().slice(0, 80) || 'Kamu yang membaca ini';
  const year = parts(date)?.[1] || '';
  $('bc-copy').textContent = `℗ & © ${year} · dicetak oleh Nirka Studio`.replace('  ', ' ');
}

/* Poster wall: old flyers, stickers and tape behind the cover and the desktop panel. */
function buildWall(host, kind) {
  const wall = el('div', 'wall wall-' + kind);
  wall.setAttribute('aria-hidden', 'true');
  const paste = el('div', 'w-paste');
  paste.textContent = Array(60).fill('Rilisan perdana ✶ release party ✶ ').join('');
  const poster1 = el('div', 'w-poster p1');
  poster1.append(el('small', '', 'Malam kolektif'), el('b', '', 'Live!'), el('span', '', 'Sabtu · pintu buka 19.00'));
  const poster2 = el('div', 'w-poster p2');
  poster2.append(el('b', '', 'All ages'), el('small', '', 'gratis · bawa teman'));
  const poster3 = el('div', 'w-poster p3');
  poster3.append(el('b', '', 'Akustik'), el('small', '', 'sore hari · halaman belakang'));
  const ransomScrap = el('div', 'w-ransom');
  [...'SKENA'].forEach((ch, i) => ransomScrap.append(el('span', 'l f' + (i % 5), ch)));
  const pieces = [paste, poster1, poster2, poster3, ransomScrap,
    el('span', 'w-sticker s1', 'Support local music'), el('span', 'w-sticker s2', 'No skip'),
    el('span', 'w-stub', 'Admit one · No. 0' + (kind === 'cover' ? '07' : '15')),
    el('span', 'w-scrawl', 'sold out!'), el('span', 'w-dots'),
    el('span', 'gaffer w-g1'), el('span', 'gaffer w-g2'), el('span', 'gaffer w-g3')];
  wall.append(...pieces);
  host.prepend(wall);
}

/* A3 extra: the day's running order, as a taped rundown sheet. */
function renderRundown() {
  const rows = [['akad', 'Akad nikah', 'sesi sakral'], ['resepsi', 'Release party', 'volume penuh']]
    .filter(([k]) => data[k + 'Tgl'] || data[k + 'Jam'] || data[k + 'Lokasi']);
  if (!rows.length || !$('a-akad')) return;
  const sheet = el('article', 'rundown');
  sheet.append(el('span', 'gaffer'), el('p', 'rd-head', 'Rundown hari H'));
  const date = dateLabel(data.akadTgl || data.resepsiTgl);
  if (date) sheet.append(el('p', 'rd-date', date));
  const ol = el('ol');
  rows.forEach(([k, title, mood]) => {
    const li = el('li', k === 'akad' ? 'rd-now' : '');
    li.append(el('b', '', String(data[k + 'Jam'] || '').split(/[-–—]/)[0].trim() || '—'));
    const text = el('div');
    text.append(el('strong', '', title), el('span', '', splitPlace(data[k + 'Lokasi']).place || mood));
    li.append(text);
    if (k === 'akad') li.append(el('em', '', '← track ini'));
    ol.append(li);
  });
  sheet.append(ol);
  const note = el('div', 'rd-notes');
  note.setAttribute('aria-hidden', 'true');
  note.append(el('span', 'silent', 'HP mode senyap'), el('p', 'scrawl red', 'datang lebih awal ya,\nbiar kebagian kursi ✌'));
  $('akad-event').after(sheet, note);
}

/* Flip page: what Side A played, what Side B has next. */
function renderFlipRecap() {
  const make = (side, head, mark) => {
    const card = el('div', 'fr-card ' + side);
    card.append(el('p', 'fr-head', head));
    const ol = el('ol');
    tracks.filter(t => t.side === side && /^[AB]\d/.test(t.no)).forEach(t => ol.append(el('li', '', mark + ' ' + t.name)));
    card.append(ol);
    return card;
  };
  $('flip-recap').replaceChildren(make('a', 'Side A · sudah diputar', '✓'), make('b', 'Side B · berikutnya', '▸'));
}

/* ---------- Track numbers + tracklist ---------- */
function trackSections() {
  const list = [];
  ['side-a', 'side-b'].forEach((sideId, s) => {
    let n = 0;
    $(sideId).querySelectorAll('section.track').forEach(section => {
      const extra = { 'b-encore': ['◼', 'Encore'], 'b-nirka': ['★', 'Hidden track'] }[section.id];
      const no = extra ? extra[0] : (s ? 'B' : 'A') + (++n);
      section.querySelectorAll('[data-no]').forEach(node => { node.textContent = extra ? extra[1] : 'Track ' + no; });
      list.push({ id: section.id, no, name: section.dataset.track, side: s ? 'b' : 'a' });
    });
  });
  return list;
}
let tracks = [];
function renderTracklist() {
  tracks = trackSections();
  fillTracks($('tracks'));
  fillTracks($('desk-list'));
}
function fillTracks(ol) {
  const items = [];
  tracks.forEach((t, i) => {
    if (t.side === 'b' && tracks[i - 1]?.side === 'a') {
      const sep = el('li', 'sep'); sep.append(el('span', '', '↻ Balik piringan')); items.push(sep);
    }
    const li = el('li');
    const button = el('button');
    button.type = 'button';
    button.dataset.target = t.id;
    const now = el('small', '', ''); now.setAttribute('aria-hidden', 'true');
    button.append(el('span', '', t.no), el('span', '', t.name), now);
    button.addEventListener('click', () => goTo(t.id));
    li.append(button);
    items.push(li);
  });
  ol.replaceChildren(...items);
}
function markCurrent(id) {
  document.querySelectorAll('#tracks button, #desk-list button').forEach(b => {
    const on = b.dataset.target === id;
    b.setAttribute('aria-current', String(on));
    b.querySelector('small').textContent = on ? '← lagi diputar' : '';
  });
}
const dialog = () => $('tracklist');
let focusAfterClose = null;
function openTracklist() {
  dialog().showModal();
  dialog().querySelector('[aria-current="true"]')?.focus();
}
function closeTracklist() { if (dialog().open) dialog().close(); }

/* ---------- Pages: one track at a time, like a record player ---------- */
let pages = [], current = 0, moving = false;
const flipIndex = () => pages.indexOf($('flip'));
function buildPages() {
  pages = [...document.querySelectorAll('#side-a > section.track, #flip, #side-b > section.track')];
  pages.forEach(page => { page.classList.add('page'); page.tabIndex = -1; });
}
function show(next, { instant = false, focus = false } = {}) {
  if (next < 0 || next >= pages.length || (moving && !instant)) return;
  const from = pages[current], to = pages[next], forward = next > current;
  const changed = from !== to;
  current = next;
  to.scrollTop = 0;
  if (changed && !instant && !reduced) {
    moving = true;
    from.classList.add('leaving', forward ? 'out-left' : 'out-right');
    to.classList.add('current', forward ? 'in-right' : 'in-left');
    setTimeout(() => {
      from.classList.remove('leaving', 'out-left', 'out-right', 'current');
      to.classList.remove('in-right', 'in-left');
      moving = false;
    }, 840);
  } else {
    if (changed) from.classList.remove('current');
    to.classList.add('current');
  }
  to.classList.remove('enter'); void to.offsetWidth; to.classList.add('enter');
  setSide(next > flipIndex() ? 'b' : 'a');
  markCurrent(to.id);
  const t = tracks.find(item => item.id === to.id);
  const name = t ? (t.no === '◼' ? 'Encore' : t.no === '★' ? '★ Nirka Studio' : t.no + ' · ' + t.name) : '↻ Balik piringan';
  $('now-name').textContent = name;
  $('now-count').textContent = pad(next + 1) + ' / ' + pad(pages.length);
  $('prev-track').disabled = next === 0;
  $('next-track').disabled = next === pages.length - 1;
  $('next-track').classList.toggle('flip-next', to.id === 'flip');
  $('next-track').setAttribute('aria-label', to.id === 'flip' ? 'Balik piringan ke Side B' : 'Track berikutnya');
  if (changed && !instant) bumpSwipeHint();
  if (changed) $('announce').textContent = 'Track ' + (next + 1) + ' dari ' + pages.length + ': ' + name;
  if (focus) to.focus({ preventScroll: true });
}
function showSwipeHint() {
  if (!matchMedia('(pointer: coarse)').matches || sessionStorage.getItem('rls-swiped')) return;
  $('swipe-hint').hidden = false;
}
function bumpSwipeHint() {
  const h = $('swipe-hint');
  if (h.hidden) return;
  h.classList.remove('bump'); void h.offsetWidth; h.classList.add('bump');
}
function hideSwipeHint() {
  $('swipe-hint').hidden = true;
  try { sessionStorage.setItem('rls-swiped', '1'); } catch {}
}
function nextTrack() {
  if (pages[current]?.id === 'flip' && side === 'a') { flipRecord(); return; }
  show(current + 1);
}
function goTo(id) {
  const target = $(id);
  if (!target) return;
  if (dialog().open) closeTracklist();
  const index = pages.indexOf(target);
  if (index > flipIndex() && side === 'a' && !reduced) { flipRecord(target); return; }
  show(index, { focus: true });
}

/* ---------- Side A / B ---------- */
function setSide(next) {
  if (next === side) return;
  side = next;
  const label = next === 'a' ? 'Side A' : 'Side B';
  $('mini-label').textContent = next.toUpperCase();
  $('side-tag').textContent = label;
  $('desk-side').textContent = label;
  $('desk-arm').classList.toggle('up', next === 'b');
  document.body.classList.toggle('on-b', next === 'b');
  if (!reduced && desk.matches) {
    document.body.classList.add('flipping-desk');
    setTimeout(() => { $('desk-label').textContent = label; document.body.classList.remove('flipping-desk'); }, 2100);
  } else $('desk-label').textContent = label;
  if (!flipping) $('flip-label').textContent = label;
  $('flip-arm').classList.toggle('up', next === 'b');
  document.querySelector('meta[name="theme-color"]').content = next === 'a' ? '#f1e9d6' : '#a6c2d6';
  if (!reduced && !flipping) { const r = $('mini-record'); r.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }, { transform: 'rotateY(360deg)' }], { duration: 900, easing: 'ease-in-out' }); }
}
async function flipRecord(target = null) {
  if (flipping) return;
  const landing = target ? pages.indexOf(target) : flipIndex() + 1;
  if (reduced) { show(landing, { instant: true, focus: true }); return; }
  flipping = true;
  if (pages[current] !== $('flip')) show(flipIndex(), { instant: true });
  $('flip-arm').classList.add('up');
  $('flip').classList.add('flipping');
  $('flip-record').classList.remove('slow');
  await wait(1500);
  const sweepWrap = el('div', 'sweep-wrap'), sweep = el('div', 'sweep');
  sweepWrap.append(sweep);
  document.body.append(sweepWrap);
  const reach = Math.hypot(desk.matches ? $('record-body').clientWidth : innerWidth, innerHeight) / 40 * 1.1;
  await sweep.animate([{ transform: 'scale(0)' }, { transform: `scale(${reach})` }], { duration: 780, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).finished;
  $('flip').classList.remove('flipping');
  $('flip-label').textContent = 'Side B';
  if (!reduced) $('flip-record').classList.add('slow');
  flipping = false;
  show(landing, { instant: true });
  await sweep.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 570, fill: 'forwards' }).finished;
  sweepWrap.remove();
  pages[current].focus({ preventScroll: true });
}
function bindPages() {
  $('prev-track').addEventListener('click', () => show(current - 1));
  $('next-track').addEventListener('click', nextTrack);
  document.addEventListener('keydown', event => {
    if (!opened || dialog().open || $('lightbox').open) return;
    if (event.target.closest?.('input, textarea, select, .crate') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') nextTrack();
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  let swipe = null;
  const body = $('record-body');
  body.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || event.target.closest?.('input, textarea, .crate')) return;
    swipe = { x: event.clientX, y: event.clientY };
  });
  body.addEventListener('pointercancel', () => { swipe = null; });
  body.addEventListener('pointerup', event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y; swipe = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) { hideSwipeHint(); if (dx < 0) nextTrack(); else show(current - 1); }
  });
}

/* ---------- Music ---------- */
function setPlaying(playing) {
  for (const button of [$('music-button'), $('desk-music')]) {
    button.setAttribute('aria-pressed', String(playing));
    button.textContent = playing ? '❚❚ Jeda musik' : '▶ Putar musik';
  }
  $('desk-record').classList.toggle('slow', playing && !reduced);
  $('mini-record').classList.toggle('slow', playing && !reduced);
  $('mini-deck').setAttribute('aria-label', playing ? 'Buka tracklist (musik diputar)' : 'Buka tracklist');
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
  window.addEventListener('pagehide', pause); window.addEventListener('nirka-preview-pause', pause);
  setPlaying(false);
}
const play = () => audio?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
const pause = () => { audio?.pause(); if (audio) setPlaying(false); };

/* ---------- Opening ---------- */
function finishOpening() {
  if (opened) return;
  opened = true;
  opening = false;
  const cover = $('cover');
  $('skip-button').hidden = true;
  $('record-body').hidden = false;
  document.body.classList.remove('is-closed');
  $('desk-record').hidden = false;
  $('desk-nav').hidden = false;
  $('desk-arm').classList.remove('up');
  const deck = $('mini-deck');
  deck.hidden = false;
  if (!reduced) deck.classList.add('arrive');
  cover.classList.add('leaving');
  setTimeout(() => { cover.hidden = true; }, reduced ? 0 : 900);
  document.querySelector('meta[name="theme-color"]').content = '#f1e9d6';
  show(0, { instant: true, focus: true });
  setTimeout(showSwipeHint, reduced ? 0 : 1400);
}
async function openRecord() {
  if (opening || opened) return;
  opening = true;
  play();
  if (reduced) { finishOpening(); return; }
  $('open-button').disabled = true;
  $('skip-button').hidden = false;
  const stage = $('stage'), record = $('cover-record');
  stage.classList.add('torn');
  await wait(680);
  if (opened) return;
  $('cover').querySelector('.poster').classList.add('pulled');
  await wait(1700);
  if (opened) return;
  // Shrink the record into the mini deck's corner position.
  // Mobile: into the mini deck's corner. Desktop: onto the big turntable in the left panel.
  const deck = desk.matches ? $('desk-record') : $('mini-deck');
  deck.hidden = false; deck.style.visibility = 'hidden';
  const to = deck.getBoundingClientRect(), from = record.getBoundingClientRect();
  deck.hidden = true; deck.style.visibility = '';
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = to.width / from.width;
  record.style.transition = 'none';
  $('cover').style.overflow = 'visible'; // let the record leave the right-hand column on desktop
  record.style.zIndex = 9;
  await record.animate([
    { transform: 'translateX(34%) rotate(240deg)' },
    { transform: `translate(${dx}px, ${dy}px) translateX(0) rotate(600deg) scale(${scale})` }
  ], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
  finishOpening();
}

function dropIn() {
  if (reduced) return;
  const pieces = [['.kicker', 0], ['.boxes', 2], ['#sleeve', 3, -2], ['#cover-when', 4, -2], ['#sticker', 5, -7], ['#cover-info', 6], ['#open-button', 7]];
  pieces.forEach(([sel, i, r]) => {
    const node = document.querySelector(sel);
    node.classList.add('drop');
    node.style.setProperty('--d', (i * 0.09) + 's');
    if (r) node.style.setProperty('--r', r + 'deg');
  });
}

/* ---------- Boot ---------- */
function demoNote(mode) {
  if (mode !== 'demo') return;
  const note = $('demo-note');
  const withPhotos = params.get('demo') === 'photos';
  const link = el('a', '', withPhotos ? 'Lihat versi tanpa foto' : 'Lihat versi dengan foto');
  const next = new URLSearchParams(params);
  if (withPhotos) next.delete('demo'); else next.set('demo', 'photos');
  link.href = '?' + next.toString();
  link.style.color = 'inherit';
  note.append(document.createTextNode('Prototipe Rilisan · data contoh · '), link);
  note.hidden = false;
}

async function boot() {
  if (lite) document.body.classList.add('lite');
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
  document.title = `${shortName(data.pria)} & ${shortName(data.wanita)} · Rilisan`;
  renderCover();
  renderLiner();
  renderLineup();
  if (!renderEvent('akad', $('akad-event'), 'Akad nikah')) $('a-akad').remove();
  if (!renderEvent('resepsi', $('resepsi-event'), 'Release party')) $('b-party').remove();
  renderCrate();
  renderCountdown();
  mode = loaded.mode;
  if (!renderBooklet()) $('b-booklet').remove();
  wishes = arrayValue(data.ucapan).filter(w => w && String(w.message || '').trim());
  renderMix();
  if (mode === 'live') void fetchWishes();
  if (!renderLapak()) $('b-lapak').remove();
  renderEncore();
  document.querySelectorAll('[data-ransom]').forEach((node, i) => ransom(node, i));
  $('set-date').textContent = '— ' + (dotDate(data.resepsiTgl || data.akadTgl, false) || '');
  renderTracklist();
  renderRundown();
  renderFlipRecap();
  buildWall($('cover'), 'cover');
  buildWall($('desk-panel'), 'desk');
  setupMusic();
  demoNote(loaded.mode);
  bindCrate();
  if ($('b-booklet')) bindBooklet();
  bindGuestlist();
  bindMix();
  buildPages();
  bindPages();

  $('open-button').addEventListener('click', openRecord);
  $('skip-button').addEventListener('click', finishOpening);
  $('flip-button').addEventListener('click', () => flipRecord());
  $('now-playing').addEventListener('click', () => { if (!desk.matches) openTracklist(); });
  $('mini-deck').addEventListener('click', openTracklist);
  $('tracklist-close').addEventListener('click', closeTracklist);
  dialog().addEventListener('click', event => { if (event.target === dialog()) closeTracklist(); });
  dialog().addEventListener('close', () => { if (!pages[current]?.contains(document.activeElement)) (focusAfterClose || $('mini-deck')).focus({ preventScroll: true }); focusAfterClose = null; });
  $('replay-button').addEventListener('click', () => {
    if (audio) { audio.currentTime = 0; play(); }
    show(0, { focus: true });
  });
  if (!reduced) $('flip-record').classList.add('slow');

  $('load-status').hidden = true;
  $('cover').hidden = false;
  dropIn();
  $('open-button').disabled = false;
  if (params.get('side') === 'b') { finishOpening(); show(flipIndex() + 1, { instant: true }); }
}
boot();
