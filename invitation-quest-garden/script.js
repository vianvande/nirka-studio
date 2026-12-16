/**
 * INVITATION QUEST GARDEN — CORE SCRIPT
 * Nirka Studio — Romantic Garden Mini Game Edition
 * Blends Nirka Studio's Signature Elegance with 2D Canvas RPG Engine
 */

'use strict';

// Central State
const state = {
  data: null,
  selectedAvatar: 'm', // 'm' = Pria, 'f' = Wanita
  isNight: false,
  isMuted: false,
  guestName: '',
  wishes: [],
  visitedHotspots: {},
  activeScreen: 'cover',
  countdownInterval: null,
  wishToastInterval: null,
  audioCtx: null,
  audioSynthActive: false
};

const $ = (id) => document.getElementById(id);

/**
 * 1. INITIALIZATION & DATA LOADING
 */
async function init() {
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error('Fetch data.json failed');
    state.data = await res.json();
  } catch (e) {
    console.warn('Menggunakan fallback data in-memory:', e);
    state.data = getFallbackData();
  }

  // Load saved wishes
  try {
    const saved = sessionStorage.getItem('quest_garden_wishes');
    state.wishes = saved ? JSON.parse(saved) : [...(state.data.wishes || [])];
  } catch (e) {
    state.wishes = [...(state.data.wishes || [])];
  }

  // Load saved settings
  state.isMuted = sessionStorage.getItem('quest_garden_muted') === 'true';
  state.isNight = sessionStorage.getItem('quest_garden_night') === 'true';

  // Parse guest name from URL parameter (?to=... or ?guest=...)
  const params = new URLSearchParams(window.location.search);
  const guestQuery = params.get('to') || params.get('guest');
  if (guestQuery) {
    state.guestName = guestQuery.trim().slice(0, 60);
  }

  // Setup Subsystems
  initCover();
  initAvatarSelection();
  initAudio();
  await initCanvasRPG();
  initFallbackMode();
  initCountdown();
  renderPetals();
  startWishToastLoop();

  if (state.isNight) {
    applyNightMode(true);
  }
}

/**
 * SCREEN SWITCHING
 */
