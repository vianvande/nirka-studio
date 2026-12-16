'use strict';
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeMenu(); menuButton.focus(); } });
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    document.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    });
  });
});
document.querySelectorAll('[data-chat]').forEach(link => {
  link.href = `https://wa.me/6285606797629?text=${encodeURIComponent(link.dataset.chat)}`;
});
document.querySelectorAll('[data-design], [data-package]').forEach(link => {
  const kind = link.dataset.design ? 'design' : 'package';
  const id = link.dataset[kind];
  link.href = `order.html?${kind}=${encodeURIComponent(id)}`;
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Scroll-driven phone scene, based on the supplied Tellet screen recording.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const shortViewport = matchMedia('(max-height: 600px), (max-width: 720px) and (max-height: 740px)');
const compactMotion = matchMedia('(max-width: 720px)');
const motionDisabled = () => motionPreference.matches || shortViewport.matches;
const story = document.querySelector('.scroll-story');
const stage = document.querySelector('.story-stage');
const detail = document.querySelector('.story-detail');
const intro = document.querySelector('.hero-copy');
const phoneContent = document.querySelector('.phone-content');
const backgroundPause = document.querySelector('.background-pause');
const phoneEvent = document.querySelector('.phone-event');
const phoneRsvp = document.querySelector('.phone-rsvp');
const storyCards = [...document.querySelectorAll('.story-card')];
let frame = 0;
let storyTop = 0;
let scrollDistance = 1;
let screenHeight = 500;
let contentDistance = 0;
let lastStoryProgress = -1;
let lastActiveBenefit = -1;
const clamp = value => Math.max(0, Math.min(1, value));
const segment = (p, start, end) => clamp((p - start) / (end - start));
const smooth = value => value * value * (3 - 2 * value);
function measureStory() {
  lastStoryProgress = -1;
  document.documentElement.style.setProperty('--header-size', `${document.querySelector('.header').getBoundingClientRect().height}px`);
  storyTop = story.getBoundingClientRect().top + scrollY;
  scrollDistance = Math.max(1, story.offsetHeight - stage.offsetHeight);
  screenHeight = document.querySelector('.phone-screen').clientHeight;
  contentDistance = Math.max(0, phoneContent.scrollHeight - screenHeight);
  queueStory();
}
function renderStory() {
  frame = 0;
  if (motionDisabled()) return;
  // The floating navbar overlays a full-height stage; progress starts at the section top.
  const p = clamp((scrollY - storyTop) / scrollDistance);
  const compact = compactMotion.matches;
  // Touch screens keep the narrative, but avoid recalculating every decorative layer.
  if (compact && Math.abs(p - lastStoryProgress) < .004) return;
  lastStoryProgress = p;
  const exit = smooth(segment(p, .06, .34));
  const enter = smooth(segment(p, .30, .52));
  stage.style.setProperty('--intro-opacity', 1 - exit);
  stage.style.setProperty('--intro-y', `${-90 * exit}px`);
  stage.style.setProperty('--phone-content-y', `${-contentDistance * smooth(segment(p, .30, .94))}px`);
  // Highlight the benefit matching the section approaching the phone screen center.
  const contentOffset = contentDistance * smooth(segment(p, .30, .94));
  const visibleCenter = contentOffset + screenHeight * .5;
  const activeBenefit = phoneRsvp && visibleCenter >= phoneRsvp.offsetTop ? 2 : visibleCenter >= phoneEvent.offsetTop ? 1 : 0;
  if (activeBenefit !== lastActiveBenefit) {
    storyCards.forEach((card, index) => card.classList.toggle('is-active', index === activeBenefit));
    lastActiveBenefit = activeBenefit;
  }

  stage.style.setProperty('--detail-opacity', enter);
  stage.style.setProperty('--detail-y', `${(1 - enter) * 45}px`);
  stage.style.setProperty('--detail-events', enter > .95 ? 'auto' : 'none');
  detail.inert = compact ? false : enter < .95;
  intro.inert = exit > .95;
  if (compact) return;

  const shrink = smooth(segment(p, .06, .46));
  stage.style.setProperty('--phone-scale', 1 - shrink * .17);
  stage.style.setProperty('--phone-x', `${innerWidth > 720 ? shrink * 20 : 0}px`);
  stage.style.setProperty('--phone-y', `${-8 * shrink}px`);
  stage.style.setProperty('--scene-tint', smooth(segment(p, .05, .52)) * .9);
  storyCards.forEach((card, index) => {
    const amount = smooth(segment(p, .38 + index * .09, .54 + index * .09));
    card.style.setProperty('--card-opacity', amount);
    card.style.setProperty('--card-y', `${(1 - amount) * 45}px`);
  });
}
function queueStory() {
  if (!frame && !document.hidden && !motionDisabled()) frame = requestAnimationFrame(renderStory);
}
let backgroundPaused = false;
backgroundPause.addEventListener('click', () => {
  backgroundPaused = !backgroundPaused;
  story.classList.toggle('background-paused', backgroundPaused);
  backgroundPause.setAttribute('aria-pressed', String(backgroundPaused));
  backgroundPause.textContent = backgroundPaused ? 'Putar background ▶' : 'Jeda background Ⅱ';
});
// Continuous ticker, independently pausable and hidden from assistive tech on its repeat.
const ticker = document.querySelector('.statement');
const track = document.createElement('div');
track.className = 'ticker-track';
const group = document.createElement('div');
group.className = 'ticker-group';
while (ticker.firstChild) group.append(ticker.firstChild);
track.append(group);
const copy = group.cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
track.append(copy);
ticker.append(track);
const tickerPause = document.createElement('button');
tickerPause.className = 'ticker-pause';
tickerPause.type = 'button';
tickerPause.textContent = 'Jeda';
tickerPause.setAttribute('aria-label', 'Jeda animasi teks berjalan');
tickerPause.setAttribute('aria-pressed', 'false');
ticker.append(tickerPause);
let tickerPaused = false;
tickerPause.addEventListener('click', () => {
  tickerPaused = !tickerPaused;
  ticker.classList.toggle('paused', tickerPaused);
  tickerPause.textContent = tickerPaused ? 'Putar' : 'Jeda';
  tickerPause.setAttribute('aria-label', tickerPaused ? 'Putar animasi teks berjalan' : 'Jeda animasi teks berjalan');
  tickerPause.setAttribute('aria-pressed', String(tickerPaused));
});
let revealObserver;
let entranceAnimations = [];
function configureMotion() {
  entranceAnimations.forEach(animation => animation.cancel());
  entranceAnimations = [];
  revealObserver?.disconnect();
  document.documentElement.classList.toggle('motion-story', !motionDisabled());
  document.documentElement.classList.toggle('compact-motion', !motionDisabled() && compactMotion.matches);
  detail.inert = !motionDisabled() && !compactMotion.matches;
  intro.inert = false;
  if (motionDisabled()) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    return;
  }
  measureStory();
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const item = entry.target;
        if (item.animate) entranceAnimations.push(item.animate(
          [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 850, delay: item.matches('.steps article, .design-card, .price-card') ? Math.min([...item.parentElement.children].indexOf(item), 2) * 110 : 0, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
        revealObserver.unobserve(item);
      }
    }, { threshold: .08 });
    document.querySelectorAll('.section-head, .design-card, .feature-layout > div, .steps article, .price-card, .faq > div, .closing .wrap > *').forEach(item => revealObserver.observe(item));
  }
}
window.addEventListener('scroll', queueStory, { passive: true });
window.addEventListener('resize', measureStory, { passive: true });
window.addEventListener('pageshow', measureStory);
document.addEventListener('visibilitychange', () => {
  story.classList.toggle('page-motion-hidden', document.hidden);
  ticker.classList.toggle('page-hidden', document.hidden);
  entranceAnimations.forEach(animation => {
    if (animation.playState !== 'finished') document.hidden ? animation.pause() : animation.play();
  });
  if (!document.hidden) queueStory();
});
if ('ResizeObserver' in window) {
  const resizeObserver = new ResizeObserver(measureStory);
  resizeObserver.observe(document.querySelector('.header'));
  resizeObserver.observe(phoneContent);
}
document.fonts?.ready.then(measureStory);
motionPreference.addEventListener('change', configureMotion);
configureMotion();


