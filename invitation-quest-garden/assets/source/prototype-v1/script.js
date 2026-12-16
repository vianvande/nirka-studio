/**
 * INVITATION QUEST GARDEN — CORE SCRIPT
 * Nirka Studio — Romantic Garden Mini Game Edition
 * Blends Nirka Studio's Signature Elegance with 2D Canvas RPG Engine
 */

'use strict';

// Central State
const state = {
  data: null,
  selectedAvatar: 'm', // 'm' = Pria, 'f' = Wanita, 'h' = Wanita Berhijab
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
  initCanvasRPG();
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

  if (screenId === 'avatar-screen') {
    requestAnimationFrame(() => {
      drawMiniPreview('canvas-pick-m', 'm');
      drawMiniPreview('canvas-pick-f', 'f');
      drawMiniPreview('canvas-pick-h', 'h');
      drawMiniPreview('canvas-pick-f2', 'f');
    });
  }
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
 * 3. AVATAR SELECTION DIALOG (2-STEP: PRIA, WANITA -> BERHIJAB / TANPA HIJAB)
 */
function initAvatarSelection() {
  const tamuLabel = state.guestName ? state.guestName : 'Tamu Undangan';
  $('avatar-dialog-subtitle').textContent = `Selamat datang, ${tamuLabel}!`;

  // Draw previews on mini canvases
  setTimeout(() => {
    drawMiniPreview('canvas-pick-m', 'm');
    drawMiniPreview('canvas-pick-f', 'f');
    drawMiniPreview('canvas-pick-h', 'h');
    drawMiniPreview('canvas-pick-f2', 'f');
  }, 50);

  // Step 1 buttons
  const step1 = $('avatar-step-1');
  const step2 = $('avatar-step-2');
  const backBtn = $('avatar-back-step-btn');
  const title = $('avatar-dialog-title');

  step1.querySelectorAll('.avatar-pick-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.choice;
      if (choice === 'm') {
        selectAvatarAndEnter('m');
      } else {
        // Go to Step 2 for Wanita
        step1.style.display = 'none';
        step2.style.display = 'flex';
        backBtn.style.display = 'inline-block';
        title.textContent = 'Pilih tampilan wanita';
      }
    });
  });

  // Step 2 buttons
  step2.querySelectorAll('.avatar-pick-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.choice; // 'h' or 'f'
      selectAvatarAndEnter(choice);
    });
  });

  backBtn.addEventListener('click', () => {
    step2.style.display = 'none';
    step1.style.display = 'flex';
    backBtn.style.display = 'none';
    title.textContent = 'Pilih karakter Anda';
  });
}

function drawMiniPreview(canvasId, gender) {
  const cv = $(canvasId);
  if (!cv) return;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.save();
  ctx.translate(40, 96);
  ctx.scale(2.2, 2.2);
  drawCharacter(ctx, gender, 'down', 0, false, 0, 0);
  ctx.restore();
}

function selectAvatarAndEnter(gender) {
  state.selectedAvatar = gender;
  showScreen('world');
  respawnPlayerAtGate();
}

/**
 * 4. 2D CANVAS RPG ENGINE (ROSE-RING AESTHETICS + NIRKA FINESSE)
 */
let cv, ctx, bc, bctx, vc, vctx;
const W = 360;
const H = 640;
let VW = W;
let VH = H;
let OX = 0;
let OY = 0;
let S = 2; // Retina scale
let dirty = true;
let isMoving = false;
let movePath = [];
let animTimer = 0;
let inPond = false;
let fallAnim = 0;
let eatAnim = 0;
let eatDir = 'right';

const player = {
  x: 180,
  y: 590,
  w: 16,
  h: 12,
  dir: 'up',
  moving: false
};

// Hotspots on Canvas
const PLACES = [
  { id: 'pengantin', name: 'Pengantin', x: 8, y: 70, w: 92, h: 72 },
  { id: 'acara', name: 'Lokasi Acara', x: 120, y: 36, w: 120, h: 100 },
  { id: 'photobooth', name: 'Photo Booth Gate', x: 260, y: 70, w: 92, h: 72 },
  { id: 'rsvp', name: 'Meja Tamu (RSVP)', x: 20, y: 410, w: 96, h: 70 },
  { id: 'amplop', name: 'Kotak Amplop', x: 244, y: 410, w: 96, h: 70 }
];

// Target interaction zones for walking
PLACES.forEach((b) => {
  b.tx = b.x + b.w / 2;
  b.ty = b.y + b.h + 12;
});

