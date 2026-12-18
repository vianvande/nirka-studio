// Romantic Doodle · opening (peel the heart seal, open the envelope), music, sticker sheet and small UI glue.
// Rendering and the album live in content.mjs; the two talk through window events.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const cover = byId('cover');
  const pages = byId('pages');
  const floatbar = byId('floatbar');
  const sheet = byId('sheet');
  const musicButton = byId('music-button');
  const skipButton = byId('skip-button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  let state = 'cover';
  let timers = [];
  let ready = false;
  let demoMode = true;
  let coupleNames = '';
  let audioContext;
  let musicTimer;
  let musicPlaying = false;
  let customMusic = '';
  let audioAttempt = 0;
  const customAudio = new Audio();
  customAudio.loop = true;
  customAudio.preload = 'none';
  const activeVoices = new Set();
  const announce = text => { byId('announcement').textContent = text; };

  window.addEventListener('invitation-ready', ({ detail }) => {
    coupleNames = detail.names;
    demoMode = detail.demo;
    if (customMusic !== detail.music) {
      stopMusic();
      customMusic = detail.music;
      if (customMusic) customAudio.src = customMusic;
      else customAudio.removeAttribute('src');
    }
    if (state !== 'cover') musicButton.hidden = !customMusic && !demoMode;
    // ?open=1 skips the cover (no music: browsers need a tap before audio plays).
    if (!ready && params.get('open') === '1') { state = 'opening'; finishOpening(); }
    ready = true;
  });
  customAudio.addEventListener('error', () => { stopMusic(); announce('Audio tidak dapat dimuat. Undangan tetap bisa dibaca.'); });

  // Quiet pentatonic demo motif made in code; no audio file needed.
  function playPhrase() {
    if (!audioContext || !musicPlaying) return;
    [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66].forEach((frequency, i) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + i * .65;
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.035, start + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, start + 1.7);
      oscillator.connect(gain).connect(audioContext.destination);
      activeVoices.add(oscillator);
      oscillator.onended = () => { activeVoices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(start);
      oscillator.stop(start + 1.8);
    });
  }
  function updateMusicButton() {
    const label = (musicPlaying ? 'Jeda ' : 'Putar ') + (demoMode && !customMusic ? 'musik demo' : 'musik');
    byId('music-label').textContent = label;
    musicButton.title = label;
    musicButton.setAttribute('aria-pressed', String(musicPlaying));
  }
  function stopMusic() {
    musicPlaying = false;
    audioAttempt++;
    customAudio.pause();
    clearInterval(musicTimer);
    activeVoices.forEach(voice => { try { voice.stop(); } catch {} });
    updateMusicButton();
  }
  async function startMusic() {
    const attempt = ++audioAttempt;
    try {
      if (customMusic) {
        await customAudio.play();
        if (attempt !== audioAttempt) { customAudio.pause(); return; }
        musicPlaying = true;
        updateMusicButton();
        return;
      }
      if (!demoMode) return;
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) throw new Error('Audio unavailable');
      audioContext ||= new AudioEngine();
      await audioContext.resume();
      if (attempt !== audioAttempt || musicPlaying) return;
      musicPlaying = true;
      playPhrase();
      musicTimer = setInterval(playPhrase, 6200);
      updateMusicButton();
    } catch {
      stopMusic();
      announce('Musik belum bisa diputar. Undangan tetap bisa dibuka.');
    }
  }

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function finishOpening() {
    if (state !== 'opening') return;
    clearTimers();
    state = 'story';
    cover.hidden = true;
    cover.classList.remove('peeling', 'leaving');
    skipButton.hidden = true;
    pages.hidden = false;
    floatbar.hidden = false;
    musicButton.hidden = !customMusic && !demoMode;
    document.body.classList.add('opened');
    byId('invitation').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.dispatchEvent(new Event('invitation-opened'));
    byId('t-sapaan').focus({ preventScroll: true });
    announce('Undangan ' + coupleNames + ' terbuka. Setiap bagian yang kamu baca menempelkan satu stiker ke album.');
  }
  function openInvitation() {
    if (state !== 'cover') return;
    state = 'opening';
    void startMusic();
    if (reducedMotion.matches) { finishOpening(); return; }
    cover.inert = true;
    cover.classList.add('peeling');
    skipButton.hidden = false;
    skipButton.inert = false;
    skipButton.focus({ preventScroll: true });
    timers.push(setTimeout(() => cover.classList.add('leaving'), 1750));
    timers.push(setTimeout(finishOpening, 2200));
  }
  byId('open-button').addEventListener('click', openInvitation);
  skipButton.addEventListener('click', finishOpening);
  byId('replay-button').addEventListener('click', () => {
    clearTimers();
    stopMusic();
    if (sheet.open) sheet.close();
    state = 'cover';
    pages.hidden = true;
    floatbar.hidden = true;
    document.body.classList.remove('opened');
    cover.hidden = false;
    cover.inert = false;
    cover.classList.remove('peeling', 'leaving');
    window.dispatchEvent(new Event('invitation-replay'));
    byId('invitation').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    openInvitation();
  });

  musicButton.addEventListener('click', () => musicPlaying ? stopMusic() : void startMusic());
  reducedMotion.addEventListener('change', event => { if (event.matches) finishOpening(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
  window.addEventListener('pagehide', stopMusic);
  window.addEventListener('nirka-preview-pause', stopMusic);

  // Sticker sheet (phones). Slot buttons inside it are wired in content.mjs.
  byId('sheet-button').addEventListener('click', () => sheet.showModal());
  byId('sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => { if (event.target === sheet) sheet.close(); });

  // Keep the floating buttons off the form while the phone keyboard is open.
  const phone = window.matchMedia('(max-width: 1023px)');
  const form = byId('rsvp-form');
  form.addEventListener('focusin', event => { if (phone.matches && event.target.matches('input:not([type=radio]), textarea')) document.body.classList.add('typing'); });
  form.addEventListener('focusout', () => document.body.classList.remove('typing'));
  updateMusicButton();
})();
