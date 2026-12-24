// PEW PEW — Mobile-First John Wick Action Shooter featuring INDAUN!

import { sound } from './audio.js';
import { TAGALOG_LINES, pick, getComboRank } from './lines.js';
import { WEAPONS, WEAPON_ORDER } from './weapons.js';
import { STAGES } from './stages.js';
import { renderGame, ENEMY_COLORS } from './renderer.js';
import { makeScoreCard, GAME_URL } from './sharecard.js';
import { countPlay } from './counter.js';
import { komiks, FINISHER, WORDS } from './komiks.js';
import { drawCover } from './cover.js';
import { moments, showPage, stopPage } from './komikspage.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// DOM Refs
const el = {
  hud: document.getElementById('hud'),
  fxOverlay: document.getElementById('fx-overlay'),
  screenTitle: document.getElementById('screen-title'),
  screenPause: document.getElementById('screen-pause'),
  screenEnd: document.getElementById('screen-end'),
  centerBanner: document.getElementById('center-banner'),
  centerSub: document.getElementById('center-banner-sub'),
  centerMain: document.getElementById('center-banner-main'),
  centerQuote: document.getElementById('center-banner-quote'),
  portraitFrame: document.getElementById('hud-portrait-frame'),
  portraitBadge: document.getElementById('portrait-badge'),
  stagePill: document.getElementById('hud-stage-pill'),
  hpFill: document.getElementById('hp-fill'),
  hpText: document.getElementById('hp-text'),
  focusFill: document.getElementById('focus-fill'),
  focusText: document.getElementById('focus-text'),
  scoreVal: document.getElementById('score-val'),
  waveTitle: document.getElementById('wave-title'),
  waveVal: document.getElementById('wave-val'),
  hazardPill: document.getElementById('hazard-pill'),
  bossBar: document.getElementById('boss-bar'),
  bossName: document.getElementById('boss-name'),
  bossHpPct: document.getElementById('boss-hp-pct'),
  bossFill: document.getElementById('boss-fill'),
  comboBox: document.getElementById('combo-box'),
  comboMult: document.getElementById('combo-mult'),
  comboRank: document.getElementById('combo-rank'),
  comboTimerFill: document.getElementById('combo-timer-fill'),
  commsBanner: document.getElementById('comms-banner'),
  commsSpeaker: document.getElementById('comms-speaker'),
  commsLine: document.getElementById('comms-line'),
  reloadWrap: document.getElementById('reload-bar-wrap'),
  reloadCursor: document.getElementById('reload-cursor'),
  weaponName: document.getElementById('weapon-name'),
  ammoMag: document.getElementById('ammo-mag'),
  ammoRes: document.getElementById('ammo-res'),
  ammoPips: document.getElementById('ammo-pips'),
  weaponSlots: document.getElementById('weapon-slots'),
  titleHighscore: document.getElementById('title-highscore'),
  coverBest: document.getElementById('cover-best'),
  screenHow: document.getElementById('screen-how'),
  playLabel: document.getElementById('play-label'),
  touchLayer: document.getElementById('touch-layer'),
  desktopHint: document.getElementById('desktop-hint-bar'),
  moveZone: document.getElementById('move-zone'),
  aimZone: document.getElementById('aim-zone'),
  moveHint: document.getElementById('move-hint'),
  aimHint: document.getElementById('aim-hint'),
  moveBase: document.getElementById('move-stick-base'),
  moveNub: document.getElementById('move-stick-nub'),
  aimBase: document.getElementById('aim-stick-base'),
  aimNub: document.getElementById('aim-stick-nub'),
  tbtnFocus: document.getElementById('tbtn-focus'),
  tbtnFocusLabel: document.querySelector('#tbtn-focus .tbtn-label'),
  tbtnDodge: document.getElementById('tbtn-dodge'),
  tbtnTakedown: document.getElementById('tbtn-takedown'),
  tbtnTakedownLabel: document.getElementById('tbtn-takedown-label'),
  tbtnReload: document.getElementById('tbtn-reload'),
  tbtnThrow: document.getElementById('tbtn-throw'),
  tbtnPutok: document.getElementById('tbtn-putok'),
  btnTouchToggle: document.getElementById('btn-touch-toggle'),
  btnMusic: document.getElementById('btn-music'),
  btnSfx: document.getElementById('btn-sfx'),
  btnPause: document.getElementById('btn-pause'),
  endCard: document.querySelector('.end-card'),
  endPage: document.getElementById('end-page'),
  endImg: document.getElementById('end-img'),
  endVideo: document.getElementById('end-video'),
  endStamp: document.getElementById('end-stamp'),
  endEyebrow: document.getElementById('end-eyebrow'),
  endTitle: document.getElementById('end-title'),
  endQuote: document.getElementById('end-quote'),
  statScore: document.getElementById('stat-score'),
  statKills: document.getElementById('stat-kills'),
  statCombo: document.getElementById('stat-combo'),
  statTakedowns: document.getElementById('stat-takedowns'),
  statCrits: document.getElementById('stat-crits'),
  statRank: document.getElementById('stat-rank'),
  btnContinue: document.getElementById('btn-continue'),
  continueLabel: document.getElementById('continue-label'),
  btnStagePause: document.getElementById('btn-stage-pause'),
  btnFresh: document.getElementById('btn-fresh'),
  retryLabel: document.getElementById('retry-label'),
  screenShare: document.getElementById('screen-share'),
  shareImg: document.getElementById('share-img'),
  shareSave: document.getElementById('btn-share-save'),
  shareLinkLabel: document.getElementById('share-link-label')
};

// Gun-Fu pacing (seconds between takedowns)
const TAKEDOWN_COOLDOWN = 0.8;
const TAKEDOWN_COOLDOWN_BOSS = 1.6;

// Gun throwing
const THROW_COOLDOWN = 2.4;

// Score needed for S+, S, A, B. A full story clear lands around 105k-140k.
const RANK_SCORES = { story: [130000, 100000, 60000, 25000], endless: [300000, 180000, 90000, 35000] };

const CHECKPOINT_KEY = 'pew_pew_checkpoint_v1';
const STORAGE_KEY = 'pew_pew_indaun_highscore_v1';
let highScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
showBest();

function showBest() {
  el.titleHighscore.textContent = highScore.toLocaleString();
  el.coverBest.classList.toggle('hidden', !highScore);
}

function saveHighScore() {
  if (state.score <= highScore) return;
  highScore = state.score;
  localStorage.setItem(STORAGE_KEY, String(highScore));
  showBest();
}

// Detect mobile / touch-first device (still toggleable on desktop!)
const isTouchPrimary = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 920;

const state = {
  screen: 'title', // title | playing | paused | end
  mode: 'story',   // story | endless
  touchEnabled: isTouchPrimary,
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  time: 0,
  hitstop: 0,
  lastRattle: -9,
  quiet: false,
  striking: false,
  bulletTime: false,
  bulletTimeToggle: false,
  focusSpent: false, // Pokus ran dry while Shift/RMB is held; must be released before it can restart
  stageIndex: 0,
  waveIndex: 0,
  endlessWave: 1,
  stage: null,
  waveClearDelay: 0,
  score: 0,
  kills: 0,
  takedowns: 0,
  crits: 0,
  combo: 0,
  maxCombo: 1,
  comboTimer: 0,
  commsTimer: 0,
  bannerTimer: 0,
  takedownTarget: null,
  nearbyPickup: null,
  checkpoint: null, // story progress at the start of the current stage
  hazard: { phase: 'idle', timer: 0, dir: 1, dark: 0, wind: 0 }, // brownout / wind
  victory: false,
  camera: { x: 750, y: 550, zoom: 1, shake: 0, shakeX: 0, shakeY: 0 },
  keys: {},
  mouse: { x: 0, y: 0, down: false, rmb: false, active: false },
  touch: {
    moveId: null, moveStartX: 0, moveStartY: 0, moveX: 0, moveY: 0,
    aimId: null, aimStartX: 0, aimStartY: 0, aimX: 0, aimY: 0, firing: false, putokId: null, putokHeld: false, tapTime: 0
  },
  player: null,
  enemies: [],
  npcs: [],
  snatcherTimer: 8,
  bullets: [],
  pickups: [],
  decals: [],
  particles: [],
  floatTexts: [],
  bubbles: [],
  thrownGuns: []
};

function createPlayer(x, y) {
  const inventory = {};
  for (const id of WEAPON_ORDER) {
    const w = WEAPONS[id];
    inventory[id] = {
      owned: id === 'pistol',
      mag: w.magSize,
      reserve: w.infiniteReserve ? Infinity : (w.startReserve || 0)
    };
  }
  return {
    x, y,
    vx: 0, vy: 0,
    radius: 20,
    angle: 0,
    hp: 100,
    maxHp: 100,
    focus: 100,
    maxFocus: 100,
    speed: 315,
    weaponId: 'pistol',
    inventory,
    fireCooldown: 0,
    recoil: 0,
    muzzleFlash: 0,
    reloading: false,
    reloadProgress: 0,
    reloadAttempted: false,
    perfectCritReady: false,
    dodgeTimer: 0,
    dodgeCooldown: 0,
    takedownCooldown: 0,
    throwCooldown: 0,
    finisherCooldown: 0,
    dodgeDirX: 1,
    dodgeDirY: 0,
    invulnTimer: 0,
    hurtFlash: 0,
    stepPhase: 0,
    ghosts: [],
    lastShotSide: 1
  };
}

function cloneStage(stageDef) {
  return {
    ...stageDef,
    obstacles: stageDef.obstacles.map(o => ({ ...o, maxHp: o.hp || 999, broken: false }))
  };
}

// ==================== RESIZE & iOS SAFARI ANTI-ZOOM LOCK ====================
function handleResize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.dpr = dpr;
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * dpr);
  canvas.height = Math.floor(state.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  komiks.resize(state.width, state.height, dpr);

  // Mobile-first tactical zoom: wide, clear arena view on portrait & landscape phones!
  const minDim = Math.min(state.width, state.height);
  if (minDim < 500) state.camera.zoom = 0.56;
  else if (minDim < 740) state.camera.zoom = 0.68;
  else state.camera.zoom = 0.92;
}
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(() => { window.scrollTo(0, 0); handleResize(); }, 120));
handleResize();

// HARD-BLOCK iOS Safari pinch-zoom, double-tap-zoom, and long-press loupe!
// On iOS Safari, ONLY calling preventDefault() inside touchstart / touchmove / gesture* stops zooming!
['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => {
  document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
});
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchstart', (e) => {
  if (e.touches.length > 1) {
    e.preventDefault();
    return;
  }
  if (state.screen === 'playing') {
    e.preventDefault();
  }
}, { passive: false });
document.addEventListener('touchmove', (e) => {
  if (state.screen === 'playing' || e.touches.length > 1) {
    e.preventDefault();
  }
}, { passive: false });
document.addEventListener('touchend', (e) => {
  if (state.screen === 'playing') {
    e.preventDefault();
  }
}, { passive: false });

function syncTouchModeUI() {
  el.touchLayer.classList.toggle('hidden-touch', !state.touchEnabled);
  el.desktopHint.classList.toggle('hidden-desktop', state.touchEnabled);
  el.btnTouchToggle.classList.toggle('muted', !state.touchEnabled);
}
syncTouchModeUI();

// ==================== GAME FLOW ====================
// ---------- Stage checkpoints (story mode) ----------
function saveCheckpoint(index) {
  const p = state.player;
  const inv = {};
  for (const id of WEAPON_ORDER) {
    const it = p.inventory[id];
    inv[id] = { owned: it.owned, mag: it.mag, reserve: WEAPONS[id].infiniteReserve ? null : it.reserve };
  }
  state.checkpoint = {
    stageIndex: index, weaponId: p.weaponId, inv,
    score: state.score, kills: state.kills, takedowns: state.takedowns, crits: state.crits, maxCombo: state.maxCombo
  };
  // Only later stages are worth keeping between visits
  if (index > 0) {
    try { localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(state.checkpoint)); } catch { /* storage full or blocked */ }
  }
}

function loadSavedCheckpoint() {
  try {
    const cp = JSON.parse(localStorage.getItem(CHECKPOINT_KEY));
    if (cp && STAGES[cp.stageIndex] && WEAPONS[cp.weaponId] && WEAPON_ORDER.every(id => cp.inv[id])) return cp;
  } catch { /* nothing usable saved */ }
  return null;
}

function clearSavedCheckpoint() {
  try { localStorage.removeItem(CHECKPOINT_KEY); } catch { /* ignore */ }
}

function refreshContinueButton() {
  const cp = loadSavedCheckpoint();
  el.btnContinue.classList.toggle('hidden', !cp);
  el.playLabel.textContent = cp ? 'MULA SA SIMULA' : 'TARA, PUTUKAN NA!';
  if (cp) el.continueLabel.textContent = `STAGE ${cp.stageIndex + 1} · ${STAGES[cp.stageIndex].name} · ${Number(cp.score).toLocaleString()} PTS`;
}

function createPlayerFromCheckpoint(x, y, cp) {
  const p = createPlayer(x, y);
  for (const id of WEAPON_ORDER) {
    const w = WEAPONS[id], from = cp.inv[id], to = p.inventory[id];
    to.owned = !!from.owned;
    to.mag = w.magSize;
    // Never restart a stage bone-dry
    if (!w.infiniteReserve) to.reserve = Math.max(Number(from.reserve) || 0, Math.ceil(w.startReserve / 2));
  }
  p.weaponId = cp.inv[cp.weaponId].owned ? cp.weaponId : 'pistol';
  return p;
}

function startGame(mode = 'story', cp = null) {
  if (!cp || cp.stageIndex === 0) countPlay(); // a new run; retrying a later stage is not
  saveHighScore(); // Restarting from pause must not lose the run's score
  resetAllInputs();
  window.scrollTo(0, 0);
  handleResize();
  sound.init();
  sound.startMusic();
  sound.komiks('music');
  moments.reset();
  stopPage();
  state.mode = mode;
  state.screen = 'playing';
  state.victory = false;
  state.score = cp ? cp.score : 0;
  state.kills = cp ? cp.kills : 0;
  state.takedowns = cp ? cp.takedowns : 0;
  state.crits = cp ? cp.crits : 0;
  state.combo = 0;
  state.maxCombo = cp ? cp.maxCombo : 1;
  state.comboTimer = 0;
  state.stageIndex = cp ? cp.stageIndex : 0;
  state.waveIndex = 0;
  state.endlessWave = 1;
  state.bulletTime = false;
  state.bulletTimeToggle = false;
  state.focusSpent = false;
  state.hitstop = 0;
  state.touch.firing = false;
  state.touch.putokHeld = false;
  state.mouse.down = false;

  el.screenTitle.classList.add('hidden');
  el.screenPause.classList.add('hidden');
  el.screenEnd.classList.add('hidden');
  el.hud.classList.remove('hidden');
  el.endVideo.pause();
  el.endVideo.preload = 'auto'; // fetch the game-over clip only once someone actually plays

  sound.playVoice('PEW PEW!', true);
  loadStage(state.stageIndex, true, cp);
}

