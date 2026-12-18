'use strict';
(() => {
  const data = window.NIRKA_KOLEKSI || { kategori: [], koleksi: [] };
  const items = [...data.koleksi].sort((a, b) => b.nomor - a.nomor);
  const categoryName = Object.fromEntries(data.kategori.map(k => [k.id, k.nama]));
  const $ = (selector, root = document) => root.querySelector(selector);
  const pad = n => String(n).padStart(2, '0');
  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'text') node.textContent = value;
      else if (key === 'style') node.style.cssText = value;
      else node.setAttribute(key, value);
    }
    for (const child of [].concat(children)) if (child) node.append(child);
    return node;
  };
  const plateSrc = item => item.plat || `assets/koleksi/${item.id}.webp`;
  const plateImg = (item, lazy = true) => el('img', {
    src: plateSrc(item), alt: `Sampul undangan ${item.nama}`, width: 480, height: 640, loading: lazy ? 'lazy' : 'eager', decoding: 'async'
  });

  /* Header & menu */
  const header = $('.header');
  const nav = $('#menu');
  const toggle = $('.menu-toggle');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', event => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) setMenu(false);
  });

  /* Jumlah desain dalam kata */
  const words = ['Nol', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  const countWord = $('[data-count-word]');
  if (countWord && items.length) countWord.textContent = words[items.length] || String(items.length);

  /* Lembar detail */
  const sheet = $('[data-sheet]');
  const openSheet = item => {
    if (!sheet || typeof sheet.showModal !== 'function') { window.open(item.demo, '_blank', 'noopener'); return; }
    const img = $('[data-sheet-img]', sheet);
    img.src = plateSrc(item);
    img.alt = `Sampul undangan ${item.nama}`;
    $('[data-sheet-meta]', sheet).textContent = `N° ${pad(item.nomor)}${item.baru ? ' · New' : ''}`;
    $('[data-sheet-title]', sheet).textContent = item.nama;
    $('[data-sheet-text]', sheet).textContent = item.watak;
    const tags = $('[data-sheet-tags]', sheet);
    tags.replaceChildren(...item.kategori.map(id => el('span', { class: 'chip', text: categoryName[id] || id })));
    const demo = $('[data-sheet-demo]', sheet);
    demo.href = item.demo;
    demo.setAttribute('aria-label', `Buka demo ${item.nama} di tab baru`);
    const order = $('[data-sheet-order]', sheet);
    order.href = `order.html?design=${encodeURIComponent(item.id)}`;
    order.textContent = `Pesan ${item.nama}`;
    sheet.showModal();
  };
  sheet?.addEventListener('click', event => { if (event.target === sheet) sheet.close(); });

  /* Hero: tiga koleksi terbaru */
  const heroPlates = $('[data-hero-plates]');
  if (heroPlates) {
    heroPlates.replaceChildren(...items.slice(0, 3).map(item => {
      const button = el('button', { type: 'button', class: 'hero-plate', 'aria-label': `Lihat detail ${item.nama}` }, [
        item.baru ? el('span', { class: 'new', text: 'New' }) : null,
        plateImg(item, false)
      ]);
      button.addEventListener('click', () => openSheet(item));
      return button;
    }));
  }

  /* Pita kategori */
  const wave = $('[data-wave]');
  const knots = $('[data-filters]');
  const shelf = $('[data-shelf]');
  const shelfTitle = $('[data-shelf-title]');
  const shelfNote = $('[data-shelf-note]');
  let filter = 'semua';
  const inFilter = item => filter === 'semua' || item.kategori.includes(filter);
  const categories = data.kategori.filter(k => k.id === 'semua' || items.some(item => item.kategori.includes(k.id)));

  if (wave && knots) {
    // Gelombang dan posisi simpul memakai rumus yang sama supaya simpul selalu duduk di pita.
    // Setengah gelombang per simpul: simpul bergantian duduk di puncak dan lembah.
    const W = 1000, H = 200, AMP = 62, PERIODS = categories.length / 2;
    const yAt = x => H / 2 - AMP * Math.sin((x / W) * PERIODS * Math.PI * 2);
    let d = '';
    for (let x = -40; x <= W + 40; x += 10) d += `${d ? 'L' : 'M'}${x},${yAt(x).toFixed(1)} `;
    wave.querySelectorAll('.wave-ribbon path').forEach(path => path.setAttribute('d', d.trim()));
    knots.replaceChildren(...categories.map((k, i) => {
      const x = ((i + .5) / categories.length) * W;
      const count = k.id === 'semua' ? items.length : items.filter(item => item.kategori.includes(k.id)).length;
      const button = el('button', {
        type: 'button', class: 'knot', 'data-filter': k.id, 'aria-pressed': String(k.id === filter),
        style: `--x:${(x / W) * 100}%;--y:${(yAt(x) / H) * 100}%`
      }, [k.nama, el('b', { text: pad(count) })]);
      button.setAttribute('aria-label', `${k.nama}, ${count} desain`);
      button.addEventListener('click', () => setFilter(k.id));
      return button;
    }));
  }

  const card = (item, i) => {
    const button = el('button', { type: 'button', class: 'card', style: `--i:${i}`, 'aria-label': `${item.nama}, N° ${pad(item.nomor)}. Lihat detail` }, [
      item.baru ? el('span', { class: 'new', text: 'New' }) : null,
      el('span', { class: 'card-plate' }, plateImg(item)),
      el('span', { class: 'card-meta' }, [el('b', { text: item.nama }), el('span', { text: `N° ${pad(item.nomor)}` })]),
      el('span', { class: 'card-cats', text: item.kategori.map(id => categoryName[id]).filter(Boolean).join(' · ') })
    ]);
    button.addEventListener('click', () => openSheet(item));
    return button;
  };

  const renderShelf = () => {
    if (!shelf) return;
    const list = items.filter(inFilter);
    const nodes = list.map(card);
    if (!list.length) {
      const reset = el('button', { type: 'button', text: 'lihat semua' });
      reset.addEventListener('click', () => setFilter('semua'));
      nodes.push(el('p', { class: 'shelf-empty' }, ['Belum ada desain di kategori ini — ', reset, '.']));
    }
    shelf.replaceChildren(...nodes);
    shelfTitle.textContent = filter === 'semua' ? 'All designs' : categoryName[filter];
    shelfNote.textContent = `${list.length} desain · newest first`;
  };

  const setFilter = id => {
    if (id === filter) return;
    filter = id;
    knots?.querySelectorAll('.knot').forEach(k => k.setAttribute('aria-pressed', String(k.dataset.filter === id)));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !shelf) { renderShelf(); return; }
    shelf.classList.add('is-swapping');
    setTimeout(() => { renderShelf(); shelf.classList.remove('is-swapping'); shelf.scrollLeft = 0; }, 150);
  };
  renderShelf();

  document.querySelectorAll('[data-jump-filter]').forEach(link => {
    link.addEventListener('click', () => setFilter(link.dataset.jumpFilter));
  });

  /* Paket: tab di HP */
  const planTabs = [...document.querySelectorAll('[data-plan-tabs] button')];
  const planCards = [...document.querySelectorAll('[data-plan-card]')];
  const setPlan = id => {
    planTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.plan === id)));
    planCards.forEach(cardEl => cardEl.classList.toggle('is-active', cardEl.dataset.planCard === id));
  };
  planTabs.forEach(tab => tab.addEventListener('click', () => setPlan(tab.dataset.plan)));
  setPlan('premium');

  /* Muncul saat terlihat */
  const reveals = [...document.querySelectorAll('.reveal')];
  reveals.forEach(node => {
    const siblings = [...node.parentElement.children].filter(child => child.classList.contains('reveal'));
    node.style.setProperty('--i', siblings.indexOf(node));
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(node => observer.observe(node));
  } else {
    reveals.forEach(node => node.classList.add('is-in'));
  }
})();