// Obstacles for A* Pathfinding (Fountain, Chairs, Pergola, Food cart)
const OBSTACLES = [
  { x: 154, y: 300, w: 52, h: 52 }, // Fountain
  { x: 100, y: 30, w: 20, h: 112 },  // Left chair rows
  { x: 240, y: 30, w: 20, h: 112 },  // Right chair rows
  { x: 266, y: 246, w: 66, h: 56 },  // Food cart
  { x: 20, y: 572, w: 128, h: 14 },  // Left fence
  { x: 212, y: 572, w: 128, h: 14 }, // Right fence
  { x: 148, y: 552, w: 16, h: 36 },  // Left gate pillar
  { x: 196, y: 552, w: 16, h: 36 },  // Right gate pillar
  { x: 36, y: 176, w: 100, h: 72 },  // Pelaminan stage
  { x: 224, y: 176, w: 100, h: 72 }  // Pergola
];

const FOOD_ZONE = { x: 262, y: 248, w: 72, h: 54 };

function initCanvasRPG() {
  cv = $('rpgc');
  if (!cv) return;
  ctx = cv.getContext('2d');

  // Background buffer
  bc = document.createElement('canvas');
  bctx = bc.getContext('2d');

  // Vignette / Night buffer
  vc = document.createElement('canvas');
  vctx = vc.getContext('2d');

  // Resize listener
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  // Pre-render procedural garden
  buildGardenBackground();
  buildVignette();

  // User input on canvas (Tap-to-walk)
  $('garden-stage').addEventListener('pointerdown', handleStagePointer);

  // Keyboard navigation
  window.addEventListener('keydown', handleGameKeyDown);

  // Mobile virtual D-Pad
  document.querySelectorAll('#rpgpad button').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleDpadMove(btn.dataset.key);
    });
  });

  // Topbar Controls
  $('skip-to-list-btn').addEventListener('click', () => showScreen('fallback-screen'));
  $('night-toggle-btn').addEventListener('click', toggleNightMode);
  $('audio-toggle-btn').addEventListener('click', toggleAudio);
  $('menu-toggle-btn').addEventListener('click', openMenu);

  // Modal Close Handlers
  $('btn-close-window').addEventListener('click', () => $('window-modal').close());
  $('btn-close-menu').addEventListener('click', () => $('menu-modal').close());
  $('btn-close-lightbox').addEventListener('click', () => $('lightbox-modal').close());

  // Start main loop
  requestAnimationFrame(gameLoop);
}

function fitCanvas() {
  const container = $('map-container');
  if (!container || !cv) return;
  const cw = container.clientWidth;
  const ch = container.clientHeight;

  // Scale factor maintaining 360x640 aspect
  const scale = Math.min(cw / W, ch / H);
  VW = cw / scale;
  VH = ch / scale;
  OX = (VW - W) / 2;
  OY = (VH - H) / 2;

  cv.width = Math.round(W * S);
  cv.height = Math.round(H * S);

  buildVignette();
}

function respawnPlayerAtGate() {
  player.x = 180;
  player.y = 590;
  player.dir = 'up';
  player.moving = false;
  movePath = [];
}

/**
 * A* GRID PATHFINDING (Avoids Fountain, Fences, Chairs)
 */