function loadStage(index, freshPlayer = false, cp = null) {
  const def = STAGES[index % STAGES.length];
  state.stage = cloneStage(def);
  state.waveIndex = 0;
  state.enemies = [];
  state.npcs = [];
  state.snatcherTimer = state.stage.id === 1 ? 7 : 13;
  state.bullets = [];
  state.pickups = [];
  state.decals = [];
  state.particles = [];
  state.floatTexts = [];
  state.bubbles = [];
  state.thrownGuns = [];
  komiks.reset();
  state.takedownTarget = null;
  state.nearbyPickup = null;
  state.hazard = { phase: 'idle', timer: 7, dir: 1, dark: 0, wind: 0 };
  el.hazardPill.classList.add('hidden');
  el.reloadWrap.classList.add('hidden');
  state.waveClearDelay = 0;

  const px = state.stage.width / 2;
  const py = state.stage.height - 160;
  if (freshPlayer || !state.player) {
    state.player = cp ? createPlayerFromCheckpoint(px, py, cp) : createPlayer(px, py);
  } else {
    state.player.x = px;
    state.player.y = py;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 35);
    state.player.focus = state.player.maxFocus;
    state.player.reloading = false;
  }
  if (state.mode === 'story') saveCheckpoint(index);

  state.camera.x = px;
  state.camera.y = py;
  el.stagePill.textContent = state.mode === 'endless' ? `WAVE ${state.endlessWave}` : def.short;
  el.waveTitle.textContent = def.name;

  showCenterBanner(
    state.mode === 'endless' ? `CONTINENTAL SURVIVAL · WAVE ${state.endlessWave}` : `STAGE ${def.id} · ${def.subtitle}`,
    def.name,
    def.quote,
    2.6
  );
  sayLine('INDAUN', pick(TAGALOG_LINES.stageStart), false, true);
  spawnStreetLife(state.stage);
  spawnCurrentWave();
  renderWeaponSlots();
  updateHUD();
}

function restockKwekCarts() {
  for (const o of state.stage.obstacles) {
    if (o.type !== 'kwek' || !o.broken) continue;
    const near = (ent) => {
      const cx = Math.max(o.x, Math.min(ent.x, o.x + o.w));
      const cy = Math.max(o.y, Math.min(ent.y, o.y + o.h));
      return Math.hypot(ent.x - cx, ent.y - cy) < 50;
    };
    // Never drop a cart on top of someone, or on top of loot
    if (near(state.player) || state.npcs.some(near) || state.pickups.some(near)) continue;
    o.broken = false;
    o.hp = o.maxHp;
  }
}

function spawnCurrentWave() {
  state.enemies = [];
  restockKwekCarts();
  let waveSpec;
  if (state.mode === 'endless') {
    const w = state.endlessWave;
    const isBoss = w % 4 === 0;
    waveSpec = {
      isBossWave: isBoss,
      drop: WEAPON_ORDER[1 + (w % (WEAPON_ORDER.length - 1))],
      enemies: isBoss
        ? [{ type: 'boss', count: 1 }, { type: 'smg', count: 2 + Math.floor(w / 3) }, { type: 'rusher', count: 2 }]
        : [
            { type: 'thug', count: 3 + Math.min(w, 6) },
            { type: 'rusher', count: 2 + Math.floor(w / 2) },
            { type: 'shotgunner', count: Math.floor((w + 1) / 2) },
            { type: 'smg', count: Math.floor(w / 2) },
            { type: 'sniper', count: w >= 3 ? Math.min(3, Math.floor(w / 2)) : 0 },
            { type: 'heavy', count: w >= 5 ? Math.min(2, Math.floor(w / 4)) : 0 }
          ]
    };
  } else {
    waveSpec = state.stage.waves[state.waveIndex];
  }

  if (!waveSpec) return;

  for (const group of waveSpec.enemies) {
    for (let i = 0; i < group.count; i++) {
      spawnEnemy(group.type);
    }
  }

  if (waveSpec.drop) {
    spawnWeaponPickup(state.stage.width / 2 + (Math.random() - 0.5) * 280, state.stage.height / 2 + (Math.random() - 0.5) * 160, waveSpec.drop);
  }

  if (waveSpec.isBossWave) {
    el.bossBar.classList.remove('hidden');
    el.centerBanner.classList.add('hidden');
    el.commsBanner.classList.add('hidden');
    state.bannerTimer = state.commsTimer = 0;
    state.bubbles = [];
    state.bulletTime = state.bulletTimeToggle = false;
    komiks.clearMarks();
    sound.setBulletTime(false);
    el.fxOverlay.classList.remove('bullet-time');
    sound.komiks('silence');
    komiks.playBoss({
      onBeat: (n) => sound.komiks(n === 2 ? 'boss' : n === 3 ? 'panel' : 'stamp'),
      onEnd: () => {
        sound.komiks('music');
        sound.komiks('drop');
        addCameraShake(20);
        state.player.invulnTimer = 0.8;
        komiks.word(state.camera.x, state.camera.y - 60, 'LABAN!!', { size: 120, color: YELLOW, life: 1, burst: TANGERINE });
      }
    });
  } else {
    el.bossBar.classList.add('hidden');
    if (state.enemies.length > 0 && Math.random() < 0.85) {
      const talker = state.enemies[0];
      addBubble(talker.x, talker.y - 26, pick(TAGALOG_LINES.enemySpawn), false);
    }
  }
}

function spawnEnemy(type) {
  const { width: w, height: h } = state.stage;
  let x = 120, y = 120;
  for (let tries = 0; tries < 25; tries++) {
    const edge = Math.floor(Math.random() * 3); // top, left, right (away from player spawn)
    if (edge === 0) { x = 100 + Math.random() * (w - 200); y = 90 + Math.random() * 180; }
    else if (edge === 1) { x = 80 + Math.random() * 140; y = 120 + Math.random() * (h - 320); }
    else { x = w - 220 + Math.random() * 140; y = 120 + Math.random() * (h - 320); }
    if (type === 'boss') { x = w / 2; y = 190; }
    const distP = Math.hypot(x - state.player.x, y - state.player.y);
    if (distP > 290 && !collidesObstacle(x, y, 24)) break;
  }

  const specs = {
    thug:       { hp: 55,  speed: 145, radius: 19, range: 430, fireRate: 1.35, dmg: 10, score: 150, bSpeed: 470, color: ENEMY_COLORS.thug },
    rusher:     { hp: 45,  speed: 245, radius: 17, range: 48,  fireRate: 0.75, dmg: 14, score: 175, melee: true, color: ENEMY_COLORS.rusher },
    shotgunner: { hp: 85,  speed: 125, radius: 21, range: 320, fireRate: 1.85, dmg: 8,  score: 240, pellets: 5, spread: 0.42, bSpeed: 450, color: ENEMY_COLORS.shotgunner },
    smg:        { hp: 65,  speed: 165, radius: 19, range: 390, fireRate: 0.34, burst: 4, dmg: 7, score: 220, bSpeed: 510, color: ENEMY_COLORS.smg },
    sniper:     { hp: 50,  speed: 110, radius: 18, range: 720, fireRate: 2.5,  dmg: 22, score: 280, sniper: true, bSpeed: 880, color: ENEMY_COLORS.sniper },
    heavy:      { hp: 185, speed: 95,  radius: 25, range: 400, fireRate: 0.95, dmg: 11, score: 380, pellets: 3, spread: 0.22, bSpeed: 490, color: ENEMY_COLORS.heavy },
    boss:       { hp: 880, speed: 125, radius: 34, range: 640, fireRate: 0.22, dmg: 10, score: 2500, bSpeed: 540, color: '#ff2a85' }
  };
  const s = specs[type] || specs.thug;
  state.enemies.push({
    type,
    x, y,
    vx: 0, vy: 0,
    angle: Math.atan2(state.player.y - y, state.player.x - x),
    hp: s.hp,
    maxHp: s.hp,
    speed: s.speed,
    radius: s.radius,
    range: s.range,
    fireRate: s.fireRate,
    fireTimer: 0.7 + Math.random() * 0.9,
    burstLeft: s.burst || 0,
    dmg: s.dmg,
    score: s.score,
    pellets: s.pellets || 1,
    spread: s.spread || 0.08,
    bSpeed: s.bSpeed || 480,
    bColor: s.color,
    melee: !!s.melee,
    sniper: !!s.sniper,
    laserTelegraph: 0,
    hurtFlash: 0,
    stunTimer: 0,
    stuckDart: 0,
    strafeDir: Math.random() < 0.5 ? -1 : 1,
    strafeTimer: 1 + Math.random() * 2,
    phase: 1,
    bossActionTimer: 3.0
  });
}

// Nearest spot to (x, y) where Indaun can actually stand, so loot never lands inside a prop
function findClearSpot(x, y, r = 20) {
  const { width: w, height: h } = state.stage;
  const pad = r + 10;
  const cx = Math.max(pad, Math.min(w - pad, x));
  const cy = Math.max(pad, Math.min(h - pad, y));
  if (!collidesObstacle(cx, cy, r)) return { x: cx, y: cy };
  for (let d = 10; d <= 320; d += 10) {
    for (let k = 0; k < 16; k++) {
      const a = Math.PI / 2 + (k / 16) * Math.PI * 2;
      const sx = cx + Math.cos(a) * d;
      const sy = cy + Math.sin(a) * d;
      if (sx < pad || sy < pad || sx > w - pad || sy > h - pad) continue;
      if (!collidesObstacle(sx, sy, r)) return { x: sx, y: sy };
    }
  }
  return { x: cx, y: cy };
}

function spawnWeaponPickup(x, y, weaponId) {
  const w = WEAPONS[weaponId];
  const spot = findClearSpot(x, y);
  state.pickups.push({
    kind: 'weapon',
    weaponId,
    x: spot.x, y: spot.y,
    label: w.short,
    subLabel: w.tag
  });
}

function spawnMedkit(x, y) {
  const spot = findClearSpot(x, y);
  state.pickups.push({
    kind: 'medkit',
    x: spot.x, y: spot.y,
    label: '+HP',
    subLabel: 'KAPE +35'
  });
}

// ==================== COMBAT ACTIONS ====================
function tryShoot() {
  const p = state.player;
  if (!p || komiks.cine || p.dodgeTimer > 0 || p.fireCooldown > 0) return;
  const w = WEAPONS[p.weaponId];
  const inv = p.inventory[p.weaponId];

  if (p.reloading) return;

  if (inv.mag <= 0) {
    sound.playDryClick();
    startReload();
    return;
  }

  inv.mag--;
  p.fireCooldown = w.fireRate;
  p.recoil = Math.min(18, p.recoil + w.recoil);
  p.muzzleFlash = 0.11;
  addCameraShake(w.shake);
  sound.playShot(w.id);
  if (navigator.vibrate) navigator.vibrate(w.id === 'shotgun' ? 24 : 10);

  const superCrit = p.perfectCritReady;
  if (superCrit) p.perfectCritReady = false;

  // Alternate barrels for dual-wielding John Wick feel!
  p.lastShotSide *= -1;
  const sideOffset = w.dual ? p.lastShotSide * 11 : 4;
  const perpX = -Math.sin(p.angle) * sideOffset;
  const perpY = Math.cos(p.angle) * sideOffset;
  const mx = p.x + Math.cos(p.angle) * 30 + perpX;
  const my = p.y + Math.sin(p.angle) * 30 + perpY;

  for (let i = 0; i < w.pellets; i++) {
    const spread = (Math.random() - 0.5) * w.spread;
    const a = p.angle + spread;
    const isCrit = superCrit || Math.random() < w.critChance;
    state.bullets.push({
      x: mx,
      y: my,
      vx: Math.cos(a) * w.bulletSpeed,
      vy: Math.sin(a) * w.bulletSpeed,
      angle: a,
      damage: w.damage * (isCrit ? w.critMul : 1) * (superCrit ? 1.35 : 1),
      isCrit,
      fromPlayer: true,
      color: superCrit ? '#ffcb47' : w.color,
      tracerLen: w.tracerLen,
      pierce: w.pierce,
      knockback: w.knockback,
      isDart: !!w.isDart,
      isPencil: !!w.isPencil,
      incendiary: !!w.incendiary,
      life: 1.8,
      hitIds: new Set()
    });
  }

  // Visible flying brass casing & smoke puff!
  if (!w.isDart && !w.isPencil) {
    const ejectA = p.angle + (Math.PI / 2) * p.lastShotSide + (Math.random() - 0.5) * 0.5;
    state.particles.push({
      x: p.x + Math.cos(ejectA) * 12,
      y: p.y + Math.sin(ejectA) * 12,
      vx: Math.cos(ejectA) * (110 + Math.random() * 60),
      vy: Math.sin(ejectA) * (110 + Math.random() * 60),
      size: 3.2,
      color: '#ffcb47',
      life: 0.25,
      maxLife: 0.25
    });
    addDecal({
      type: 'shell',
      x: p.x + Math.cos(ejectA) * (18 + Math.random() * 14),
      y: p.y + Math.sin(ejectA) * (18 + Math.random() * 14),
      angle: Math.random() * Math.PI,
      alpha: 0.88
    });
  }

  if (w.id === 'shotgun') komiks.word(p.x + Math.cos(p.angle) * 70, p.y + Math.sin(p.angle) * 70, pick(WORDS.shotgun), { size: 36, color: TANGERINE, life: 0.4 });
  if (w.id === 'smg' && komiks.clock - state.lastRattle > 1.2) {
    state.lastRattle = komiks.clock;
    komiks.word(p.x + Math.cos(p.angle) * 80, p.y + Math.sin(p.angle) * 80, pick(WORDS.smg), { size: 32, color: '#f7f2e7', life: 0.7 });
  }

  // Punchy muzzle blast sparks!
  spawnSparks(mx, my, p.angle, w.incendiary ? 12 : 8, w.color);

  if (inv.mag === 0) {
    startReload();
  }
  updateHUD();
}

