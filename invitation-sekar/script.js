/* Sekar · Nirka Studio
 * Satu skrip klasik (tanpa modul) supaya preview admin bisa menyisipkannya.
 * Mode: live (?id= dari Supabase), local (?id= dari browser admin),
 * demo (data.json / data-photos.json), preview (draf admin).
 */
(() => {
    'use strict';

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const preview = window.NirkaDraftPreview || null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const app = $('app');
    const body = document.body;

    const SUPABASE_URL = 'https://wbszcorktzlvjvafniat.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_I7RMXV2gCoPVqg6HXDNDHA_ow1CdoU3';
    let supabase = null;
    if (!preview && window.supabase?.createClient) {
        try { supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); }
        catch (err) { console.error('Supabase gagal dimulai:', err); }
    }

    let data = {};
    let mode = 'demo';
    let orderId = null;
    let music = null;
    let playing = false;
    let opened = false;
    let allWishes = [];
    let wishesExpanded = false;

    /* ---------------- Utilitas ---------------- */
    const esc = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const text = value => (typeof value === 'string' ? value.trim() : '');
    const titleCase = value => text(value).toLowerCase().replace(/(^|[\s\-'(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    const RANKS = ['sertu', 'serda', 'serka', 'serma', 'koptu', 'kopka', 'kopda', 'pratu', 'praka', 'prada', 'lettu', 'letda', 'letka', 'kapten', 'mayor', 'letkol', 'kolonel', 'brigjen', 'mayjen', 'letjen', 'jenderal', 'peltu', 'pelda', 'dr', 'drg', 'ir', 'prof', 'hj', 'h', 'ust', 'bripda', 'briptu', 'brigadir', 'bripka', 'aipda', 'aiptu', 'ipda', 'iptu', 'akp'];
    const firstName = value => {
        const parts = text(value).split(/\s+/).filter(Boolean);
        const found = parts.find(p => !RANKS.includes(p.toLowerCase().replace(/[.,]/g, '')));
        return titleCase(found || parts[parts.length - 1] || '');
    };
    const list = value => {
        if (Array.isArray(value)) return value;
        if (typeof value === 'string' && /^\s*[[{]/.test(value)) {
            try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : [parsed]; } catch { return []; }
        }
        return [];
    };
    const parseDate = value => {
        const m = text(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
        return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    };
    const longDate = date => date ? date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const dotDate = date => date ? [date.getDate(), date.getMonth() + 1, date.getFullYear()].map(n => String(n).padStart(2, '0')).join(' · ') : '';
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const rand = (a, b) => a + Math.random() * (b - a);
    const setAll = (selector, value) => document.querySelectorAll(selector).forEach(node => { node.textContent = value; });

    // Gambar garis disalin dari <symbol> ke setiap <svg>, bukan lewat <use>:
    // di preview admin (srcdoc + <base>) referensi "#id" tidak bisa diikuti.
    function inlineIcons(root = document) {
        root.querySelectorAll('svg use').forEach(use => {
            const id = (use.getAttribute('href') || use.getAttribute('xlink:href') || '').split('#')[1];
            const symbol = id && document.getElementById(id);
            const svg = use.closest('svg');
            if (!symbol || !svg) return;
            if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', symbol.getAttribute('viewBox'));
            [...symbol.childNodes].forEach(node => svg.insertBefore(node.cloneNode(true), use));
            use.remove();
        });
    }
    const icon = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"></use></svg>`;

    function toast(message) {
        const node = $('toast');
        node.textContent = message;
        node.classList.add('show');
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => node.classList.remove('show'), 2200);
    }

    async function copyText(value, button, doneLabel) {
        try {
            await navigator.clipboard.writeText(value);
        } catch {
            const area = document.createElement('textarea');
            area.value = value; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
            document.body.append(area); area.select();
            try { document.execCommand('copy'); } catch { /* tidak didukung */ }
            area.remove();
        }
        const label = button.textContent;
        button.classList.add('done');
        button.textContent = 'Tersalin';
        toast(doneLabel);
        setTimeout(() => { button.classList.remove('done'); button.textContent = label; }, 1800);
    }

    /* ---------------- Muat data ---------------- */
    async function loadData() {
        if (preview) {
            preview.prepare();
            return { record: preview.data || {}, how: 'preview' };
        }
        const id = params.get('id');
        if (id) {
            // Pratinjau admin: hanya pesanan dengan ID ini di browser admin.
            if (params.get('preview') === 'local') {
                try {
                    const local = JSON.parse(localStorage.getItem('ns_pesanan') || '[]');
                    const found = local.find(p => p.id === id);
                    if (found) return { record: found, how: 'local' };
                } catch { /* penyimpanan lokal tidak tersedia */ }
                return { record: null, how: 'missing' };
            }
            // Undangan asli: ID persis. Tamu tidak pernah melihat data contoh
            // atau pesanan lain bila ID tidak ditemukan.
            if (supabase) {
                try {
                    const { data: rows, error } = await supabase.from('pesanan').select('*').eq('id', id).limit(1);
                    if (!error && rows?.length) return { record: rows[0], how: 'live' };
                } catch (err) { console.error('Gagal memuat pesanan:', err); }
            }
            return { record: null, how: 'missing' };
        }
        const file = params.get('demo') === 'photos' ? 'data-photos.json' : 'data.json';
        try {
            const res = await fetch(file, { cache: 'no-cache' });
            if (res.ok) return { record: await res.json(), how: 'demo' };
        } catch { /* lanjut ke data kosong */ }
        return { record: {}, how: 'demo' };
    }

    /* ---------------- Render ---------------- */
    function render(d) {
        const pria = titleCase(d.pria) || 'Mempelai Pria';
        const wanita = titleCase(d.wanita) || 'Mempelai Wanita';
        const priaShort = firstName(d.pria) || 'Mempelai pria';
        const wanitaShort = firstName(d.wanita) || 'Mempelai wanita';
        const mainDate = parseDate(d.akadTgl) || parseDate(d.resepsiTgl) || parseDate(d.tglnikah);
        const guest = text(params.get('to'));

        document.title = `Pernikahan ${priaShort} & ${wanitaShort} · Nirka Studio`;
        const og = document.querySelector('meta[property="og:title"]');
        if (og) og.content = `Pernikahan ${priaShort} & ${wanitaShort}`;

        setAll('[data-name="pria"]', priaShort);
        setAll('[data-name="wanita"]', wanitaShort);
        setAll('[data-fill="date-long"]', mainDate ? longDate(mainDate) : 'Tanggal menyusul');
        setAll('[data-fill="date-dots"]', mainDate ? dotDate(mainDate) : '');
        setAll('[data-fill="guest"]', guest || 'Tamu Undangan');
        document.querySelectorAll('.desk-guest [data-fill="guest"]').forEach(node => { node.textContent = guest || 'Bapak/Ibu/Saudara/i'; });

        // Nama di pembuka muncul huruf demi huruf
        document.querySelectorAll('.hn').forEach(node => {
            const word = node.textContent;
            node.setAttribute('aria-label', word);
            node.innerHTML = [...word].map((ch, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
        });

        renderPhotos(d);
        renderQuote(d, priaShort, wanitaShort);
        renderCouple(d, pria, wanita, priaShort, wanitaShort);
        renderEvents(d, mainDate);
        renderStories(d);
        renderGallery(d);
        renderGifts(d, priaShort, wanitaShort);
        renderClosing(d);
        renderMusic(d);
        renderWishes(d);
        renderNav();
        inlineIcons();
        markReveals();
    }

    function renderPhotos(d) {
        const cover = text(d.cover);
        body.classList.toggle('has-photo', Boolean(cover));
        const pairs = [['hero-photo', 'hero-cameo'], ['closing-photo', 'closing-figure']];
        for (const [imgId, boxId] of pairs) {
            const img = $(imgId);
            $(boxId).hidden = !cover;
            if (cover) { img.src = cover; img.alt = 'Foto kedua mempelai'; } else img.removeAttribute('src');
            img.onerror = () => { $(boxId).hidden = true; body.classList.remove('has-photo'); };
        }
    }

    function renderQuote(d, priaShort, wanitaShort) {
        const quote = text(d.quote) || 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.';
        const ref = text(d.quote) ? text(d.quoteRef) : 'QS. Ar-Rum: 21';
        const phrases = quote.replace(/^["“]|["”]$/g, '').split(/(?<=[,.;])\s+/);
        $('quote-text').innerHTML = phrases.map((p, i) => `<span class="phrase" data-rv="blur" style="--rd:${(i * .22).toFixed(2)}s">${esc(p)} </span>`).join('');
        $('quote-ref').textContent = ref;
        $('quote-ref').hidden = !ref;
        $('monogram').textContent = `${priaShort.charAt(0)}${wanitaShort.charAt(0)}`;

        // Karangan daun di sekeliling monogram
        const ring = $('wreath-ring');
        const blooms = [35, 155, 275];
        let html = '';
        let n = 0;
        for (let a = 0; a < 360; a += 10) {
            if (blooms.some(b => Math.abs(((a - b + 540) % 360) - 180) < 12)) continue;
            html += `<i class="leaf${n % 2 ? ' alt' : ''}" style="--a:${a}deg;--i:${n}"></i>`;
            n++;
        }
        html += blooms.map(b => `<svg class="bloom" style="--a:${b}deg" aria-hidden="true"><use href="#bud"></use></svg>`).join('');
        ring.innerHTML = html;
    }

    function parents(father, mother, kind) {
        const f = text(father), m = text(mother);
        const fa = f && !/^(alm|almarhum|bapak|bpk|\(alm\))/i.test(f) ? `Bpk. ${f}` : f;
        const mo = m && !/^(almh|almarhumah|ibu|hj|\(almh?\))/i.test(m) ? `Ibu ${m}` : m;
        if (fa && mo) return `${kind} dari ${fa} dan ${mo}`;
        return fa || mo ? `${kind} dari ${fa || mo}` : '';
    }

    function renderCouple(d, pria, wanita, priaShort, wanitaShort) {
        const people = [
            { side: 'pria', full: pria, short: priaShort, label: 'Mempelai pria', parentsText: text(d.priaParents) || parents(d.priaFather, d.priaMother, 'Putra'), photo: text(d.priaPhoto), ig: d.priaIg },
            { side: 'wanita', full: wanita, short: wanitaShort, label: 'Mempelai wanita', parentsText: text(d.wanitaParents) || parents(d.wanitaFather, d.wanitaMother, 'Putri'), photo: text(d.wanitaPhoto), ig: d.wanitaIg }
        ];
        for (const p of people) {
            $(`${p.side}-name`).textContent = p.full;
            const par = $(`${p.side}-parents`);
            par.textContent = p.parentsText;
            par.hidden = !p.parentsText;
            $(`${p.side}-initial`).textContent = p.short.charAt(0);
            const img = $(`${p.side}-photo`);
            img.hidden = !p.photo;
            if (p.photo) { img.src = p.photo; img.alt = `Foto ${p.full}`; } else img.removeAttribute('src');
            img.onerror = () => { img.hidden = true; };
            const link = $(`${p.side}-ig`);
            const handle = text(p.ig).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
            link.hidden = !handle;
            if (handle) { link.textContent = `@${handle}`; link.href = `https://instagram.com/${encodeURIComponent(handle)}`; }
        }
    }

    function splitTime(jam) {
        const raw = text(jam);
        const m = raw.match(/^(\d{1,2})[.:](\d{2})\s*(.*)$/);
        if (!m) return { big: raw, rest: '', h: null, min: null, end: null };
        let rest = m[3].trim();
        const endMatch = rest.match(/(\d{1,2})[.:](\d{2})/);
        if (/^[–—-]/.test(rest)) rest = 'sampai ' + rest.replace(/^[–—-]\s*/, '');
        rest = rest.replace(/(\d{1,2}):(\d{2})/g, '$1.$2').replace(/\bSelesai\b/, 'selesai');
        return { big: `${m[1].padStart(2, '0')}.${m[2]}`, rest, h: Number(m[1]), min: Number(m[2]), end: endMatch ? { h: Number(endMatch[1]), min: Number(endMatch[2]) } : null };
    }

    let events = [];
    function renderEvents(d, mainDate) {
        $('bd-day').textContent = mainDate ? mainDate.toLocaleDateString('id-ID', { weekday: 'long' }) : 'Tanggal';
        $('bd-num').textContent = mainDate ? mainDate.getDate() : '—';
        $('bd-month').textContent = mainDate ? mainDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : 'menyusul';

        events = [
            { name: 'Akad Nikah', date: parseDate(d.akadTgl), jam: d.akadJam, place: text(d.akadLokasi), link: text(d.akadLink) },
            { name: 'Resepsi', date: parseDate(d.resepsiTgl), jam: d.resepsiJam, place: text(d.resepsiLokasi), link: text(d.resepsiLink) }
        ].filter(e => e.date || text(e.jam) || e.place).map(e => ({ ...e, time: splitTime(e.jam) }));

        const mapIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>';
        $('event-list').innerHTML = events.map((e, i) => {
            const otherDay = e.date && mainDate && e.date.getTime() !== mainDate.getTime();
            const map = e.link || (e.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.place)}` : '');
            return `<li class="node" data-rv="right" style="--rd:${(.3 + i * .35).toFixed(2)}s">
                <span class="bloom-ico">${icon('bud')}</span>
                ${e.time.big ? `<p class="ev-time">${esc(e.time.big)}${e.time.rest ? `<small>${esc(e.time.rest)}</small>` : ''}</p>` : ''}
                <h3>${e.name}</h3>
                ${otherDay ? `<p class="ev-date">${esc(longDate(e.date))}</p>` : ''}
                ${e.place ? `<p class="ev-place">${esc(e.place)}</p>` : ''}
                ${map ? `<a class="ev-map" href="${esc(map)}" target="_blank" rel="noopener noreferrer">${mapIcon}Lihat peta</a>` : ''}
            </li>`;
        }).join('');
        $('event-list').hidden = events.length === 0;
        $('save-calendar').hidden = !events.some(e => e.date);

        // Hitung mundur menuju acara pertama
        const starts = events.filter(e => e.date).map(e => {
            const t = new Date(e.date);
            t.setHours(e.time.h ?? 8, e.time.min ?? 0, 0, 0);
            return t.getTime();
        }).sort((a, b) => a - b);
        countdownTarget = starts[0] || null;
        $('countdown').hidden = !countdownTarget;
        tick();
    }

    let countdownTarget = null;
    let countdownTimer = null;
    function tick() {
        if (!countdownTarget) return;
        const diff = countdownTarget - Date.now();
        if (diff <= 0) {
            document.querySelectorAll('#countdown .cd').forEach(n => { n.hidden = true; });
            $('cd-tail').textContent = Date.now() - countdownTarget < 86400000 ? 'Hari bahagia itu hari ini' : 'Terima kasih atas doa dan kehadiran Anda';
            return;
        }
        const values = { 'cd-d': Math.floor(diff / 86400000), 'cd-h': Math.floor(diff % 86400000 / 3600000), 'cd-m': Math.floor(diff % 3600000 / 60000), 'cd-s': Math.floor(diff % 60000 / 1000) };
        for (const [id, v] of Object.entries(values)) {
            const node = $(id);
            if (node.textContent !== String(v)) {
                node.textContent = v;
                node.classList.remove('tick'); void node.offsetWidth; node.classList.add('tick');
            }
        }
        $('cd-tail').textContent = 'lagi';
    }

    function downloadCalendar() {
        const pad = n => String(n).padStart(2, '0');
        const stamp = date => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
        const escIcs = value => String(value).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
        const names = `${firstName(data.pria)} & ${firstName(data.wanita)}`;
        const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Sekar//ID', 'CALSCALE:GREGORIAN'];
        events.filter(e => e.date).forEach((e, i) => {
            const start = new Date(e.date); start.setHours(e.time.h ?? 8, e.time.min ?? 0);
            const end = new Date(e.date);
            if (e.time.end) end.setHours(e.time.end.h, e.time.end.min); else end.setTime(start.getTime() + 2 * 3600000);
            lines.push('BEGIN:VEVENT', `UID:sekar-${i}-${stamp(start)}@nirka.id`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
                `SUMMARY:${escIcs(`${e.name} ${names}`)}`, `LOCATION:${escIcs(e.place)}`, 'END:VEVENT');
        });
        lines.push('END:VCALENDAR');
        const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
        const a = document.createElement('a');
        a.href = url; a.download = 'pernikahan-sekar.ics';
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('Jadwal acara diunduh ke kalender');
    }

    function renderStories(d) {
        const stories = list(d.stories).filter(s => s && (s.title || s.judul || s.desc || s.kutipan || s.photo || s.img));
        $('love-story-section').hidden = stories.length === 0;
        $('love-story-container').innerHTML = stories.map((s, i) => {
            const title = text(s.title || s.judul);
            const desc = text(s.desc || s.kutipan);
            const photo = text(s.photo || s.img);
            return `<article class="sheet" data-rv="up" style="--rd:${(i * .08).toFixed(2)}s">
                ${photo ? `<figure class="mounted"><img src="${esc(photo)}" alt="${esc(title || 'Foto cerita kami')}" loading="lazy"></figure>`
                    : `<img class="pressed draw" src="./assets/rose-navy.png" style="--rot:${(i % 2 ? -14 : 12) + Math.round(rand(-4, 4))}deg" alt="" aria-hidden="true">`}
                ${desc ? `<p class="sheet-desc">${esc(desc)}</p>` : ''}
                <dl class="specimen"><dt>Babak ${ROMAN[i] || i + 1}</dt><dd>${esc(title || 'Kisah kami')}</dd></dl>
            </article>`;
        }).join('');
    }

    function renderGallery(d) {
        const photos = list(d.gallery).filter(p => typeof p === 'string' && p.trim());
        $('gallery').hidden = photos.length === 0;
        const odd = photos.length % 2 === 1;
        $('gallery-container').innerHTML = photos.map((src, i) => `
            <button type="button" class="gallery-item${odd && i === 0 ? ' wide' : ''}" data-index="${i}" data-rv="zoom" style="--rd:${(i % 4 * .08).toFixed(2)}s" aria-label="Perbesar foto ${i + 1}">
                <img src="${esc(src)}" alt="Foto galeri ${i + 1}" loading="lazy">
            </button>`).join('');
        $('gallery-container').querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', () => openLightbox(photos[Number(item.dataset.index)]));
        });
    }

    function accountsFrom(d) {
        let accounts = list(d.giftAcc);
        if (!accounts.length) accounts = list(d.rekening);
        if (!accounts.length) {
            const acc = typeof d.giftAcc === 'string' && !d.giftAcc.trim().startsWith('[') ? d.giftAcc.trim()
                : typeof d.rekening === 'string' && !d.rekening.trim().startsWith('[') ? d.rekening.trim() : '';
            if (acc) accounts = [{ bank: text(d.giftBank) || 'Bank', acc, name: text(d.giftName) || titleCase(d.pria) }];
        }
        return accounts.filter(a => a && (text(a.acc) || text(a.bank)));
    }

    function renderGifts(d, priaShort, wanitaShort) {
        const accounts = accountsFrom(d);
        const box = $('gift-accounts-container');
        box.hidden = accounts.length === 0;
        box.innerHTML = accounts.map((a, i) => `
            <article class="bankcard" data-rv="up" style="--rd:${(i * .12).toFixed(2)}s">
                <img class="bc-rose" src="./assets/rose-gold.png" alt="" aria-hidden="true">
                <div class="bc-top">
                    ${a.logo ? `<img class="bc-bank-logo" src="${esc(a.logo)}" alt="${esc(a.bank || 'Logo bank')}">` : `<span class="bc-bank">${esc(a.bank || 'Bank')}</span>`}
                    <span class="bc-chip" aria-hidden="true"></span>
                </div>
                <p class="bc-num">${esc(a.acc || '')}</p>
                <div class="bc-bottom">
                    <p class="bc-name">atas nama<b>${esc(a.name || '')}</b></p>
                    ${a.acc ? `<button class="copy" type="button" data-copy="${esc(String(a.acc).replace(/\s/g, ''))}">Salin nomor</button>` : ''}
                </div>
            </article>`).join('');
        box.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', () => copyText(btn.dataset.copy, btn, 'Nomor rekening disalin')));

        const address = text(d.giftAddress);
        $('gift-card-address-container').hidden = !address;
        $('gift-address-text').innerHTML = esc(address).replace(/\n/g, '<br>');
        $('gift-address-name').textContent = `a.n ${text(d.giftAddressName) || `${priaShort} & ${wanitaShort}`}`;
        $('gift').hidden = accounts.length === 0 && !address;
    }

    function renderClosing(d) {
        const fam = [text(d.priaFather) && `Keluarga Bpk. ${text(d.priaFather).replace(/^(bapak|bpk\.?)\s*/i, '')}`, text(d.wanitaFather) && `Keluarga Bpk. ${text(d.wanitaFather).replace(/^(bapak|bpk\.?)\s*/i, '')}`].filter(Boolean);
        $('closing-family').textContent = fam.join(' serta ');
        $('closing-family').hidden = fam.length === 0;
    }

    function renderMusic(d) {
        if (music) { music.pause(); music = null; }
        playing = false;
        const src = text(d.music);
        if (src && /^(https?:|data:audio\/)/i.test(src)) {
            music = new Audio(src);
            music.loop = true; music.volume = .5; music.preload = 'auto';
        }
        $('fab-music').hidden = !music || !opened;
        $('desk-music').hidden = !music;
        syncMusicButtons();
    }
    function syncMusicButtons() {
        $('fab-music').setAttribute('aria-pressed', String(playing));
        $('fab-music').setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
        $('desk-music').setAttribute('aria-pressed', String(playing));
        $('desk-music').textContent = playing ? 'Jeda musik' : 'Putar musik';
    }
    function setPlaying(on) {
        if (!music) return;
        if (on) music.play().then(() => { playing = true; syncMusicButtons(); }).catch(() => { playing = false; syncMusicButtons(); });
        else { music.pause(); playing = false; syncMusicButtons(); }
    }

    /* ---------------- Ucapan ---------------- */
    function attendanceText(attendance, guests) {
        if (!attendance) return '';
        return attendance === 'Hadir' ? `Hadir${guests ? ` · ${guests} orang` : ''}` : 'Belum bisa hadir';
    }
    function wishHTML(u) {
        const status = attendanceText(u.attendance, u.guests);
        return `<article class="wish" data-rv="up">
            <div class="wish-head"><p class="wish-name">${esc(u.name || 'Tamu')}</p>${status ? `<span class="wish-status">${esc(status)}</span>` : ''}</div>
            ${text(u.message) ? `<p class="wish-text">${esc(u.message)}</p>` : ''}
        </article>`;
    }
    function drawWishes() {
        const box = $('wishes-container');
        const shown = wishesExpanded ? allWishes : allWishes.slice(0, 4);
        box.innerHTML = shown.length ? shown.map(wishHTML).join('') : '<p class="wishes-empty">Belum ada ucapan. Jadilah yang pertama mendoakan.</p>';
        const more = $('wishes-more');
        more.hidden = wishesExpanded || allWishes.length <= 4;
        more.textContent = `Tampilkan semua ucapan (${allWishes.length})`;
        markReveals(box);
    }
    function renderWishes(d) {
        allWishes = list(d.ucapan).filter(u => u && (u.name || u.message));
        drawWishes();
        if (mode === 'live' && supabase && orderId) {
            supabase.from('ucapan').select('*').eq('order_id', orderId).order('created_at', { ascending: false })
                .then(({ data: rows, error }) => { if (!error && rows) { allWishes = rows; drawWishes(); } })
                .catch(err => console.error('Gagal memuat ucapan:', err));
        }
    }

    /* ---------------- Navigasi sampul desktop ---------------- */
    let navObserver = null;
    function renderNav() {
        const sections = [...document.querySelectorAll('.invitation section[data-nav]')].filter(s => !s.hidden);
        $('desk-nav').innerHTML = sections.map(s => `<li><a href="#${s.id}" data-target="${s.id}">${esc(s.dataset.nav)}</a></li>`).join('');
        $('desk-nav').querySelectorAll('a').forEach(a => a.addEventListener('click', event => {
            event.preventDefault();
            $(a.dataset.target)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }));
        navObserver?.disconnect();
        navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                $('desk-nav').querySelectorAll('a').forEach(a => a.setAttribute('aria-current', String(a.dataset.target === entry.target.id)));
            });
        }, { root: app, rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => navObserver.observe(s));
    }

    /* ---------------- Gerak: muncul, menggambar, burung, kelopak ---------------- */
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add('in');
            if (el.classList.contains('draw')) el.classList.add('drawn');
            el.querySelectorAll?.('.draw').forEach(svg => svg.classList.add('drawn'));
            revealObserver.unobserve(el);
        });
    }, { root: app, threshold: .15, rootMargin: '0px 0px -40px 0px' });

    function markReveals(root = document) {
        const rules = [
            ['.title, .divider', 'up'], ['.lead', 'blur'], ['.person[data-side="pria"]', 'left'], ['.person[data-side="wanita"]', 'right'],
            ['.couple-amp', 'zoom'], ['.bigdate', 'zoom'], ['.countdown', 'up'], ['.btn-line', 'up'], ['.ayat-ref', 'up'],
            ['.gift-address', 'up'], ['.reply', 'up'], ['.thanks-card', 'up'], ['.closing-date', 'up']
        ];
        if (root === document) rules.forEach(([sel, kind]) => document.querySelectorAll(sel).forEach(el => { if (!el.dataset.rv) el.dataset.rv = kind; }));
        root.querySelectorAll('[data-rv]:not(.in), .wreath:not(.in), .stem:not(.in), .bankcard:not(.in), .draw:not(.drawn)').forEach(el => {
            if (el.closest('.desk, .opener, .hero-visual')) return;
            revealObserver.observe(el);
        });
    }

    let skyObserver = null;
    function startSkies() {
        if (reduceMotion) return;
        const skies = [...document.querySelectorAll('.sky')];
        skyObserver = new IntersectionObserver(entries => entries.forEach(e => { e.target.dataset.visible = e.isIntersecting ? '1' : ''; }), { threshold: 0 });
        skies.forEach(sky => {
            skyObserver.observe(sky);
            flock(sky, true); flock(sky, true); flock(sky, true);
            const every = 2600 - Number(sky.dataset.birds || 6) * 120;
            setInterval(() => { if (sky.dataset.visible && !document.hidden) flock(sky, false); }, every);
        });
    }
    function flock(sky, midFlight) {
        if (sky.childElementCount > 36) return;
        const width = sky.clientWidth || 400;
        const size = Math.round(rand(3, Number(sky.dataset.birds || 6)));
        const top = rand(6, 58);
        const scale = rand(.7, 1.25);
        const dur = rand(10, 17) * (width > 700 ? 1.4 : 1);
        const head = midFlight ? -rand(0, dur * .75) : 0;
        for (let i = 0; i < size; i++) {
            const bird = document.createElement('span');
            bird.className = 'bird';
            const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
            bird.style.cssText = `--y:calc(${top}% + ${row * 9}px);--s:${Math.round(rand(12, 22) * scale)}px;--d:${(dur + rand(-.6, .6)).toFixed(2)}s;--delay:${(head + Math.abs(row) * .22).toFixed(2)}s;--w:${width}px;--dy:${Math.round(rand(-26, 18))}px;--f:${rand(.38, .62).toFixed(2)}s;--o:${rand(.45, .9).toFixed(2)}`;
            bird.innerHTML = '<svg viewBox="0 0 40 18"><path fill="currentColor" d="M0 9Q9 0 20 8Q31 0 40 9Q31 6 21 12Q20 13 19 12Q9 6 0 9Z"/></svg>';
            bird.addEventListener('animationend', event => { if (event.target === bird) bird.remove(); });
            sky.append(bird);
        }
    }
    function startPetals() {
        if (reduceMotion) return;
        const colors = ['#E9C9C0', '#F1DDD3', '#E6D3A3', '#DDBCB2', '#F6E9DC'];
        document.querySelectorAll('.petals').forEach(box => {
            box.innerHTML = Array.from({ length: 14 }, () => {
                const d = rand(9, 17);
                return `<i class="petal" style="--x:${rand(0, 100).toFixed(1)}%;--s:${Math.round(rand(8, 15))}px;--d:${d.toFixed(1)}s;--delay:${(-rand(0, d)).toFixed(1)}s;--dx:${Math.round(rand(-90, 90))}px;--c:${colors[Math.floor(rand(0, colors.length))]}"></i>`;
            }).join('');
        });
    }

    /* ---------------- Lightbox ---------------- */
    function openLightbox(src) {
        $('lightbox-img').src = src;
        $('lightbox').hidden = false;
        $('lightbox').querySelector('.close-lightbox').focus();
    }
    window.openLightbox = openLightbox;
    const closeLightbox = () => { $('lightbox').hidden = true; };
    $('lightbox').addEventListener('click', event => { if (event.target.id !== 'lightbox-img') closeLightbox(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLightbox(); });

    /* ---------------- Membuka undangan ---------------- */
    function openInvitation(instant) {
        if (opened) return;
        opened = true;
        const opener = $('opener');
        const finish = () => {
            opener.classList.add('gone');
            body.classList.remove('is-closed');
            app.scrollTop = 0;
            $('hero').classList.add('revealed');
            document.querySelectorAll('.hero .draw').forEach(svg => svg.classList.add('drawn'));
            $('fab-music').hidden = !music;
            setTimeout(() => { opener.hidden = true; }, 1200);
        };
        if (music) setPlaying(true);
        if (instant || reduceMotion) { finish(); return; }
        opener.classList.add('opening');
        setTimeout(finish, 1700);
    }
    $('btn-open').addEventListener('click', () => openInvitation(false));
    $('seal').addEventListener('click', () => openInvitation(false));

    /* ---------------- Interaksi lain ---------------- */
    // Halaman Nirka Studio terpisah (studio.html); bawa query agar tombol kembali membuka undangan yang sama.
    $('made-by').href = 'studio.html' + location.search;
    $('fab-music').addEventListener('click', () => setPlaying(!playing));
    $('desk-music').addEventListener('click', () => setPlaying(!playing));
    $('save-calendar').addEventListener('click', downloadCalendar);
    $('copy-address-btn').addEventListener('click', event => copyText($('gift-address-text').innerText, event.currentTarget, 'Alamat disalin'));
    $('wishes-more').addEventListener('click', () => { wishesExpanded = true; drawWishes(); });
    const pauseMusic = () => { if (music && playing) { music.pause(); playing = false; syncMusicButtons(); } };
    window.addEventListener('pagehide', pauseMusic);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMusic(); });
    window.addEventListener('nirka-preview-pause', pauseMusic);

    // Kartu balasan
    const form = $('rsvp-form');
    const guestsField = $('guests-field');
    form.querySelectorAll('input[name="attendance"]').forEach(input => input.addEventListener('change', () => {
        guestsField.classList.toggle('off', form.attendance.value !== 'Hadir');
    }));
    $('rsvp-name').addEventListener('input', () => { $('name-error').hidden = true; });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const name = $('rsvp-name').value.trim();
        if (!name) { $('name-error').hidden = false; $('rsvp-name').focus(); return; }
        const message = $('rsvp-msg').value.trim();
        const attendance = form.attendance.value || 'Hadir';
        const guests = Number(form.guests.value || 1);
        const button = form.querySelector('.seal-btn');
        button.disabled = true;

        let saved = false;
        if (mode === 'live' && supabase && orderId) {
            try {
                const { error } = await supabase.from('ucapan').insert([{ order_id: orderId, name, message, attendance, guests }]);
                saved = !error;
                if (error) console.error('Gagal mengirim balasan:', error);
            } catch (err) { console.error('Gagal mengirim balasan:', err); }
        }
        if (orderId) {
            try {
                const local = JSON.parse(localStorage.getItem('ns_pesanan') || '[]');
                const order = local.find(p => p.id === orderId);
                if (order) {
                    const timestamp = new Date().toISOString();
                    (order.rsvp ||= []).push({ name, status: attendance, porsi: guests, timestamp });
                    if (message) (order.ucapan ||= []).push({ name, message, timestamp });
                    localStorage.setItem('ns_pesanan', JSON.stringify(local));
                }
            } catch { /* penyimpanan lokal tidak tersedia */ }
        }

        allWishes.unshift({ name, message, attendance, guests });
        drawWishes();

        $('rb-name').textContent = firstName(name) || name;
        $('rb-text').textContent = saved
            ? (attendance === 'Hadir' ? 'Balasan Anda sudah kami terima. Sampai jumpa di hari bahagia kami.' : 'Balasan Anda sudah kami terima. Terima kasih atas doa Anda.')
            : orderId
                ? 'Balasan tersimpan di perangkat ini tetapi belum terkirim. Periksa koneksi internet, lalu kirim ulang.'
                : 'Ini undangan contoh, jadi balasan Anda tidak dikirim ke mana pun.';
        $('reply').classList.add('sent');
        $('reply-back').querySelectorAll('.draw').forEach(svg => { svg.classList.remove('drawn'); void svg.getBoundingClientRect(); svg.classList.add('drawn'); });
        button.disabled = false;
    });
    $('rsvp-again').addEventListener('click', () => { $('reply').classList.remove('sent'); $('rsvp-name').focus(); });

    /* ---------------- Catatan demo ---------------- */
    function demoNote() {
        const note = $('demo-note');
        if (mode !== 'demo' || preview) { note.hidden = true; return; }
        const withPhotos = params.get('demo') === 'photos';
        const next = new URLSearchParams(params);
        if (withPhotos) next.delete('demo'); else next.set('demo', 'photos');
        const query = next.toString();
        note.innerHTML = `${withPhotos ? 'Contoh undangan dengan foto.' : 'Contoh undangan tanpa foto.'} <a href="${query ? `?${esc(query)}` : location.pathname}">${withPhotos ? 'Lihat versi tanpa foto' : 'Lihat versi dengan foto'}</a>`;
        note.hidden = false;
    }

    /* ---------------- Mulai ---------------- */
    async function boot() {
        const { record, how } = await loadData();
        if (how === 'missing') {
            const loader = $('app-loading');
            loader.innerHTML = '<div class="missing"><p class="missing-title">Undangan tidak ditemukan</p><p>Periksa kembali tautan dari pengantin, atau minta mereka mengirim ulang tautannya.</p></div>';
            return;
        }
        data = record || {};
        mode = how;
        orderId = (how === 'live' || how === 'local') ? data.id || params.get('id') : null;
        render(data);
        demoNote();
        if (!startedOnce) {
            startedOnce = true;
            startSkies();
            startPetals();
            document.querySelectorAll('.desk .draw').forEach(svg => svg.classList.add('drawn'));
            clearInterval(countdownTimer);
            countdownTimer = setInterval(tick, 1000);
            if (params.get('open') === '1') openInvitation(true);
        }
        preview?.rendered();
        const loader = $('app-loading');
        if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 500); }
    }
    let startedOnce = false;

    inlineIcons();
    preview?.subscribe(boot);
    if (preview) queueMicrotask(boot); else boot();
})();
