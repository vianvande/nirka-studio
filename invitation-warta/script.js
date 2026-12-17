/* Warta · Nirka Studio
 * Satu skrip klasik (tanpa modul) supaya preview admin bisa menyisipkannya.
 * Mode: live (?id= dari Supabase), local (?id= dari browser admin),
 * demo (data.json), preview (draf admin).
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
    let guests = 1;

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
    const pad = n => String(n).padStart(2, '0');
    const parseDate = value => {
        const m = text(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
        return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    };
    const longDate = date => date ? date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const dotDate = date => date ? `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}` : '';
    const weekday = date => date ? date.toLocaleDateString('id-ID', { weekday: 'long' }) : '';
    const setAll = (selector, value) => document.querySelectorAll(selector).forEach(node => { node.textContent = value; });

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
        button.textContent = 'Tersalin ✓';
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
        try {
            const res = await fetch('data.json', { cache: 'no-cache' });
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

        document.title = `Warta · ${priaShort} & ${wanitaShort}`;
        const og = document.querySelector('meta[property="og:title"]');
        if (og) og.content = document.title;

        setAll('[data-name="pria"]', priaShort);
        setAll('[data-name="wanita"]', wanitaShort);
        setAll('[data-fill="mono"]', `${priaShort.charAt(0)} & ${wanitaShort.charAt(0)}`);
        setAll('[data-fill="date-long"]', mainDate ? longDate(mainDate) : 'Tanggal menyusul');
        setAll('[data-fill="date-dots"]', mainDate ? dotDate(mainDate) : 'Segera');
        setAll('[data-fill="date-short"]', mainDate ? `${weekday(mainDate)}, ${dotDate(mainDate)}` : 'Segera terbit');
        setAll('[data-fill="guest"]', guest || 'Tamu Undangan');
        document.querySelectorAll('.desk-guest [data-fill="guest"]').forEach(node => { node.textContent = guest || 'Bapak/Ibu/Saudara/i'; });

        renderFront(d, mainDate, priaShort, wanitaShort);
        renderQuote(d);
        renderCouple(d, pria, wanita, priaShort, wanitaShort);
        renderEvents(d, mainDate);
        renderStories(d);
        renderGifts(d, priaShort, wanitaShort);
        renderClosing(d);
        renderMusic(d);
        renderWishes(d);
        renderIndex();
        markReveals();
    }

    function cityOf(place) {
        const parts = text(place).split(',').map(s => s.trim()).filter(Boolean);
        return parts.length > 1 ? parts[parts.length - 1].replace(/\s+\d{5}$/, '') : '';
    }

    function renderFront(d, mainDate, priaShort, wanitaShort) {
        const longest = Math.max(priaShort.length, wanitaShort.length + 2);
        const headline = $('hero-names');
        headline.classList.toggle('long', longest > 9);
        headline.classList.toggle('xlong', longest > 13);
        headline.setAttribute('aria-label', `${priaShort} dan ${wanitaShort}`);

        const city = cityOf(d.resepsiLokasi) || cityOf(d.akadLokasi);
        $('dateline').textContent = city ? `${city} —` : '';
        $('dateline').hidden = !city;

        const first = text(d.akadJam) || text(d.resepsiJam);
        const time = first.match(/^(\d{1,2})[.:](\d{2})/);
        $('db-num').textContent = mainDate ? mainDate.getDate() : '—';
        $('db-month').textContent = mainDate ? mainDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : 'Segera';
        const zone = (first.match(/\b(WIB|WITA|WIT)\b/i) || [])[1] || '';
        $('db-when').textContent = [weekday(mainDate), time ? `${pad(time[1])}.${time[2]}${zone ? ` ${zone.toUpperCase()}` : ''}` : ''].filter(Boolean).join(' · ');
    }

    function renderQuote(d) {
        const quote = (text(d.quote) || 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.').replace(/^["“]+|["”]+$/g, '');
        const ref = text(d.quote) ? text(d.quoteRef) : 'QS. Ar-Rum: 21';
        // Frasa pertama disorot tipis; sisanya tetap utuh.
        const cut = quote.search(/[,;.](\s|$)/);
        const head = cut > 0 && cut < 90 ? quote.slice(0, cut + 1) : '';
        $('quote-text').innerHTML = head ? `<mark>${esc(head)}</mark>${esc(quote.slice(cut + 1))}` : esc(quote);
        $('quote-text').classList.toggle('long', quote.length > 220);
        $('quote-ref').textContent = ref;
        $('quote-ref').hidden = !ref;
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
            { side: 'pria', full: pria, short: priaShort, parentsText: text(d.priaParents) || parents(d.priaFather, d.priaMother, 'Putra'), ig: d.priaIg },
            { side: 'wanita', full: wanita, short: wanitaShort, parentsText: text(d.wanitaParents) || parents(d.wanitaFather, d.wanitaMother, 'Putri'), ig: d.wanitaIg }
        ];
        for (const p of people) {
            $(`${p.side}-name`).textContent = p.full;
            $(`${p.side}-initial`).textContent = p.short.charAt(0);
            const par = $(`${p.side}-parents`);
            par.textContent = p.parentsText;
            par.hidden = !p.parentsText;
            const link = $(`${p.side}-ig`);
            const handle = text(p.ig).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
            link.hidden = !handle;
            if (handle) { link.textContent = `@${handle} ↗`; link.href = `https://instagram.com/${encodeURIComponent(handle)}`; }
        }
    }

    function splitTime(jam) {
        const raw = text(jam);
        const m = raw.match(/^(\d{1,2})[.:](\d{2})/);
        const end = raw.slice(m ? m[0].length : 0).match(/(\d{1,2})[.:](\d{2})/);
        return { h: m ? Number(m[1]) : null, min: m ? Number(m[2]) : null, end: end ? { h: Number(end[1]), min: Number(end[2]) } : null };
    }

    let events = [];
    let countdownTarget = null;
    let countdownTimer = null;
    function renderEvents(d, mainDate) {
        events = [
            { name: 'Akad nikah', date: parseDate(d.akadTgl), jam: text(d.akadJam), place: text(d.akadLokasi), link: text(d.akadLink) },
            { name: 'Resepsi', date: parseDate(d.resepsiTgl), jam: text(d.resepsiJam), place: text(d.resepsiLokasi), link: text(d.resepsiLink) }
        ].filter(e => e.date || e.jam || e.place).map(e => ({ ...e, time: splitTime(e.jam) }));

        const row = (label, value) => value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : '';
        $('event-list').innerHTML = events.map((e, i) => `
            <article class="ev" data-rv style="--rd:${(i * .12).toFixed(2)}s">
                <p class="lbl ev-name">${e.name}</p>
                <dl class="ev-table">
                    ${row('Hari', e.date ? longDate(e.date) : '')}
                    ${row('Jam', e.jam)}
                    ${row('Tempat', e.place)}
                </dl>
                ${/^https?:\/\//i.test(e.link) ? `<a class="btn" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Peta ↗</a>` : ''}
            </article>`).join('<div class="rule soft"></div>');
        $('event-list').hidden = events.length === 0;
        $('save-calendar').hidden = !events.some(e => e.date);
        $('event').hidden = events.length === 0;

        const starts = events.filter(e => e.date).map(e => {
            const t = new Date(e.date);
            t.setHours(e.time.h ?? 8, e.time.min ?? 0, 0, 0);
            return t.getTime();
        }).sort((a, b) => a - b);
        countdownTarget = starts[0] || null;
        $('countdown').hidden = !countdownTarget;
        tick();
    }

    // Pita berita: hitung mundur yang berjalan pelan.
    function tick() {
        if (!countdownTarget) return;
        const diff = countdownTarget - Date.now();
        let line;
        if (diff <= 0) {
            const day = new Date(countdownTarget);
            line = Date.now() - countdownTarget < 86400000 ? 'Hari ini · Hari bahagia itu tiba · Terima kasih atas doa Anda' : `Telah berlangsung · ${dotDate(day)} · Terima kasih atas doa Anda`;
        } else {
            const dd = Math.floor(diff / 86400000), hh = Math.floor(diff % 86400000 / 3600000), mm = Math.floor(diff % 3600000 / 60000), ss = Math.floor(diff % 60000 / 1000);
            line = `H-${dd} · ${hh} jam · ${pad(mm)} menit · ${pad(ss)} detik · menuju hari bahagia`;
        }
        $('ticker-a').textContent = line;
        $('ticker-b').textContent = line;
        if (diff <= 0 || !tick.spoken) { $('countdown-text').textContent = line; tick.spoken = true; }
    }

    function downloadCalendar() {
        const stamp = date => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
        const escIcs = value => String(value).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
        const names = `${firstName(data.pria)} & ${firstName(data.wanita)}`;
        const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nirka Studio//Warta//ID', 'CALSCALE:GREGORIAN'];
        events.filter(e => e.date).forEach((e, i) => {
            const start = new Date(e.date); start.setHours(e.time.h ?? 8, e.time.min ?? 0);
            const end = new Date(e.date);
            if (e.time.end) end.setHours(e.time.end.h, e.time.end.min); else end.setTime(start.getTime() + 2 * 3600000);
            lines.push('BEGIN:VEVENT', `UID:warta-${i}-${stamp(start)}@nirka.id`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
                `SUMMARY:${escIcs(`${e.name} ${names}`)}`, `LOCATION:${escIcs(e.place)}`, 'END:VEVENT');
        });
        lines.push('END:VCALENDAR');
        const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
        const a = document.createElement('a');
        a.href = url; a.download = 'pernikahan-warta.ics';
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('Jadwal acara diunduh ke kalender');
    }

    function renderStories(d) {
        const stories = list(d.stories).filter(s => s && (s.title || s.judul || s.desc || s.kutipan));
        $('love-story-section').hidden = stories.length === 0;
        $('love-story-container').innerHTML = stories.map((s, i) => `
            <li class="brief" data-rv style="--rd:${(i * .08).toFixed(2)}s">
                <span class="brief-no" aria-hidden="true">${pad(i + 1)}</span>
                <div><h3>${esc(text(s.title || s.judul) || 'Kisah kami')}</h3>${text(s.desc || s.kutipan) ? `<p>${esc(text(s.desc || s.kutipan))}</p>` : ''}</div>
            </li>`).join('');
    }

    function accountsFrom(d) {
        let accounts = list(d.giftAcc);
        if (!accounts.length) accounts = list(d.rekening);
        if (!accounts.length) {
            const acc = typeof d.giftAcc === 'string' && !d.giftAcc.trim().startsWith('[') ? d.giftAcc.trim()
                : typeof d.rekening === 'string' && !d.rekening.trim().startsWith('[') ? d.rekening.trim() : '';
            if (acc) accounts = [{ bank: text(d.giftBank) || 'Bank', acc, name: text(d.giftName) || titleCase(d.pria) }];
        }
        return accounts.filter(a => a && (text(String(a.acc ?? '')) || text(a.bank)));
    }
    const groupDigits = value => /^\d{6,}$/.test(value) ? value.replace(/(\d{4})(?=\d)/g, '$1 ') : value;

    function renderGifts(d, priaShort, wanitaShort) {
        const accounts = accountsFrom(d);
        const box = $('gift-accounts-container');
        box.hidden = accounts.length === 0;
        box.innerHTML = accounts.map((a, i) => {
            const raw = String(a.acc ?? '').replace(/\s/g, '');
            return `<article class="ad" data-rv style="--rd:${(i * .1).toFixed(2)}s">
                <p class="lbl">Iklan baris · ${esc(a.bank || 'Bank')}</p>
                <p class="ad-num">${esc(groupDigits(raw))}</p>
                <p class="ad-name">a.n. ${esc(a.name || '')}</p>
                ${raw ? `<button class="link-btn copy" type="button" data-copy="${esc(raw)}">⧉ Salin nomor</button>` : ''}
            </article>`;
        }).join('');
        box.classList.toggle('single', accounts.length === 1);
        box.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', () => copyText(btn.dataset.copy, btn, 'Nomor rekening disalin')));

        const address = text(d.giftAddress);
        $('gift-card-address-container').hidden = !address;
        $('gift-address-text').innerHTML = esc(address).replace(/\n/g, '<br>');
        $('gift-address-name').textContent = `a.n. ${text(d.giftAddressName) || `${priaShort} & ${wanitaShort}`}`;
        $('gift').hidden = accounts.length === 0 && !address;
    }

    function renderClosing(d) {
        const clean = value => text(value).replace(/^(bapak|bpk\.?)\s*/i, '');
        const hosts = [clean(d.priaFather), clean(d.wanitaFather)].filter(Boolean).map(name => `Kel. Bpk. ${name}`);
        $('colo-host').textContent = hosts.join(' & ');
        $('colo-host-row').hidden = hosts.length === 0;
    }

    function renderMusic(d) {
        if (music) { music.pause(); music = null; }
        playing = false;
        const src = text(d.music);
        if (src && /^(https?:|data:audio\/)/i.test(src)) {
            music = new Audio(src);
            music.loop = true; music.volume = .5; music.preload = 'auto';
        }
        $('rh-music').hidden = !music;
        $('desk-music').hidden = !music;
        syncMusicButtons();
    }
    function syncMusicButtons() {
        $('rh-music').setAttribute('aria-pressed', String(playing));
        $('rh-music').setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
        $('desk-music').setAttribute('aria-pressed', String(playing));
        $('desk-music').textContent = playing ? '♪ Jeda musik' : '♪ Putar musik';
    }
    function setPlaying(on) {
        if (!music) return;
        if (on) music.play().then(() => { playing = true; syncMusicButtons(); }).catch(() => { playing = false; syncMusicButtons(); });
        else { music.pause(); playing = false; syncMusicButtons(); }
    }

    /* ---------------- Surat pembaca ---------------- */
    function relTime(value) {
        const t = Date.parse(value || '');
        if (!Number.isFinite(t)) return '';
        const min = Math.round((Date.now() - t) / 60000);
        if (min < 0) return '';
        if (min < 1) return 'baru saja';
        if (min < 60) return `${min} menit lalu`;
        if (min < 1440) return `${Math.floor(min / 60)} jam lalu`;
        const days = Math.floor(min / 1440);
        if (days < 7) return `${days} hari lalu`;
        if (days < 35) return `${Math.floor(days / 7)} minggu lalu`;
        return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    function letterHTML(u) {
        const status = u.attendance === 'Hadir' ? 'Hadir' : u.attendance ? 'Berhalangan' : '';
        const sign = [u.name || 'Tamu', status, relTime(u.created_at || u.timestamp)].filter(Boolean).map(esc).join(' · ');
        return `<article class="letter" data-rv><p class="letter-text">${esc(u.message)}</p><p class="lbl letter-sign">— ${sign}</p></article>`;
    }
    function drawWishes() {
        const box = $('wishes-container');
        const shown = wishesExpanded ? allWishes : allWishes.slice(0, 6);
        box.innerHTML = shown.length ? shown.map(letterHTML).join('') : '<p class="letters-empty">Belum ada surat. Jadilah pengirim surat pertama.</p>';
        $('wishes-more').hidden = wishesExpanded || allWishes.length <= 6;
        markReveals(box);
    }
    function renderWishes(d) {
        allWishes = list(d.ucapan).filter(u => u && text(u.message));
        drawWishes();
        if (mode === 'live' && supabase && orderId) {
            supabase.from('ucapan').select('*').eq('order_id', orderId).order('created_at', { ascending: false })
                .then(({ data: rows, error }) => { if (!error && rows) { allWishes = rows.filter(u => text(u.message)); drawWishes(); } })
                .catch(err => console.error('Gagal memuat ucapan:', err));
        }
    }

    /* ---------------- Daftar isi: nomor rubrik, panel desktop, running header ---------------- */
    let navObserver = null;
    function renderIndex() {
        const sections = [...document.querySelectorAll('.invitation section[data-nav]')].filter(s => !s.hidden);
        const total = sections.length;
        sections.forEach((s, i) => {
            s.dataset.no = pad(i + 1);
            s.querySelector('.folio-no').textContent = pad(i + 1);
            s.querySelector('.folio-page').textContent = `Hal. ${i + 1}`;
        });
        const items = sections.map((s, i) => `<li><a href="#${s.id}" data-target="${s.id}"><span class="toc-no">${pad(i + 1)}</span><span class="toc-name">${esc(s.dataset.nav)}</span><span class="toc-pg">${i + 1}</span></a></li>`).join('');
        for (const listId of ['desk-nav', 'toc-list']) {
            $(listId).innerHTML = items;
            $(listId).querySelectorAll('a').forEach(a => a.addEventListener('click', event => {
                event.preventDefault();
                closeToc();
                $(a.dataset.target)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            }));
        }
        const setCurrent = section => {
            document.querySelectorAll('.toc a').forEach(a => a.setAttribute('aria-current', String(a.dataset.target === section.id)));
            $('rh-current').textContent = `${section.dataset.no} / ${pad(total)} · ${section.dataset.nav}`;
        };
        if (sections[0]) setCurrent(sections[0]);
        navObserver?.disconnect();
        navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => { if (entry.isIntersecting) setCurrent(entry.target); });
        }, { root: app, rootMargin: '-40% 0px -55% 0px' });
        sections.forEach(s => navObserver.observe(s));
    }

    function openToc() {
        $('toc-sheet').hidden = false;
        $('toc-btn').setAttribute('aria-expanded', 'true');
        ($('toc-sheet').querySelector('a[aria-current="true"]') || $('toc-close')).focus();
    }
    function closeToc() {
        if ($('toc-sheet').hidden) return;
        $('toc-sheet').hidden = true;
        $('toc-btn').setAttribute('aria-expanded', 'false');
    }

    /* ---------------- Gerak: muncul dan garis tergambar ---------------- */
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
        });
    }, { root: app, threshold: .12, rootMargin: '0px 0px -30px 0px' });

    function markReveals(root = document) {
        root.querySelectorAll('.invitation [data-rv]:not(.in), .invitation .rule:not(.in), .invitation .rule-2:not(.in)').forEach(el => revealObserver.observe(el));
    }

    /* ---------------- Membuka edisi ---------------- */
    function openInvitation(instant) {
        if (opened) return;
        opened = true;
        const cover = $('opener');
        const finish = () => {
            cover.classList.add('gone');
            body.classList.remove('is-closed');
            app.scrollTop = 0;
            setTimeout(() => { cover.hidden = true; }, 700);
        };
        if (music) setPlaying(true);
        if (instant || reduceMotion) { finish(); return; }
        cover.classList.add('opening');
        setTimeout(finish, 950);
    }
    $('btn-open').addEventListener('click', () => openInvitation(false));

    /* ---------------- Interaksi lain ---------------- */
    // Halaman Nirka Studio terpisah (studio.html); bawa query agar tombol kembali membuka undangan yang sama.
    $('made-by').href = 'studio.html' + location.search;
    $('rh-music').addEventListener('click', () => setPlaying(!playing));
    $('desk-music').addEventListener('click', () => setPlaying(!playing));
    $('save-calendar').addEventListener('click', downloadCalendar);
    $('copy-address-btn').addEventListener('click', event => copyText($('gift-address-text').innerText, event.currentTarget, 'Alamat disalin'));
    $('wishes-more').addEventListener('click', () => { wishesExpanded = true; drawWishes(); });
    $('toc-btn').addEventListener('click', () => ($('toc-sheet').hidden ? openToc() : closeToc()));
    $('toc-close').addEventListener('click', () => { closeToc(); $('toc-btn').focus(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('toc-sheet').hidden) { closeToc(); $('toc-btn').focus(); } });
    document.addEventListener('click', event => { if (!event.target.closest('.runhead-wrap')) closeToc(); });
    const pauseMusic = () => { if (music && playing) { music.pause(); playing = false; syncMusicButtons(); } };
    window.addEventListener('pagehide', pauseMusic);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMusic(); });
    window.addEventListener('nirka-preview-pause', pauseMusic);

    /* ---------------- Kupon balasan ---------------- */
    const form = $('rsvp-form');
    const kupon = $('kupon');
    const syncGuests = () => {
        $('guests-val').textContent = guests;
        $('guests-minus').disabled = guests <= 1;
        $('guests-plus').disabled = guests >= 10;
    };
    $('guests-minus').addEventListener('click', () => { guests = Math.max(1, guests - 1); syncGuests(); });
    $('guests-plus').addEventListener('click', () => { guests = Math.min(10, guests + 1); syncGuests(); });
    form.querySelectorAll('input[name="attendance"]').forEach(input => input.addEventListener('change', () => {
        $('guests-field').hidden = form.attendance.value !== 'Hadir';
    }));
    $('rsvp-name').addEventListener('input', () => { $('name-error').hidden = true; });
    syncGuests();

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const name = $('rsvp-name').value.trim();
        if (!name) { $('name-error').hidden = false; $('rsvp-name').focus(); return; }
        const message = $('rsvp-msg').value.trim();
        const attendance = form.attendance.value || 'Hadir';
        const count = attendance === 'Hadir' ? guests : 0;
        const button = $('rsvp-submit');
        button.disabled = true;

        let saved = false;
        if (mode === 'live' && supabase && orderId) {
            try {
                const { error } = await supabase.from('ucapan').insert([{ order_id: orderId, name, message, attendance, guests: count }]);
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
                    (order.rsvp ||= []).push({ name, status: attendance, porsi: count, timestamp });
                    if (message) (order.ucapan ||= []).push({ name, message, timestamp });
                    localStorage.setItem('ns_pesanan', JSON.stringify(local));
                }
            } catch { /* penyimpanan lokal tidak tersedia */ }
        }

        if (message) { allWishes.unshift({ name, message, attendance, guests: count, timestamp: new Date().toISOString() }); drawWishes(); }

        const who = firstName(name) || name;
        $('kd-text').textContent = saved
            ? `Terima kasih, ${who}. ${attendance === 'Hadir' ? 'Kupon Anda sudah kami terima. Sampai jumpa di hari bahagia kami.' : 'Kupon Anda sudah kami terima. Terima kasih atas doa Anda.'}`
            : orderId
                ? `Terima kasih, ${who}. Kupon tersimpan di perangkat ini tetapi belum terkirim. Periksa koneksi internet, lalu kirim ulang.`
                : `Terima kasih, ${who}. Ini undangan contoh, jadi kupon Anda tidak dikirim ke mana pun.`;
        kupon.classList.add('sent');
        $('kupon-fields').disabled = true;
        button.disabled = false;
        $('rsvp-again').focus({ preventScroll: true });
    });
    $('rsvp-again').addEventListener('click', () => {
        kupon.classList.remove('sent');
        $('kupon-fields').disabled = false;
        $('rsvp-name').focus();
    });

    /* ---------------- Mulai ---------------- */
    let startedOnce = false;
    async function boot() {
        const { record, how } = await loadData();
        if (how === 'missing') {
            $('opener').hidden = true;
            $('app-loading').innerHTML = '<div class="missing"><p class="masthead">Warta</p><p class="missing-title">Edisi ini tidak ditemukan</p><p>Periksa kembali tautan dari pengantin, atau minta mereka mengirim ulang tautannya.</p></div>';
            return;
        }
        data = record || {};
        mode = how;
        orderId = (how === 'live' || how === 'local') ? data.id || params.get('id') : null;
        render(data);
        if (!startedOnce) {
            startedOnce = true;
            clearInterval(countdownTimer);
            countdownTimer = setInterval(tick, 1000);
            if (params.get('open') === '1') openInvitation(true);
        }
        preview?.rendered();
        const loader = $('app-loading');
        if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 500); }
    }

    preview?.subscribe(boot);
    if (preview) queueMicrotask(boot); else boot();
})();
