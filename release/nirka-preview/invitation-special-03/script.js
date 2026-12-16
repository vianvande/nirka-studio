(() => {
    'use strict';

    // Prevent browser from restoring scroll position on refresh
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // ── DOM refs ──────────────────────────────────────────────
    const overlay = document.getElementById('overlay');
    const btnOpen = document.getElementById('btn-open');
    const app = document.getElementById('app');
    const fabGroup = document.getElementById('fab-group');
    const fabMusic = document.getElementById('fab-music');
    let bgMusic = null;
    let isPlaying = false;
    let revealObserver = null;

    // Lock scroll position to 0 while overlay is active
    const forceScrollTopZero = () => {
        app.scrollTop = 0;
    };
    app.addEventListener('scroll', forceScrollTopZero);
    
    // Force immediate scroll reset
    app.scrollTop = 0;
    window.scrollTo(0, 0);

    // Lock app scroll immediately (before user opens invitation)
    app.classList.add('app-locked');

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
    } else {
        console.warn('⚠️ Supabase JS library not found. Running in Offline-Fallback mode.');
    }

    // ── HELPERS ──────────────────────────────────────────────
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    };

    // ── Couple Photo Aspect Ratio Auto-Format ──────────────────
    document.querySelectorAll('.couple-photo').forEach(img => {
        img.addEventListener('load', () => {
            if (img.naturalWidth > img.naturalHeight) {
                img.classList.add('landscape-layout');
            } else {
                img.classList.remove('landscape-layout');
            }
        });
        if (img.complete && img.naturalWidth) {
            if (img.naturalWidth > img.naturalHeight) {
                img.classList.add('landscape-layout');
            }
        }
    });

    // ── Scroll Reveal (staggered, premium) ───────────────────
    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.add('visible');
                if (el.tagName === 'SECTION') {
                    el.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(child => {
                        child.classList.add('visible');
                    });
                }
                // Couple name slide-in animation
                el.querySelectorAll('.couple-name-scroll').forEach(name => {
                    setTimeout(() => name.classList.add('name-visible'), 400);
                });
                revealObserver.unobserve(el);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    });

    // ── DATA OVERRIDE FROM ADMIN ─────────────────────────────
    let resolvedOrderId = null; // ID pesanan yang berhasil ditemukan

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

        // 1. Try to load from Supabase Cloud Database first (if query ID exists)
        if (supabase && orderId) {
            try {
                console.log('☁️ Attempting to fetch live wedding data from Supabase for ID:', orderId);
                // First try direct ID match
                let { data: dbData, error } = await supabase
                    .from('pesanan')
                    .select('*')
                    .eq('id', orderId);
                
                if (!error && dbData && dbData.length > 0) {
                    data = dbData[0];
                } else {
                    // Try slug match: we fetch all and find the matching slug locally to keep it simple and robust
                    const { data: allDbData, error: allErr } = await supabase
                        .from('pesanan')
                        .select('*');
                    if (!allErr && allDbData) {
                        data = allDbData.find(p => 
                            p.pria.toLowerCase() === orderId.toLowerCase() ||
                            `${p.pria}-${p.wanita}`.toLowerCase() === orderId.toLowerCase()
                        );
                    }
                }
                if (data) {
                    console.log('☁️ Live wedding data loaded successfully from Supabase:', data.id);
                }
            } catch (err) {
                console.error('⚠️ Supabase fetch exception:', err);
            }
        }

        // 2. Fallback to baked data.json (if no Cloud data found or no ID parameter)
        if (!data) {
            try {
                const res = await fetch('data.json');
                if (res.ok) {
                    data = await res.json();
                    console.log('Loaded baked wedding data from data.json');
                }
            } catch (e) {
                // Safe fallback if data.json is missing
            }
        }

        // 3. Fallback to localStorage (for local development/testing)
        if (!data) {
            const pesanan = JSON.parse(localStorage.getItem('ns_pesanan') || '[]');
            data = pesanan.find(p => p.id === orderId);
            if (!data && orderId) {
                data = pesanan.find(p => p.pria.toLowerCase() === orderId.toLowerCase() ||
                    `${p.pria}-${p.wanita}`.toLowerCase() === orderId.toLowerCase());
            }
            if (!data && pesanan.length > 0) {
                data = pesanan[0];
            }
        }

        if (data) resolvedOrderId = data.id; // Simpan ID yang benar
        if (data) {
            console.log('Loading custom data for:', data.id);
            
            // Helpers
            const toTitleCase = (str) => {
                if (!str) return '';
                return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
            };
            const skipPrefixes = ['sertu','serda','serka','serma','koptu','kopka','kopda','pratu','praka','prada','lettu','letda','letka','kapten','mayor','letkol','kolonel','brigjen','mayjen','letjen','jenderal','peltu','pelda','dr','ir','prof','hj','h','ust','bripda','briptu','brigadir'];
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
            const ampersandHtml = `&nbsp;<span style="display: inline-block; font-family: var(--script); font-size: 1.2em; color: inherit; font-weight: inherit; margin: 0 4px;">&amp;</span>&nbsp;`;

            const priaTitle = toTitleCase(data.pria);
            const wanitaTitle = toTitleCase(data.wanita);

            // Hero & Title
            document.title = `The Wedding of ${priaTitle} & ${wanitaTitle} | Nirka Studio`;
            const heroNames = document.querySelector('.hero-names');
            if (heroNames) {
                heroNames.innerHTML = `${priaTitle}${ampersandHtml}${wanitaTitle}`;
            }
            const targetDate = data.akadTgl || data.tglnikah;
            if (targetDate) {
                document.querySelector('.hero-date').textContent = targetDate.split('-').reverse().join(' . ');
                // Update Countdown Target if global function exists
                if (window.setCountdownTarget) window.setCountdownTarget(targetDate + (data.akadJam ? ' ' + data.akadJam.split(' ')[0] : ' 08:00'));
            }

            // Overlay
            const overlayH1 = document.querySelector('.overlay h1');
            if (overlayH1) {
                overlayH1.innerHTML = `${priaTitle}${ampersandHtml}${wanitaTitle}`;
            }

            const overlayDate = document.querySelector('.overlay-date');
            if (overlayDate && data.akadTgl) {
                const parts = data.akadTgl.split('-');
                if (parts.length === 3) {
                    overlayDate.innerHTML = `${parts[2]} &middot; ${parts[1]} &middot; ${parts[0]}`;
                }
            }

            // Update page title dynamically
            document.title = `The Wedding of ${data.pria} & ${data.wanita} | Nirka Studio`;

            // Couple Details
            if (document.getElementById('pria-name')) document.getElementById('pria-name').textContent = toTitleCase(data.pria) || 'Julian';
            if (document.getElementById('wanita-name')) document.getElementById('wanita-name').textContent = toTitleCase(data.wanita) || 'Adeline';

            if (data.priaPhoto && document.getElementById('pria-photo')) document.getElementById('pria-photo').src = data.priaPhoto;
            if (data.wanitaPhoto && document.getElementById('wanita-photo')) document.getElementById('wanita-photo').src = data.wanitaPhoto;

            function formatParents(father, mother, type) {
                if (!father && !mother) return '';
                let fStr = father;
                if (father && !/^(alm|almarhum|bapak|bpk|\(alm\))/i.test(father.trim())) {
                    fStr = `Bpk. ${father}`;
                }
                let mStr = mother;
                if (mother && !/^(alm|almarhum|ibu|hj|\(alm\))/i.test(mother.trim())) {
                    mStr = `Ibu ${mother}`;
                }
                if (fStr && mStr) return `${type} dari ${fStr} <br> & ${mStr}`;
                return `${type} dari ${fStr || mStr}`;
            }

            if (document.getElementById('pria-parents')) {
                if (data.priaParents) {
                    document.getElementById('pria-parents').innerHTML = data.priaParents.replace(/\n/g, '<br>');
                } else {
                    document.getElementById('pria-parents').innerHTML = formatParents(data.priaFather || '', data.priaMother || '', 'Putra');
                }
            }
            if (document.getElementById('wanita-parents')) {
                if (data.wanitaParents) {
                    document.getElementById('wanita-parents').innerHTML = data.wanitaParents.replace(/\n/g, '<br>');
                } else {
                    document.getElementById('wanita-parents').innerHTML = formatParents(data.wanitaFather || '', data.wanitaMother || '', 'Putri');
                }
            }

            if (data.priaIg && document.getElementById('pria-ig')) {
                document.getElementById('pria-ig').textContent = data.priaIg;
                document.getElementById('pria-ig').href = `https://instagram.com/${data.priaIg.replace('@', '')}`;
            }
            if (data.wanitaIg && document.getElementById('wanita-ig')) {
                document.getElementById('wanita-ig').textContent = data.wanitaIg;
                document.getElementById('wanita-ig').href = `https://instagram.com/${data.wanitaIg.replace('@', '')}`;
            }

            // Content fields
            if (data.quote) {
                const quoteEl = document.getElementById('quote-text');
                if (quoteEl) quoteEl.textContent = data.quote;
            }
            if (data.quoteRef) {
                const refEl = document.getElementById('quote-ref');
                if (refEl) refEl.textContent = data.quoteRef;
            }
            // Event: Akad Nikah
            if (data.akadTgl) {
                const dt = document.getElementById('akad-datetime');
                if (dt) dt.innerHTML = `${formatDate(data.akadTgl)}${data.akadJam ? '<br>' + data.akadJam : ''}`;
            }
            if (data.akadLokasi && document.getElementById('akad-lokasi')) {
                document.getElementById('akad-lokasi').textContent = data.akadLokasi;
            }
            if (data.akadLink && document.getElementById('akad-map-btn')) {
                document.getElementById('akad-map-btn').onclick = () => window.open(data.akadLink, '_blank');
            }

            // Event: Resepsi
            if (data.resepsiTgl) {
                const dt = document.getElementById('resepsi-datetime');
                if (dt) dt.innerHTML = `${formatDate(data.resepsiTgl)}${data.resepsiJam ? '<br>' + data.resepsiJam : ''}`;
            }
            if (data.resepsiLokasi && document.getElementById('resepsi-lokasi')) {
                document.getElementById('resepsi-lokasi').textContent = data.resepsiLokasi;
            }
            if (data.resepsiLink && document.getElementById('resepsi-map-btn')) {
                document.getElementById('resepsi-map-btn').onclick = () => window.open(data.resepsiLink, '_blank');
            }

            // Sync RSVP Deadline
            if (data.akadTgl && document.getElementById('rsvp-deadline')) {
                document.getElementById('rsvp-deadline').textContent = formatDate(data.akadTgl);
            }
            if (data.cover) {
                const heroImg = document.querySelector('.hero-arch img');
                const overlayBg = document.querySelector('.overlay-bg');
                const closingBg = document.querySelector('.closing-bg');
                const closingPhoto = document.getElementById('closing-photo');
                if (heroImg) heroImg.src = data.cover;
                if (overlayBg) overlayBg.style.backgroundImage = `url(${data.cover})`;
                if (closingBg) closingBg.style.backgroundImage = `url(${data.cover})`;
                if (closingPhoto) closingPhoto.src = data.cover;
            }

            // Monogram Logo — generate from couple initials (skip ranks/titles)
            const monoEl = document.getElementById('monogram-logo');
            if (monoEl && data.pria && data.wanita) {
                const getInitial = (name) => getFirstName(name).charAt(0).toUpperCase();
                monoEl.innerHTML = `<span>${getInitial(data.pria)}${getInitial(data.wanita)}</span>`;
            }

            // Closing Names
            const closingNames = document.getElementById('closing-names');
            if (closingNames) {
                closingNames.innerHTML = `${priaTitle}${ampersandHtml}${wanitaTitle}`;
            }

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

            // Love Story / Short Vibe
            const storySection = document.getElementById('love-story-section');
            const storyContainer = document.getElementById('love-story-container');

            const parsedStories = parseArrayOrJson(data.stories);
            const vibesToUse = parsedStories.length > 0 ? parsedStories : [
                {
                    title: 'Short Vibe',
                    desc: '“Tidak selalu mudah, tapi selalu memilih satu sama lain.”'
                }
            ];

            if (storySection) storySection.style.display = 'block';
            if (storyContainer) {
                storyContainer.innerHTML = vibesToUse.map((s, i) => `
                    <div class="story-item reveal" style="transition-delay: ${i * 0.1}s;">
                        ${(s.photo || s.img) ? `
                        <div class="story-img-wrapper">
                            <img src="${s.photo || s.img}" alt="Story">
                        </div>
                        ` : ''}
                        <div class="story-title">${s.title || s.judul || ''}</div>
                        <div class="story-desc">${s.desc || s.kutipan || ''}</div>
                    </div>
                `).join('');

                // Re-observe for reveal animation
                setTimeout(() => {
                    storyContainer.querySelectorAll('.story-item').forEach(el => {
                        if (revealObserver) {
                            revealObserver.observe(el);
                        } else {
                            // Fallback if observer not ready
                            el.style.opacity = "1";
                            el.style.transform = "translateY(0)";
                        }

                        // Auto aspect ratio check for story image
                        const img = el.querySelector('.story-img-wrapper img');
                        if (img) {
                            const checkAspect = () => {
                                if (img.naturalWidth > img.naturalHeight) {
                                    img.style.aspectRatio = '4/3';
                                } else if (img.naturalWidth < img.naturalHeight) {
                                    img.style.aspectRatio = '3/4';
                                } else {
                                    img.style.aspectRatio = '1/1';
                                }
                            };
                            img.addEventListener('load', checkAspect);
                            if (img.complete && img.naturalWidth) checkAspect();
                        }
                    });
                }, 100);
            }

            // Load live wishes from Supabase if active, otherwise fallback to local/baked data
            const wishesContainer = document.getElementById('wishes-container');
            if (wishesContainer) {
                const renderWishes = (wishesList) => {
                    wishesContainer.innerHTML = '';
                    if (!wishesList || wishesList.length === 0) {
                        wishesContainer.innerHTML = '<div style="text-align:center; opacity:0.5; padding:20px; font-size:0.9rem;">Belum ada ucapan. Jadilah yang pertama!</div>';
                        return;
                    }
                    wishesList.forEach(u => {
                        const card = document.createElement('div');
                        card.className = 'wish-card reveal';
                        const initial = (u.name || 'G').charAt(0).toUpperCase();

                        // Parse attendance status if available
                        let statusText = '✓ Mengirim Ucapan';
                        if (u.attendance) {
                            statusText = `${u.attendance === 'Hadir' ? '✓' : '✗'} ${u.attendance}`;
                            if (u.guests) statusText += ` · ${u.guests} orang`;
                        }

                        card.innerHTML = `
                            <div class="wish-header">
                                <div class="wish-avatar">${initial}</div>
                                <div class="wish-meta">
                                    <div class="wish-name">${escHtml(u.name)}</div>
                                    <div class="wish-attendance">${statusText}</div>
                                </div>
                            </div>
                            <p class="wish-text">${escHtml(u.message || '—')}</p>
                        `;
                        wishesContainer.appendChild(card);
                    });

                    // Re-observe wish cards for reveal animation
                    setTimeout(() => {
                        wishesContainer.querySelectorAll('.wish-card').forEach(el => {
                            if (revealObserver) {
                                revealObserver.observe(el);
                            } else {
                                el.style.opacity = "1";
                                el.style.transform = "translateY(0)";
                            }
                        });
                    }, 100);
                };

                // If Supabase is active, fetch from the live cloud database!
                if (supabase && resolvedOrderId) {
                    supabase
                        .from('ucapan')
                        .select('*')
                        .eq('order_id', resolvedOrderId)
                        .order('created_at', { ascending: false })
                        .then(({ data: liveUcapan, error }) => {
                            if (error) {
                                console.error('Error fetching live wishes:', error);
                                renderWishes(data.ucapan || []); // Fallback to baked
                            } else {
                                console.log(`☁️ Loaded ${liveUcapan.length} live wishes from cloud for ${resolvedOrderId}`);
                                renderWishes(liveUcapan);
                            }
                        })
                        .catch(err => {
                            console.error('Catch fetching wishes:', err);
                            renderWishes(data.ucapan || []); // Fallback
                        });
                } else {
                    // Fallback: render baked data.ucapan from data.json or localStorage
                    renderWishes(data.ucapan || []);
                }
            }

            // Gallery
            if (data.gallery && data.gallery.length > 0) {
                const gallerySection = document.getElementById('gallery');
                const galleryContainer = document.getElementById('gallery-container');
                if (gallerySection && galleryContainer) {
                    gallerySection.style.display = 'block';
                    const isOdd = data.gallery.length % 2 !== 0;

                    galleryContainer.innerHTML = data.gallery.map((img, i) => {
                        const isLarge = isOdd && i === 0;
                        return `
                             <div class="gallery-item reveal ${isLarge ? 'large' : ''}" onclick="openLightbox('${img}')">
                                 <img src="${img}" style="width:100%; height:100%; object-fit:cover; object-position: center 10%; transition: transform 0.5s;" 
                                      onmouseover="this.style.transform='scale(1.1)'" 
                                      onmouseout="this.style.transform='scale(1)'" alt="Gallery ${i + 1}">
                             </div>
                         `;
                    }).join('');

                    // Re-observe gallery items for reveal animation
                    setTimeout(() => {
                        galleryContainer.querySelectorAll('.gallery-item').forEach(el => {
                            if (revealObserver) {
                                revealObserver.observe(el);
                            } else {
                                el.style.opacity = "1";
                                el.style.transform = "translateY(0)";
                            }

                            // Auto aspect ratio check for gallery image
                            const img = el.querySelector('img');
                            if (img) {
                                const checkAspect = () => {
                                    if (el.classList.contains('large')) {
                                        el.style.aspectRatio = '16/9';
                                        return;
                                    }
                                    if (img.naturalWidth > img.naturalHeight) {
                                        el.style.aspectRatio = '4/3';
                                    } else if (img.naturalWidth < img.naturalHeight) {
                                        el.style.aspectRatio = '3/4';
                                    } else {
                                        el.style.aspectRatio = '1/1';
                                    }
                                };
                                img.addEventListener('load', checkAspect);
                                if (img.complete && img.naturalWidth) checkAspect();
                            }
                        });
                    }, 100);
                }
            }

            // Music
            if (data.music) {
                try {
                    bgMusic = new Audio();
                    bgMusic.src = data.music;
                    bgMusic.loop = true;
                    bgMusic.volume = 0.5;
                    bgMusic.preload = 'auto';
                    console.log("Music initialized with source:", data.music);
                } catch (err) {
                    console.error("Error creating audio object:", err);
                }
            }

            window.openLightbox = (src) => {
                const lb = document.getElementById('lightbox');
                const lbImg = document.getElementById('lightbox-img');
                if (lb && lbImg) {
                    lbImg.src = src;
                    lb.style.display = 'flex';
                }
            };

            // Wedding Gift - Support Multiple Accounts (customizable from admin)
            const giftContainer = document.getElementById('gift-accounts-container');
            if (giftContainer) {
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

                giftContainer.innerHTML = accounts.map((acc, index) => `
                    <div class="gift-card reveal delay-${2 + index}">
                        <div class="atm-top">
                            <svg class="atm-chip" viewBox="0 0 40 32" width="40" height="32" xmlns="http://www.w3.org/2000/svg">
                                <rect width="40" height="32" rx="4" fill="#D4AF37"/>
                                <path d="M12 0 v32 M28 0 v32 M0 10 h40 M0 22 h40" stroke="#B8860B" stroke-width="1.5" fill="none"/>
                            </svg>
                            ${acc.logo ? `<img src="${acc.logo}" class="gift-bank-logo-img" alt="${acc.bank || 'Bank Logo'}">` : `<div class="gift-bank-logo-text">${acc.bank || 'BCA'}</div>`}
                        </div>
                        <div class="atm-body">
                            <p class="gift-acc">${acc.acc || ''}</p>
                            <p class="gift-name">a.n ${acc.name || ''}</p>
                        </div>
                        <button class="copy-btn" onclick="copyToClipboard('${(acc.acc || '').replace(/\s/g, '')}', this)">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                            </svg>
                            Copy
                        </button>
                    </div>
                `).join('');
            }

            const giftAddressContainer = document.getElementById('gift-card-address-container');
            if (giftAddressContainer) {
                if (data.giftAddress && data.giftAddress.trim() !== '') {
                    giftAddressContainer.style.display = 'block';
                    if (document.getElementById('gift-address-text')) document.getElementById('gift-address-text').innerHTML = data.giftAddress.replace(/\n/g, '<br>');
                    if (document.getElementById('gift-address-name')) document.getElementById('gift-address-name').textContent = `a.n ${data.pria} & ${data.wanita}`;
                } else {
                    giftAddressContainer.style.display = 'none';
                }
            } else {
                if (document.getElementById('gift-address-text')) document.getElementById('gift-address-text').innerHTML = (data.giftAddress || 'Jl. Melati No. 12<br>Jakarta Selatan').replace(/\n/g, '<br>');
                if (document.getElementById('gift-address-name')) document.getElementById('gift-address-name').textContent = `a.n ${data.pria} & ${data.wanita}`;
            }
        }

        window.NirkaDraftPreview?.rendered();

        // Hide dynamic loader and reveal the fully initialized application
        const loader = document.getElementById('app-loading');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 500);
        }
        const appContainer = document.getElementById('app');
        if (appContainer) {
            appContainer.classList.add('app-ready');
        }
    };

    window.NirkaDraftPreview?.subscribe(loadCustomData);
    window.addEventListener('nirka-preview-pause', () => { if (bgMusic) bgMusic.pause(); isPlaying = false; fabMusic?.classList.remove('playing'); });
    if (window.NirkaDraftPreview) queueMicrotask(loadCustomData); else loadCustomData();

    // ── GUEST PERSONALIZATION (?to=NamaTamu) ─────────────────
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    if (guestName) {
        const nameEl = document.querySelector('.overlay-name');
        const toEl = document.querySelector('.overlay-to');
        if (nameEl) nameEl.textContent = guestName;
        if (toEl) toEl.textContent = 'Kepada Bapak/Ibu/Saudara/i,';
        // Set page title
        document.title = `Undangan untuk ${guestName} – ${document.title}`;
    }

    window.copyToClipboard = function (text, btn) {
        navigator.clipboard.writeText(text).then(() => {
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Berhasil Disalin!';
            btn.disabled = true;
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    };


    const guestsMinus = document.getElementById('guests-minus');
    const guestsPlus = document.getElementById('guests-plus');
    const guestsVal = document.getElementById('guests-val');
    const wishesBox = document.getElementById('wishes-container');
    const rsvpForm = document.getElementById('rsvp-form');

    let guestsCount = 1;

    // ── Open Invitation ───────────────────────────────────────
    btnOpen.addEventListener('click', () => {
        overlay.classList.add('hidden');
        
        app.removeEventListener('scroll', forceScrollTopZero);
        app.classList.remove('app-locked'); // Unlock scroll
        fabGroup.style.display = 'flex';

        // Start Music
        if (bgMusic) {
            bgMusic.play().then(() => {
                isPlaying = true;
                fabMusic.classList.add('playing');
            }).catch(e => {
                console.log("Autoplay blocked, waiting for interaction");
                // Fallback: try play on first body click if blocked
                document.body.addEventListener('click', () => {
                    if (!isPlaying) {
                        bgMusic.play();
                        isPlaying = true;
                        fabMusic.classList.add('playing');
                    }
                }, { once: true });
            });
        }

        startCountdown();
        spawnBirdsLoop();

        setTimeout(() => {
            overlay.style.display = 'none';
            app.classList.add('active');
        }, 1200);
    });

    // ── Scroll Reveal (staggered, premium) ───────────────────
    // Observer sections
    document.querySelectorAll('section').forEach(sec => {
        revealObserver.observe(sec);
    });

    // Observe all animated elements individually with stagger
    const animatedSelectors = [
        '.reveal', '.reveal-left', '.reveal-right', '.reveal-scale',
        '.event-card', '.story-item', '.gift-card', '.rsvp-card'
    ];
    document.querySelectorAll(animatedSelectors.join(',')).forEach((el, index) => {
        // Add stagger delay based on sibling position
        const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains(el.classList[0])) : [];
        const siblingIndex = siblings.indexOf(el);
        if (siblingIndex > 0) {
            el.style.transitionDelay = `${siblingIndex * 0.12}s`;
        }
        revealObserver.observe(el);
    });

    // ── SVG Birds (pure vector, no background issue) ─────────
    const BIRD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20" fill="currentColor">
        <path d="M0 10 Q10 0 20 10 Q30 0 40 10 Q30 8 20 12 Q10 8 0 10z"/>
    </svg>`;

    function spawnBird() {
        const bird = document.createElement('div');
        bird.className = 'bird-svg';
        bird.innerHTML = BIRD_SVG;

        const size = Math.random() * 16 + 10;   // 10–26px
        const top = Math.random() * 55 + 5;     // 5–60% of section height
        const dur = Math.random() * 6 + 7;      // 7–13s
        const delay = Math.random() * 2;

        Object.assign(bird.style, {
            position: 'absolute',
            top: top + '%',
            left: '0',
            width: size + 'px',
            color: 'var(--primary)',
            pointerEvents: 'none',
            zIndex: 5,
            animation: `bird-fly ${dur}s ${delay}s linear forwards`,
        });

        // Append to hero so they fly within the phone
        const heroSection = document.getElementById('hero');
        heroSection.appendChild(bird);
        setTimeout(() => bird.remove(), (dur + delay + 0.5) * 1000);
    }

    function spawnBirdsLoop() {
        spawnBird();
        setInterval(spawnBird, 2800);
    }

    // ── Countdown ─────────────────────────────────────────────
    let countdownTarget = new Date('2026-05-24T08:00:00').getTime();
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

            const sd = (id, v) => { const e = document.getElementById(id); if(e) e.textContent = String(v).padStart(2, '0'); };
            sd('days', d);
            sd('hours', h);
            sd('mins', m);
            sd('secs', s);
        }
        tick();
        setInterval(tick, 1000);
    }

    // ── Music Toggle ──────────────────────────────────────────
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

    // ── Guests Stepper ────────────────────────────────────────
    guestsMinus.addEventListener('click', () => {
        if (guestsCount > 1) {
            guestsCount--;
            guestsVal.textContent = guestsCount;
        }
    });
    guestsPlus.addEventListener('click', () => {
        if (guestsCount < 5) {
            guestsCount++;
            guestsVal.textContent = guestsCount;
        }
    });

    // ── Copy to Clipboard ─────────────────────────────────────
    window.copyText = (text, btnId) => {
        navigator.clipboard.writeText(text).then(() => {
            const btn = document.getElementById(btnId);
            if (!btn) return;
            const orig = btn.innerHTML;
            btn.classList.add('copied');
            btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Tersalin!`;
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.innerHTML = orig;
            }, 2000);
        });
    };

    // ── RSVP Form Submit ──────────────────────────────────────
    rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('rsvp-name').value.trim();
        const msg = document.getElementById('rsvp-msg').value.trim();
        const attendance = document.querySelector('input[name="attendance"]:checked')?.value || 'Hadir';
        const guests = guestsCount;

        if (!name) {
            document.getElementById('rsvp-name').focus();
            return;
        }

        // 1. SAVE TO CLOUD DATABASE (SUPABASE) IF ACTIVE
        let isSavedToCloud = false;
        if (supabase && resolvedOrderId) {
            try {
                const { error } = await supabase
                    .from('ucapan')
                    .insert([
                        {
                            order_id: resolvedOrderId,
                            name: name,
                            message: msg,
                            attendance: attendance,
                            guests: guests
                        }
                    ]);

                if (!error) {
                    console.log('☁️ RSVP successfully saved to Supabase Cloud Database!');
                    isSavedToCloud = true;
                } else {
                    console.error('⚠️ Supabase save error:', error);
                }
            } catch (err) {
                console.error('⚠️ Supabase insert catch error:', err);
            }
        }

        // 2. SAVE TO LOCALSTORAGE (For Admin Backup)
        const targetId = resolvedOrderId;
        if (targetId) {
            let allPesanan = JSON.parse(localStorage.getItem('ns_pesanan') || '[]');
            const idx = allPesanan.findIndex(p => p.id === targetId);
            if (idx !== -1) {
                if (!allPesanan[idx].rsvp) allPesanan[idx].rsvp = [];
                if (!allPesanan[idx].ucapan) allPesanan[idx].ucapan = [];

                const timestamp = new Date().toISOString();

                // Simpan ke RSVP
                allPesanan[idx].rsvp.push({ name, status: attendance, porsi: guests, timestamp });
                // Simpan ke Ucapan jika ada pesan
                if (msg) {
                    allPesanan[idx].ucapan.push({ name, message: msg, timestamp });
                }

                localStorage.setItem('ns_pesanan', JSON.stringify(allPesanan));
                console.log('✅ RSVP tersimpan ke pesanan lokal:', targetId);
            }
        }

        // 3. Build wish card for immediate satisfying UI feedback
        const card = document.createElement('div');
        card.className = 'wish-card reveal visible';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';

        const initial = name.charAt(0).toUpperCase();
        const statusText = `${attendance === 'Hadir' ? '✓' : '✗'} ${attendance} · ${guests} orang`;

        card.innerHTML = `
            <div class="wish-header">
                <div class="wish-avatar">${initial}</div>
                <div class="wish-meta">
                    <div class="wish-name">${escHtml(name)}</div>
                    <div class="wish-attendance">${statusText}</div>
                </div>
            </div>
            <p class="wish-text">${escHtml(msg || '—')}</p>
        `;

        // Remove empty state message if it was shown
        if (wishesBox.innerHTML.includes('Belum ada ucapan')) {
            wishesBox.innerHTML = '';
        }

        wishesBox.prepend(card);
        rsvpForm.reset();
        guestsCount = 1;
        guestsVal.textContent = '1';

        alert(isSavedToCloud
            ? 'Terima kasih! RSVP dan ucapan Anda telah terkirim secara LIVE.'
            : 'Terima kasih! RSVP dan ucapan Anda telah tersimpan secara offline.');

        // Smooth scroll to wishes
        document.getElementById('wishes').scrollIntoView({ behavior: 'smooth' });
    });

    function escHtml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ── Parallax on scroll ────────────────────────────────────
    app.addEventListener('scroll', () => {
        const y = app.scrollTop;

        // Subtle arch zoom
        const arch = document.querySelector('.hero-arch');
        if (arch) {
            arch.style.transform = `scale(${1 + y * 0.0003})`;
        }
    }, { passive: true });

})();
