(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const cover = byId('cover');
  const intro = byId('intro');
  const story = byId('story');
  const musicButton = byId('music-button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'cover';
  let timer;
  let audioContext;
  let musicTimer;
  let musicPlaying = false;
  let demoMode = true;
  let coupleNames = '';
  const customAudio = new Audio();
  customAudio.loop = true;
  customAudio.preload = 'none';
  let customMusic = '';
  let audioAttempt = 0;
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
  });
  customAudio.addEventListener('error', () => {
    stopMusic();
    byId('announcement').textContent = 'Audio tidak dapat dimuat. Undangan tetap bisa dibaca.';
  });
  const activeVoices = new Set();
  const guest = new URLSearchParams(location.search).get('to');
  if (guest && guest.trim()) byId('guest-name').textContent = guest.trim().slice(0, 160);

  // Original, quiet pentatonic demo motif. No external audio file required.
  function playPhrase() {
    if (!audioContext || !musicPlaying) return;
    const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];
    notes.forEach((frequency, i) => {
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
    const label = demoMode && !customMusic ? 'Musik demo' : 'Musik';
    musicButton.textContent = musicPlaying ? 'Ⅱ ' + label + ': hidup' : '♫ ' + label + ': mati';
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
      if (attempt !== audioAttempt) return;
      if (musicPlaying) return;
      musicPlaying = true;
      playPhrase();
      musicTimer = setInterval(playPhrase, 6200);
      updateMusicButton();
    } catch {
      stopMusic();
      byId('announcement').textContent = 'Musik belum bisa diputar. Undangan tetap bisa dibuka.';
    }
  }
  function finishOpening() {
    if (state !== 'opening') return;
    clearTimeout(timer);
    state = 'story';
    intro.hidden = true;
    intro.classList.remove('playing');
    cover.hidden = true;
    story.hidden = false;
    byId('invitation').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    byId('story-title').focus({ preventScroll: true });
    byId('announcement').textContent = 'Undangan ' + coupleNames + ' terbuka.';
  }
  function openInvitation() {
    if (state !== 'cover') return;
    state = 'opening';
    musicButton.hidden = !customMusic && !demoMode;
    void startMusic();
    if (reducedMotion.matches) { finishOpening(); return; }
    cover.classList.add('leaving');
    cover.inert = true;
    intro.hidden = false;
    intro.classList.add('playing');
    byId('skip-button').focus({ preventScroll: true });
    timer = setTimeout(finishOpening, 5600);
  }
  byId('open-button').addEventListener('click', openInvitation);
  byId('skip-button').addEventListener('click', finishOpening);
  byId('replay-button').addEventListener('click', () => {
    state = 'cover';
    stopMusic();
    story.hidden = true;
    cover.hidden = false;
    cover.inert = false;
    cover.classList.remove('leaving');
    byId('invitation').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    openInvitation();
  });
  musicButton.addEventListener('click', () => musicPlaying ? stopMusic() : void startMusic());
  reducedMotion.addEventListener('change', event => { if (event.matches) finishOpening(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
  window.addEventListener('pagehide', stopMusic);
  window.addEventListener('nirka-preview-pause', stopMusic);
})();