function showScreen(screenId) {
  state.activeScreen = screenId;
  document.querySelectorAll('.screen').forEach((screen) => {
    const isTarget = screen.id === screenId;
    screen.hidden = !isTarget;
    screen.classList.toggle('screen--active', isTarget);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 2. COVER SCREEN (NIRKA SIGNATURE)
 */
function initCover() {
  const { couple } = state.data;
  $('cover-name-a').textContent = couple.nameA;
  $('cover-name-b').textContent = couple.nameB;
  $('cover-date').textContent = couple.dateShort || couple.date;

  if (state.guestName) {
    $('cover-guest-name').textContent = state.guestName;
  }

  $('start-button').addEventListener('click', () => {
    startAudioPlayback();
    showScreen('avatar-screen');
  });

  $('cover-skip-btn').addEventListener('click', () => {
    startAudioPlayback();
    showScreen('fallback-screen');
  });
}

/**
 * 3. AVATAR SELECTION (Pria atau Wanita; varian berhijab menyusul setelah rilis pertama)
 */
function initAvatarSelection() {
  const tamuLabel = state.guestName ? state.guestName : 'Tamu Undangan';
  $('avatar-dialog-subtitle').textContent = `Selamat datang, ${tamuLabel}!`;

  $('avatar-step-1').querySelectorAll('.avatar-pick-item').forEach((btn) => {
    btn.addEventListener('click', () => selectAvatarAndEnter(btn.dataset.choice));
  });
}

function selectAvatarAndEnter(gender) {
  state.selectedAvatar = gender;
  showScreen('world');
  respawnPlayerAtGate();
}

/**
 * 4. 2D CANVAS ENGINE
 * Peta gambar (siang/malam) + sprite karakter + collision dari assets/map-collision.json.
 * Dunia logis 360x640 (sama dengan rasio peta 864x1536); koordinat collision berasal dari
 * piksel peta lalu diskalakan oleh K.
 */
let cv, ctx;
const W = 360;
const H = 640;
let S = 2; // skala kanvas (retina)
let movePath = [];
let animTimer = 0;

const MAP_W = 864;
const MAP_H = 1536;
const K = W / MAP_W;
const CS = 4; // ukuran sel pathfinding dalam px dunia
const GW = Math.ceil(W / CS);
const GH = Math.ceil(H / CS);
const SPRITE_CELL = 128;
const SPRITE_DRAW = 40; // ukuran gambar sel sprite di dunia logis
const SPRITE_ROW = { down: 0, left: 1, right: 2, up: 3 };

// Salinan data collision bila assets/map-collision.json gagal dimuat (mis. dibuka lewat file://).
// Sumber utama: assets/map-collision.json, dibuat oleh scripts/make-quest-garden-collision.py.
const FALLBACK_COLLISION = {
  footRadius: 16,
  spawn: [432, 1470],
  blockers: [
    ['rect', 0, 0, 75, 1536], ['rect', 790, 0, 864, 1536], ['rect', 0, 0, 864, 45],
    ['rect', 0, 1370, 300, 1536], ['rect', 570, 1370, 864, 1536], ['rect', 298, 1385, 340, 1500],
    ['rect', 525, 1385, 567, 1500], ['rect', 330, 1515, 540, 1536], ['rect', 55, 55, 295, 315],
    ['rect', 345, 55, 525, 150], ['rect', 345, 150, 395, 235], ['rect', 480, 150, 525, 235],
    ['rect', 575, 115, 810, 320], ['rect', 205, 330, 350, 655], ['rect', 515, 330, 655, 655],
    ['rect', 655, 405, 864, 740], ['rect', 685, 735, 864, 885], ['ellipse', 432, 825, 140, 108],
    ['ellipse', 110, 800, 160, 150], ['rect', 125, 925, 270, 990], ['ellipse', 208, 1195, 110, 100],
    ['ellipse', 672, 1205, 105, 92], ['rect', 60, 480, 130, 560], ['rect', 60, 350, 120, 455]
  ],
  stand: {
    pengantin: [322, 285], acara: [432, 260], photobooth: [552, 285],
    perjalanan: [640, 770], rsvp: [210, 1325], amplop: [672, 1325]
  }
};

// Hotspot: kotak sentuh dan posisi label dalam piksel peta; titik berdiri diisi dari collision.
const PLACES = [
  { id: 'pengantin', name: 'Pengantin', icon: 'ic-pengantin', hit: [55, 55, 295, 315], label: [175, 296] },
  { id: 'acara', name: 'Lokasi Acara', icon: 'ic-acara', hit: [345, 55, 525, 235], label: [435, 200] },
  { id: 'photobooth', name: 'Photo Booth', icon: 'ic-photobooth', hit: [575, 115, 810, 320], label: [692, 300] },
  { id: 'perjalanan', name: 'Perjalanan Kami', icon: 'ic-perjalanan', hit: [655, 405, 864, 885], label: [770, 700] },
  { id: 'rsvp', name: 'Meja Tamu', icon: 'ic-rsvp', hit: [105, 1105, 310, 1290], label: [208, 1082] },
  { id: 'amplop', name: 'Kotak Amplop', icon: 'ic-amplop', hit: [570, 1115, 775, 1295], label: [672, 1092] }
];

const collision = { blockers: [], foot: 16 * K, spawn: [180, 612] };
let walkGrid = null;

const mapImages = { day: null, night: null };
const spriteImages = {};
const iconImages = {};

const player = { x: 180, y: 612, dir: 'up', moving: false, targetHotspot: null };

function applyCollisionData(data) {
  collision.foot = data.footRadius * K;
  collision.spawn = [data.spawn[0] * K, data.spawn[1] * K];
  collision.blockers = data.blockers.map((b) => (b[0] === 'rect'
    ? { kind: 'rect', x0: b[1] * K, y0: b[2] * K, x1: b[3] * K, y1: b[4] * K }
    : { kind: 'ellipse', cx: b[1] * K, cy: b[2] * K, rx: b[3] * K, ry: b[4] * K }));
  PLACES.forEach((p) => {
    const st = data.stand[p.id];
    p.tx = st[0] * K;
    p.ty = st[1] * K;
    p.hitRect = { x0: p.hit[0] * K, y0: p.hit[1] * K, x1: p.hit[2] * K, y1: p.hit[3] * K };
    p.lx = p.label[0] * K;
    p.ly = p.label[1] * K;
  });
  walkGrid = new Uint8Array(GW * GH);
  for (let r = 0; r < GH; r++) {
    for (let c = 0; c < GW; c++) {
      walkGrid[r * GW + c] = blockedAt(c * CS + CS / 2, r * CS + CS / 2) ? 0 : 1;
    }
  }
}

async function loadCollision() {
  let data = FALLBACK_COLLISION;
  try {
    const res = await fetch('assets/map-collision.json');
    if (res.ok) data = await res.json();
  } catch (e) {
    console.warn('Menggunakan data collision bawaan:', e);
  }
  applyCollisionData(data);
}

// True bila titik (x, y) berada di dalam penghalang yang digembungkan radius kaki
function blockedAt(x, y) {
  const f = collision.foot;
  for (const b of collision.blockers) {
    if (b.kind === 'rect') {
      if (x >= b.x0 - f && x <= b.x1 + f && y >= b.y0 - f && y <= b.y1 + f) return true;
    } else {
      const dx = (x - b.cx) / (b.rx + f);
      const dy = (y - b.cy) / (b.ry + f);
      if (dx * dx + dy * dy <= 1) return true;
    }
  }
  return false;
}

function loadImage(src) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}

function ensureMapImage(kind) {
  if (!mapImages[kind]) mapImages[kind] = loadImage(kind === 'night' ? 'assets/map-night.webp' : 'assets/map-day.webp');
}

// Ikon garis dari assets/icons.svg digambar ke kanvas lewat gambar SVG berwarna
async function loadIcons() {
  try {
    const res = await fetch('assets/icons.svg');
    if (!res.ok) return;
    const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
    doc.querySelectorAll('symbol').forEach((sym) => {
      [['n', '#24382c'], ['v', '#2e7d32']].forEach(([tag, color]) => {
        const inner = sym.innerHTML.replace(/currentColor/g, color);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">${inner}</svg>`;
        iconImages[`${sym.id}:${tag}`] = loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      });
    });
  } catch (e) {
    console.warn('Ikon hotspot tidak dimuat:', e);
  }
}

async function initCanvasRPG() {
  cv = $('rpgc');
  if (!cv) return;
  ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';

  await loadCollision();
  ensureMapImage('day');
  if (state.isNight) ensureMapImage('night');
  spriteImages.m = loadImage('assets/avatar-pria.webp');
  spriteImages.f = loadImage('assets/avatar-wanita.webp');
  loadIcons();
  respawnPlayerAtGate();

  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  // Tap-to-walk
  $('garden-stage').addEventListener('pointerdown', handleStagePointer);

  // Keyboard
  window.addEventListener('keydown', handleGameKeyDown);

  // D-pad virtual
  document.querySelectorAll('#rpgpad button').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleDpadMove(btn.dataset.key);
    });
  });

  // Kontrol bilah atas
  $('skip-to-list-btn').addEventListener('click', () => showScreen('fallback-screen'));
  $('night-toggle-btn').addEventListener('click', toggleNightMode);
  $('audio-toggle-btn').addEventListener('click', toggleAudio);
  $('menu-toggle-btn').addEventListener('click', openMenu);

  // Penutup modal
  $('btn-close-window').addEventListener('click', () => $('window-modal').close());
  $('btn-close-menu').addEventListener('click', () => $('menu-modal').close());
  $('btn-close-lightbox').addEventListener('click', () => $('lightbox-modal').close());

  updateCounterBadge();
  requestAnimationFrame(gameLoop);
}