function startReload() {
  const p = state.player;
  const w = WEAPONS[p.weaponId];
  const inv = p.inventory[p.weaponId];
  if (p.reloading) {
    // Active Reload Sweet-Spot Check!! (Orange zone: 0.50 to 0.72)
    if (!p.reloadAttempted) {
      p.reloadAttempted = true;
      if (p.reloadProgress >= 0.48 && p.reloadProgress <= 0.75) {
        finishReload(true);
      } else {
        sound.playDryClick();
        addFloatText(p.x, p.y - 34, 'SABLAY!', '#ff3355', false);
      }
    }
    return;
  }

  if (inv.mag >= w.magSize) return;
  if (!w.infiniteReserve && inv.reserve <= 0) {
    // Out of ammo! Switch back to 9mm Baba Yaga smoothly
    switchWeapon('pistol');
    return;
  }

  p.reloading = true;
  p.reloadProgress = 0;
  p.reloadAttempted = false;
  el.reloadWrap.classList.remove('hidden');
  if (Math.random() < 0.55) {
    addBubble(p.x, p.y - 30, pick(TAGALOG_LINES.reload), true);
  }
}

function finishReload(perfect = false) {
  const p = state.player;
  const w = WEAPONS[p.weaponId];
  const inv = p.inventory[p.weaponId];
  if (w.infiniteReserve) {
    inv.mag = w.magSize;
  } else {
    const need = w.magSize - inv.mag;
    const take = Math.min(need, inv.reserve);
    inv.mag += take;
    inv.reserve -= take;
  }
  p.reloading = false;
  p.reloadProgress = 0;
  el.reloadWrap.classList.add('hidden');
  sound.playReload(perfect);

  if (perfect) {
    p.perfectCritReady = true;
    addFloatText(p.x, p.y - 42, 'SWABE! +CRIT!', '#ffd166', true);
    sayLine('INDAUN', pick(TAGALOG_LINES.perfectReload), false, true);
    pulsePortrait('hyped', 'SWABE');
  }
  updateHUD();
}

function triggerDodge() {
  const p = state.player;
  if (!p || komiks.skip() || p.dodgeTimer > 0 || p.dodgeCooldown > 0) return;

  let dx = 0, dy = 0;
  if (Math.abs(state.touch.moveX) > 0.1 || Math.abs(state.touch.moveY) > 0.1) {
    dx = state.touch.moveX;
    dy = state.touch.moveY;
  } else {
    if (state.keys['KeyW'] || state.keys['ArrowUp']) dy -= 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) dy += 1;
    if (state.keys['KeyA'] || state.keys['ArrowLeft']) dx -= 1;
    if (state.keys['KeyD'] || state.keys['ArrowRight']) dx += 1;
  }
  if (dx === 0 && dy === 0) {
    dx = Math.cos(p.angle);
    dy = Math.sin(p.angle);
  }
  const len = Math.hypot(dx, dy) || 1;
  p.dodgeDirX = dx / len;
  p.dodgeDirY = dy / len;
  p.dodgeTimer = 0.24;
  p.dodgeCooldown = 0.62;
  p.invulnTimer = 0.3;
  sound.playDodge();
  spawnRing(p.x, p.y, '#ff9a2e', 34);
  komiks.word(p.x - p.dodgeDirX * 30, p.y - p.dodgeDirY * 30, pick(WORDS.dodge), { size: 26, color: '#8ef6ff', life: 0.38 });

  if (Math.random() < 0.32) {
    addBubble(p.x, p.y - 30, pick(TAGALOG_LINES.dodge), true);
  }
}

// Free spot beside an enemy for a takedown dash, as close as possible to Indaun's side.
// Returns null if the enemy is boxed in (Indaun then strikes from where he stands).
function findTakedownSpot(p, e) {
  const { width: w, height: h } = state.stage;
  const reach = e.radius + 14;
  const pad = p.radius + 10;
  const approach = Math.atan2(p.y - e.y, p.x - e.x);
  for (let k = 0; k <= 12; k++) {
    for (const side of k === 0 || k === 12 ? [1] : [1, -1]) {
      const a = approach + side * k * (Math.PI / 12);
      const x = e.x + Math.cos(a) * reach;
      const y = e.y + Math.sin(a) * reach;
      if (x < pad || y < pad || x > w - pad || y > h - pad) continue;
      if (!collidesObstacle(x, y, p.radius)) return { x, y };
    }
  }
  return null;
}

function triggerGunFuOrPickup() {
  const p = state.player;
  if (!p || komiks.skip()) return;

  // Priority 1: Close-range John Wick Gun-Fu Takedown!
  if (state.takedownTarget) {
    const e = state.takedownTarget;
    state.takedownTarget = null; // One press = one hit; update() picks the next target
    p.takedownCooldown = e.type === 'boss' ? TAKEDOWN_COOLDOWN_BOSS : TAKEDOWN_COOLDOWN;
    // Dash straight into the enemy, but never into glass or a prop!
    const spot = findTakedownSpot(p, e);
    if (spot) { p.x = spot.x; p.y = spot.y; }
    p.invulnTimer = 0.45;
    p.angle = Math.atan2(e.y - p.y, e.x - p.x);

    // Freeze on the strike (with a komiks panel when it's earned), then the hit lands
    const boss = e.type === 'boss';
    const line = boss ? 'RAAAH!' : pick(TAGALOG_LINES.takedown);
    const panel = komiks.wantsPanel(boss, state.combo + 1);
    if (panel) {
      sound.komiks('panel');
      sound.playVoice(line, true);
      state.bubbles = [];
      el.commsBanner.classList.add('hidden');
    } else {
      sayLine('INDAUN', line, false, true);
    }
    moments.ask('takedown', (boss ? 100 : 0) + state.combo, [p, e], { line: boss ? 'RAAAH!' : line });
    komiks.playTakedown({ target: e, line, panel, onEnd: () => {
      sound.playTakedown();
      addCameraShake(panel ? 24 : 16);
      state.hitstop = 0.05;
      spawnRing(e.x, e.y, '#ffd166', 54);
      spawnSparks(e.x, e.y, p.angle, 18, '#ffd166');
      komiks.word(e.x, e.y, pick(WORDS.heavy), { size: panel ? 92 : 60, color: YELLOW, life: panel ? 0.85 : 0.6, burst: panel ? RED : null });
      state.striking = true; // the big word is already up
      damageEnemy(e, boss ? 140 : 9999, true, 'GUN-FU!');
      state.striking = false;
      updateHUD();
    } });

    // John Wick adrenaline heal + focus refill!
    p.hp = Math.min(p.maxHp, p.hp + 15);
    p.focus = Math.min(p.maxFocus, p.focus + 30);
    state.takedowns++;
    pulsePortrait('hyped', 'GUN-FU');
    updateHUD();
    return;
  }

  // Priority 2: Pick up nearby weapon / medkit
  if (state.nearbyPickup) {
    collectPickup(state.nearbyPickup);
    return;
  }

  // Otherwise quick melee shove wave!
  sound.playDodge();
  spawnRing(p.x + Math.cos(p.angle) * 24, p.y + Math.sin(p.angle) * 24, '#ff9a2e', 30);
}

function triggerGunThrow() {
  const p = state.player;
  if (!p || komiks.cine || p.throwCooldown > 0) return;
  p.throwCooldown = THROW_COOLDOWN;
  sound.playDodge();
  state.thrownGuns.push({
    x: p.x + Math.cos(p.angle) * 20,
    y: p.y + Math.sin(p.angle) * 20,
    vx: Math.cos(p.angle) * 680,
    vy: Math.sin(p.angle) * 680,
    spin: 0,
    life: 0.75
  });
  addBubble(p.x, p.y - 30, pick(TAGALOG_LINES.gunThrow), true);
  // Instant quick-reload bonus if mag was empty!
  if (p.inventory[p.weaponId].mag === 0) {
    finishReload(false);
  }
}

function toggleBulletTime(forceState = null) {
  const p = state.player;
  if (!p) return;
  const next = forceState !== null ? forceState : !state.bulletTimeToggle;
  if (next && (p.focus < 14 || komiks.cine)) return;
  if (next !== state.bulletTimeToggle) {
    state.bulletTimeToggle = next;
    sound.playBulletTimeToggle(next);
    if (next) {
      addBubble(p.x, p.y - 30, pick(TAGALOG_LINES.bulletTime), true);
    }
  }
}

function switchWeapon(weaponId) {
  const p = state.player;
  if (!p || !p.inventory[weaponId]?.owned) return;
  if (p.weaponId === weaponId) return;
  p.weaponId = weaponId;
  p.reloading = false;
  el.reloadWrap.classList.add('hidden');
  sound.playReload(false);
  renderWeaponSlots();
  updateHUD();
}

function collectPickup(pk) {
  const p = state.player;
  const idx = state.pickups.indexOf(pk);
  if (idx >= 0) state.pickups.splice(idx, 1);

  if (pk.kind === 'medkit') {
    p.hp = Math.min(p.maxHp, p.hp + 35);
    addFloatText(p.x, p.y - 32, '+35 HP KAPE!', '#38ef7d', true);
    sound.playReload(true);
  } else {
    const w = WEAPONS[pk.weaponId];
    const inv = p.inventory[pk.weaponId];
    inv.owned = true;
    inv.mag = w.magSize;
    if (!w.infiniteReserve) inv.reserve += w.startReserve;
    switchWeapon(pk.weaponId);
    addFloatText(p.x, p.y - 36, `+ ${w.short}!`, '#ffd166', true);
    sayLine('INDAUN', pick(TAGALOG_LINES.pickup), false, true);
  }
  renderWeaponSlots();
  updateHUD();
}

// ==================== DAMAGE, COMBOS & EFFECTS ====================
function damageEnemy(e, dmg, isCrit = false, customLabel = null) {
  if (!state.enemies.includes(e)) return; // Already down: no double kills or score
  e.hp -= dmg;
  e.hurtFlash = 0.09;
  sound.playHit(isCrit);

  if (isCrit) {
    state.crits++;
    if (!QUIET_LABELS.has(customLabel)) addFloatText(e.x, e.y - 26, customLabel || `CRIT ${Math.round(dmg)}!`, '#ffd166', true);
    if (!customLabel && Math.random() < 0.28) {
      sayLine('INDAUN', pick(TAGALOG_LINES.crit), false, true);
    }
  } else {
    addFloatText(e.x, e.y - 22, `${Math.round(dmg)}`, '#ffffff', false);
  }

  // Boss Phase 2 Trigger at 50% HP!
  if (e.type === 'boss' && e.phase === 1 && e.hp <= e.maxHp * 0.5 && e.hp > 0) {
    e.phase = 2;
    e.speed = 165;
    state.hitstop = 0.08;
    addCameraShake(18);
    spawnRing(e.x, e.y, '#ff2a85', 90);
    // Let the hit's own words clear, then cut to his face
    komiks.next = { wait: 0.6, run: () => {
      if (!state.enemies.includes(e)) return;
      sound.komiks('panel');
      sound.komiks('boss');
      state.bubbles = [];
      komiks.playBossPanel({ target: e, line: 'TAMA NA! LABAS ANG MINIGUN!!', onEnd: () => {
        addCameraShake(22);
        state.player.invulnTimer = 0.5;
        spawnRing(e.x, e.y, '#ff2a85', 120);
        komiks.word(e.x, e.y, 'BRRRRT!', { size: 80, color: YELLOW, life: 0.9, burst: RED });
        sayLine('INDAUN', TAGALOG_LINES.bossPhase2[1].replace('INDAUN: ', ''), false, true);
      } });
    } };
    // Reinforcements!
    spawnEnemy('rusher');
    spawnEnemy('smg');
  }

  if (e.hp <= 0) {
    killEnemy(e);
  }
}

function killEnemy(e) {
  const idx = state.enemies.indexOf(e);
  if (idx >= 0) state.enemies.splice(idx, 1);

  state.kills++;
  state.combo++;
  if (e.type === 'boss' || state.combo >= state.maxCombo) moments.ask('kill', state.combo, [e]);
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.comboTimer = 4.2;

  const mult = Math.min(8, 1 + Math.floor(state.combo / 2));
  const pts = e.score * mult;
  state.score += pts;

  // Refill Focus on kill!
  state.player.focus = Math.min(state.player.maxFocus, state.player.focus + 14);

  if (e.type === 'boss') komiks.word(e.x, e.y, 'BAGSAK!!', { size: 110, color: YELLOW, life: 1.3, burst: RED });
  else if (!state.quiet && !state.striking) komiks.word(e.x, e.y, pick(WORDS.hit), { size: Math.min(56, 34 + state.combo * 3), color: state.combo >= 5 ? TANGERINE : YELLOW });

  sound.playKill(state.combo);
  state.hitstop = Math.max(state.hitstop, e.type === 'boss' ? 0.14 : 0.032);
  addCameraShake(e.type === 'boss' ? 24 : 7);

  spawnSparks(e.x, e.y, Math.random() * Math.PI * 2, e.type === 'boss' ? 40 : 14, e.bColor);
  addDecal({ type: 'ko', x: e.x, y: e.y, color: e.bColor, alpha: 0.48 });

  const rank = getComboRank(state.combo);
  if (state.combo === 2 || state.combo === 3 || state.combo === 5 || state.combo === 8 || state.combo === 12) {
    if (rank.quote) sayLine('INDAUN', rank.quote, false, true);
    pulsePortrait('hyped', `x${state.combo}`);
  } else if (Math.random() < 0.25) {
    addBubble(state.player.x, state.player.y - 30, pick(TAGALOG_LINES.kill), true);
  } else if (Math.random() < 0.3) {
    addBubble(e.x, e.y - 20, pick(TAGALOG_LINES.enemyPanic), false);
  }

  // Loot drop chance (medkit or fresh ammo weapon!)
  if (e.type !== 'boss') {
    const roll = Math.random();
    if (state.player.hp < 65 && roll < 0.25) {
      spawnMedkit(e.x, e.y);
    } else if (roll < 0.22) {
      const pool = ['shotgun', 'smg', 'dart', 'pencil'];
      spawnWeaponPickup(e.x, e.y, pick(pool));
    }
  } else {
    // Boss defeated!
    sound.playExplosion();
    sayLine('DON CARLO', TAGALOG_LINES.bossDefeat[0].replace('DON CARLO: ', ''), true);
    el.bossBar.classList.add('hidden');
  }

  updateHUD();
}

function damagePlayer(amount) {
  const p = state.player;
  if (!p || p.invulnTimer > 0 || p.dodgeTimer > 0) return;

  p.hp = Math.max(0, p.hp - amount);
  p.invulnTimer = 0.52;
  p.hurtFlash = 0.22;
  addCameraShake(12);
  sound.playHurt();
  pulsePortrait('hurt', 'ARAY');

  el.fxOverlay.classList.add('damage-flash');
  setTimeout(() => el.fxOverlay.classList.remove('damage-flash'), 170);

  if (Math.random() < 0.65) {
    sayLine('INDAUN', pick(TAGALOG_LINES.hurt), false, false);
  }

  if (p.hp <= 0) {
    endGame(false);
  }
  updateHUD();
}

