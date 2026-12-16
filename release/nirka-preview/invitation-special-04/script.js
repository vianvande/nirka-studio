(() => {
    'use strict';

    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // ── DOM REFS ──────────────────────────────────────────────
    const overlay = document.getElementById('overlay');
    const btnOpen = document.getElementById('btn-open');
    const app = document.getElementById('app');
    const fabGroup = document.getElementById('fab-group');
    const fabMusic = document.getElementById('fab-music');
    let bgMusic = null;
    let isPlaying = false;
    let revealObserver = null;

    const forceScrollTopZero = () => {
        if (app) app.scrollTop = 0;
    };
    if (app) {
        app.addEventListener('scroll', forceScrollTopZero);
        app.scrollTop = 0;
    }
    window.scrollTo(0, 0);
    if (app) app.classList.add('app-locked');

    // ── SUPABASE INITIALIZATION ────────────────────────────────
    let supabase = null;
    const SUPABASE_URL = 'https://wbszcorktzlvjvafniat.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_I7RMXV2gCoPVqg6HXDNDHA_ow1CdoU3';

    if (!window.NirkaDraftPreview && typeof window.supabase !== 'undefined') {
        try {
            supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
            console.log('☁️ Supabase Cloud Database initialized successfully');
        } catch (err) {
            console.error('⚠️ Supabase failed to initialize:', err);
        }
    }

    // ── HELPERS ──────────────────────────────────────────────
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    };

    const toTitleCase = (str) => {
        if (!str) return '';
        return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    };

    const skipPrefixes = ['sertu','serda','serka','serma','koptu','kopka','kopda','pratu','praka','prada','lettu','letda','letka','kapten','mayor','letkol','kolonel','brigjen','mayjen','letjen','jenderal','peltu','pelda','dr','ir','prof','hj','h','ust','bripda','briptu','brigadir','bpk','ibu'];
    const getFirstName = (name) => {
        if (!name) return '';
        const parts = name.trim().split(/\s+/);
        for (const p of parts) {
            if (!skipPrefixes.includes(p.toLowerCase().replace(/[.,]/g, ''))) {
                return toTitleCase(p);
            }
        }
        return toTitleCase(parts[parts.length - 1]);
    };

    // ── SCROLL REVEAL ───────────────────────────────────────
    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.add('visible');
                if (el.tagName === 'SECTION') {
                    el.querySelectorAll('.reveal').forEach(child => child.classList.add('visible'));
                }
                revealObserver.unobserve(el);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    });

    // ── DATA OVERRIDE FROM ADMIN / SUPABASE ─────────────────────
    let resolvedOrderId = null;

    const loadCustomData = async () => {
        let data = window.NirkaDraftPreview?.data || null;
        if (window.NirkaDraftPreview) {
            window.NirkaDraftPreview.prepare();
            if (bgMusic) bgMusic.pause();
            bgMusic = null;
            isPlaying = false;
            fabMusic?.classList.remove('playing');
        }
        const params = new URLSearchParams(window.location.search);
        const orderId = params.get('id');

        if (supabase && orderId) {
            try {
                console.log('☁️ Fetching wedding data for ID:', orderId);
                let { data: dbData, error } = await supabase
                    .from('pesanan')
                    .select('*')
                    .eq('id', orderId);
                
                if (!error && dbData && dbData.length > 0) {
                    data = dbData[0];
                } else {
                    const { data: allDbData, error: allErr } = await supabase.from('pesanan').select('*');
                    if (!allErr && allDbData) {
                        data = allDbData.find(p => 
                            p.pria.toLowerCase() === orderId.toLowerCase() ||
                            `${p.pria}-${p.wanita}`.toLowerCase() === orderId.toLowerCase()
                        );
                    }
                }
            } catch (err) {
                console.error('⚠️ Supabase fetch exception:', err);
            }
        }

        if (!data) {
            try {
                const res = await fetch('data.json');
                if (res.ok) data = await res.json();
            } catch (e) {}
        }

        if (!data) {
            const pesanan = JSON.parse(localStorage.getItem('ns_pesanan') || '[]');
            data = pesanan.find(p => p.id === orderId) || pesanan[0];
        }

        if (data) {
            resolvedOrderId = data.id || 'NS-DEFAULT';
            console.log('Loaded custom data for:', data.pria, '&', data.wanita);

            const priaFullName = data.pria ? data.pria.trim() : '';
            const wanitaFullName = data.wanita ? data.wanita.trim() : '';

            const priaFirstName = getFirstName(priaFullName);
            const wanitaFirstName = getFirstName(wanitaFullName);
            const priaTitle = toTitleCase(priaFullName);
            const wanitaTitle = toTitleCase(wanitaFullName);

            // Calculate length class for typography responsiveness
            const maxNameLen = Math.max(priaTitle.length, wanitaTitle.length);
            let lengthClass = 'name-short';
            if (maxNameLen > 28) {
                lengthClass = 'name-xl';
            } else if (maxNameLen > 20) {
                lengthClass = 'name-long';
            } else if (maxNameLen > 12) {
                lengthClass = 'name-medium';
            }

            document.title = `The Wedding of ${priaTitle} & ${wanitaTitle} | Nirka Studio`;

            // Monograms (custom template initials)
            // Template 04 intentionally uses H & T for the current couple design.
            const priaInit = 'H';
            const wanitaInit = 'T';
            const monogramStr = 'H & T';

            ['overlay-monogram', 'hero-monogram', 'monogram-logo', 'closing-monogram', 'hero-watermark', 'closing-watermark'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = monogramStr;
            });

            // Hero & Overlay & Closing Names MUST use FULL NAMES in separate blocks
            const renderCoupleMarkup = (priaText, wanitaText, extraClass = '') => `
                <div class="couple-name-wrapper ${lengthClass} ${extraClass}">
                    <span class="person-name groom">${priaText}</span>
                    <span class="couple-ampersand">&amp;</span>
                    <span class="person-name bride">${wanitaText}</span>
                </div>
            `;

            const heroNames = document.getElementById('hero-names');
            if (heroNames) heroNames.innerHTML = renderCoupleMarkup(priaTitle.toUpperCase(), wanitaTitle.toUpperCase(), 'hero-markup');

            const overlayNames = document.getElementById('overlay-names');
            if (overlayNames) overlayNames.innerHTML = renderCoupleMarkup(priaTitle, wanitaTitle, 'overlay-markup');

            const closingNames = document.getElementById('closing-names');
            if (closingNames) closingNames.innerHTML = renderCoupleMarkup(priaTitle.toUpperCase(), wanitaTitle.toUpperCase(), 'closing-markup');

            const targetDate = data.akadTgl || data.tglnikah;
            if (targetDate) {
                const formattedD = targetDate.split('-').reverse().join(' . ');
                const heroDate = document.getElementById('hero-date');
                if (heroDate) heroDate.textContent = formattedD;

                const overlayDate = document.getElementById('overlay-date');
                if (overlayDate) overlayDate.textContent = formattedD;

                const rsvpDeadline = document.getElementById('rsvp-deadline');
                if (rsvpDeadline) rsvpDeadline.textContent = formatDate(targetDate);

                if (window.setCountdownTarget) window.setCountdownTarget(targetDate + (data.akadJam ? ' ' + data.akadJam.split(' ')[0] : ' 08:00'));
            }

            // Monograms
            const monogramText = `${priaInit} & ${wanitaInit}`;
            if (document.getElementById('overlay-monogram')) document.getElementById('overlay-monogram').textContent = monogramText;
            if (document.getElementById('hero-monogram')) document.getElementById('hero-monogram').textContent = monogramText;
            if (document.getElementById('monogram-logo')) document.getElementById('monogram-logo').textContent = monogramText;
            if (document.getElementById('closing-monogram')) document.getElementById('closing-monogram').textContent = monogramText;
            if (document.getElementById('hero-watermark')) document.getElementById('hero-watermark').textContent = monogramText;
            if (document.getElementById('closing-watermark')) document.getElementById('closing-watermark').textContent = monogramText;

            // Couple Details - Photo-free enforcement (Typographic Monogram Initials)
            if (document.getElementById('pria-name')) document.getElementById('pria-name').textContent = priaTitle;
            if (document.getElementById('wanita-name')) document.getElementById('wanita-name').textContent = wanitaTitle;

            if (document.getElementById('pria-avatar')) document.getElementById('pria-avatar').textContent = priaInit;
            if (document.getElementById('wanita-avatar')) document.getElementById('wanita-avatar').textContent = wanitaInit;

            function formatParents(father, mother, type) {
                if (!father && !mother) return '';
                let fStr = father ? (father.startsWith('Bpk') ? father : `Bpk. ${father}`) : '';
                let mStr = mother ? (mother.startsWith('Ibu') ? mother : `Ibu ${mother}`) : '';
                if (fStr && mStr) return `${type} dari ${fStr}<br>&amp; ${mStr}`;
                return `${type} dari ${fStr || mStr}`;
            }

            if (document.getElementById('pria-parents')) {
                document.getElementById('pria-parents').innerHTML = data.priaParents ? data.priaParents.replace(/\n/g, '<br>') : formatParents(data.priaFather, data.priaMother, 'Putra');
            }
            if (document.getElementById('wanita-parents')) {
                document.getElementById('wanita-parents').innerHTML = data.wanitaParents ? data.wanitaParents.replace(/\n/g, '<br>') : formatParents(data.wanitaFather, data.wanitaMother, 'Putri');
            }

            if (data.priaIg && document.getElementById('pria-ig')) {
                document.getElementById('pria-ig').textContent = data.priaIg.startsWith('@') ? data.priaIg : `@${data.priaIg}`;
                document.getElementById('pria-ig').href = `https://instagram.com/${data.priaIg.replace('@', '')}`;
            }
            if (data.wanitaIg && document.getElementById('wanita-ig')) {
                document.getElementById('wanita-ig').textContent = data.wanitaIg.startsWith('@') ? data.wanitaIg : `@${data.wanitaIg}`;
                document.getElementById('wanita-ig').href = `https://instagram.com/${data.wanitaIg.replace('@', '')}`;
            }

            // Quote
            if (data.quote && document.getElementById('quote-text')) document.getElementById('quote-text').textContent = `"${data.quote}"`;
            if (data.quoteRef && document.getElementById('quote-ref')) document.getElementById('quote-ref').textContent = data.quoteRef;

            // Events
            if (data.akadTgl && document.getElementById('akad-datetime')) {
                document.getElementById('akad-datetime').innerHTML = `${formatDate(data.akadTgl)}<br>${data.akadJam || ''}`;
            }
            if (data.akadLokasi && document.getElementById('akad-lokasi')) document.getElementById('akad-lokasi').textContent = data.akadLokasi;
            if (data.akadLink && document.getElementById('akad-map-btn')) document.getElementById('akad-map-btn').onclick = () => window.open(data.akadLink);

            if (data.resepsiTgl && document.getElementById('resepsi-datetime')) {
                document.getElementById('resepsi-datetime').innerHTML = `${formatDate(data.resepsiTgl)}<br>${data.resepsiJam || ''}`;
            }
            if (data.resepsiLokasi && document.getElementById('resepsi-lokasi')) document.getElementById('resepsi-lokasi').textContent = data.resepsiLokasi;
            if (data.resepsiLink && document.getElementById('resepsi-map-btn')) document.getElementById('resepsi-map-btn').onclick = () => window.open(data.resepsiLink);

            // Helper to parse array or JSON string safely
            const parseArrayOrJson = (val) => {
                if (!val) return [];
                if (Array.isArray(val)) return val;
                if (typeof val === 'string') {
                    const trimmed = val.trim();
                    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
                        try {
                            const parsed = JSON.parse(trimmed);
                            return Array.isArray(parsed) ? parsed : [parsed];
                        } catch (e) {}
                    }
                }
                return [];
            };

            // Our Story - Photo-free Editorial Timeline
            const loveStoryContainer = document.getElementById('love-story-container');
            const loveStorySec = document.getElementById('love-story-section');
            if (loveStoryContainer) {
                const storiesList = parseArrayOrJson(data.stories);
                if (storiesList.length > 0) {
                    if (loveStorySec) loveStorySec.style.display = 'block';
                    loveStoryContainer.innerHTML = storiesList.map((s, idx) => `
                        <div class="story-editorial-item reveal">
                            <span class="story-num">${String(idx + 1).padStart(2, '0')}</span>
                            <h4 class="story-title">${s.title || s.judul || 'Momen Spesial'}</h4>
                            <p class="story-desc">${s.desc || s.kutipan || s.deskripsi || ''}</p>
                        </div>
                    `).join('');
                }
            }

            // Gallery - Photo-free Template Enforcement
            const gallerySec = document.getElementById('gallery');
            if (gallerySec) gallerySec.style.display = 'none';

            // Digital Gift Accounts
            const giftAccountsContainer = document.getElementById('gift-accounts-container');
            if (giftAccountsContainer) {
                let accounts = parseArrayOrJson(data.giftAcc);
                if (accounts.length === 0) accounts = parseArrayOrJson(data.rekening);

                if (accounts.length === 0 && (data.giftBank || data.giftAcc || data.rekening)) {
                    const bankName = data.giftBank || 'BCA';
                    const accNum = (typeof data.giftAcc === 'string' && !data.giftAcc.startsWith('[')) ? data.giftAcc : (typeof data.rekening === 'string' && !data.rekening.startsWith('[') ? data.rekening : '');
                    const holderName = data.giftName || data.pria || '';
                    if (bankName || accNum) {
                        accounts = [{ bank: bankName, acc: accNum, name: holderName }];
                    }
                }

                if (accounts.length > 0) {
                    giftAccountsContainer.innerHTML = accounts.map(acc => `
                        <div class="gift-card">
                            <div class="gift-bank-logo-text">${acc.bank || acc.nama_bank || 'BANK'}</div>
                            <div class="gift-acc">${acc.acc || acc.no_rekening || ''}</div>
                            <div class="gift-name">A.N ${acc.name || acc.nama_pemilik || ''}</div>
                            <button class="btn-copy-editorial" onclick="copyToClipboard('${(acc.acc || acc.no_rekening || '').replace(/\s/g, '')}', this)">SALIN NO. REKENING</button>
                        </div>
                    `).join('');
                }
            }

            if (data.giftAddress && document.getElementById('gift-address-text')) {
                document.getElementById('gift-address-text').textContent = data.giftAddress;
            } else {
                const addrContainer = document.getElementById('gift-card-address-container');
                if (addrContainer) addrContainer.style.display = 'none';
            }
            if (data.giftAddressName && document.getElementById('gift-address-name')) {
                document.getElementById('gift-address-name').textContent = `A.N ${data.giftAddressName}`;
            }

            // Music
            if (data.music) {
                try {
                    bgMusic = new Audio(data.music);
                    bgMusic.loop = true;
                    bgMusic.volume = 0.5;
                } catch (e) {}
            }

            // Load Wishes
            loadWishes(data.ucapan || []);
        }

        window.NirkaDraftPreview?.rendered();

        const appEl = document.getElementById('app');
        if (appEl) appEl.classList.add('app-ready');

        // App Loader Hide
        const loader = document.getElementById('app-loading');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.style.display = 'none', 500);
        }
    };

    // ── LIGHTBOX FUNCTIONALITY ──
    window.openLightbox = (src) => {
        const lb = document.getElementById('lightbox');
        const lbImg = document.getElementById('lightbox-img');
        if (lb && lbImg) {
            lbImg.src = src;
            lb.style.display = 'flex';
        }
    };

    // ── GUEST PERSONALIZATION ──
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    if (guestName) {
        const guestEl = document.getElementById('overlay-guest-name');
        if (guestEl) guestEl.textContent = guestName;
    }

    // ── COUNTDOWN TIMER ──
    let countdownTarget = new Date('2026-09-12T08:00:00').getTime();
    window.setCountdownTarget = function(dateStr) {
        let cleanDate = dateStr.replace(' ', 'T');
        if (cleanDate.split(':').length === 2) cleanDate += ':00';
        const t = new Date(cleanDate).getTime();
        if (!isNaN(t)) countdownTarget = t;
    };

    function startCountdown() {
        function tick() {
            const diff = countdownTarget - Date.now();
            if (diff <= 0) {
                ['days', 'hours', 'mins', 'secs'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = '00';
                });
                return;
            }
            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);

            const sd = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v).padStart(2, '0'); };
            sd('days', d); sd('hours', h); sd('mins', m); sd('secs', s);
        }
        tick();
        setInterval(tick, 1000);
    }

    // ── STEPPER CONTROLS FOR RSVP ──
    let guestCount = 1;
    const minusBtn = document.getElementById('guests-minus');
    const plusBtn = document.getElementById('guests-plus');
    const valEl = document.getElementById('guests-val');

    if (minusBtn && plusBtn && valEl) {
        minusBtn.addEventListener('click', () => {
            if (guestCount > 1) {
                guestCount--;
                valEl.textContent = guestCount;
            }
        });
        plusBtn.addEventListener('click', () => {
            if (guestCount < 10) {
                guestCount++;
                valEl.textContent = guestCount;
            }
        });
    }

    // ── OPEN INVITATION BUTTON ──
    if (btnOpen) {
        btnOpen.addEventListener('click', () => {
            if (app) app.removeEventListener('scroll', forceScrollTopZero);
            if (app) app.classList.remove('app-locked');
            if (overlay) overlay.classList.add('hidden');
            if (fabGroup) fabGroup.style.display = 'flex';

            if (bgMusic) {
                bgMusic.play().then(() => {
                    isPlaying = true;
                    if (fabMusic) fabMusic.classList.add('playing');
                }).catch(() => {});
            }

            startCountdown();

            document.querySelectorAll('section, .reveal').forEach(el => revealObserver.observe(el));
        });
    }

    // ── MUSIC FAB ──
    if (fabMusic) {
        fabMusic.addEventListener('click', () => {
            if (!bgMusic) return;
            if (isPlaying) {
                bgMusic.pause();
                fabMusic.classList.remove('playing');
            } else {
                bgMusic.play();
                fabMusic.classList.add('playing');
            }
            isPlaying = !isPlaying;
        });
    }

    // ── CLIPBOARD COPY ──
    window.copyToClipboard = (text, btn) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            const orig = btn.innerText;
            btn.innerText = '✓ TERSALIN';
            setTimeout(() => { btn.innerText = orig; }, 2000);
        });
    };

    // ── WISHES SYNC ──
    const loadWishes = (bakedWishes) => {
        const container = document.getElementById('wishes-container');
        if (!container) return;

        const render = (list) => {
            container.innerHTML = '';
            if (!list || list.length === 0) {
                container.innerHTML = '<div style="text-align:center; opacity:0.5; padding:20px; font-size:0.8rem; width:100%; margin:0 auto;">Belum ada ucapan.</div>';
                return;
            }
            list.forEach(u => {
                const card = document.createElement('div');
                card.className = 'wish-card';
                
                const paxCount = u.pax || u.jumlah || u.guests || u.jumlah_tamu || '';
                const paxText = paxCount ? ` (${paxCount} Tamu)` : '';
                const messageContent = `${u.message || u.ucapan || ''}${paxText}`;

                card.innerHTML = `
                    <div class="wish-header">
                        <span class="wish-name">${u.name}</span>
                        <span class="wish-attendance">✓ ${u.attendance || 'Hadir'}</span>
                    </div>
                    <div class="wish-text">${messageContent}</div>
                `;
                container.appendChild(card);
            });
        };

        if (supabase && resolvedOrderId) {
            supabase
                .from('ucapan')
                .select('*')
                .eq('order_id', resolvedOrderId)
                .order('created_at', { ascending: false })
                .then(({ data: cloudWishes, error }) => {
                    if (!error && cloudWishes) render(cloudWishes);
                    else render(bakedWishes);
                });
        } else {
            render(bakedWishes);
        }
    };

    // RSVP Submit
    const rsvpForm = document.getElementById('rsvp-form');
    if (rsvpForm) {
        rsvpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('rsvp-name').value.trim();
            const attendanceEl = document.querySelector('input[name="attendance"]:checked');
            const attendance = attendanceEl ? attendanceEl.value : 'Hadir';
            const message = document.getElementById('rsvp-msg').value.trim();

            if (!name || !message) {
                alert('Mohon lengkapi nama dan ucapan Anda.');
                return;
            }

            const newWish = {
                order_id: resolvedOrderId || 'NS-DEFAULT',
                name: name,
                attendance: attendance,
                message: `${message} (${guestCount} Tamu)`,
                created_at: new Date().toISOString()
            };

            if (supabase) {
                try {
                    await supabase.from('ucapan').insert([newWish]);
                } catch (err) {}
            }

            loadWishes([newWish]);
            rsvpForm.reset();
            guestCount = 1;
            if (valEl) valEl.textContent = 1;
            alert('Terima kasih atas konfirmasi dan ucapan Anda!');
        });
    }

    window.NirkaDraftPreview?.subscribe(loadCustomData);
    window.addEventListener('nirka-preview-pause', () => { if (bgMusic) bgMusic.pause(); isPlaying = false; fabMusic?.classList.remove('playing'); });
    if (window.NirkaDraftPreview) queueMicrotask(loadCustomData); else loadCustomData();
})();