function fitCanvas() {
  if (!cv) return;
  cv.width = Math.round(W * S);
  cv.height = Math.round(H * S);
}

function respawnPlayerAtGate() {
  player.x = collision.spawn[0];
  player.y = collision.spawn[1];
  player.dir = 'up';
  player.moving = false;
  player.targetHotspot = null;
  movePath = [];
}

/**
 * PATHFINDING A* (grid walkGrid, 8 arah tanpa memotong sudut) + penyederhanaan jalur
 */
function cellWalkable(c, r) {
  return c >= 0 && c < GW && r >= 0 && r < GH && walkGrid[r * GW + c] === 1;
}

function nearestWalkableCell(x, y) {
  const c0 = Math.min(GW - 1, Math.max(0, Math.floor(x / CS)));
  const r0 = Math.min(GH - 1, Math.max(0, Math.floor(y / CS)));
  if (cellWalkable(c0, r0)) return [c0, r0];
  for (let rad = 1; rad <= 30; rad++) {
    let best = null;
    let bestD = Infinity;
    for (let r = r0 - rad; r <= r0 + rad; r++) {
      for (let c = c0 - rad; c <= c0 + rad; c++) {
        if (Math.max(Math.abs(c - c0), Math.abs(r - r0)) !== rad) continue;
        if (!cellWalkable(c, r)) continue;
        const d = Math.hypot(c - c0, r - r0);
        if (d < bestD) { bestD = d; best = [c, r]; }
      }
    }
    if (best) return best;
  }
  return null;
}

function lineClear(x0, y0, x1, y1) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / 2));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (blockedAt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
  }
  return true;
}

function findPath(sx, sy, tx, ty) {
  const start = nearestWalkableCell(sx, sy);
  const goal = nearestWalkableCell(tx, ty);
  if (!start || !goal) return [];

  const idx = (c, r) => r * GW + c;
  const g = new Float32Array(GW * GH).fill(Infinity);
  const parent = new Int32Array(GW * GH).fill(-1);
  const closed = new Uint8Array(GW * GH);
  const heap = [];
  const push = (node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= heap[i].f) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (r < heap.length && heap[r].f < heap[m].f) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };

  const gi = idx(goal[0], goal[1]);
  g[idx(start[0], start[1])] = 0;
  push({ c: start[0], r: start[1], f: 0 });
  let found = false;

  while (heap.length) {
    const cur = pop();
    const ci = idx(cur.c, cur.r);
    if (closed[ci]) continue;
    closed[ci] = 1;
    if (ci === gi) { found = true; break; }
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const nc = cur.c + dc;
        const nr = cur.r + dr;
        if (!cellWalkable(nc, nr)) continue;
        if (dc && dr && (!cellWalkable(cur.c + dc, cur.r) || !cellWalkable(cur.c, cur.r + dr))) continue;
        const ni = idx(nc, nr);
        if (closed[ni]) continue;
        const ng = g[ci] + (dc && dr ? 1.414 : 1);
        if (ng < g[ni]) {
          g[ni] = ng;
          parent[ni] = ci;
          push({ c: nc, r: nr, f: ng + Math.hypot(nc - goal[0], nr - goal[1]) });
        }
      }
    }
  }
  if (!found) return [];

  const cells = [];
  for (let i = gi; i !== -1; i = parent[i]) {
    cells.push({ x: (i % GW) * CS + CS / 2, y: Math.floor(i / GW) * CS + CS / 2 });
  }
  cells.reverse();

  // Jalur akhir: titik awal sebenarnya, sel-sel, lalu titik tujuan sebenarnya bila bebas
  const raw = [{ x: sx, y: sy }, ...cells];
  if (!blockedAt(tx, ty)) raw.push({ x: tx, y: ty });

  // Sederhanakan dengan garis pandang
  const out = [];
  let anchor = raw[0];
  let i = 1;
  while (i < raw.length) {
    let j = raw.length - 1;
    while (j > i && !lineClear(anchor.x, anchor.y, raw[j].x, raw[j].y)) j--;
    out.push(raw[j]);
    anchor = raw[j];
    i = j + 1;
  }
  return out;
}

/**
 * INPUT
 */
function pointInPlace(p, x, y) {
  const h = p.hitRect;
  if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return true;
  const pl = p.pill;
  return !!pl && x >= pl.x - 3 && x <= pl.x + pl.w + 3 && y >= pl.y - 3 && y <= pl.y + pl.h + 3;
}

function handleStagePointer(e) {
  if (state.activeScreen !== 'world') return;
  const rect = $('garden-stage').getBoundingClientRect();
  const clickX = (e.clientX - rect.left) * (W / rect.width);
  const clickY = (e.clientY - rect.top) * (H / rect.height);

  const place = PLACES.find((p) => pointInPlace(p, clickX, clickY));
  if (place) {
    movePath = findPath(player.x, player.y, place.tx, place.ty);
    player.targetHotspot = place.id;
    return;
  }
  movePath = findPath(player.x, player.y, clickX, clickY);
  player.targetHotspot = null;
}

function handleDpadMove(direction) {
  const step = 6;
  let tx = player.x;
  let ty = player.y;
  if (direction === 'up') ty -= step;
  if (direction === 'down') ty += step;
  if (direction === 'left') tx -= step;
  if (direction === 'right') tx += step;

  player.dir = direction;
  player.targetHotspot = null;
  if (blockedAt(tx, ty)) {
    movePath = [];
    return;
  }
  movePath = [{ x: tx, y: ty }];
}