function detonateSuctionDart(e) {
  sound.playExplosion();
  addCameraShake(14);
  spawnRing(e.x, e.y, '#ff2a55', 110);
  spawnSparks(e.x, e.y, 0, 22, '#ffd166');
  addDecal({ type: 'scorch', x: e.x, y: e.y, r: 44, alpha: 0.72 });
  komiks.word(e.x, e.y, 'KABUM!', { size: 58, color: YELLOW, life: 0.7, burst: RED });

  // Shockwave damages nearby syndicate enemies!
  for (const other of [...state.enemies]) {
    const d = Math.hypot(other.x - e.x, other.y - e.y);
    if (d < 125) {
      damageEnemy(other, other === e ? 95 : 55, true, 'DART BOOM!');
      other.stunTimer = Math.max(other.stunTimer, 0.7);
    }
  }
}

// ==================== STAGE TWISTS ====================
// Binondo: a shot kwek-kwek cart's LPG tank cooks everyone nearby, Indaun included
function explodeKwekCart(o) {
  if (o.broken) return;
  o.broken = true;
  const x = o.x + o.w / 2, y = o.y + o.h / 2;
  sound.playExplosion();
  addCameraShake(20);
  spawnRing(x, y, '#ff8a1f', 150);
  spawnSparks(x, y, 0, 14, '#facc15');
  spawnSparks(x, y, Math.PI, 14, '#ff5a1f');
  addDecal({ type: 'scorch', x, y, r: 70, alpha: 0.8 });
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, d = 25 + Math.random() * 120;
    addDecal({ type: 'fishball', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 4 + Math.random() * 2, alpha: 1 });
    state.particles.push({ x, y, vx: Math.cos(a) * d * 4, vy: Math.sin(a) * d * 4, size: 5, color: '#ff8a1f', life: 0.3, maxLife: 0.3 });
  }
  komiks.word(x, y, pick(WORDS.boom), { size: 88, color: YELLOW, life: 0.95, burst: TANGERINE });

  let hit = 0;
  for (const e of [...state.enemies]) {
    if (Math.hypot(e.x - x, e.y - y) > 155 + e.radius) continue;
    e.stunTimer = Math.max(e.stunTimer, 0.8);
    damageEnemy(e, 95, true, 'LUTO!');
    hit++;
  }
  if (hit >= 1) sayLine('INDAUN', pick(TAGALOG_LINES.kwekBoom), false, true);
  if (Math.hypot(state.player.x - x, state.player.y - y) < 105) damagePlayer(15);

  const vendor = state.npcs.find(n => n.kind === 'tambay');
  if (vendor) addBubble(vendor.x, vendor.y - 26, 'Hala, yung kwek-kwek ko!', false);

  for (const other of state.stage.obstacles) {
    if (other.type === 'kwek' && !other.broken && Math.hypot(other.x + other.w / 2 - x, other.y + other.h / 2 - y) < 170) explodeKwekCart(other);
  }
}

// Club Manila: brownouts. BGC rooftop: gusts. Both warn first, then run, then rest.
const HAZARDS = {
  brownout: { rest: [11, 15], warn: 1.4, live: 5.5 },
  wind: { rest: [7, 10], warn: 1.3, live: 3.8 }
};

function updateHazard(dt) {
  const hz = state.hazard;
  const spec = HAZARDS[state.stage.twist];
  if (!spec) return;
  const isWind = state.stage.twist === 'wind';
  hz.timer -= dt;

  if (hz.phase === 'idle') {
    hz.dark = Math.max(0, hz.dark - dt * 2.5);
    hz.wind = Math.abs(hz.wind) < 0.02 ? 0 : hz.wind * Math.max(0, 1 - dt * 4);
    if (hz.timer <= 0 && state.enemies.length > 0) {
      hz.phase = 'warn';
      hz.timer = spec.warn;
      if (isWind) hz.dir = Math.random() < 0.5 ? -1 : 1;
      el.hazardPill.textContent = isWind ? (hz.dir > 0 ? 'HANGIN ▶▶' : '◀◀ HANGIN') : 'KUMUKURAP...';
      el.hazardPill.classList.remove('hidden', 'live');
      sayLine('INDAUN', pick(isWind ? TAGALOG_LINES.windWarn : TAGALOG_LINES.brownoutWarn));
      if (isWind) sound.playWind(spec.warn + spec.live);
    }
  } else if (hz.phase === 'warn') {
    const t = 1 - hz.timer / spec.warn;
    // Slow dips, about two a second at most, so the warning never strobes
    if (isWind) hz.wind = hz.dir * t * 0.35;
    else hz.dark = 0.45 * Math.pow(Math.sin(t * Math.PI * 2), 2);
    if (hz.timer <= 0) {
      hz.phase = 'live';
      hz.timer = spec.live;
      el.hazardPill.classList.add('live');
      if (!isWind) {
        el.hazardPill.textContent = 'BROWNOUT!';
        sound.playPower(false);
        sayLine('INDAUN', pick(TAGALOG_LINES.brownout), false, true);
      }
    }
  } else {
    if (isWind) hz.wind += (hz.dir - hz.wind) * Math.min(1, dt * 4);
    else hz.dark = Math.min(1, hz.dark + dt * 4);
    if (hz.timer <= 0 || state.enemies.length === 0) {
      hz.phase = 'idle';
      hz.timer = spec.rest[0] + Math.random() * (spec.rest[1] - spec.rest[0]);
      el.hazardPill.classList.add('hidden');
      if (!isWind) sound.playPower(true);
    }
  }
}

// ==================== COLLISION HELPERS ====================
function collidesObstacle(x, y, r) {
  for (const o of state.stage.obstacles) {
    if (o.broken) continue;
    const cx = Math.max(o.x, Math.min(x, o.x + o.w));
    const cy = Math.max(o.y, Math.min(y, o.y + o.h));
    if (Math.hypot(x - cx, y - cy) < r) return o;
  }
  return null;
}

function moveWithCollisions(ent, dx, dy) {
  const { width: w, height: h } = state.stage;
  const nx = Math.max(ent.radius + 10, Math.min(w - ent.radius - 10, ent.x + dx));
  if (!collidesObstacle(nx, ent.y, ent.radius)) ent.x = nx;
  const ny = Math.max(ent.radius + 10, Math.min(h - ent.radius - 10, ent.y + dy));
  if (!collidesObstacle(ent.x, ny, ent.radius)) ent.y = ny;
}

function lineOfSight(x1, y1, x2, y2) {
  const steps = 10;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const ox = x1 + (x2 - x1) * t;
    const oy = y1 + (y2 - y1) * t;
    const hit = collidesObstacle(ox, oy, 4);
    if (hit && hit.type !== 'glass') return false;
  }
  return true;
}

// ==================== POKUS FINISHER ====================
// While Pokus is on, enemies in Indaun's sights get marked. When it ends, every marked one drops at once.
const YELLOW = '#ffd62e', TANGERINE = '#ff5a1f', RED = '#ff2f3f';
const QUIET_LABELS = new Set(['GUN-FU!', 'DART BOOM!', 'TULOG!']); // komiks lettering already says it

function canMark(e, p) {
  if (komiks.marks.includes(e) || Math.hypot(e.x - p.x, e.y - p.y) > FINISHER.range) return false;
  const { camera: c, width, height } = state;
  if (Math.abs(e.x - c.x) * c.zoom > width / 2 - 12 || Math.abs(e.y - c.y) * c.zoom > height / 2 - 12) return false;
  return lineOfSight(p.x, p.y, e.x, e.y);
}

function findMarkTarget(p) {
  // Phones without the aim stick: nearest unmarked enemy, one after another. Otherwise: whoever Indaun is aiming at.
  const auto = state.touchEnabled && state.touch.aimId === null;
  let best = null, bestScore = Infinity;
  for (const e of state.enemies) {
    if (!canMark(e, p)) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const off = Math.abs(angleDiff(p.angle, Math.atan2(e.y - p.y, e.x - p.x)));
    if (!auto && off > 0.13 + (e.radius + 14) / Math.max(d, 60)) continue;
    const score = auto ? d : off;
    if (score < bestScore) { bestScore = score; best = e; }
  }
  return best;
}

// Returns true when a finisher has just taken over the screen
function updateFinisher(p, rawDt) {
  p.finisherCooldown = Math.max(0, p.finisherCooldown - rawDt);
  komiks.marks = komiks.marks.filter(e => state.enemies.includes(e));
  const enough = komiks.marks.length > 0 && komiks.marks.length >= Math.min(2, state.enemies.length);

  el.tbtnFocus.classList.toggle('finisher-ready', p.finisherCooldown <= 0);
  el.tbtnFocus.classList.toggle('finish-now', state.bulletTime && enough);
  el.tbtnFocusLabel.textContent = state.bulletTime && enough ? `TULOG x${komiks.marks.length}` : 'POKUS';

  if (state.bulletTime) {
    if (p.finisherCooldown > 0 || komiks.marks.length >= FINISHER.maxMarks) { komiks.aimMark = null; return false; }
    const target = findMarkTarget(p);
    if (target !== komiks.aimMark) { komiks.aimMark = target; komiks.aimT = 0; }
    if (target) {
      komiks.aimT += rawDt;
      if (komiks.aimT >= FINISHER.markTime) {
        sound.komiks('mark', komiks.marks.length);
        if (navigator.vibrate) navigator.vibrate(12);
        komiks.marks.push(target);
        komiks.aimMark = null;
      }
    }
    return false;
  }

  if (!enough) { komiks.clearMarks(); return false; }
  startFinisher(p);
  return true;
}

function startFinisher(p) {
  // Cut from one to the next nearest, so the slash reads as a single path
  const left = [...komiks.marks], marks = [];
  let at = p;
  while (left.length) {
    left.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
    marks.push(at = left.shift());
  }
  komiks.clearMarks();
  p.finisherCooldown = FINISHER.cooldown;
  state.bubbles = [];
  el.commsBanner.classList.add('hidden');
  sound.setBulletTime(false);
  el.fxOverlay.classList.remove('bullet-time');
  el.tbtnFocus.classList.remove('active', 'finish-now', 'finisher-ready');
  el.tbtnFocusLabel.textContent = 'POKUS';
  sound.komiks('silence');

  moments.ask('finisher', marks.length, [p, ...marks]);
  komiks.playFinisher({
    marks, player: p,
    onEyes: () => sound.komiks('eyes'),
    onStrike: (e, i) => {
      sound.komiks('slash', i);
      const a = Math.atan2(e.y - p.y, e.x - p.x);
      p.ghosts.push({ x: e.x - Math.cos(a) * 34, y: e.y - Math.sin(a) * 34, angle: a, weaponId: p.weaponId, alpha: 1.5, stepPhase: i });
    },
    onEnd: () => {
      sound.komiks('music');
      sound.komiks('drop');
      if (navigator.vibrate) navigator.vibrate(60);
      const lettered = [];
      state.striking = state.quiet = true; // no chatter over the big moment
      for (const e of marks) {
        const boss = e.type === 'boss';
        spawnRing(e.x, e.y, '#ffd166', 70);
        spawnSparks(e.x, e.y, Math.random() * 6.28, 12, '#ffd166');
        // Neighbours share one word so the lettering never piles up
        const gap = 215 / state.camera.zoom;
        if (!lettered.some(o => Math.hypot(o.x - e.x, (o.y - e.y) * 1.6) < gap)) {
          lettered.push(e);
          komiks.word(e.x, e.y, WORDS.heavy[(lettered.length + marks.length) % WORDS.heavy.length], { size: 62, color: YELLOW, life: 0.95, burst: RED });
        }
        damageEnemy(e, boss ? FINISHER.bossDamage : 9999, true, 'TULOG!');
      }
      state.striking = state.quiet = false;
      p.focus = 0; // it costs the whole Pokus bar
      p.invulnTimer = 0.8;
      addCameraShake(28);
      state.hitstop = 0.09;
      komiks.word(p.x, p.y - 60, 'PEW PEW!', { size: 74, color: TANGERINE, life: 1.1, delay: 0.32 });
      sound.playVoice('PEW PEW!', true);
      pulsePortrait('hyped', `x${marks.length}`);
      updateHUD();
    }
  });
}