function findPath(sx, sy, tx, ty) {
  const CS = 10;
  const GW = Math.ceil(W / CS);
  const GH = Math.ceil(H / CS);
  const startCol = Math.floor(sx / CS);
  const startRow = Math.floor(sy / CS);
  const endCol = Math.floor(tx / CS);
  const endRow = Math.floor(ty / CS);

  function isBlocked(col, row) {
    if (col < 1 || col >= GW - 1 || row < 2 || row >= GH - 1) return true;
    const x = col * CS;
    const y = row * CS;
    for (const ob of OBSTACLES) {
      if (x < ob.x + ob.w && x + CS > ob.x && y < ob.y + ob.h && y + CS > ob.y) {
        return true;
      }
    }
    return false;
  }

  // If destination is blocked, snap to closest clear cell
  let targetCol = endCol;
  let targetRow = endRow;
  if (isBlocked(targetCol, targetRow)) {
    let bestDist = Infinity;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const nc = endCol + c;
        const nr = endRow + r;
        if (!isBlocked(nc, nr)) {
          const d = Math.hypot(nc - endCol, nr - endRow);
          if (d < bestDist) {
            bestDist = d;
            targetCol = nc;
            targetRow = nr;
          }
        }
      }
    }
  }

  const openSet = [{ col: startCol, row: startRow, g: 0, f: 0, parent: null }];
  const closedSet = new Set();
  const cameFrom = new Map();

  const key = (c, r) => `${c},${r}`;

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift();

    if (current.col === targetCol && current.row === targetRow) {
      // Reconstruct path
      const path = [];
      let curr = current;
      while (curr) {
        path.push({ x: curr.col * CS + CS / 2, y: curr.row * CS + CS / 2 });
        curr = curr.parent;
      }
      path.reverse();
      path.push({ x: tx, y: ty });
      return path;
    }

    closedSet.add(key(current.col, current.row));

    const neighbors = [
      { col: current.col, row: current.row - 1 },
      { col: current.col, row: current.row + 1 },
      { col: current.col - 1, row: current.row },
      { col: current.col + 1, row: current.row },
      { col: current.col - 1, row: current.row - 1 },
      { col: current.col + 1, row: current.row - 1 },
      { col: current.col - 1, row: current.row + 1 },
      { col: current.col + 1, row: current.row + 1 }
    ];

    for (const nb of neighbors) {
      if (isBlocked(nb.col, nb.row)) continue;
      const k = key(nb.col, nb.row);
      if (closedSet.has(k)) continue;

      const diagonal = nb.col !== current.col && nb.row !== current.row;
      const g = current.g + (diagonal ? 1.414 : 1);
      const h = Math.hypot(nb.col - targetCol, nb.row - targetRow);
      const f = g + h;

      const existing = openSet.find((item) => item.col === nb.col && item.row === nb.row);
      if (!existing) {
        openSet.push({ col: nb.col, row: nb.row, g, f, parent: current });
      } else if (g < existing.g) {
        existing.g = g;
        existing.f = f;
        existing.parent = current;
      }
    }
  }

  // Fallback: direct line
  return [{ x: tx, y: ty }];
}

function handleStagePointer(e) {
  if (state.activeScreen !== 'world') return;
  const rect = $('garden-stage').getBoundingClientRect();
  const scaleX = W / rect.width;
  const scaleY = H / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  // Check if click was directly on a hotspot label/building
  for (const place of PLACES) {
    if (clickX >= place.x && clickX <= place.x + place.w && clickY >= place.y && clickY <= place.y + place.h + 24) {
      movePath = findPath(player.x, player.y, place.tx, place.ty);
      player.targetHotspot = place.id;
      return;
    }
  }

  // Regular walk to target
  movePath = findPath(player.x, player.y, clickX, clickY);
  player.targetHotspot = null;
}

function handleDpadMove(direction) {
  const step = 8;
  let tx = player.x;
  let ty = player.y;
  if (direction === 'up') ty -= step;
  if (direction === 'down') ty += step;
  if (direction === 'left') tx -= step;
  if (direction === 'right') tx += step;

  player.dir = direction;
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
 * MAIN 60FPS GAME LOOP
 */
function gameLoop() {
  updateGameLogic();
  renderGameCanvas();
  requestAnimationFrame(gameLoop);
}

function updateGameLogic() {
  animTimer++;

  // Handle splash/fall state
  if (fallAnim > 0) {
    fallAnim--;
    if (fallAnim === 0) {
      respawnPlayerAtGate();
      hideSpeechBubble();
    }
    return;
  }

  // Handle eating state
  if (eatAnim > 0) {
    eatAnim--;
    player.dir = eatDir;
    player.moving = false;
    if (eatAnim === 0) hideSpeechBubble();
    return;
  }

  // Walk along path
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
        // Check if arrived at a designated hotspot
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

      // Update facing
      if (Math.abs(dx) > Math.abs(dy)) {
        player.dir = dx > 0 ? 'right' : 'left';
      } else {
        player.dir = dy > 0 ? 'down' : 'up';
      }
    }
  } else {
    player.moving = false;
  }

  // Easter Egg 1: Check Food Stall (Eat "Nyam nyam...")
  if (player.x >= FOOD_ZONE.x && player.x <= FOOD_ZONE.x + FOOD_ZONE.w && player.y >= FOOD_ZONE.y && player.y <= FOOD_ZONE.y + FOOD_ZONE.h) {
    if (eatAnim === 0 && !player.moving) {
      eatAnim = 140;
      eatDir = 'right';
      showSpeechBubble('Nyam nyam… 🧁');
    }
  }

  // Easter Egg 2: Check Fountain Basin Dive ("Byuur! Kamu tercebur")
  const fdx = player.x - 180;
  const fdy = (player.y - 326) * 1.5;
  if (Math.hypot(fdx, fdy) < 22 && fallAnim === 0) {
    fallAnim = 80;
    playSplashSound();
    showSpeechBubble('Byuur! Kamu tercebur 💦');
  }
}