function handleGameKeyDown(e) {
  if (state.activeScreen !== 'world') return;
  if ($('window-modal').open || $('menu-modal').open || $('lightbox-modal').open) {
    if (e.key === 'Escape') {
      $('window-modal').close();
      $('menu-modal').close();
      $('lightbox-modal').close();
    }
    return;
  }

  const map = {
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right'
  };

  if (map[e.key]) {
    e.preventDefault();
    handleDpadMove(map[e.key]);
  }
}

/**
 * LOOP UTAMA
 */
function gameLoop() {
  updateGameLogic();
  renderGameCanvas();
  requestAnimationFrame(gameLoop);
}

function updateGameLogic() {
  animTimer++;

  if (movePath && movePath.length > 0) {
    player.moving = true;
    const target = movePath[0];
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const dist = Math.hypot(dx, dy);
    const speed = 2.4;

    if (dist < speed) {
      player.x = target.x;
      player.y = target.y;
      movePath.shift();

      if (movePath.length === 0) {
        player.moving = false;
        if (player.targetHotspot) {
          openHotspot(player.targetHotspot);
          player.targetHotspot = null;
        } else {
          checkNearHotspotTrigger();
        }
      }
    } else {
      player.x += (dx / dist) * speed;
      player.y += (dy / dist) * speed;
      if (Math.abs(dx) > Math.abs(dy)) {
        player.dir = dx > 0 ? 'right' : 'left';
      } else {
        player.dir = dy > 0 ? 'down' : 'up';
      }
    }
  } else {
    player.moving = false;
  }
}

function checkNearHotspotTrigger() {
  // Titik berdiri hotspot atas berjarak sekitar 47px dunia; radius harus kecil agar tidak tumpang tindih
  for (const place of PLACES) {
    if (Math.hypot(player.x - place.tx, player.y - place.ty) < 20) {
      openHotspot(place.id);
      break;
    }
  }
}

function showSpeechBubble(text) {
  const bubble = $('rpghint');
  if (!bubble) return;
  bubble.textContent = text;
  bubble.style.display = 'block';
}

function hideSpeechBubble() {
  const bubble = $('rpghint');
  if (bubble) bubble.style.display = 'none';
}

/**
 * RENDER
 */
function renderGameCanvas() {
  if (!ctx) return;
  ctx.save();
  ctx.scale(S, S);

  const img = (state.isNight && mapImages.night && mapImages.night.complete && mapImages.night.naturalWidth)
    ? mapImages.night
    : mapImages.day;
  if (img && img.complete && img.naturalWidth) {
    ctx.drawImage(img, 0, 0, W, H);
  } else {
    ctx.fillStyle = state.isNight ? '#1e3328' : '#9fcb9b';
    ctx.fillRect(0, 0, W, H);
  }

  drawCharacter(ctx, state.selectedAvatar, player.dir, animTimer, player.moving);
  drawHotspotPills(ctx);

  ctx.restore();
}

function drawCharacter(c, gender, dir, t, moving) {
  const sheet = spriteImages[gender] || spriteImages.m;
  if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
  const frame = moving ? Math.floor(t / 8) % 4 : 0;
  const row = SPRITE_ROW[dir] !== undefined ? SPRITE_ROW[dir] : 0;
  const lift = moving && frame % 2 === 1 ? -1.2 : 0;

  // bayangan di kaki
  c.fillStyle = 'rgba(20, 42, 28, 0.28)';
  c.beginPath();
  c.ellipse(player.x, player.y, 8, 3, 0, 0, Math.PI * 2);
  c.fill();

  c.drawImage(
    sheet,
    frame * SPRITE_CELL, row * SPRITE_CELL, SPRITE_CELL, SPRITE_CELL,
    player.x - SPRITE_DRAW / 2, player.y - SPRITE_DRAW * (124 / SPRITE_CELL) + lift,
    SPRITE_DRAW, SPRITE_DRAW
  );
}

function drawHotspotPills(c) {
  c.font = '700 11px "Plus Jakarta Sans", sans-serif';
  c.textAlign = 'left';

  PLACES.forEach((b) => {
    const isVisited = state.visitedHotspots[b.id];
    const text = (isVisited ? '✓ ' : '') + b.name;
    const icon = iconImages[`${b.icon}:${isVisited ? 'v' : 'n'}`];
    const iconW = icon && icon.complete && icon.naturalWidth ? 13 : 0;
    const tw = c.measureText(text).width + 14 + (iconW ? iconW + 4 : 0);
    const ph = 19;
    const px = Math.max(4, Math.min(W - 4 - tw, b.lx - tw / 2));
    const py = b.ly - ph / 2;
    b.pill = { x: px, y: py, w: tw, h: ph };

    c.shadowColor = 'rgba(0, 0, 0, 0.25)';
    c.shadowBlur = 5;
    c.fillStyle = isVisited ? '#ffffff' : 'rgba(255, 252, 245, 0.97)';
    c.beginPath();
    c.roundRect(px, py, tw, ph, ph / 2);
    c.fill();
    c.shadowBlur = 0;

    c.strokeStyle = isVisited ? '#4caf50' : '#d8b884';
    c.lineWidth = 1.5;
    c.stroke();

    let tx = px + 7;
    if (iconW) {
      c.drawImage(icon, tx, py + (ph - iconW) / 2, iconW, iconW);
      tx += iconW + 4;
    }
    c.fillStyle = isVisited ? '#2e7d32' : '#24382c';
    c.fillText(text, tx, py + ph / 2 + 3.8);
  });
}

/**
 * 5. MODAL WINDOW: CONTENT INJECTION (MATCHES ROSE-RING)
 */