// ==================== MAIN UPDATE LOOP ====================
function update(rawDt) {
  if (state.screen !== 'playing') return;

  // Komiks panels and sound words run on real time; the world waits for them
  const inScene = !!komiks.cine;
  komiks.tick(rawDt);
  if (inScene) {
    state.camera.shake = 0;
    state.camera.shakeX = state.camera.shakeY = 0;
    return;
  }

  // Hitstop freeze frame for juicy John Wick impacts!
  if (state.hitstop > 0) {
    state.hitstop -= rawDt;
    return;
  }

  const p = state.player;
  const heldBT = !!(state.keys['ShiftLeft'] || state.keys['ShiftRight'] || state.mouse.rmb);
  if (!heldBT) state.focusSpent = false;
  const wantBT = state.bulletTimeToggle || (heldBT && !state.focusSpent);
  if (wantBT) {
    state.bulletTime = true;
    p.focus = Math.max(0, p.focus - rawDt * 29);
    if (p.focus <= 2) {
      // Ran dry: switch fully off so slow-mo can't flicker on and off as focus trickles back
      state.bulletTime = false;
      state.bulletTimeToggle = false;
      state.focusSpent = heldBT;
      sound.playBulletTimeToggle(false);
    }
  } else {
    state.bulletTime = false;
    p.focus = Math.min(p.maxFocus, p.focus + rawDt * 9.5);
  }

  if (updateFinisher(p, rawDt)) return;

  sound.setBulletTime(state.bulletTime);
  el.fxOverlay.classList.toggle('bullet-time', state.bulletTime);
  el.tbtnFocus.classList.toggle('active', state.bulletTime);

  const timeScale = state.bulletTime ? 0.28 : 1.0;
  const dt = rawDt * timeScale;
  const playerDt = rawDt * (state.bulletTime ? 0.62 : 1.0); // Indaun stays faster than bullets in Pokus mode!
  state.time += dt;

  updateHazard(dt);
  const wind = state.hazard.wind;

  // 1. Player Movement (Touch Left Stick OR WASD)
  let mx = state.touch.moveX;
  let my = state.touch.moveY;
  if (Math.abs(mx) < 0.05 && Math.abs(my) < 0.05) {
    if (state.keys['KeyW'] || state.keys['ArrowUp']) my -= 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) my += 1;
    if (state.keys['KeyA'] || state.keys['ArrowLeft']) mx -= 1;
    if (state.keys['KeyD'] || state.keys['ArrowRight']) mx += 1;
  }
  const mLen = Math.hypot(mx, my);
  if (mLen > 1) { mx /= mLen; my /= mLen; }

  if (p.dodgeTimer > 0) {
    p.dodgeTimer -= playerDt;
    moveWithCollisions(p, p.dodgeDirX * 690 * playerDt, p.dodgeDirY * 690 * playerDt);
    p.ghosts.push({ x: p.x, y: p.y, angle: p.angle, weaponId: p.weaponId, alpha: 0.7, stepPhase: p.stepPhase });
  } else {
    moveWithCollisions(p, mx * p.speed * playerDt, my * p.speed * playerDt);
    if (mLen > 0.1) p.stepPhase += playerDt * 15 * mLen;
  }
  if (wind) moveWithCollisions(p, wind * 95 * dt, 0);

  // Decay dodge ghosts & timers
  for (let i = p.ghosts.length - 1; i >= 0; i--) {
    p.ghosts[i].alpha -= rawDt * 3.8;
    if (p.ghosts[i].alpha <= 0) p.ghosts.splice(i, 1);
  }
  p.dodgeCooldown = Math.max(0, p.dodgeCooldown - rawDt);
  p.throwCooldown = Math.max(0, p.throwCooldown - rawDt);
  el.tbtnThrow.classList.toggle('cooling', p.throwCooldown > 0);
  p.invulnTimer = Math.max(0, p.invulnTimer - rawDt);
  p.hurtFlash = Math.max(0, p.hurtFlash - rawDt);
  p.fireCooldown = Math.max(0, p.fireCooldown - playerDt);
  p.muzzleFlash = Math.max(0, p.muzzleFlash - rawDt);
  p.recoil = Math.max(0, p.recoil - rawDt * 42);

  // 2. Player Aiming (Twin-Stick Touch Aim, PUTOK Auto-Target, OR Desktop Mouse!)
  if (state.touch.aimId !== null && Math.hypot(state.touch.aimX, state.touch.aimY) > 0.08) {
    let rawAngle = Math.atan2(state.touch.aimY, state.touch.aimX);
    let bestEnemy = null;
    let bestDiff = 0.26;
    for (const e of state.enemies) {
      const aToE = Math.atan2(e.y - p.y, e.x - p.x);
      const diff = Math.abs(angleDiff(rawAngle, aToE));
      if (diff < bestDiff && Math.hypot(e.x - p.x, e.y - p.y) < 660) {
        bestDiff = diff;
        bestEnemy = e;
      }
    }
    if (bestEnemy) {
      const targetA = Math.atan2(bestEnemy.y - p.y, bestEnemy.x - p.x);
      rawAngle = rawAngle + angleDiff(rawAngle, targetA) * 0.68;
    }
    p.angle = rawAngle;
  } else if (state.touch.putokHeld || (state.touchEnabled && mLen > 0.12)) {
    // Auto-lock onto closest threat when firing PUTOK or running on mobile!
    let nearest = null, minD = 780;
    for (const e of state.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < minD) { minD = d; nearest = e; }
    }
    if (nearest) {
      p.angle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    } else if (mLen > 0.12) {
      p.angle = Math.atan2(my, mx);
    }
  } else if (state.mouse.active) {
    const worldX = state.camera.x + (state.mouse.x - state.width / 2) / state.camera.zoom;
    const worldY = state.camera.y + (state.mouse.y - state.height / 2) / state.camera.zoom;
    p.angle = Math.atan2(worldY - p.y, worldX - p.x);
  }

  // Firing check — works from PUTOK button, Right Twin-Stick, OR Desktop Mouse Click!
  if (state.touch.firing || state.touch.putokHeld || state.mouse.down) {
    tryShoot();
  }

  // Active Reload progress
  if (p.reloading) {
    const w = WEAPONS[p.weaponId];
    p.reloadProgress += rawDt / w.reloadTime;
    el.reloadCursor.style.left = `${Math.min(98, p.reloadProgress * 100)}%`;
    if (p.reloadProgress >= 1) {
      finishReload(false);
    }
  }

  // 3. Detect Closest Takedown Target & Nearby Pickup
  p.takedownCooldown = Math.max(0, p.takedownCooldown - rawDt);
  state.takedownTarget = null;
  let minTd = 112;
  for (const e of p.takedownCooldown > 0 ? [] : state.enemies) {
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d < minTd) {
      minTd = d;
      state.takedownTarget = e;
    }
  }
  state.nearbyPickup = null;
  for (const pk of state.pickups) {
    const d = Math.hypot(pk.x - p.x, pk.y - p.y);
    if (d < 46) {
      // Auto-collect medkits & ammo smoothly on touch!
      collectPickup(pk);
      break;
    } else if (d < 92) {
      state.nearbyPickup = pk;
    }
  }

  // Light up mobile GUN-FU button when ready!
  const tdReady = !!state.takedownTarget;
  el.tbtnTakedown.classList.toggle('ready', tdReady || !!state.nearbyPickup);
  el.tbtnTakedownLabel.textContent = tdReady ? 'TAKEDOWN!' : state.nearbyPickup ? 'KUNIN' : 'GUN-FU';
  el.tbtnReload.classList.toggle('urgent', p.inventory[p.weaponId].mag <= Math.ceil(WEAPONS[p.weaponId].magSize * 0.25));

  // 4. Update Thrown Guns
  for (let i = state.thrownGuns.length - 1; i >= 0; i--) {
    const tg = state.thrownGuns[i];
    tg.x += tg.vx * dt;
    tg.y += tg.vy * dt;
    tg.spin += dt * 24;
    tg.life -= dt;
    let remove = tg.life <= 0 || !!collidesObstacle(tg.x, tg.y, 10);
    for (const e of state.enemies) {
      if (Math.hypot(tg.x - e.x, tg.y - e.y) < e.radius + 12) {
        e.stunTimer = e.type === 'boss' ? 0.7 : 2.6; // Don Carlo shrugs it off
        damageEnemy(e, 38, true, 'BATO STUN!');
        komiks.word(e.x, e.y - 20, pick(WORDS.metal), { size: 44, color: '#8ef6ff' });
        sound.playTakedown();
        spawnSparks(e.x, e.y, 0, 12, '#ff9a2e');
        remove = true;
        break;
      }
    }
    if (remove) state.thrownGuns.splice(i, 1);
  }

  // 5. Update Living Manila Street Life (Aspins, Puspins, Tambays, Random Snatchers!)
  updateStreetNPCs(dt);

  // 5.5 Update Enemies & Boss AI
  updateEnemies(dt);

  // 6. Update Bullets
  updateBullets(dt);

  // 7. Particles, Float Texts, Speech Bubbles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += (pt.vx || 0) * dt;
    pt.y += (pt.vy || 0) * dt;
    if (pt.ring) pt.size += pt.grow * dt;
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floatTexts.length - 1; i >= 0; i--) {
    const ft = state.floatTexts[i];
    ft.y -= 38 * rawDt;
    ft.life -= rawDt;
    if (ft.life <= 0) state.floatTexts.splice(i, 1);
  }
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    if (b.followPlayer) { b.x = p.x; b.y = p.y - 26; }
    b.life -= rawDt;
    if (b.life <= 0) state.bubbles.splice(i, 1);
  }

  // 8. Combo & UI Timers
  if (state.combo > 0) {
    state.comboTimer -= rawDt;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      state.comboTimer = 0;
    }
  }
  if (state.commsTimer > 0) {
    state.commsTimer -= rawDt;
    if (state.commsTimer <= 0) el.commsBanner.classList.add('hidden');
  }
  if (state.bannerTimer > 0) {
    state.bannerTimer -= rawDt;
    if (state.bannerTimer <= 0) el.centerBanner.classList.add('hidden');
  }

  // 9. Camera Smooth Follow + Subtle Look-Ahead + Bounds Clamp + Shake Decay
  const lookAhead = state.touchEnabled ? 34 : 52;
  const targetCamX = p.x + Math.cos(p.angle) * lookAhead;
  const targetCamY = p.y + Math.sin(p.angle) * lookAhead;
  state.camera.x += (targetCamX - state.camera.x) * Math.min(1, rawDt * 7.5);
  state.camera.y += (targetCamY - state.camera.y) * Math.min(1, rawDt * 7.5);
  const halfViewW = (state.width / state.camera.zoom) * 0.42;
  const halfViewH = (state.height / state.camera.zoom) * 0.42;
  if (state.stage.width > halfViewW * 2) {
    state.camera.x = Math.max(halfViewW - 60, Math.min(state.stage.width - halfViewW + 60, state.camera.x));
  } else {
    state.camera.x = state.stage.width / 2;
  }
  if (state.stage.height > halfViewH * 2) {
    state.camera.y = Math.max(halfViewH - 60, Math.min(state.stage.height - halfViewH + 60, state.camera.y));
  } else {
    state.camera.y = state.stage.height / 2;
  }
  state.camera.shake = Math.max(0, state.camera.shake - rawDt * 42);
  state.camera.shakeX = (Math.random() - 0.5) * state.camera.shake * 2;
  state.camera.shakeY = (Math.random() - 0.5) * state.camera.shake * 2;

  // 10. Wave / Stage Progression Check
  if (state.enemies.length === 0) {
    if (state.waveClearDelay === 0) {
      state.waveClearDelay = 2.0;
      sayLine('INDAUN', pick(TAGALOG_LINES.waveClear), false, true);
      pulsePortrait('hyped', 'APPRVD');
      spawnMedkit(state.stage.width / 2, state.stage.height / 2);
    } else {
      state.waveClearDelay -= rawDt;
      if (state.waveClearDelay <= 0) {
        state.waveClearDelay = 0;
        advanceWave();
      }
    }
  }

  updateHUD();
}

// ==================== LIVING MANILA STREET NPCs (ASPINS, PUSPINS, TAMBAYS, SNATCHERS) ====================
function spawnStreetLife(stage) {
  const { id, width: w, height: h } = stage;
  const isOutdoor = id === 1 || id === 3;
  const dogCount = id === 1 ? 3 : id === 3 ? 1 : 1;
  const catCount = id === 1 ? 3 : id === 3 ? 2 : 1;
  const tambayCount = id === 1 ? 4 : isOutdoor ? 2 : 2;

  const dogPalettes = [
    { coat: '#c68642', spot: '#6b3e1b', earColor: '#5c3317' },
    { coat: '#d4a373', spot: '#f7f2e7', earColor: '#8b5e34' },
    { coat: '#8d5524', spot: '#2c1810', earColor: '#2c1810' }
  ];
  const catPalettes = [
    { coat: '#ff8c32', stripe: '#b84a00' },
    { coat: '#f7f2e7', stripe: '#27272a' },
    { coat: '#d4a373', stripe: '#5c3d2e' }
  ];
  const sandoColors = ['#f7f2e7', '#ef4444', '#3b82f6', '#facc15', '#a3e635'];

  // Spawn Aspin Street Dogs (trotting near sidewalks & jeepneys)
  for (let i = 0; i < dogCount; i++) {
    const pal = dogPalettes[i % dogPalettes.length];
    const x = 160 + Math.random() * (w - 320);
    const y = i % 2 === 0 ? 95 + Math.random() * 80 : h - 140 + Math.random() * 60;
    state.npcs.push({
      kind: 'aspin',
      x, y,
      radius: 14,
      angle: Math.random() * Math.PI * 2,
      targetAngle: Math.random() * Math.PI * 2,
      speed: 78 + Math.random() * 26,
      moveTimer: 1 + Math.random() * 2.5,
      pauseTimer: 0,
      stepPhase: Math.random() * 6,
      petCooldown: 0,
      excited: false,
      seed: Math.random() * 20,
      ...pal
    });
  }

  // Spawn Puspin Street Cats (prowling curbs, sari-sari & crosswalks)
  for (let i = 0; i < catCount; i++) {
    const pal = catPalettes[i % catPalettes.length];
    const x = 140 + Math.random() * (w - 280);
    const y = i % 2 === 0 ? 78 + Math.random() * 50 : h - 105 + Math.random() * 45;
    state.npcs.push({
      kind: 'puspin',
      x, y,
      radius: 11,
      angle: Math.random() * Math.PI * 2,
      targetAngle: Math.random() * Math.PI * 2,
      speed: 92 + Math.random() * 35,
      moveTimer: 0.8 + Math.random() * 2,
      pauseTimer: 0.5 + Math.random() * 1.5,
      stepPhase: Math.random() * 6,
      petCooldown: 0,
      seed: Math.random() * 20,
      ...pal
    });
  }

  // Spawn Manila Tambays chilling along sidewalks / outside sari-sari!
  for (let i = 0; i < tambayCount; i++) {
    const topSide = i % 2 === 0;
    const x = 180 + (i * ((w - 360) / Math.max(1, tambayCount - 1))) + (Math.random() - 0.5) * 60;
    const y = topSide ? 42 : h - 36;
    state.npcs.push({
      kind: 'tambay',
      x: Math.max(90, Math.min(w - 90, x)),
      y,
      homeY: y,
      radius: 16,
      angle: topSide ? Math.PI / 2 : -Math.PI / 2,
      shirt: sandoColors[i % sandoColors.length],
      stepPhase: Math.random() * 6,
      panicking: false,
      panicDir: Math.random() < 0.5 ? -1 : 1,
      panicTimer: 0,
      talkCooldown: 3 + Math.random() * 6
    });
  }
}

function spawnRandomSnatcher() {
  const { width: w, height: h } = state.stage;
  const fromLeft = Math.random() < 0.5;
  const laneY = 175 + Math.random() * (h - 350);
  const snatcher = {
    kind: 'snatcher',
    x: fromLeft ? 32 : w - 32,
    y: laneY,
    dir: fromLeft ? 1 : -1,
    angle: fromLeft ? 0 : Math.PI,
    radius: 18,
    speed: 255,
    hp: 40,
    hurtFlash: 0,
    stepPhase: 0,
    zigTimer: 0.6
  };
  state.npcs.push(snatcher);
  addBubble(snatcher.x + snatcher.dir * 45, snatcher.y - 34, pick(TAGALOG_LINES.snatcherRun), false);
  sound.playDodge();
}

function hitSnatcher(n, dmg) {
  n.hp -= dmg;
  n.hurtFlash = 0.1;
  sound.playHit(true);
  spawnSparks(n.x, n.y, Math.random() * Math.PI * 2, 10, '#facc15');
  addFloatText(n.x, n.y - 26, `${Math.round(dmg)}`, '#facc15', false);

  if (n.hp <= 0) {
    const idx = state.npcs.indexOf(n);
    if (idx >= 0) state.npcs.splice(idx, 1);
    state.score += 500;
    sound.playKill(8);
    addCameraShake(9);
    spawnRing(n.x, n.y, '#facc15', 58);
    addFloatText(n.x, n.y - 40, 'SNATCHER HULI! +500!', '#facc15', true);
    sayLine('INDAUN', pick(TAGALOG_LINES.snatcherCaught), false, true);
    pulsePortrait('hyped', 'HULI!');
    // Guaranteed street justice reward: Kape medkit or random weapon!
    if (state.player.hp < 80) {
      spawnMedkit(n.x, n.y);
    } else {
      spawnWeaponPickup(n.x, n.y, pick(['shotgun', 'smg', 'dart', 'pencil']));
    }
    updateHUD();
  }
}