function checkNearHotspotTrigger() {
  for (const place of PLACES) {
    const dist = Math.hypot(player.x - place.tx, player.y - place.ty);
    if (dist < 26) {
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
 * RENDERING: BACKGROUND & CANVASES
 */
function buildGardenBackground() {
  bc.width = W * S;
  bc.height = H * S;
  const k = bctx;
  k.scale(S, S);

  // Base Lawn
  const lawnGrad = k.createLinearGradient(0, 0, 0, H);
  lawnGrad.addColorStop(0, '#a5d4a2');
  lawnGrad.addColorStop(0.5, '#95c692');
  lawnGrad.addColorStop(1, '#81b47e');
  k.fillStyle = lawnGrad;
  k.fillRect(0, 0, W, H);

  // Grass dots
  k.fillStyle = 'rgba(74, 130, 78, 0.25)';
  for (let i = 0; i < 90; i++) {
    const gx = (i * 37) % W;
    const gy = (i * 53) % H;
    k.beginPath();
    k.arc(gx, gy, 1.8, 0, Math.PI * 2);
    k.fill();
  }

  // Pathways
  k.strokeStyle = '#f5e8d0';
  k.lineWidth = 42;
  k.lineCap = 'round';
  k.beginPath();
  // Central path
  k.moveTo(180, 140);
  k.lineTo(180, 580);
  // Left branch to pelaminan & meja tamu
  k.moveTo(180, 200);
  k.lineTo(60, 200);
  k.moveTo(180, 480);
  k.lineTo(70, 480);
  // Right branch to photobooth & amplop
  k.moveTo(180, 200);
  k.lineTo(300, 200);
  k.moveTo(180, 480);
  k.lineTo(290, 480);
  k.stroke();

  // Fountain circle path
  k.beginPath();
  k.arc(180, 326, 75, 0, Math.PI * 2);
  k.stroke();

  // Cobblestone border lines
  k.strokeStyle = '#d8c5a2';
  k.lineWidth = 1.2;
  for (let i = 0; i < 30; i++) {
    k.beginPath();
    k.ellipse(180 + (i % 2 ? 6 : -6), 160 + i * 14, 6, 3, 0, 0, Math.PI * 2);
    k.stroke();
  }

  // Draw Background Elements
  drawTrees(k);
  drawFlowerBeds(k);
  drawLamps(k);
  drawFoodStall(k);
  drawEntranceGate(k);

  // Draw Buildings / Hotspot Decor
  PLACES.forEach((place) => drawPlaceStructure(k, place));
}

function buildVignette() {
  vc.width = W * S;
  vc.height = H * S;
  const c = vctx;
  c.scale(S, S);

  if (state.isNight) {
    // Night Mode deep twilight lighting
    c.fillStyle = 'rgba(15, 26, 38, 0.65)';
    c.fillRect(0, 0, W, H);

    // Warm radial glow around lamps & gazebo
    const lampGlow = [
      { x: 180, y: 140, r: 120 },
      { x: 134, y: 290, r: 60 },
      { x: 226, y: 290, r: 60 },
      { x: 134, y: 390, r: 60 },
      { x: 226, y: 390, r: 60 },
      { x: 180, y: 550, r: 70 }
    ];

    c.globalCompositeOperation = 'destination-out';
    lampGlow.forEach((lg) => {
      const g = c.createRadialGradient(lg.x, lg.y, 0, lg.x, lg.y, lg.r);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(lg.x, lg.y, lg.r, 0, Math.PI * 2);
      c.fill();
    });
    c.globalCompositeOperation = 'source-over';
  } else {
    // Soft subtle vignette for daylight
    const vig = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.65);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(20, 40, 28, 0.16)');
    c.fillStyle = vig;
    c.fillRect(0, 0, W, H);
  }
}

function renderGameCanvas() {
  if (!ctx || !bc) return;
  ctx.save();
  ctx.scale(S, S);

  // 1. Draw Pre-rendered Background
  ctx.drawImage(bc, 0, 0, W, H);

  // 2. Animated Fountain Water & Ripples
  drawAnimatedFountain(ctx);

  // 3. Draw Player Character
  drawCharacter(ctx, state.selectedAvatar, player.dir, animTimer, player.moving);

  // 4. Draw Floating Labels
  drawHotspotPills(ctx);

  // 5. Draw Lighting / Vignette
  ctx.drawImage(vc, 0, 0, W, H);

  ctx.restore();
}

/**
 * PROCEDURAL DRAWING UTILITIES
 */
function drawCharacter(c, gender, dir, t, moving, customX, customY) {
  const x = customX !== undefined ? customX : player.x;
  const y = customY !== undefined ? customY : player.y;
  const legSwing = moving ? Math.sin(t * 0.4) : 0;
  const bob = moving ? -Math.abs(legSwing) * 1.4 : Math.sin(t * 0.06) * 0.6;
  const isUp = dir === 'up';
  const facingX = dir === 'left' ? -2 : dir === 'right' ? 2 : 0;
  const skin = '#f8d2b8';

  c.save();
  c.translate(x, y + bob);

  // Ground Shadow
  c.fillStyle = 'rgba(20, 42, 28, 0.35)';
  c.beginPath();
  c.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2);
  c.fill();

  if (gender === 'm') {
    // --- TAMU PRIA ---
    // Legs & Pants
    c.fillStyle = '#1f2a3e';
    c.fillRect(-5, -12 + legSwing * 2, 4.5, 12);
    c.fillRect(0.5, -12 - legSwing * 2, 4.5, 12);

    // Shoes
    c.fillStyle = '#111';
    c.beginPath();
    c.ellipse(-2.5, 0 + legSwing * 2, 3, 1.8, 0, 0, Math.PI * 2);
    c.ellipse(2.5, 0 - legSwing * 2, 3, 1.8, 0, 0, Math.PI * 2);
    c.fill();

    // Suit Jacket
    c.fillStyle = '#2c3e5d';
    c.beginPath();
    c.roundRect(-8, -26, 16, 16, 4);
    c.fill();

    // White Shirt & Red Tie (if facing forward/sides)
    if (!isUp) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(-3, -26);
      c.lineTo(3, -26);
      c.lineTo(0, -16);
      c.fill();

      // Red Tie
      c.fillStyle = '#a83244';
      c.beginPath();
      c.moveTo(-1.5, -24);
      c.lineTo(1.5, -24);
      c.lineTo(0, -17);
      c.fill();
    }

    // Head
    c.fillStyle = skin;
    c.beginPath();
    c.arc(0, -32, 6.8, 0, Math.PI * 2);
    c.fill();

    // Dark Hair
    c.fillStyle = '#2b2126';
    c.beginPath();
    c.arc(0, -33, 7.2, Math.PI, Math.PI * 2);
    c.lineTo(5.5, -31);
    c.quadraticCurveTo(0, -35, -5.5, -31);
    c.fill();

    if (isUp) {
      c.beginPath();
      c.arc(0, -32, 7.2, 0, Math.PI * 2);
      c.fill();
    } else {
      // Eyes & Blush
      c.fillStyle = '#111';
      c.beginPath();
      c.arc(-2.4 + facingX, -31.5, 1.1, 0, Math.PI * 2);
      c.arc(2.4 + facingX, -31.5, 1.1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = 'rgba(240, 110, 130, 0.55)';
      c.beginPath();
      c.arc(-4 + facingX, -29, 1.4, 0, Math.PI * 2);
      c.arc(4 + facingX, -29, 1.4, 0, Math.PI * 2);
      c.fill();
    }
  } else if (gender === 'h') {
    // --- TAMU WANITA BERHIJAB ---
    // Hijab & Gown (Pastel Rose / Champagne)
    c.fillStyle = '#fce4ec';
    c.beginPath();
    c.moveTo(-6, -26);
    c.lineTo(6, -26);
    c.lineTo(11 + legSwing, 0);
    c.lineTo(-11 + legSwing, 0);
    c.closePath();
    c.fill();

    // Gold waist belt
    c.fillStyle = '#d4af37';
    c.fillRect(-6, -20, 12, 2.2);

    // Hijab Veil draped around head & shoulders
    c.fillStyle = '#f8bbd0';
    c.beginPath();
    c.ellipse(0, -31, 8.8, 9.8, 0, 0, Math.PI * 2);
    c.fill();

    if (!isUp) {
      // Face Opening
      c.fillStyle = skin;
      c.beginPath();
      c.ellipse(0, -31, 5.2, 6.2, 0, 0, Math.PI * 2);
      c.fill();

      // Eyes & Blush
      c.fillStyle = '#111';
      c.beginPath();
      c.arc(-2 + facingX, -31, 1, 0, Math.PI * 2);
      c.arc(2 + facingX, -31, 1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = 'rgba(235, 90, 120, 0.6)';
      c.beginPath();
      c.arc(-3.6 + facingX, -28.5, 1.3, 0, Math.PI * 2);
      c.arc(3.6 + facingX, -28.5, 1.3, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    // --- TAMU WANITA (TANPA HIJAB) ---
    // Pastel Dress
    c.fillStyle = '#f8bbd0';
    c.beginPath();
    c.moveTo(-5, -26);
    c.lineTo(5, -26);
    c.lineTo(10 + legSwing, 0);
    c.lineTo(-10 + legSwing, 0);
    c.closePath();
    c.fill();

    // Hair Back
    c.fillStyle = '#4e3325';
    c.beginPath();
    c.arc(0, -32, 8, 0, Math.PI * 2);
    c.fill();

    // Head
    c.fillStyle = skin;
    c.beginPath();
    c.arc(0, -31, 6.5, 0, Math.PI * 2);
    c.fill();

    if (!isUp) {
      // Bangs
      c.fillStyle = '#4e3325';
      c.beginPath();
      c.arc(0, -33, 7, Math.PI, Math.PI * 2);
      c.lineTo(4, -31);
      c.lineTo(-4, -31);
      c.fill();

      // Flower Hairpin
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(5.5, -36, 2, 0, Math.PI * 2);
      c.fill();

      // Eyes & Blush
      c.fillStyle = '#111';
      c.beginPath();
      c.arc(-2.2 + facingX, -30.5, 1.1, 0, Math.PI * 2);
      c.arc(2.2 + facingX, -30.5, 1.1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = 'rgba(235, 90, 120, 0.6)';
      c.beginPath();
      c.arc(-3.8 + facingX, -28.2, 1.3, 0, Math.PI * 2);
      c.arc(3.8 + facingX, -28.2, 1.3, 0, Math.PI * 2);
      c.fill();
    }
  }

  c.restore();
}

function drawAnimatedFountain(c) {
  const fx = 180;
  const fy = 326;

  // Rippling water waves
  const wave1 = (animTimer * 0.04) % 1;
  const wave2 = (animTimer * 0.04 + 0.5) % 1;

  c.strokeStyle = 'rgba(255, 255, 255, ' + (1 - wave1) * 0.6 + ')';
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(fx, fy, 10 + wave1 * 22, 6 + wave1 * 12, 0, 0, Math.PI * 2);
  c.stroke();

  c.strokeStyle = 'rgba(255, 255, 255, ' + (1 - wave2) * 0.6 + ')';
  c.beginPath();
  c.ellipse(fx, fy, 10 + wave2 * 22, 6 + wave2 * 12, 0, 0, Math.PI * 2);
  c.stroke();

  // Water Jet Sprays
  c.fillStyle = 'rgba(255, 255, 255, 0.85)';
  c.beginPath();
  c.arc(fx, fy - 18, 3.5, 0, Math.PI * 2);
  c.arc(fx - 4, fy - 14, 2, 0, Math.PI * 2);
  c.arc(fx + 4, fy - 14, 2, 0, Math.PI * 2);
  c.fill();
}

function drawHotspotPills(c) {
  c.font = '700 12px "Plus Jakarta Sans", sans-serif';
  c.textAlign = 'center';

  PLACES.forEach((b) => {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h + 10;
    const isVisited = state.visitedHotspots[b.id];
    const text = (isVisited ? '✓ ' : '') + b.name;
    const tw = c.measureText(text).width + 16;

    // Soft Shadow
    c.shadowColor = 'rgba(0, 0, 0, 0.2)';
    c.shadowBlur = 5;
    c.fillStyle = isVisited ? '#ffffff' : 'rgba(255, 252, 245, 0.96)';
    c.beginPath();
    c.roundRect(cx - tw / 2, cy - 9, tw, 18, 9);
    c.fill();
    c.shadowBlur = 0;

    // Gold/Rose Border
    c.strokeStyle = isVisited ? '#4caf50' : '#d8b884';
    c.lineWidth = 1.5;
    c.stroke();

    // Text
    c.fillStyle = isVisited ? '#2e7d32' : '#24382c';
    c.fillText(text, cx, cy + 4);
  });
}

function drawTrees(k) {
  function tree(x, y, isPink) {
    // Shadow
    k.fillStyle = 'rgba(15, 35, 20, 0.3)';
    k.beginPath();
    k.ellipse(x, y + 10, 16, 5, 0, 0, Math.PI * 2);
    k.fill();
    // Trunk
    k.fillStyle = '#6e472a';
    k.fillRect(x - 2.5, y - 2, 5, 12);
    // Foliage
    k.fillStyle = isPink ? '#f48fb1' : '#3d8848';
    k.beginPath();
    k.arc(x - 6, y - 5, 8, 0, Math.PI * 2);
    k.arc(x + 6, y - 5, 8, 0, Math.PI * 2);
    k.arc(x, y - 9, 10, 0, Math.PI * 2);
    k.fill();
    // Highlights
    k.fillStyle = isPink ? '#f8bbd0' : '#62b56e';
    k.beginPath();
    k.arc(x - 2, y - 12, 5, 0, Math.PI * 2);
    k.fill();
  }

  // Border trees
  for (let i = 0; i < 11; i++) {
    tree(18 + i * 32, 24, i % 3 === 1);
    if (i < 3 || i > 7) tree(18 + i * 32, H - 20, i % 3 === 0);
  }
  for (let i = 0; i < 14; i++) {
    tree(14, 76 + i * 38, i % 2 === 0);
    tree(W - 14, 76 + i * 38, i % 3 === 0);
  }
}

function drawFlowerBeds(k) {
  function bed(x, y) {
    k.fillStyle = '#559c5e';
    k.beginPath();
    k.ellipse(x, y, 22, 8, 0, 0, Math.PI * 2);
    k.fill();
    const cols = ['#f48fb1', '#ffffff', '#ffd54f'];
    for (let i = 0; i < 6; i++) {
      k.fillStyle = cols[i % 3];
      k.beginPath();
      k.arc(x - 14 + i * 5.6, y - 2 + (i % 2) * 3, 2.5, 0, Math.PI * 2);
      k.fill();
    }
  }

  bed(48, 540);
  bed(312, 540);
  bed(96, 602);
  bed(264, 602);
  bed(34, 262);
  bed(326, 262);
}

function drawLamps(k) {
  function lamp(x, y) {
    k.fillStyle = '#4b3a44';
    k.fillRect(x - 1, y - 24, 2.2, 26);
    k.fillStyle = '#c8923a';
    k.fillRect(x - 3.5, y - 28, 7, 5);
    k.fillStyle = '#ffe08a';
    k.beginPath();
    k.arc(x, y - 26, 2.8, 0, Math.PI * 2);
    k.fill();
  }
  lamp(134, 290);
  lamp(226, 290);
  lamp(134, 390);
  lamp(226, 390);
}

function drawFoodStall(k) {
  const x = 266;
  const y = 246;
  const w = 66;
  const h = 54;
  k.fillStyle = '#b68958';
  k.fillRect(x + 8, y + 14, w - 16, h - 16);
  // Striped awning
  for (let i = 0; i < 5; i++) {
    k.fillStyle = i % 2 ? '#f08a3c' : '#ffffff';
    k.fillRect(x + i * 13, y, 13, 14);
  }
  k.fillStyle = '#ffffff';
  k.fillRect(x + 12, y + 26, 10, 10);
  k.fillStyle = '#f48fb1';
  k.beginPath();
  k.arc(x + 36, y + 30, 4, 0, Math.PI * 2);
  k.fill();
}

function drawEntranceGate(k) {
  // Gate pillars
  k.fillStyle = '#e8dcc4';
  k.fillRect(148, 552, 16, 38);
  k.fillRect(196, 552, 16, 38);
  // Floral Arch
  k.strokeStyle = '#ffffff';
  k.lineWidth = 5;
  k.beginPath();
  k.arc(180, 556, 24, Math.PI, 0);
  k.stroke();
  // Flowers on arch
  for (let i = 0; i < 7; i++) {
    k.fillStyle = i % 2 ? '#f48fb1' : '#ffffff';
    const a = Math.PI + (i * Math.PI) / 6;
    k.beginPath();
    k.arc(180 + Math.cos(a) * 24, 556 + Math.sin(a) * 24, 3.5, 0, Math.PI * 2);
    k.fill();
  }
}

function drawPlaceStructure(k, b) {
  const x = b.x;
  const y = b.y;
  const w = b.w;
  const h = b.h;
  const cx = x + w / 2;

  if (b.id === 'pengantin') {
    // Stage Deck
    k.fillStyle = '#e5d7c4';
    k.beginPath();
    k.roundRect(x, y + 16, w, h - 16, 6);
    k.fill();
    // Canopy drape
    k.fillStyle = '#ffffff';
    k.beginPath();
    k.moveTo(x - 4, y + 26);
    k.lineTo(cx, y);
    k.lineTo(x + w + 4, y + 26);
    k.fill();
    // Monogram & Chairs
    k.fillStyle = '#d4af37';
    k.beginPath();
    k.arc(cx, y + 24, 8, 0, Math.PI * 2);
    k.fill();
    k.fillStyle = '#ffffff';
    k.fillRect(cx - 18, y + 38, 12, 14);
    k.fillRect(cx + 6, y + 38, 12, 14);
  } else if (b.id === 'acara') {
    // Aisle & Wedding Chairs
    k.fillStyle = '#ffffff';
    k.fillRect(cx - 10, y + 10, 20, h - 10);
    // Chairs
    k.fillStyle = '#ffffff';
    k.strokeStyle = '#c8923a';
    k.lineWidth = 1;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        // Left chairs
        k.fillRect(x + 10 + c * 11, y + 20 + r * 14, 8, 10);
        // Right chairs
        k.fillRect(x + w - 40 + c * 11, y + 20 + r * 14, 8, 10);
      }
    }
  } else if (b.id === 'photobooth') {
    // Pergola
    k.strokeStyle = '#6b4a2f';
    k.lineWidth = 6;
    k.beginPath();
    k.moveTo(x + 6, y + h);
    k.lineTo(x + 6, y + 8);
    k.lineTo(x + w - 6, y + 8);
    k.lineTo(x + w - 6, y + h);
    k.stroke();
    // Polaroids
    k.fillStyle = '#ffffff';
    k.fillRect(x + 20, y + 16, 12, 14);
    k.fillRect(x + 44, y + 16, 12, 14);
  } else if (b.id === 'rsvp') {
    // Tablecloth
    k.fillStyle = '#ffffff';
    k.fillRect(x + 10, y + 24, w - 20, h - 24);
    // Guestbook
    k.fillStyle = '#f8bbd0';
    k.fillRect(cx - 12, y + 32, 24, 10);
  } else if (b.id === 'amplop') {
    // Heart hedge
    k.fillStyle = '#559c5e';
    k.beginPath();
    k.arc(cx - 8, y + 14, 12, 0, Math.PI * 2);
    k.arc(cx + 8, y + 14, 12, 0, Math.PI * 2);
    k.fill();
    // Gift box with gold bow
    k.fillStyle = '#ffffff';
    k.fillRect(cx - 10, y + 28, 20, 16);
    k.fillStyle = '#d4af37';
    k.fillRect(cx - 2, y + 28, 4, 16);
  }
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
  $('visited-counter').textContent = `${count}/5`;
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
  const { couple, stories } = state.data;
  return `
    <h2 class="event-window-heading">Bride &amp; Groom</h2>

    <div class="pengantin-grid">
      <div class="couple-avatars-row">
        <canvas id="groom-avatar-cv" width="60" height="85"></canvas>
        <span style="font-family: var(--font-serif); font-size: 1.8rem; color: var(--rose-500); font-style: italic;">&amp;</span>
        <canvas id="bride-avatar-cv" width="60" height="85"></canvas>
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

      <div style="margin-top: 10px;">
        <h4 style="font-family: var(--font-serif); font-size: 1.3rem; color: #1e3a29; margin-bottom: 6px;">Kisah Cinta Kami</h4>
        <div class="love-timeline">
          ${stories.map((st) => `
            <div>
              <span class="love-step-year">${st.year}</span>
              <p class="love-step-title">${st.title}</p>
              <p class="love-step-desc">${st.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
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

  // Mount 5 sections in linear cards
  $('fb-mount-pengantin').innerHTML = renderPengantinContent();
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
  buildVignette();
}

function applyNightMode(isNight) {
  document.body.classList.toggle('night-mode', isNight);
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

function playSplashSound() {
  if (state.isMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const actx = new AudioCtx();
    const t = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.3);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.3, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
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
      if (['pengantin', 'acara', 'photobooth', 'rsvp', 'amplop'].includes(jump)) {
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