function openHotspot(hotspotId) {
  state.visitedHotspots[hotspotId] = true;
  updateCounterBadge();

  playPopupChime();

  const container = $('window-content-body');
  $('window-url-text').textContent = `yeobo - aein / ${hotspotId}`;

  switch (hotspotId) {
    case 'acara':
      container.innerHTML = renderAcaraContent();
      bindCalendarActions(container);
      break;
    case 'pengantin':
      container.innerHTML = renderPengantinContent();
      break;
    case 'perjalanan':
      container.innerHTML = renderPerjalananContent();
      break;
    case 'photobooth':
      container.innerHTML = renderPhotoBoothContent();
      bindGalleryCards(container);
      break;
    case 'rsvp':
      container.innerHTML = renderRsvpContent();
      bindRsvpForm(container);
      break;
    case 'amplop':
      container.innerHTML = renderAmplopContent();
      bindCopyButtons(container);
      break;
    default:
      container.innerHTML = `<p>Informasi taman pernikahan Yeobo &amp; Aein.</p>`;
  }

  $('window-modal').showModal();
}

function updateCounterBadge() {
  const count = Object.keys(state.visitedHotspots).length;
  $('visited-counter').textContent = `${count}/${PLACES.length}`;
}

/**
 * CONTENT RENDERERS
 */
function renderAcaraContent() {
  const { events, dresscode, links } = state.data;
  return `
    <h2 class="event-window-heading">Event</h2>

    ${events.map((evt) => `
      <div class="event-box-card">
        <div class="event-vertical-badge">${evt.type}</div>
        <div class="event-box-main">
          <p class="event-day-name">${evt.day}</p>
          <strong class="event-big-number">${evt.dayNumber}</strong>
          <p class="event-month-year">${evt.monthYear}</p>
          <span class="event-time-badge">${evt.time}</span>
          <h3 class="event-venue-name">${evt.venue}</h3>
          <p class="event-venue-address">${evt.address}</p>
          <a href="${links.maps || '#'}" target="_blank" rel="noopener noreferrer" class="btn-maps-pink">
            <span>📍 Maps Location</span>
          </a>
        </div>
      </div>
    `).join('')}

    ${dresscode ? `
      <div class="dresscode-wrap">
        <p class="dresscode-title">${dresscode.title}</p>
        <p style="font-size: 0.75rem; color: #647d6d;">${dresscode.description}</p>
        <div class="dresscode-palette">
          ${dresscode.palette.map((sw) => `
            <div style="text-align: center;">
              <div class="dresscode-circle" style="background-color: ${sw.hex}; margin: auto;"></div>
              <span style="font-size: 0.65rem; color: #556e5f; font-weight: 600;">${sw.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="cal-actions">
      <a href="${buildGoogleCalendarUrl()}" target="_blank" rel="noopener noreferrer" class="btn-cal-pill">
        📅 Google Calendar
      </a>
      <button id="btn-dl-ical" class="btn-cal-pill">
        📥 Unduh Kalender (.ics)
      </button>
    </div>
  `;
}

function renderPengantinContent() {
  const { couple } = state.data;
  return `
    <h2 class="event-window-heading">Bride &amp; Groom</h2>

    <div class="pengantin-grid">
      <div class="couple-avatars-row">
        <img class="couple-avatar-img" src="assets/pick-pria.webp" alt="" width="60" height="75" loading="lazy" />
        <span style="font-family: var(--font-serif); font-size: 1.8rem; color: var(--rose-500); font-style: italic;">&amp;</span>
        <img class="couple-avatar-img" src="assets/pick-wanita.webp" alt="" width="60" height="75" loading="lazy" />
      </div>

      <div class="single-person-card">
        <p class="person-role-tag">Mempelai Pria</p>
        <h3 class="person-name-title">${couple.fullNameA || couple.nameA}</h3>
        <p class="person-parents-text">${couple.parentsA || ''}</p>
      </div>

      <div class="single-person-card">
        <p class="person-role-tag">Mempelai Wanita</p>
        <h3 class="person-name-title">${couple.fullNameB || couple.nameB}</h3>
        <p class="person-parents-text">${couple.parentsB || ''}</p>
      </div>
    </div>
  `;
}

function renderPerjalananContent() {
  const { stories } = state.data;
  return `
    <h2 class="event-window-heading">Perjalanan Kami</h2>
    <div class="love-timeline">
      ${stories.map((st) => `
        <div>
          <span class="love-step-year">${st.year}</span>
          <p class="love-step-title">${st.title}</p>
          <p class="love-step-desc">${st.desc}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderPhotoBoothContent() {
  const { gallery } = state.data;
  return `
    <h2 class="event-window-heading">Photo Booth</h2>
    <p style="font-size: 0.78rem; color: #556e5f; text-align: center; margin-bottom: 14px;">
      Ketuk foto polaroid untuk melihat pratinjau penuh.
    </p>
    <div class="gallery-polaroid-grid">
      ${gallery.map((img) => `
        <div class="polaroid-card" data-src="${img.src}" data-caption="${img.caption || img.title}">
          <img src="${img.src}" alt="${img.alt || img.title}" class="polaroid-img" loading="lazy" />
          <p class="polaroid-caption">${img.title}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderRsvpContent() {
  return `
    <h2 class="event-window-heading">Meja Tamu</h2>
    <form class="rsvp-card-form" id="window-rsvp-form">
      <div class="form-row">
        <label for="input-rsvp-name" class="form-label">Nama Lengkap *</label>
        <input type="text" id="input-rsvp-name" class="form-input" required placeholder="Tuliskan nama Anda" value="${state.guestName || ''}" />
      </div>

      <div class="form-row">
        <label class="form-label">Konfirmasi Kehadiran *</label>
        <div class="attendance-radios">
          <label class="radio-choice">
            <input type="radio" name="att-status" value="Hadir" checked />
            <span>🌸 Hadir dengan Sukacita</span>
          </label>
          <label class="radio-choice">
            <input type="radio" name="att-status" value="Tidak Hadir" />
            <span>🕊️ Belum Bisa Hadir (Doa dari Jauh)</span>
          </label>
        </div>
      </div>

      <div class="form-row">
        <label for="input-rsvp-guests" class="form-label">Jumlah Tamu</label>
        <select id="input-rsvp-guests" class="form-select">
          <option value="1">1 Orang</option>
          <option value="2">2 Orang</option>
        </select>
      </div>

      <div class="form-row">
        <label for="input-rsvp-msg" class="form-label">Pesan &amp; Doa Restu *</label>
        <textarea id="input-rsvp-msg" class="form-textarea" required placeholder="Tuliskan ucapan hangat untuk Yeobo &amp; Aein..."></textarea>
      </div>

      <button type="submit" class="btn-submit-rsvp" id="btn-submit-rsvp">
        💌 Kirim Konfirmasi &amp; Ucapan
      </button>

      <div id="rsvp-status-box" hidden></div>
    </form>

    <h4 style="font-family: var(--font-serif); font-size: 1.25rem; color: #1e3a29; margin: 14px 0 8px;">
      Buku Doa Tamu Undangan (${state.wishes.length})
    </h4>
    <div class="wishes-stream" id="window-wishes-stream">
      ${renderWishesStream(state.wishes)}
    </div>
  `;
}

function renderWishesStream(wishes) {
  if (!wishes || wishes.length === 0) {
    return `<p style="font-size: 0.78rem; color: #799183; text-align: center;">Belum ada ucapan, jadilah yang pertama!</p>`;
  }
  return wishes.map((w) => `
    <div class="wish-item">
      <div class="wish-header">
        <span class="wish-author">${w.name}</span>
        <span class="wish-badge">${w.attendance === 'Hadir' ? 'Hadir' : 'Doa Restu'}</span>
      </div>
      <p class="wish-text">${w.message}</p>
    </div>
  `).join('');
}

function renderAmplopContent() {
  const { gifts } = state.data;
  return `
    <h2 class="event-window-heading">Kotak Amplop</h2>
    <p style="font-size: 0.8rem; color: #556e5f; text-align: center; margin-bottom: 14px;">
      Doa restu Anda adalah karunia terindah bagi kami. Bagi keluarga &amp; sahabat yang ingin memberikan tanda kasih secara digital:
    </p>

    <div class="gift-accounts-list">
      ${gifts.accounts.map((acc) => `
        <div class="bank-card">
          <div class="bank-card-top">
            <strong class="bank-title-name">BANK ${acc.bank}</strong>
            <button class="btn-copy-acc" data-copy="${acc.number}">📋 Salin Rekening</button>
          </div>
          <p class="bank-acc-number">${acc.number}</p>
          <p class="bank-holder-name">a.n. ${acc.holder}</p>
        </div>
      `).join('')}

      ${gifts.address ? `
        <div class="gift-address-box">
          <p class="gift-address-title">📦 Kirim Kado Fisik</p>
          <p class="gift-address-detail">${gifts.address.fullAddress}</p>
          <p style="font-size: 0.75rem; color: #795d48;">Penerima: ${gifts.address.recipient} (${gifts.address.phone})</p>
          <button class="btn-copy-acc" data-copy="${gifts.address.fullAddress}" style="margin-top: 8px;">
            📋 Salin Alamat Pengiriman
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * BINDERS FOR MODAL ACTIONS
 */
function bindCalendarActions(container) {
  const dlBtn = container.querySelector('#btn-dl-ical');
  if (dlBtn) dlBtn.addEventListener('click', downloadIcsFile);
}

function bindGalleryCards(container) {
  container.querySelectorAll('.polaroid-card').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(card.dataset.src, card.dataset.caption);
    });
  });
}

function bindCopyButtons(container) {
  container.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;
      navigator.clipboard.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ Berhasil Disalin!';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      });
    });
  });
}