function updateStreetNPCs(dt) {
  const p = state.player;
  const { width: w, height: h, id } = state.stage;

  // Periodic random Snatcher dash-by (more frequent on outdoor stages!)
  state.snatcherTimer -= dt;
  const hasSnatcher = state.npcs.some(n => n.kind === 'snatcher');
  if (state.snatcherTimer <= 0 && !hasSnatcher && state.enemies.length > 0) {
    spawnRandomSnatcher();
    state.snatcherTimer = id === 1 ? (14 + Math.random() * 8) : (20 + Math.random() * 10);
  }

  for (let i = state.npcs.length - 1; i >= 0; i--) {
    const n = state.npcs[i];

    // 1. ASPIN DOGS & PUSPIN CATS (Wholesome, 100% bullet-safe!)
    if (n.kind === 'aspin' || n.kind === 'puspin') {
      n.petCooldown = Math.max(0, n.petCooldown - dt);
      const distP = Math.hypot(p.x - n.x, p.y - n.y);
      n.excited = distP < 120;

      // John Wick wholesome morale bonus when walking close to Bantay / Muning!
      if (distP < 64 && n.petCooldown <= 0) {
        n.petCooldown = 14;
        p.focus = Math.min(p.maxFocus, p.focus + 10);
        addBubble(n.x, n.y - 22, n.kind === 'aspin' ? 'AW! AW! 🐾' : 'MEOW~ 🐾', false);
        addFloatText(n.x, n.y - 32, '+10 POKUS!', '#a3e635', false);
        if (Math.random() < 0.7) {
          sayLine('INDAUN', pick(n.kind === 'aspin' ? TAGALOG_LINES.petDog : TAGALOG_LINES.petCat), false, false);
        }
      }

      // Scatter safely away if gunfire passes close!
      let scared = false;
      for (const b of state.bullets) {
        if (Math.hypot(b.x - n.x, b.y - n.y) < 85) {
          n.targetAngle = Math.atan2(n.y - b.y, n.x - b.x);
          n.pauseTimer = 0;
          n.moveTimer = 1.0;
          scared = true;
          break;
        }
      }

      if (n.pauseTimer > 0) {
        n.pauseTimer -= dt;
      } else {
        n.moveTimer -= dt;
        if (n.moveTimer <= 0) {
          n.targetAngle = Math.random() * Math.PI * 2;
          n.moveTimer = 1.4 + Math.random() * 2.4;
          n.pauseTimer = Math.random() < 0.45 ? 0.8 + Math.random() * 1.4 : 0;
        }
        n.angle += angleDiff(n.angle, n.targetAngle) * Math.min(1, dt * 6);
        const spd = n.speed * (scared ? 1.85 : 1.0);
        moveWithCollisions(n, Math.cos(n.angle) * spd * dt, Math.sin(n.angle) * spd * dt);
        n.stepPhase += dt * (scared ? 18 : 11);
      }
      continue;
    }

    // 2. MANILA TAMBAYS (Sidewalk spectators — cheer Indaun or panic-jog on gunfire!)
    if (n.kind === 'tambay') {
      n.talkCooldown = Math.max(0, n.talkCooldown - dt);
      let danger = false;
      for (const b of state.bullets) {
        if (Math.hypot(b.x - n.x, b.y - n.y) < 120) {
          danger = true;
          n.panicDir = n.x > b.x ? 1 : -1;
          break;
        }
      }
      if (danger) {
        n.panicking = true;
        n.panicTimer = 1.8;
        if (n.talkCooldown <= 0) {
          n.talkCooldown = 6 + Math.random() * 5;
          addBubble(n.x, n.y - 26, pick(TAGALOG_LINES.tambayPanic), false);
        }
      }

      if (n.panicTimer > 0) {
        n.panicTimer -= dt;
        n.x = Math.max(70, Math.min(w - 70, n.x + n.panicDir * 135 * dt));
        n.angle = n.panicDir > 0 ? 0 : Math.PI;
        n.stepPhase += dt * 14;
        if (n.x <= 75 || n.x >= w - 75) n.panicDir *= -1;
      } else {
        n.panicking = false;
        // Watch Indaun in awe!
        n.angle = Math.atan2(p.y - n.y, p.x - n.x);
        if (n.talkCooldown <= 0 && state.combo >= 2) {
          n.talkCooldown = 9 + Math.random() * 6;
          addBubble(n.x, n.y - 26, pick(TAGALOG_LINES.tambayCheer), false);
        }
      }
      continue;
    }

    // 3. RANDOM STREET SNATCHER (Dashes across the street — shoot for +500 & loot!)
    if (n.kind === 'snatcher') {
      n.hurtFlash = Math.max(0, n.hurtFlash - dt);
      n.zigTimer -= dt;
      if (n.zigTimer <= 0) {
        n.zigTimer = 0.45 + Math.random() * 0.4;
        n.zigY = (Math.random() - 0.5) * 140;
      }
      const vx = n.dir * n.speed;
      const vy = n.zigY || 0;
      n.angle = Math.atan2(vy, vx);
      const nextX = n.x + vx * dt;
      const nextY = Math.max(85, Math.min(h - 85, n.y + vy * dt));
      if (!collidesObstacle(nextX, nextY, n.radius)) {
        n.x = nextX;
        n.y = nextY;
      } else {
        n.y = Math.max(85, Math.min(h - 85, n.y + (n.y < h / 2 ? 120 : -120) * dt));
        n.x += vx * 0.5 * dt;
      }
      n.stepPhase += dt * 20;

      // Sprinting dust puff
      if (Math.random() < 0.25) {
        state.particles.push({ x: n.x, y: n.y + 8, vx: -vx * 0.2, vy: (Math.random() - 0.5) * 20, size: 3.5, color: '#f7f2e7', life: 0.25, maxLife: 0.25 });
      }

      // Escaped off the far edge of the street!
      if ((n.dir > 0 && n.x > w - 18) || (n.dir < 0 && n.x < 18)) {
        addFloatText(Math.max(80, Math.min(w - 80, n.x)), n.y - 24, 'NAKALUSOT ANG SNATCHER!', '#fb7185', false);
        state.npcs.splice(i, 1);
      }
    }
  }
}

function updateEnemies(dt) {
  const p = state.player;
  for (const e of [...state.enemies]) {
    e.hurtFlash = Math.max(0, e.hurtFlash - dt);

    // Suction Dart countdown -> BOOM!
    if (e.stuckDart > 0) {
      e.stuckDart -= dt;
      if (e.stuckDart <= 0) {
        detonateSuctionDart(e);
        if (e.hp <= 0) continue;
      }
    }

    if (e.stunTimer > 0) {
      e.stunTimer -= dt;
      continue;
    }

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const angleToP = Math.atan2(dy, dx);
    e.angle = angleToP;

    // Movement behavior
    e.strafeTimer -= dt;
    if (e.strafeTimer <= 0) {
      e.strafeDir *= -1;
      e.strafeTimer = 1.2 + Math.random() * 1.8;
    }

    let moveX = 0, moveY = 0;
    const preferredDist = e.melee ? 10 : e.sniper ? 420 : e.type === 'shotgunner' ? 190 : 270;
    if (dist > preferredDist) {
      moveX += (dx / dist);
      moveY += (dy / dist);
    } else if (!e.melee && dist < preferredDist * 0.65) {
      moveX -= (dx / dist) * 0.7;
      moveY -= (dy / dist) * 0.7;
    }
    // Tactical strafing so firefights feel dynamic
    if (!e.melee) {
      moveX += (-dy / dist) * 0.55 * e.strafeDir;
      moveY += (dx / dist) * 0.55 * e.strafeDir;
    }

    // Soft separation between enemies
    for (const other of state.enemies) {
      if (other === e) continue;
      const sx = e.x - other.x, sy = e.y - other.y;
      const sd = Math.hypot(sx, sy);
      if (sd > 0 && sd < e.radius + other.radius + 10) {
        moveX += (sx / sd) * 0.9;
        moveY += (sy / sd) * 0.9;
      }
    }

    const mLen = Math.hypot(moveX, moveY) || 1;
    moveWithCollisions(e, (moveX / mLen) * e.speed * dt + state.hazard.wind * (e.type === 'boss' || e.type === 'heavy' ? 20 : 60) * dt, (moveY / mLen) * e.speed * dt);

    // Boss special patterns
    if (e.type === 'boss') {
      el.bossFill.style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
      el.bossHpPct.textContent = `${Math.max(0, Math.ceil((e.hp / e.maxHp) * 100))}%`;
      e.bossActionTimer -= dt;
      if (e.bossActionTimer <= 0) {
        e.bossActionTimer = e.phase === 2 ? 2.4 : 3.4;
        // 360 Radial Shotgun Ring Burst!
        const ringCount = e.phase === 2 ? 14 : 10;
        for (let k = 0; k < ringCount; k++) {
          const a = angleToP + (k / ringCount) * Math.PI * 2;
          spawnEnemyBullet(e, a, 430, 11, '#ffd166');
        }
        sound.playShot('shotgun');
        addCameraShake(8);
      }
    }

    // Standard attack / shooting
    e.fireTimer -= dt;
    const range = state.hazard.dark > 0.6 ? e.range * 0.6 : e.range; // they can't see far in a brownout either
    if (e.sniper && e.fireTimer < 0.75 && dist < range && lineOfSight(e.x, e.y, p.x, p.y)) {
      e.laserTelegraph = 0.2;
    } else {
      e.laserTelegraph = Math.max(0, e.laserTelegraph - dt);
    }

    if (e.fireTimer <= 0 && dist < range) {
      if (e.melee) {
        damagePlayer(e.dmg);
        e.fireTimer = e.fireRate;
      } else if (lineOfSight(e.x, e.y, p.x, p.y)) {
        for (let i = 0; i < e.pellets; i++) {
          const sp = (Math.random() - 0.5) * (e.spread + state.hazard.dark * 0.3);
          spawnEnemyBullet(e, angleToP + sp, e.bSpeed, e.dmg, e.bColor);
        }
        sound.playShot(e.type === 'shotgunner' ? 'shotgun' : 'smg');
        e.fireTimer = e.type === 'boss' ? (e.phase === 2 ? 0.19 : 0.28) : e.fireRate + Math.random() * 0.35;
      }
    }
  }
}

function spawnEnemyBullet(e, angle, speed, dmg, color) {
  state.bullets.push({
    x: e.x + Math.cos(angle) * (e.radius + 8),
    y: e.y + Math.sin(angle) * (e.radius + 8),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    damage: dmg,
    fromPlayer: false,
    color,
    tracerLen: 18,
    life: 2.2
  });
}

function updateBullets(dt) {
  const { width: w, height: h } = state.stage;
  const p = state.player;

  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    if (state.hazard.wind) {
      b.vx += state.hazard.wind * 420 * dt;
      b.angle = Math.atan2(b.vy, b.vx);
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;

    if (b.incendiary && Math.random() < 0.45) {
      state.particles.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, size: 3.5, color: '#ff6a00', life: 0.22, maxLife: 0.22 });
    }

    // Arena walls
    if (b.life <= 0 || b.x < 6 || b.x > w - 6 || b.y < 6 || b.y > h - 6) {
      spawnSparks(b.x, b.y, b.angle + Math.PI, 4, b.color);
      state.bullets.splice(i, 1);
      continue;
    }

    // Obstacles & Breakable VIP Glass!
    const obs = collidesObstacle(b.x, b.y, 4);
    if (obs) {
      if (obs.type === 'glass') {
        obs.hp -= b.damage;
        spawnSparks(b.x, b.y, b.angle + Math.PI, 7, '#8ef6ff');
        if (obs.hp <= 0) {
          obs.broken = true;
          sound.playGlassShatter();
          komiks.word(obs.x + obs.w / 2, obs.y + obs.h / 2, pick(WORDS.glass), { size: 46, color: '#8ef6ff' });
          addCameraShake(6);
          for (let g = 0; g < 14; g++) {
            addDecal({
              type: 'glass',
              x: obs.x + Math.random() * obs.w,
              y: obs.y + Math.random() * obs.h,
              r: 4 + Math.random() * 5,
              angle: Math.random() * Math.PI,
              alpha: 0.72
            });
          }
        }
      } else if (obs.type === 'kwek') {
        obs.hp -= b.damage;
        spawnSparks(b.x, b.y, b.angle + Math.PI, 6, '#ff8a1f');
        if (obs.hp <= 0) explodeKwekCart(obs);
      } else {
        spawnSparks(b.x, b.y, b.angle + Math.PI, 5, '#ffd166');
      }
      state.bullets.splice(i, 1);
      continue;
    }

    if (b.fromPlayer) {
      let consumed = false;
      for (const e of [...state.enemies]) {
        if (b.hitIds.has(e)) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + 7) {
          b.hitIds.add(e);
          // Knockback punch
          moveWithCollisions(e, Math.cos(b.angle) * (b.knockback * 0.04), Math.sin(b.angle) * (b.knockback * 0.04));
          spawnSparks(b.x, b.y, b.angle, 7, b.color);

          if (b.isDart) {
            e.stuckDart = 0.85;
            komiks.word(e.x, e.y - 14, pick(WORDS.dart), { size: 32, color: '#ff8a9a' });
            e.stunTimer = Math.max(e.stunTimer, 0.95);
            addBubble(p.x, p.y - 30, pick(TAGALOG_LINES.dartStick), true);
          }

          damageEnemy(e, b.damage, b.isCrit);

          if (b.pierce > 0) {
            b.pierce--;
          } else {
            consumed = true;
            break;
          }
        }
      }
      // Also allow busting fleeing Snatchers for +500 bonus & loot! (Dogs, cats & tambays stay 100% safe!)
      if (!consumed) {
        for (const n of [...state.npcs]) {
          if (n.kind !== 'snatcher' || b.hitIds.has(n)) continue;
          if (Math.hypot(b.x - n.x, b.y - n.y) < 24) {
            b.hitIds.add(n);
            hitSnatcher(n, b.damage);
            consumed = true;
            break;
          }
        }
      }
      if (consumed) state.bullets.splice(i, 1);
    } else {
      // Enemy bullet hitting Indaun
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.radius + 4) {
        if (p.dodgeTimer > 0) {
          // Stylish dodge deflection spark!
          spawnSparks(b.x, b.y, b.angle + Math.PI, 6, '#00e5ff');
        } else {
          damagePlayer(b.damage);
          state.bullets.splice(i, 1);
        }
      }
    }
  }
}

