(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection || {};
  if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || connection.saveData) root.classList.add('lite');

  const audio = new Audio(); audio.loop = true; audio.preload = 'none';
  let music = '', opened = false, opening = false, timers = [];
  const cover = $('cover'), story = $('story'), musicBtn = $('music-button');

  const guest = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 160);
  if (guest) $('guest-name').textContent = guest;

  const setMusic = playing => {
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
  };
  const play = () => { if (!music) return; audio.play().then(() => setMusic(true)).catch(() => setMusic(false)); };
  const pause = () => { audio.pause(); setMusic(false); };

  window.addEventListener('invitation-ready', ({ detail }) => {
    if (music !== detail.music) { pause(); music = detail.music; if (music) audio.src = music; else audio.removeAttribute('src'); }
    musicBtn.hidden = !opened || !music;
    if (!opened && !reduced.matches) { cover.classList.remove('is-entering'); void cover.offsetWidth; cover.classList.add('is-entering'); }
  });

  function finishOpening() {
    if (!opening) return;
    timers.forEach(clearTimeout); timers = [];
    opening = false; opened = true;
    cover.hidden = true; cover.classList.remove('is-opening', 'is-leaving');
    $('skip-opening').hidden = true; $('open-button').disabled = false;
    story.hidden = false; musicBtn.hidden = !music;
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('announcement').textContent = 'Undangan terbuka.';
    window.dispatchEvent(new Event('invitation-opened'));
  }

  $('open-button').addEventListener('click', () => {
    if (opening || opened) return;
    opening = true; play();
    if (reduced.matches) { finishOpening(); return; }
    $('open-button').disabled = true; $('skip-opening').hidden = false;
    cover.classList.add('is-opening');
    timers.push(setTimeout(() => cover.classList.add('is-leaving'), 1300));
    timers.push(setTimeout(finishOpening, 1900));
  });
  $('skip-opening').addEventListener('click', finishOpening);

  let resume = false, fade = 0;
  window.addEventListener('invitation-closing', () => {
    resume = !audio.paused; clearInterval(fade);
    if (!resume) return;
    fade = setInterval(() => {
      audio.volume = Math.max(0, audio.volume - 0.07);
      if (audio.volume <= 0) { clearInterval(fade); pause(); audio.volume = 1; }
    }, 100);
  });
  window.addEventListener('invitation-reopened', () => { clearInterval(fade); audio.volume = 1; if (resume) play(); });

  musicBtn.addEventListener('click', () => (audio.paused ? play() : pause()));
  document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) pause(); });
  window.addEventListener('pagehide', pause); window.addEventListener('nirka-preview-pause', pause);

})();