function bindRsvpForm(container) {
  const form = container.querySelector('#window-rsvp-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#input-rsvp-name').value.trim();
    const attendance = container.querySelector('input[name="att-status"]:checked').value;
    const guests = container.querySelector('#input-rsvp-guests').value;
    const message = container.querySelector('#input-rsvp-msg').value.trim();

    if (!name || !message) return;

    const newWish = {
      id: `w-${Date.now()}`,
      name,
      attendance,
      guests: parseInt(guests, 10),
      message,
      time: 'Baru saja'
    };

    state.wishes.unshift(newWish);
    try {
      sessionStorage.setItem('quest_garden_wishes', JSON.stringify(state.wishes));
    } catch (err) {}

    const stream = container.querySelector('#window-wishes-stream');
    if (stream) stream.innerHTML = renderWishesStream(state.wishes);

    const alertBox = container.querySelector('#rsvp-status-box');
    alertBox.hidden = false;
    alertBox.className = 'rsvp-status-alert';
    alertBox.textContent = `Terima kasih banyak, ${name}! Konfirmasi & doa restu Anda telah kami terima.`;

    container.querySelector('#input-rsvp-msg').value = '';
  });
}

function openLightbox(src, caption) {
  $('lightbox-image').src = src;
  $('lightbox-caption').textContent = caption || '';
  $('lightbox-modal').showModal();
}

/**
 * 6. FALLBACK ACCESSIBLE LINEAR VIEW ("LEWATI")
 */
