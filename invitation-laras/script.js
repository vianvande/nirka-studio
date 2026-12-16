(() => {
  const $ = id => document.getElementById(id);
  const audio = new Audio(); audio.loop = true; audio.preload = 'none';
  let music = '', opened = false, opening = false, openingAnimations = [], openingScene, entranceAnimation;
  const skipOpening = document.createElement('button');
  skipOpening.type = 'button'; skipOpening.className = 'skip-opening'; skipOpening.textContent = 'Lewati animasi ↗'; skipOpening.hidden = true;
  $('invitation').append(skipOpening);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = () => { audio.pause(); $('music-button').textContent = '♫ Musik: mati'; $('music-button').setAttribute('aria-pressed', 'false'); };
  const guest = new URLSearchParams(location.search).get('to');
  if (guest?.trim()) $('guest-name').textContent = guest.trim().slice(0, 160);
  window.addEventListener('invitation-ready', ({ detail }) => {
    if (music !== detail.music) { stop(); music = detail.music; if (music) audio.src = music; else audio.removeAttribute('src'); }
    $('music-button').hidden = !opened || !music;
    $('cover').classList.add('cover-ready');
  });
  function finishOpening() {
    if (!opening) return;
    opening = false; opened = true;
    openingAnimations.forEach(animation => animation.cancel()); openingAnimations = [];
    openingScene?.remove(); openingScene = null; $('cover').style.visibility = '';
    $('invitation').classList.remove('opening-active');
    skipOpening.hidden = true; $('cover').classList.remove('is-opening');
    $('cover').hidden = true; $('story').hidden = false; $('open-button').disabled = false;
    $('music-button').hidden = !music;
    $('invitation').scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' });
    $('story-title').focus({ preventScroll: true });
    if (!reduced.matches && $('story').animate) {
      entranceAnimation = $('story').animate([{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 1400, easing: 'cubic-bezier(.25,.1,.25,1)' });
    }
    $('announcement').textContent = 'Undangan terbuka.';
  }
  $('open-button').addEventListener('click', () => {
    if (opening || opened) return;
    opening = true;
    if (reduced.matches || !$('cover').animate) { finishOpening(); return; }
    $('open-button').disabled = true; skipOpening.hidden = false;
    $('invitation').scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' });
    $('invitation').classList.add('opening-active');
    openingScene = document.createElement('div'); openingScene.className = 'opening-spread'; openingScene.setAttribute('aria-hidden', 'true');
    ['left', 'right'].forEach(side => {
      const sheet = document.createElement('div'); sheet.className = 'opening-sheet sheet-' + side;
      openingScene.append(sheet);
      openingAnimations.push(sheet.animate([
        { transform: 'translateX(0)', offset: 0 },
        { transform: 'translateX(0)', offset: .18 },
        { transform: 'translateX(' + (side === 'left' ? '-101%' : '101%') + ')', offset: 1 }
      ], { duration: 3000, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }));
    });
    const imprint = document.createElement('div'); imprint.className = 'opening-imprint';
    const label = document.createElement('span'); label.textContent = 'DUA HATI / SATU IKATAN';
    const names = document.createElement('p'); names.textContent = [$('cover-first').textContent, $('cover-second').textContent].filter(Boolean).join(' & ');
    const rule = document.createElement('i');
    imprint.append(label, rule, names); openingScene.append(imprint);
    $('invitation').append(openingScene); $('cover').style.visibility = 'hidden';
    skipOpening.focus({ preventScroll: true });
    Promise.all(openingAnimations.map(animation => animation.finished)).then(finishOpening, finishOpening);

  });
  skipOpening.addEventListener('click', finishOpening);
  $('replay-button').addEventListener('click', () => {
    opened = false; entranceAnimation?.cancel(); stop(); $('music-button').hidden = true; $('story').hidden = true; $('cover').hidden = false;
    $('invitation').scrollTop = 0; window.scrollTo({ top: 0, behavior: 'instant' }); $('open-button').focus({ preventScroll: true });
  });
  $('music-button').addEventListener('click', async () => {
    if (!audio.paused) { stop(); return; }
    try { await audio.play(); $('music-button').textContent = 'Ⅱ Musik: hidup'; $('music-button').setAttribute('aria-pressed', 'true'); }
    catch { stop(); $('announcement').textContent = 'Musik belum dapat diputar.'; }
  });
  audio.addEventListener('error', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop); window.addEventListener('nirka-preview-pause', stop);
  reduced.addEventListener('change', () => {
    if (reduced.matches) { finishOpening(); entranceAnimation?.cancel(); document.querySelectorAll('.reveal-pending').forEach(n => n.classList.remove('reveal-pending')); }
  });
})();