// A second scroll scene: large typography travels horizontally with native scrolling.
const messageSection = document.querySelector('.scroll-message');
const messageStage = document.querySelector('.message-stage');
const messageLine = document.querySelector('.message-line');
let messageFrame = 0;
let messageTop = 0;
let messageDistance = 1;
let messageWidth = 0;
let lastMessageProgress = -1;
function renderMessage() {
  messageFrame = 0;
  if (motionDisabled() || document.hidden) return;
  const p = clamp((scrollY - messageTop) / messageDistance);
  const compact = compactMotion.matches;
  if (compact && Math.abs(p - lastMessageProgress) < .004) return;
  lastMessageProgress = p;
  // Begin fully beyond the right edge, including during the initial hold.
  const start = innerWidth + 48;
  // Move the full line, including its trailing star, beyond the left clip edge.
  const end = -messageWidth - 48;
  const travel = segment(p, .04, .94);
  messageStage.style.setProperty('--message-x', `${start + (end - start) * travel}px`);
  if (compact) return;
  messageStage.style.setProperty('--stationery-shift', `${(p - .5) * 90}px`);
  messageStage.style.setProperty('--stationery-turn', `${(p - .5) * 6}deg`);
}
function queueMessage() {
  if (!messageFrame && !motionDisabled() && !document.hidden) messageFrame = requestAnimationFrame(renderMessage);
}
function measureMessage() {
  lastMessageProgress = -1;
  messageTop = messageSection.getBoundingClientRect().top + scrollY;
  messageDistance = Math.max(1, messageSection.offsetHeight - messageStage.offsetHeight);
  messageWidth = messageLine.scrollWidth;
  queueMessage();
}
window.addEventListener('scroll', queueMessage, { passive: true });
window.addEventListener('resize', measureMessage, { passive: true });
window.addEventListener('pageshow', measureMessage);
document.fonts?.ready.then(measureMessage);
motionPreference.addEventListener('change', () => {
  if (messageFrame) cancelAnimationFrame(messageFrame);
  messageFrame = 0;
  measureMessage();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) queueMessage(); });
measureMessage();

shortViewport.addEventListener('change', () => { configureMotion(); measureMessage(); });
compactMotion.addEventListener('change', () => { configureMotion(); measureMessage(); });