function initFallbackMode() {
  const { couple } = state.data;
  document.querySelectorAll('.fb-couple-name-a').forEach((el) => (el.textContent = couple.nameA));
  document.querySelectorAll('.fb-couple-name-b').forEach((el) => (el.textContent = couple.nameB));
  $('fb-quote-text').textContent = `"${couple.quote}"`;

  // Mount 6 sections in linear cards
  $('fb-mount-pengantin').innerHTML = renderPengantinContent();
  $('fb-mount-perjalanan').innerHTML = renderPerjalananContent();
  $('fb-mount-acara').innerHTML = renderAcaraContent();
  $('fb-mount-photobooth').innerHTML = renderPhotoBoothContent();
  $('fb-mount-rsvp').innerHTML = renderRsvpContent();
  $('fb-mount-amplop').innerHTML = renderAmplopContent();

  bindCalendarActions($('fb-mount-acara'));
  bindGalleryCards($('fb-mount-photobooth'));
  bindRsvpForm($('fb-mount-rsvp'));
  bindCopyButtons($('fb-mount-amplop'));

  $('fb-back-game-btn').addEventListener('click', () => showScreen('world'));
  $('fb-bottom-return-btn').addEventListener('click', () => showScreen('world'));
  $('fb-night-toggle-btn').addEventListener('click', toggleNightMode);
  $('fb-audio-toggle-btn').addEventListener('click', toggleAudio);
}

/**
 * 7. NIGHT MODE & AMBIENT EFFECTS
 */
function toggleNightMode() {
  state.isNight = !state.isNight;
  sessionStorage.setItem('quest_garden_night', state.isNight ? 'true' : 'false');
  applyNightMode(state.isNight);
}

function applyNightMode(isNight) {
  document.body.classList.toggle('night-mode', isNight);
  if (isNight) ensureMapImage('night');
  const icon = isNight ? '☀️' : '🌙';
  $('night-icon').textContent = icon;
  const fb = $('fb-night-icon');
  if (fb) fb.textContent = icon;
}

/**
 * 8. SOUND EFFECTS & AUDIO
 */
function playPopupChime() {
  if (state.isMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const actx = new AudioCtx();
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, actx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, actx.currentTime + 0.15); // A5
    gain.gain.setValueAtTime(0.001, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, actx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    osc.stop(actx.currentTime + 0.36);
  } catch (e) {}
}

function initAudio() {
  updateAudioIcon();
}

function updateAudioIcon() {
  const icon = state.isMuted ? '🔇' : '🔊';
  $('audio-btn-icon').textContent = icon;
  const fb = $('fb-audio-icon');
  if (fb) fb.textContent = icon;
}

function toggleAudio() {
  state.isMuted = !state.isMuted;
  sessionStorage.setItem('quest_garden_muted', state.isMuted ? 'true' : 'false');
  updateAudioIcon();
  if (!state.isMuted) startAudioPlayback();
}

function startAudioPlayback() {
  if (state.isMuted) return;
  if (!window.AudioContext && !window.webkitAudioContext) return;
  try {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
    if (!state.audioSynthActive) {
      state.audioSynthActive = true;
      playGardenChimes();
    }
  } catch (e) {}
}

function playGardenChimes() {
  if (!state.audioSynthActive || state.isMuted || !state.audioCtx) return;
  const notes = [392.00, 440.00, 493.88, 587.33, 659.25, 783.99]; // G Major
  const freq = notes[Math.floor(Math.random() * notes.length)];
  playSine(freq, 2.5);
  setTimeout(playGardenChimes, 2400 + Math.random() * 2000);
}

function playSine(freq, duration) {
  if (!state.audioCtx || state.isMuted) return;
  try {
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(0.0001, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.02, state.audioCtx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.00001, state.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + duration + 0.1);
  } catch (e) {}
}

/**
 * 9. LIVE WISHES TOAST LOOP (#rpgwish)
 */
function startWishToastLoop() {
  let idx = 0;
  setInterval(() => {
    if (state.wishes.length === 0 || state.activeScreen !== 'world') return;
    const wish = state.wishes[idx % state.wishes.length];
    $('wish-toast-author').textContent = wish.name;
    $('wish-toast-msg').textContent = wish.message;
    const toast = $('rpgwish');
    toast.classList.add('is-active');
    setTimeout(() => {
      toast.classList.remove('is-active');
    }, 4500);
    idx++;
  }, 9000);
}

/**
 * 10. QUICK MENU
 */
function openMenu() {
  const menuModal = $('menu-modal');
  menuModal.querySelectorAll('.menu-jump-item').forEach((item) => {
    const clone = item.cloneNode(true);
    item.parentNode.replaceChild(clone, item);

    clone.addEventListener('click', () => {
      menuModal.close();
      const jump = clone.dataset.jump;
      if (PLACES.some((p) => p.id === jump)) {
        openHotspot(jump);
      } else if (jump === 'switch-list') {
        showScreen('fallback-screen');
      } else if (jump === 'change-avatar') {
        showScreen('avatar-screen');
      } else if (jump === 'back-cover') {
        showScreen('cover');
      }
    });
  });

  menuModal.showModal();
}

/**
 * 11. COUNTDOWN TIMER
 */
function initCountdown() {
  const targetDate = new Date(state.data?.couple?.isoDate || '2027-12-12T08:00:00+07:00').getTime();

  function update() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, '0');

    const cdD = $('cd-days');
    const cdH = $('cd-hours');
    const cdM = $('cd-mins');
    const cdS = $('cd-secs');

    if (cdD && cdH && cdM && cdS) {
      cdD.textContent = pad(d);
      cdH.textContent = pad(h);
      cdM.textContent = pad(m);
      cdS.textContent = pad(s);
    }
  }

  update();
  clearInterval(state.countdownInterval);
  state.countdownInterval = setInterval(update, 1000);
}

/**
 * 12. CALENDAR UTILITIES
 */