function advanceWave() {
  if (state.mode === 'endless') {
    state.endlessWave++;
    if (state.endlessWave % 2 === 1) {
      state.stageIndex = (state.stageIndex + 1) % STAGES.length;
      loadStage(state.stageIndex, false);
    } else {
      el.stagePill.textContent = `WAVE ${state.endlessWave}`;
      showCenterBanner(`SURVIVAL WAVE ${state.endlessWave}`, 'DAGDAG KALABAN!', '"Sige lang, kaya \'yan!"', 1.8);
      spawnCurrentWave();
    }
    return;
  }

  state.waveIndex++;
  if (state.waveIndex < state.stage.waves.length) {
    showCenterBanner(`WAVE ${state.waveIndex + 1}`, 'REINFORCEMENTS!', '"May pahabol pa pala!"', 1.8);
    spawnCurrentWave();
  } else {
    state.stageIndex++;
    if (state.stageIndex < STAGES.length) {
      loadStage(state.stageIndex, false);
    } else {
      endGame(true);
    }
  }
}

function endGame(victory) {
  resetAllInputs();
  komiks.reset();
  state.screen = 'end';
  state.victory = victory;
  sound.stopMusic();
  if (victory) clearSavedCheckpoint();
  state.bulletTime = false;
  state.bulletTimeToggle = false;
  sound.setBulletTime(false);
  el.fxOverlay.classList.remove('bullet-time');
  el.hud.classList.add('hidden');
  el.screenEnd.classList.remove('hidden');

  saveHighScore();

  const [sp, sr, ar, br] = RANK_SCORES[state.mode];
  const rank = state.score >= sp ? 'S+' : state.score >= sr ? 'S' : state.score >= ar ? 'A' : state.score >= br ? 'B' : 'C';
  el.statScore.textContent = state.score.toLocaleString();
  el.statKills.textContent = state.kills;
  el.statCombo.textContent = `x${state.maxCombo}`;
  el.statTakedowns.textContent = state.takedowns;
  el.statCrits.textContent = state.crits;
  el.statRank.textContent = rank;

  // Story deaths restart the current stage by default
  const cp = !victory && state.mode === 'story' ? state.checkpoint : null;
  el.retryLabel.textContent = cp && cp.stageIndex > 0 ? `🔥 ULITIN ANG STAGE ${cp.stageIndex + 1}` : '🔥 PUTOKAN ULIT!';
  el.btnFresh.classList.toggle('hidden', !(cp && cp.stageIndex > 0));
  makeKomiksPage(rank);

  if (victory) {
    el.endEyebrow.classList.remove('hidden');
    el.endEyebrow.textContent = 'MISYON TAPOS · MAYNILA SAVED!';
    el.endTitle.textContent = 'INDAUN APPROVED!';
    el.endQuote.textContent = `"${pick(TAGALOG_LINES.victory)}"`;
    el.endStamp.textContent = 'INDAUN APPROVED ✓';
    sound.playVoice('INDAUN APPROVED!! WALANG MAKAKAPIGIL!', true);
    el.endImg.classList.remove('hidden');
    el.endVideo.classList.add('hidden');
  } else {
    el.endEyebrow.textContent = '';
    el.endEyebrow.classList.add('hidden');
    el.endTitle.textContent = 'INYAAAA...';
    const lastWords = pick(TAGALOG_LINES.gameOver);
    el.endQuote.textContent = `"${lastWords}"`;
    sound.playVoice(lastWords, true);
    el.endStamp.textContent = 'BAWI TAYO!';
    // Play uploaded Indaun-Manila-Sigh.mp4 reaction clip if decodable, else keep crisp portrait!
    el.endVideo.currentTime = 0;
    const playPromise = el.endVideo.play();
    if (playPromise) {
      playPromise.then(() => {
        el.endVideo.classList.remove('hidden');
        el.endImg.classList.add('hidden');
      }).catch(() => {
        el.endImg.classList.remove('hidden');
        el.endVideo.classList.add('hidden');
      });
    }
  }
}

// ==================== SHAREABLE SCORE CARD ====================
// Built as soon as the run ends: phones only open the share sheet straight from a tap.
let share = null;

// Photograph the fight without its text on top, then put the frame back
function snapMoments() {
  const { bubbles, floatTexts } = state;
  state.bubbles = [];
  state.floatTexts = [];
  renderGame(ctx, state, state.width, state.height);
  moments.snap(canvas, state);
  state.bubbles = bubbles;
  state.floatTexts = floatTexts;
  renderGame(ctx, state, state.width, state.height);
}

// The end screen is a komiks page of the run, and that page is also the picture to share
async function makeKomiksPage(rank) {
  const mine = share = newShare(rank);
  el.endCard.classList.add('komiks');
  el.endCard.classList.remove('done');
  moments.ask('last', 1, [state.player]);
  snapMoments();
  const run = {
    score: state.score, rank, kills: state.kills, combo: state.maxCombo, takedowns: state.takedowns, crits: state.crits,
    victory: state.victory, headline: runHeadline()
  };
  el.endPage.setAttribute('aria-label', `Komiks ng laban mo. ${run.headline}. Score ${run.score.toLocaleString()}, rank ${rank}, naubos ${run.kills}, max combo ${run.combo}, gun-fu ${run.takedowns}, crits ${run.crits}.`);
  try {
    const page = await showPage(el.endPage, run, (i) => {
      sound.komiks(i === 5 ? 'stamp' : 'thump', i);
      if (i === 4) el.endCard.classList.add('done');
    });
    if (!page) return;
    const blob = await new Promise(res => page.toBlob(res, 'image/jpeg', 0.92));
    if (blob && share === mine) mine.file = new File([blob], 'pewpew-komiks.jpg', { type: 'image/jpeg' });
  } catch (err) {
    console.warn('Komiks page failed, using the plain card', err);
    el.endCard.classList.remove('komiks');
    prepareShareCard(rank);
  }
}

function runHeadline() {
  return state.victory ? 'HULING KABANATA: MAYNILA SAVED!'
    : state.mode === 'endless' ? `SURVIVAL: WAVE ${state.endlessWave}`
    : `KABANATA ${state.stage.id}: ${state.stage.name}`;
}

const newShare = (rank) => ({ file: null, url: null, text: `PEW PEW! ${state.score.toLocaleString()} puntos, RANK ${rank}. Kaya mo 'to? ${GAME_URL}` });

async function prepareShareCard(rank) {
  const mine = share = { file: null, url: null, text: `PEW PEW! ${state.score.toLocaleString()} puntos, RANK ${rank}. Kaya mo 'to? ${GAME_URL}` };
  const headline = state.victory ? 'MAYNILA SAVED!'
    : state.mode === 'endless' ? `SURVIVAL · WAVE ${state.endlessWave}`
    : `STAGE ${state.stage.id} · ${state.stage.name}`;
  try {
    const blob = await makeScoreCard({
      score: state.score, rank, kills: state.kills, combo: state.maxCombo, takedowns: state.takedowns,
      headline, img: el.endImg
    });
    if (blob && share === mine) mine.file = new File([blob], 'pewpew-score.jpg', { type: 'image/jpeg' });
  } catch { /* the link can still be shared without the picture */ }
}

async function shareScore() {
  if (!share) return;
  const data = share.file ? { files: [share.file], text: share.text } : { text: share.text };
  if (navigator.share && (!share.file || (navigator.canShare && navigator.canShare(data)))) {
    try { await navigator.share(data); return; }
    catch (err) { if (err.name === 'AbortError') return; }
  }
  // No share sheet here (desktop, some in-app browsers): show the card to save instead
  if (share.file) {
    share.url = share.url || URL.createObjectURL(share.file);
    el.shareImg.src = share.url;
    el.shareSave.href = share.url;
  }
  el.shareImg.classList.toggle('hidden', !share.file);
  el.shareSave.classList.toggle('hidden', !share.file);
  el.shareLinkLabel.textContent = 'KOPYAHIN ANG LINK';
  el.screenShare.classList.remove('hidden');
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(share.text);
    el.shareLinkLabel.textContent = 'NAKOPYA NA! ✓';
  } catch {
    el.shareLinkLabel.textContent = GAME_URL.replace('https://', '');
  }
}

// ==================== HUD & VISUAL HELPERS ====================
function updateHUD() {
  const p = state.player;
  if (!p) return;
  const w = WEAPONS[p.weaponId];
  const inv = p.inventory[p.weaponId];

  el.hpFill.style.width = `${(p.hp / p.maxHp) * 100}%`;
  el.hpText.textContent = `${Math.ceil(p.hp)}`;
  el.focusFill.style.width = `${(p.focus / p.maxFocus) * 100}%`;
  el.focusText.textContent = `${Math.floor(p.focus)}%`;

  el.scoreVal.textContent = String(state.score).padStart(6, '0');
  el.waveVal.textContent = `KALABAN: ${state.enemies.length}`;

  if (state.combo > 0) {
    el.comboBox.classList.add('active');
    el.comboMult.textContent = `x${state.combo}`;
    el.comboRank.textContent = getComboRank(state.combo).label;
    el.comboTimerFill.style.width = `${(state.comboTimer / 4.2) * 100}%`;
  } else {
    el.comboBox.classList.remove('active');
    el.comboTimerFill.style.width = '0%';
  }

  el.weaponName.textContent = w.name;
  el.ammoMag.textContent = inv.mag;
  el.ammoMag.classList.toggle('low', inv.mag <= Math.ceil(w.magSize * 0.25));
  el.ammoRes.textContent = w.infiniteReserve ? '∞' : inv.reserve;

  // Compact ammo pips (up to 16 pips)
  const pipCount = Math.min(w.magSize, 16);
  const filled = Math.ceil((inv.mag / w.magSize) * pipCount);
  if (el.ammoPips.children.length !== pipCount) {
    el.ammoPips.innerHTML = '';
    for (let i = 0; i < pipCount; i++) {
      const d = document.createElement('div');
      d.className = 'ammo-pip';
      el.ammoPips.appendChild(d);
    }
  }
  for (let i = 0; i < pipCount; i++) {
    el.ammoPips.children[i].classList.toggle('spent', i >= filled);
  }
}

function renderWeaponSlots() {
  const p = state.player;
  if (!p) return;
  el.weaponSlots.innerHTML = '';
  for (const id of WEAPON_ORDER) {
    const w = WEAPONS[id];
    const inv = p.inventory[id];
    const btn = document.createElement('button');
    btn.className = `weapon-slot${inv.owned ? ' owned' : ''}${p.weaponId === id ? ' active' : ''}`;
    btn.textContent = w.short;
    btn.addEventListener('touchstart', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (inv.owned) switchWeapon(id);
    }, { passive: false });
    btn.addEventListener('mousedown', (ev) => {
      ev.stopPropagation();
      if (inv.owned) switchWeapon(id);
    });
    el.weaponSlots.appendChild(btn);
  }
}

function sayLine(speaker, text, isEnemy = false, alsoBubble = false) {
  if (state.quiet && !isEnemy) return;
  if (alsoBubble && speaker === 'INDAUN' && state.player) { // his bubble says it; no need for the banner too
    addBubble(state.player.x, state.player.y - 30, text, true);
    return;
  }
  el.commsSpeaker.textContent = speaker;
  el.commsLine.textContent = `"${text}"`;
  el.commsBanner.classList.toggle('enemy', isEnemy);
  el.commsBanner.classList.remove('hidden');
  state.commsTimer = 3.2;
  if (speaker === 'INDAUN') sound.playVoice(text);
}

function showCenterBanner(sub, main, quote, duration = 2.2) {
  el.centerSub.textContent = sub;
  el.centerMain.textContent = main;
  el.centerQuote.textContent = quote;
  el.centerBanner.classList.remove('hidden');
  state.bannerTimer = duration;
}

function pulsePortrait(cls, badge) {
  el.portraitFrame.classList.remove('hyped', 'hurt');
  void el.portraitFrame.offsetWidth;
  el.portraitFrame.classList.add(cls);
  el.portraitBadge.textContent = badge;
  setTimeout(() => {
    el.portraitFrame.classList.remove('hyped', 'hurt');
    el.portraitBadge.textContent = 'OK';
  }, 550);
}

function addCameraShake(amt) {
  state.camera.shake = Math.min(28, Math.max(state.camera.shake, amt));
}

function addDecal(d) {
  state.decals.push(d);
  if (state.decals.length > 180) state.decals.shift();
}

function spawnSparks(x, y, angle, count, color) {
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * 1.6;
    const sp = 90 + Math.random() * 280;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 2 + Math.random() * 3.5,
      color,
      life: 0.2 + Math.random() * 0.25,
      maxLife: 0.45
    });
  }
}

function spawnRing(x, y, color, maxSize) {
  state.particles.push({
    x, y,
    ring: true,
    size: 10,
    grow: maxSize * 4.5,
    color,
    lineWidth: 3.5,
    life: 0.24,
    maxLife: 0.24
  });
}

function addFloatText(x, y, text, color, big = false) {
  state.floatTexts.push({ x, y, text, color, big, life: 0.72, maxLife: 0.72 });
}

function addBubble(x, y, text, isPlayer = false) {
  if (state.quiet) return;
  if (isPlayer) {
    // Keep only one player bubble at a time so it stays ultra-readable!
    state.bubbles = state.bubbles.filter(b => !b.followPlayer);
    sound.playVoice(text);
  }
  state.bubbles.push({ x, y, text, isPlayer, followPlayer: isPlayer, life: 1.9 });
}

function angleDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// ==================== MOBILE MULTI-TOUCH TWIN-STICK INPUT (NATIVE TOUCHEVENTS + ANTI-STUCK) ====================
const STICK_MAX_R = 46;

function resetMoveStick() {
  state.touch.moveId = null;
  state.touch.moveX = 0;
  state.touch.moveY = 0;
  el.moveBase.classList.add('hidden');
  el.moveHint.classList.remove('active-hide');
  el.moveNub.style.transform = 'translate(0px, 0px)';
}

function resetAimStick() {
  state.touch.aimId = null;
  state.touch.aimX = 0;
  state.touch.aimY = 0;
  state.touch.firing = false;
  el.aimBase.classList.add('hidden');
  el.aimBase.classList.remove('firing');
  el.aimHint.classList.remove('active-hide');
  el.aimNub.style.transform = 'translate(0px, 0px)';
}

function resetPutokBtn() {
  state.touch.putokId = null;
  state.touch.putokHeld = false;
  el.tbtnPutok.classList.remove('pressed');
}

function resetTouchInputs() {
  resetMoveStick();
  resetAimStick();
  resetPutokBtn();
  document.querySelectorAll('.touch-btn.pressed').forEach(b => b.classList.remove('pressed'));
}

function resetAllInputs() {
  resetTouchInputs();
  state.mouse.down = false;
  state.mouse.rmb = false;
  for (const k of Object.keys(state.keys)) state.keys[k] = false;
}