function buildGoogleCalendarUrl() {
  const { links, couple, venue } = state.data;
  const title = encodeURIComponent(links?.calendarTitle || `The Wedding of ${couple.nameA} & ${couple.nameB}`);
  const details = encodeURIComponent(links?.calendarDetails || `Pernikahan ${couple.nameA} & ${couple.nameB}`);
  const location = encodeURIComponent(links?.calendarLocation || venue.address);
  const start = links?.calendarStart || '20271212T010000Z';
  const end = links?.calendarEnd || '20271212T070000Z';
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
}

function downloadIcsFile() {
  const { couple, venue, links } = state.data;
  const title = links?.calendarTitle || `The Wedding of ${couple.nameA} & ${couple.nameB}`;
  const desc = links?.calendarDetails || `Pernikahan ${couple.nameA} & ${couple.nameB}`;
  const location = links?.calendarLocation || venue.address;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nirka Studio//Quest Garden//ID',
    'BEGIN:VEVENT',
    `UID:quest-${Date.now()}@nirkastudio.com`,
    'DTSTART:20271212T010000Z',
    'DTEND:20271212T070000Z',
    `SUMMARY:${title}`,
    `DESCRIPTION:${desc}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `undangan-${couple.nameA.toLowerCase()}-${couple.nameB.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderPetals() {
  const container = $('ambient-petals');
  if (!container) return;
  const count = 10;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal-particle';
    const size = 9 + Math.random() * 10;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.75}px`;
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.animationDuration = `${8 + Math.random() * 6}s`;
    petal.style.animationDelay = `${Math.random() * 8}s`;
    container.appendChild(petal);
  }
}

function getFallbackData() {
  return {
    couple: {
      nameA: "Yeobo",
      nameB: "Aein",
      fullNameA: "Yeobo Alexander, S.Kom.",
      fullNameB: "Aein Kimberly, S.Ds.",
      parentsA: "Putra dari Bpk. Alexander Pratama & Ibu Diana",
      parentsB: "Putri dari Bpk. Kimberly Santoso & Ibu Sofia",
      date: "Minggu, 12 Desember 2027",
      dateShort: "12.12.2027",
      day: "Minggu",
      dayNumber: "12",
      monthYear: "Desember 2027",
      isoDate: "2027-12-12T08:00:00+07:00",
      quote: "Di antara ribuan jalan setapak di dunia, langkah kami memilih untuk saling menemukan dan menua bersama di taman cinta ini."
    },
    events: [
      {
        type: "Akad",
        title: "Akad Nikah",
        day: "Minggu",
        dayNumber: "12",
        monthYear: "Desember 2027",
        time: "Pukul : 08.00 — 10.00 WIB",
        venue: "Grand Darmaga Pavilion",
        address: "The Grand Garden Seruni, Jl. Seruni Boulevard No. 12, Bandung"
      },
      {
        type: "Resepsi",
        title: "Resepsi Pernikahan",
        day: "Minggu",
        dayNumber: "12",
        monthYear: "Desember 2027",
        time: "Pukul : 11.00 — 14.00 WIB",
        venue: "The Botanical Lawn & Grand Ballroom",
        address: "The Grand Garden Seruni, Jl. Seruni Boulevard No. 12, Bandung"
      }
    ],
    dresscode: {
      title: "Panduan Busana (Dress Code)",
      description: "Nuansa warna busana taman romantis pastel:",
      palette: [
        { name: "Sage Green", hex: "#7b9f87" },
        { name: "Blush Pink", hex: "#e5a7b0" },
        { name: "Soft Cream", hex: "#fcf5e5" },
        { name: "Warm Almond", hex: "#c9b09a" }
      ]
    },
    venue: {
      name: "The Grand Garden Seruni",
      address: "Jl. Seruni Boulevard No. 12, Ciumbuleuit, Bandung, Jawa Barat 40142",
      mapsUrl: "https://maps.google.com/?q=The+Grand+Garden+Seruni+Bandung"
    },
    stories: [
      { year: "2021", title: "Pertemuan Pertama", desc: "Berawal dari obrolan hangat tentang mimpi-mimpi kecil di kedai kopi Bandung." },
      { year: "2024", title: "Tumbuh Bersama", desc: "Hari demi hari belajar saling mendengar, melengkapi, dan menguatkan." },
      { year: "2027", title: "Memilih Selamanya", desc: "Mengikat janji suci untuk melangkah bersama mengarungi waktu." }
    ],
    gallery: [
      { id: 1, src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80", title: "Mekar Bersama", caption: "Di antara teduhnya pepohonan taman." },
      { id: 2, src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80", title: "Kelopak Mawar", caption: "Doa dan harapan terbaik kami berdua." },
      { id: 3, src: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1200&q=80", title: "Senyuman Bahagia", caption: "Tawa tulus dalam setiap langkah." },
      { id: 4, src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=80", title: "Genggaman Kasih", caption: "Janji setia seumur hidup." }
    ],
    gifts: {
      accounts: [
        { bank: "BCA", number: "8320918231", holder: "Yeobo Alexander" },
        { bank: "MANDIRI", number: "1310019283741", holder: "Aein Kimberly" }
      ],
      address: {
        recipient: "Yeobo & Aein",
        phone: "+62 812-3456-7890",
        fullAddress: "The Grand Garden Seruni Residence Blok B-12, Ciumbuleuit, Bandung, Jawa Barat 40142"
      }
    },
    wishes: [
      { id: "w-01", name: "Keluarga Besar Pratama", attendance: "Hadir", message: "Selamat menempuh hidup baru untuk Yeobo dan Aein! Semoga senantiasa sakinah dan penuh kebahagiaan.", time: "1 hari yang lalu" },
      { id: "w-02", name: "Dewi & Dimas", attendance: "Hadir", message: "Konsep undangannya gemes banget! Selamat yaa lancar sampai hari H!", time: "Kemarin" }
    ]
  };
}

// Bootstrap
document.addEventListener('DOMContentLoaded', init);