function startMoveAt(id, clientX, clientY) {
  state.touch.moveId = id;
  state.touch.moveStartX = clientX;
  state.touch.moveStartY = clientY;
  state.touch.moveX = 0;
  state.touch.moveY = 0;
  el.moveBase.style.left = `${clientX}px`;
  el.moveBase.style.top = `${clientY}px`;
  el.moveBase.classList.remove('hidden');
  el.moveHint.classList.add('active-hide');
  el.moveNub.style.transform = 'translate(0px, 0px)';
}

function moveStickTo(clientX, clientY) {
  const dx = clientX - state.touch.moveStartX;
  const dy = clientY - state.touch.moveStartY;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, STICK_MAX_R);
  const a = Math.atan2(dy, dx);
  const cx = Math.cos(a) * clamped;
  const cy = Math.sin(a) * clamped;
  state.touch.moveX = cx / STICK_MAX_R;
  state.touch.moveY = cy / STICK_MAX_R;
  el.moveNub.style.transform = `translate(${cx}px, ${cy}px)`;
}

function startAimAt(id, clientX, clientY) {
  state.touch.aimId = id;
  state.touch.aimStartX = clientX;
  state.touch.aimStartY = clientY;
  state.touch.aimX = 0;
  state.touch.aimY = 0;
  state.touch.firing = true;
  state.touch.tapTime = performance.now();
  el.aimBase.style.left = `${clientX}px`;
  el.aimBase.style.top = `${clientY}px`;
  el.aimBase.classList.remove('hidden');
  el.aimBase.classList.add('firing');
  el.aimHint.classList.add('active-hide');
  el.aimNub.style.transform = 'translate(0px, 0px)';
  const worldX = state.camera.x + (clientX - state.width / 2) / state.camera.zoom;
  const worldY = state.camera.y + (clientY - state.height / 2) / state.camera.zoom;
  state.player.angle = Math.atan2(worldY - state.player.y, worldX - state.player.x);
  tryShoot();
}

function aimStickTo(clientX, clientY) {
  const dx = clientX - state.touch.aimStartX;
  const dy = clientY - state.touch.aimStartY;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, STICK_MAX_R);
  const a = Math.atan2(dy, dx);
  const cx = Math.cos(a) * clamped;
  const cy = Math.sin(a) * clamped;
  state.touch.aimX = cx / STICK_MAX_R;
  state.touch.aimY = cy / STICK_MAX_R;
  el.aimNub.style.transform = `translate(${cx}px, ${cy}px)`;
  state.touch.firing = true;
  el.aimBase.classList.add('firing');
}

// Reconcile active hardware touches so NO stick or button can EVER get stuck on iOS/Android!
function reconcileActiveTouches(ev) {
  const liveIds = new Set();
  for (let i = 0; i < ev.touches.length; i++) {
    liveIds.add(ev.touches[i].identifier);
  }
  if (state.touch.moveId !== null && !liveIds.has(state.touch.moveId)) {
    resetMoveStick();
  }
  if (state.touch.aimId !== null && !liveIds.has(state.touch.aimId)) {
    resetAimStick();
  }
  if (state.touch.putokId !== null && !liveIds.has(state.touch.putokId)) {
    resetPutokBtn();
  }
  if (ev.touches.length === 0) {
    resetTouchInputs();
  }
}

// Left Zone (TAKBO) — Native Touch + Mouse Drag Fallback
el.moveZone.addEventListener('touchstart', (ev) => {
  if (state.screen !== 'playing' || !state.touchEnabled) return;
  ev.preventDefault();
  for (const t of ev.changedTouches) {
    if (state.touch.moveId === null) {
      startMoveAt(t.identifier, t.clientX, t.clientY);
      break;
    }
  }
}, { passive: false });

el.moveZone.addEventListener('mousedown', (ev) => {
  if (state.screen !== 'playing' || !state.touchEnabled) return;
  ev.preventDefault();
  startMoveAt('mouse', ev.clientX, ev.clientY);
});

// Right Zone (TUTOK & PUTOK) — Native Touch + Mouse Drag Fallback
el.aimZone.addEventListener('touchstart', (ev) => {
  if (state.screen !== 'playing' || !state.touchEnabled) return;
  ev.preventDefault();
  for (const t of ev.changedTouches) {
    if (state.touch.aimId === null) {
      startAimAt(t.identifier, t.clientX, t.clientY);
      break;
    }
  }
}, { passive: false });

el.aimZone.addEventListener('mousedown', (ev) => {
  if (state.screen !== 'playing' || !state.touchEnabled) return;
  ev.preventDefault();
  startAimAt('mouse', ev.clientX, ev.clientY);
});

// Global touchmove/touchend/touchcancel track all fingers smoothly across the entire screen!
window.addEventListener('touchmove', (ev) => {
  if (state.screen !== 'playing') return;
  for (let i = 0; i < ev.touches.length; i++) {
    const t = ev.touches[i];
    if (t.identifier === state.touch.moveId) {
      moveStickTo(t.clientX, t.clientY);
    } else if (t.identifier === state.touch.aimId) {
      aimStickTo(t.clientX, t.clientY);
    }
  }
}, { passive: false });

window.addEventListener('touchend', reconcileActiveTouches, { passive: false });
window.addEventListener('touchcancel', reconcileActiveTouches, { passive: false });

window.addEventListener('mousemove', (ev) => {
  if (state.touch.moveId === 'mouse') moveStickTo(ev.clientX, ev.clientY);
  if (state.touch.aimId === 'mouse') aimStickTo(ev.clientX, ev.clientY);
});
window.addEventListener('mouseup', () => {
  if (state.touch.moveId === 'mouse') resetMoveStick();
  if (state.touch.aimId === 'mouse') resetAimStick();
  if (state.touch.putokId === 'mouse') resetPutokBtn();
});

// Ergonomic Touch Action Buttons (Native touchstart preventDefault -> zero iOS zoom!)
function bindActionBtn(button, fn) {
  button.addEventListener('touchstart', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (state.screen !== 'playing') return;
    button.classList.add('pressed');
    fn();
  }, { passive: false });
  button.addEventListener('touchend', (ev) => {
    ev.preventDefault();
    button.classList.remove('pressed');
  }, { passive: false });
  button.addEventListener('touchcancel', () => button.classList.remove('pressed'), { passive: false });
  button.addEventListener('mousedown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (state.screen !== 'playing') return;
    button.classList.add('pressed');
    fn();
  });
  button.addEventListener('mouseup', () => button.classList.remove('pressed'));
  button.addEventListener('mouseleave', () => button.classList.remove('pressed'));
}

bindActionBtn(el.tbtnFocus, () => toggleBulletTime());
bindActionBtn(el.tbtnDodge, () => triggerDodge());
bindActionBtn(el.tbtnTakedown, () => triggerGunFuOrPickup());
bindActionBtn(el.tbtnReload, () => startReload());
bindActionBtn(el.tbtnThrow, () => triggerGunThrow());

function startPutokHold(id) {
  state.touch.putokId = id;
  el.tbtnPutok.classList.add('pressed');
  state.touch.putokHeld = true;
  let nearest = null, minD = 780;
  for (const e of state.enemies) {
    const d = Math.hypot(e.x - state.player.x, e.y - state.player.y);
    if (d < minD) { minD = d; nearest = e; }
  }
  if (nearest) {
    state.player.angle = Math.atan2(nearest.y - state.player.y, nearest.x - state.player.x);
  }
  tryShoot();
}

// BIG PRIMARY PUTOK (HOLD TO CONTINUOUSLY FIRE!)
el.tbtnPutok.addEventListener('touchstart', (ev) => {
  ev.preventDefault();
  ev.stopPropagation();
  if (state.screen !== 'playing') return;
  const t = ev.changedTouches[0];
  if (t) startPutokHold(t.identifier);
}, { passive: false });

el.tbtnPutok.addEventListener('mousedown', (ev) => {
  ev.preventDefault();
  ev.stopPropagation();
  if (state.screen !== 'playing') return;
  startPutokHold('mouse');
});

el.reloadWrap.addEventListener('touchstart', (ev) => {
  ev.preventDefault();
  ev.stopPropagation();
  if (state.screen === 'playing') startReload();
}, { passive: false });
el.reloadWrap.addEventListener('mousedown', (ev) => {
  ev.stopPropagation();
  if (state.screen === 'playing') startReload();
});

window.addEventListener('blur', pauseGame);
window.addEventListener('pagehide', saveHighScore); // Closing the tab mid-run keeps the score too
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
});

// ==================== DESKTOP MOUSE & KEYBOARD SUPPORT ====================
window.addEventListener('keydown', (ev) => {
  state.keys[ev.code] = true;
  if (ev.code === 'Escape') {
    if (state.screen === 'playing') pauseGame();
    else if (state.screen === 'paused') resumeGame();
  }
  if (state.screen !== 'playing') return;

  if (ev.code === 'Space') { ev.preventDefault(); triggerDodge(); }
  if ((ev.code === 'KeyE' || ev.code === 'KeyF') && !ev.repeat) triggerGunFuOrPickup();
  if (ev.code === 'KeyR') startReload();
  if (ev.code === 'KeyG') triggerGunThrow();
  if (ev.code === 'KeyQ') {
    const owned = WEAPON_ORDER.filter(id => state.player.inventory[id].owned);
    const idx = owned.indexOf(state.player.weaponId);
    switchWeapon(owned[(idx + 1) % owned.length]);
  }
  if (ev.code === 'Digit1') switchWeapon('pistol');
  if (ev.code === 'Digit2') switchWeapon('shotgun');
  if (ev.code === 'Digit3') switchWeapon('smg');
  if (ev.code === 'Digit4') switchWeapon('dart');
  if (ev.code === 'Digit5') switchWeapon('pencil');
  if (ev.code === 'KeyM') toggleMusic();
});

window.addEventListener('keyup', (ev) => {
  state.keys[ev.code] = false;
});

canvas.addEventListener('mousemove', (ev) => {
  state.mouse.x = ev.clientX;
  state.mouse.y = ev.clientY;
  state.mouse.active = true;
});

canvas.addEventListener('mousedown', (ev) => {
  if (state.screen !== 'playing') return;
  if (ev.button === 0) {
    state.mouse.down = true;
    const worldX = state.camera.x + (ev.clientX - state.width / 2) / state.camera.zoom;
    const worldY = state.camera.y + (ev.clientY - state.height / 2) / state.camera.zoom;
    state.player.angle = Math.atan2(worldY - state.player.y, worldX - state.player.x);
    tryShoot();
  }
  if (ev.button === 2) { state.mouse.rmb = true; toggleBulletTime(true); }
});

window.addEventListener('mouseup', (ev) => {
  if (ev.button === 0) state.mouse.down = false;
  if (ev.button === 2) { state.mouse.rmb = false; toggleBulletTime(false); }
});

canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

// ==================== UI BUTTON WIRING ====================
function pauseGame() {
  resetAllInputs();
  if (state.screen !== 'playing') return;
  state.screen = 'paused';
  sound.stopMusic();
  el.btnStagePause.classList.toggle('hidden', state.mode !== 'story');
  el.screenPause.classList.remove('hidden');
}

function resumeGame() {
  resetAllInputs();
  if (state.screen !== 'paused') return;
  state.screen = 'playing';
  sound.startMusic();
  el.screenPause.classList.add('hidden');
}

function backToMenu() {
  saveHighScore();
  resetAllInputs();
  komiks.reset();
  state.screen = 'title';
  sound.stopMusic();
  refreshContinueButton();
  state.bulletTime = false;
  state.bulletTimeToggle = false;
  sound.setBulletTime(false);
  el.hud.classList.add('hidden');
  el.screenPause.classList.add('hidden');
  el.screenEnd.classList.add('hidden');
  el.screenTitle.classList.remove('hidden');
  el.endVideo.pause();
}

function toggleMusic() {
  sound.setMusicEnabled(!sound.musicEnabled);
  el.btnMusic.classList.toggle('muted', !sound.musicEnabled);
}

function toggleSfx() {
  sound.setSfxEnabled(!sound.sfxEnabled);
  el.btnSfx.classList.toggle('muted', !sound.sfxEnabled);
}

function bindTap(node, fn) {
  node.addEventListener('touchstart', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    fn();
  }, { passive: false });
  node.addEventListener('click', (ev) => {
    ev.stopPropagation();
    fn();
  });
}

document.getElementById('btn-play').addEventListener('click', () => startGame('story'));
document.getElementById('btn-endless').addEventListener('click', () => startGame('endless'));
document.getElementById('btn-how').addEventListener('click', () => {
  el.screenHow.classList.remove('hidden');
  document.getElementById('btn-how-close').focus({ preventScroll: true });
});
const closeHow = () => el.screenHow.classList.add('hidden');
document.getElementById('btn-how-close').addEventListener('click', closeHow);
el.screenHow.addEventListener('click', (ev) => { if (ev.target === el.screenHow) closeHow(); });
window.addEventListener('keydown', (ev) => { if (ev.code === 'Escape') closeHow(); });
document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.getElementById('btn-restart-pause').addEventListener('click', () => startGame(state.mode));
document.getElementById('btn-menu-pause').addEventListener('click', backToMenu);
document.getElementById('btn-retry').addEventListener('click', () => {
  startGame(state.mode, state.mode === 'story' && !state.victory ? state.checkpoint : null);
});
el.btnFresh.addEventListener('click', () => startGame('story'));
el.btnStagePause.addEventListener('click', () => startGame('story', state.checkpoint));
el.btnContinue.addEventListener('click', () => startGame('story', loadSavedCheckpoint()));
document.getElementById('btn-share').addEventListener('click', shareScore);
window.addEventListener('pointerdown', () => { if (komiks.cine && komiks.cine.kind === 'boss' && state.screen === 'playing') komiks.skip(); });
document.getElementById('btn-share-link').addEventListener('click', copyShareLink);
document.getElementById('btn-share-close').addEventListener('click', () => el.screenShare.classList.add('hidden'));
refreshContinueButton();
document.getElementById('btn-menu-end').addEventListener('click', backToMenu);
bindTap(el.btnPause, () => state.screen === 'playing' ? pauseGame() : resumeGame());
bindTap(el.btnMusic, toggleMusic);
bindTap(el.btnSfx, toggleSfx);
bindTap(el.btnTouchToggle, () => {
  state.touchEnabled = !state.touchEnabled;
  syncTouchModeUI();
});

// ==================== 60FPS RAF LOOP ====================
let lastTs = performance.now();
function loop(ts) {
  const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  if (state.screen === 'playing') {
    update(rawDt);
  }
  if (state.screen === 'title') drawCover(ts, state.width, state.height, state.dpr);
  if (state.stage && state.player) {
    renderGame(ctx, state, state.width, state.height);
    if (moments.want.length) snapMoments();
    komiks.draw(state, state.width, state.height);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
