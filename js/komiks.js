// KOMIKS LAYER: cut-in panels, hand-lettered sound words and the Pokus finisher.
// Everything here draws on its own canvas above the game, so the world can go
// black-and-white while the komiks art stays in colour.

export const INK = '#12151f', BONE = '#f7f2e7', TANGERINE = '#ff5a1f', YELLOW = '#ffcb47', RED = '#ff2f3f', COBALT = '#2563eb';
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.getElementById('komiks-canvas');
const screen = canvas.getContext('2d');
let ctx = screen; // the end card borrows the same pens on its own canvas
const shell = document.getElementById('game-shell');

export const art = {};
for (const name of ['bust', 'eyes-closed', 'eyes-open', 'carlo', 'carlo-rage', 'carlo-ko']) {
  art[name] = new Image();
  art[name].src = `assets/komiks/${name}.webp`;
}
export const ready = (img) => img.complete && img.naturalWidth > 0;

// ---------- Tuning ----------
export const FINISHER = { maxMarks: 5, markTime: 0.26, range: 700, cooldown: 9, bossDamage: 160 };
const CUT_GAP = 8;      // seconds between full takedown panels
const CUT_GAP_BIG = 4;  // ...or sooner for the boss and big combos

// Manila komiks sound words, not katakana
export const WORDS = {
  hit: ['PAK!', 'TOK!', 'BLAG!', 'PLAK!'],
  heavy: ['BOGSH!', 'BLAG!', 'KABLAG!', 'BAGSAK!'],
  shotgun: ['BLAM!', 'BUM!'],
  smg: ['RATATAT!', 'TRATATAT!'],
  boom: ['KA-BLAAAM!', 'KABUUUM!'],
  glass: ['KRASSH!', 'BASAG!'],
  dodge: ['HWIP!', 'SWISS!'],
  dart: ['PLOK!'],
  metal: ['TONG!', 'KLANG!']
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export const komiks = {
  cine: null,       // the cut-in or finisher now playing; the world is frozen while it is set
  sfx: [],
  marks: [],
  aimMark: null,    // enemy being locked on right now
  aimT: 0,
  clock: 0,
  lastCut: -99,
  finishers: 0,
  seed: 1,
  dirty: false,
  bossMet: false,
  next: null,       // a scene waiting for the current words to clear: { wait, run }
  rnd,

  on(other, fn) { ctx = other; try { fn(); } finally { ctx = screen; } },

  reset() {
    this.cine = null;
    this.sfx = [];
    this.next = null;
    this.clearMarks();
    shell.classList.remove('cine', 'cine-mono', 'cine-paper');
  },
  clearMarks() { this.marks = []; this.aimMark = null; this.aimT = 0; },

  resize(w, h, dpr) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  },

  // ---------- Sound words ----------
  word(x, y, text, { color = YELLOW, size = 34, life = 0.55, burst = null, delay = 0 } = {}) {
    const small = this.sfx.filter(s => s.size < 50);
    if (size < 50 && small.length >= 5) this.sfx.splice(this.sfx.indexOf(small[0]), 1);
    const s = ++this.seed;
    this.sfx.push({ x, y, text, color, size, life, burst, t: -delay, s, rot: (rnd(s) - 0.5) * 0.42 });
  },

  // ---------- Takedown cut-in ----------
  wantsPanel(isBoss, nextCombo) {
    const gap = this.clock - this.lastCut;
    return gap > CUT_GAP || (gap > CUT_GAP_BIG && (isBoss || nextCombo === 5 || nextCombo === 8 || nextCombo === 12));
  },
  playBossPanel({ target, line, onEnd }) {
    this.lastCut = this.clock;
    this.cine = { kind: 'takedown', panel: true, who: 'carlo-rage', target, line, onEnd, t: 0, dur: 1.25, s: ++this.seed };
    shell.classList.add('cine', 'cine-paper');
  },

  // Don Carlo's entrance. The whole face-off the first time, just the splash after that.
  playBoss({ onBeat, onEnd }) {
    const full = !this.bossMet;
    this.bossMet = true;
    const beats = full ? { title: 0, splash: 0.75, talk: 1.55, reply: 3.0 } : { title: -1, splash: 0, talk: 0.45, reply: 99 };
    this.cine = { kind: 'boss', full, beats, onBeat, beat: 0, onEnd, t: 0, dur: full ? 5.0 : 2.0, s: ++this.seed };
    shell.classList.add('cine', 'cine-mono');
  },

  playTakedown({ target, line, panel, onEnd }) {
    if (panel) this.lastCut = this.clock;
    this.cine = { kind: 'takedown', panel, target, line, onEnd, t: 0, dur: panel ? 0.92 : 0.17, s: ++this.seed };
    shell.classList.add(...(panel ? ['cine', 'cine-paper'] : ['cine-mono'])); // quick freezes keep the HUD
  },

  // ---------- Pokus finisher ----------
  playFinisher({ marks, player, onEyes, onStrike, onEnd }) {
    const full = this.finishers % 3 === 0; // the long close-up first, then only every third time
    this.finishers++;
    const eyes = full ? 1.5 : 0.62;
    const step = 0.09;
    this.cine = {
      kind: 'finisher', full, marks, from: { x: player.x, y: player.y }, onEyes, onStrike, onEnd,
      t: 0, open: full ? 0.52 : 0.16, eyes, step, struck: 0, opened: false,
      dur: eyes + marks.length * step + 0.38, s: ++this.seed
    };
    shell.classList.add('cine', 'cine-paper');
  },

  // Dodge or Gun-Fu cuts a scene short. True means the press was used for that.
  skip() {
    if (!this.cine) return false;
    if (this.cine.t > (this.cine.kind === 'boss' ? 0.8 : 0.2)) this.finish();
    return true;
  },
  finish() {
    const c = this.cine;
    this.cine = null;
    shell.classList.remove('cine', 'cine-mono', 'cine-paper');
    c.onEnd();
  },

  // Runs every frame of play, frozen world or not
  tick(dt) {
    this.clock += dt;
    for (let i = this.sfx.length - 1; i >= 0; i--) {
      this.sfx[i].t += dt;
      if (this.sfx[i].t > this.sfx[i].life) this.sfx.splice(i, 1);
    }
    const c = this.cine;
    if (!c) {
      if (this.next && (this.next.wait -= dt) <= 0) { const { run } = this.next; this.next = null; run(); }
      return;
    }
    if (c.kind === 'boss') {
      const due = [c.beats.title, c.beats.splash, c.beats.reply].map((at, i) => [at, i]).filter(([at, i]) => at >= 0 && c.t >= at && i >= c.beat);
      if (due.length) { c.beat = due[due.length - 1][1] + 1; c.onBeat(c.beat); }
    }
    c.t += dt;
    if (c.kind === 'finisher') {
      if (!c.opened && c.t >= c.open) { c.opened = true; c.onEyes(); }
      while (c.struck < c.marks.length && c.t >= c.eyes + c.struck * c.step) c.onStrike(c.marks[c.struck], c.struck++);
    }
    if (c.t >= c.dur) this.finish();
  },

  // ==================== DRAWING ====================
  draw(state, w, h) {
    const busy = this.cine || this.sfx.length || this.marks.length || this.aimMark || state.bulletTime;
    if (!busy && !this.dirty) return;
    const d = canvas.width / w;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.dirty = !!busy;
    if (!busy || state.screen === 'title' || state.screen === 'end') return;

    const cam = state.camera;
    const at = (o) => ({ x: w / 2 + cam.shakeX + (o.x - cam.x) * cam.zoom, y: h / 2 + cam.shakeY + (o.y - cam.y) * cam.zoom });

    this.drawMarks(state, at);
    if (state.bulletTime && !this.cine && this.finishers < 2 && state.player.finisherCooldown <= 0) this.drawHint(state, w, h);
    const c = this.cine;
    if (c && c.kind === 'takedown') this.drawTakedown(c, at(c.target), w, h);
    for (const s of this.sfx) if (s.t >= 0) this.drawWord(s, at(s), w, h, cam.zoom);
    if (c && c.kind === 'finisher') this.drawFinisher(c, at, w, h);
    if (c && c.kind === 'boss') this.drawBoss(c, w, h);
  },

  frame(c) { return calm.matches ? 1 : Math.floor(c.t * 14); }, // ink lines redraw at 14fps, like animation drawn on twos

  focusLines(x, y, inner, w, h, seed, color, n = 78) {
    const R = Math.hypot(w, h);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i + rnd(i, seed) * 0.9) / n * Math.PI * 2;
      const r = inner * (0.85 + rnd(i + 9, seed) * 0.8);
      const wd = 0.006 + rnd(i + 31, seed) * 0.022;
      ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a - wd) * R, y + Math.sin(a - wd) * R);
      ctx.lineTo(x + Math.cos(a + wd) * R, y + Math.sin(a + wd) * R);
    }
    ctx.fill();
  },

  lettering(text, x, y, size, fill, { seed = 0, rot = 0, align = 'center', jitter = 1, outline = BONE } = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = `${size}px Bangers, Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const chars = [...text];
    const widths = chars.map(ch => ctx.measureText(ch).width + size * 0.035);
    const total = widths.reduce((a, b) => a + b, 0);
    let cx = align === 'center' ? -total / 2 : align === 'right' ? -total : 0;
    const pos = chars.map((ch, i) => {
      const p = { ch, x: cx + widths[i] / 2, y: (rnd(i, seed) - 0.5) * size * 0.2 * jitter, r: (rnd(i + 5, seed) - 0.5) * 0.24 * jitter, k: 1 + (rnd(i + 11, seed) - 0.4) * 0.26 * jitter };
      cx += widths[i];
      return p;
    });
    const pass = (dx, dy, fn) => {
      for (const p of pos) {
        ctx.save();
        ctx.translate(p.x + dx, p.y + dy);
        ctx.rotate(p.r);
        ctx.scale(p.k, p.k);
        fn(p.ch);
        ctx.restore();
      }
    };
    ctx.strokeStyle = ctx.fillStyle = INK;
    ctx.lineWidth = size * 0.3;
    pass(size * 0.05, size * 0.07, ch => { ctx.strokeText(ch, 0, 0); });
    ctx.strokeStyle = outline;
    ctx.lineWidth = size * 0.13;
    pass(0, 0, ch => ctx.strokeText(ch, 0, 0));
    ctx.fillStyle = fill;
    pass(0, 0, ch => ctx.fillText(ch, 0, 0));
    ctx.restore();
    return total;
  },

  drawWord(s, p, w, h, zoom) {
    const k = clamp(0.62 + zoom * 0.4, 0.8, 1);
    let size = s.size * k;
    size = Math.min(size, (w * 0.86) / (s.text.length * 0.5));
    const half = s.text.length * size * 0.24;
    const x = clamp(p.x, half + 10, w - half - 10);
    const y = clamp(p.y - 30 * zoom, size * 0.7 + 8, h - size);
    // Slam in too big, settle, then fade
    const pop = s.t < 0.1 ? 1.9 - 0.95 * easeOut(s.t / 0.1) : 0.95 + 0.05 * Math.min(1, (s.t - 0.1) / 0.08);
    ctx.save();
    ctx.globalAlpha = clamp((s.life - s.t) / 0.14, 0, 1);
    ctx.translate(x, y);
    ctx.scale(pop, pop);
    if (s.burst) {
      this.star(0, 0, half * 1.12 + size * 0.24, size * 0.86, 15, s.burst, size * 0.09, s.s, s.rot);
    }
    this.lettering(s.text, 0, 0, size, s.color, { seed: s.s, rot: s.rot, outline: s.burst ? INK : BONE });
    ctx.restore();
  },

  star(x, y, rx, ry, n, fill, line, seed = 1, rot = 0) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = line;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + rot, r = i % 2 ? 0.92 : 1.18 + rnd(i, seed) * 0.36;
      const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },

  burstWord(text, x, y, size, color, burst, seed) {
    this.star(x, y, text.length * size * 0.27 + size * 0.2, size * 0.8, 15, burst, size * 0.09, seed);
    this.lettering(text, x, y, size, color, { seed, rot: -0.07, outline: INK });
  },

  // ---------- Marks on enemies while Pokus is on ----------
  drawMarks(state, at) {
    const z = Math.max(0.72, state.camera.zoom);
    const ring = (e, prog, n, struck) => {
      const p = at(e), r = (e.radius + 17) * z;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.lineCap = 'round';
      if (n === null) { // still locking on
        for (const [c, lw] of [[INK, 9], [YELLOW, 5]]) {
          ctx.strokeStyle = c; ctx.lineWidth = lw * z;
          ctx.beginPath(); ctx.arc(0, 0, r * (1.5 - prog * 0.5), -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); ctx.stroke();
        }
      } else {
        for (const [c, lw] of [[INK, 11], [RED, 6]]) {
          ctx.strokeStyle = c; ctx.lineWidth = lw * z;
          ctx.beginPath();
          if (struck) { const k = r * 1.25; ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); }
          else {
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            for (let i = 0; i < 4; i++) {
              const a = i * Math.PI / 2 + Math.PI / 4;
              ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); ctx.lineTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32);
            }
          }
          ctx.stroke();
        }
      }
      ctx.restore();
      if (n !== null && !struck) this.lettering(String(n + 1), p.x + r * 0.95, p.y - r * 0.95, 24 * z + 4, YELLOW, { jitter: 0, outline: INK });
    };
    const c = this.cine;
    const list = c && c.kind === 'finisher' ? c.marks : this.marks;
    list.forEach((e, i) => ring(e, 1, i, c && c.kind === 'finisher' && i < c.struck));
    if (this.aimMark && !c) ring(this.aimMark, clamp(this.aimT / FINISHER.markTime, 0, 1), null);
  },

  drawHint(state, w, h) {
    const enough = this.marks.length >= Math.min(2, state.enemies.length) && this.marks.length > 0;
    const text = state.touchEnabled
      ? (enough ? 'POKUS ULIT = TULOG LAHAT!' : 'HINTAYIN MONG MAMARKAHAN SILA...')
      : (enough ? 'BITAWAN = TULOG LAHAT!' : 'ITUTOK SA KANILA PARA MARKAHAN');
    const size = clamp(w * 0.05, 19, 32);
    this.lettering(text, w / 2, h < 500 ? h * 0.73 : h * 0.27, size, enough ? YELLOW : BONE, { jitter: 0, rot: -0.03, outline: INK });
  },

  // ---------- Takedown: impact frame, then a slanted panel of Indaun ----------
  drawTakedown(c, p, w, h) {
    const f = this.frame(c) + c.s;
    this.focusLines(p.x, p.y, 105, w, h, f, INK);
    if (!c.panel) return;

    const tall = h > w * 1.05;
    const inT = easeOut((c.t - 0.05) / 0.13), outT = clamp((c.t - c.dur + 0.1) / 0.1, 0, 1);
    if (c.t < 0.05) return;
    const left = tall ? c.s % 2 === 0 : p.x > w / 2;
    const dir = left ? -1 : 1;
    const pw = tall ? w : w * 0.46, ph = tall ? h * 0.4 : h;
    const slide = dir * (pw * 1.25) * ((1 - inT) + outT * outT);
    const sl = tall ? Math.min(34, h * 0.04) : w * 0.055;
    const poly = tall
      ? [[-20, -20], [w + 20, -20], [w + 20, ph - sl * dir], [-20, ph + sl * dir]]
      : left ? [[-20, -20], [pw + sl, -20], [pw - sl, h + 20], [-20, h + 20]]
             : [[w - pw + sl, -20], [w + 20, -20], [w + 20, h + 20], [w - pw - sl, h + 20]];
    const trace = () => { ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
    const cx = tall ? w * 0.5 : left ? pw / 2 : w - pw / 2, cy = tall ? ph * 0.5 : h * 0.47;

    ctx.save();
    ctx.translate(slide, 0);
    ctx.save();
    trace();
    ctx.clip();
    const [bg, fg] = c.who ? ['#c4122f', INK] : [[TANGERINE, YELLOW], [YELLOW, TANGERINE], [COBALT, '#7fb0ff']][c.s % 3];
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, w + 40, h + 40);
    this.focusLines(cx, cy, Math.min(pw, ph) * 0.34, w, h, f, fg, 54);
    const face = art[c.who || 'bust'];
    if (ready(face)) {
      const drift = c.t * 26 * -dir;
      const bh = tall ? ph * 1.42 : Math.min(h * 1.12, pw * 1.3), bw = bh * face.naturalWidth / face.naturalHeight;
      ctx.save();
      ctx.translate(cx + drift, cy);
      ctx.rotate(0.06 * dir);
      const punch = 1 + 0.16 * (1 - easeOut((c.t - 0.05) / 0.22));
      ctx.scale(punch, punch);
      ctx.drawImage(face, -bw * 0.52, -bh * (tall ? 0.34 : 0.4), bw, bh);
      ctx.restore();
    }
    ctx.restore();
    ctx.lineJoin = 'miter';
    trace(); ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.stroke();
    trace(); ctx.strokeStyle = BONE; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();

    if (c.t > 0.16 && outT === 0) this.caption(c.line, tall ? w / 2 : cx + (left ? 1 : -1) * w * 0.03, tall ? ph - 6 : h * 0.83, tall ? w * 0.86 : pw * 0.94, clamp(Math.min(w, h * 1.4) * 0.05, 21, 44), (c.t - 0.16) / 0.09);
  },

  caption(text, x, y, maxW, size, pop) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.035);
    const k = 1.25 - 0.25 * easeOut(pop);
    ctx.scale(k, k);
    ctx.font = `${size}px Bangers, Impact, sans-serif`;
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxW - size * 1.2) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
    if (lines.length === 2) { // even out two-liners so no word dangles
      const all = text.split(' ');
      let best = Infinity;
      for (let i = 1; i < all.length; i++) {
        const a = all.slice(0, i).join(' '), b = all.slice(i).join(' '), wide = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
        if (wide < best) { best = wide; lines[0] = a; lines[1] = b; }
      }
    }
    const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.1, lh = size * 1.06, bh = lines.length * lh + size * 0.55;
    const box = (dx, dy) => { ctx.beginPath(); ctx.moveTo(-bw / 2 + 8 + dx, -bh / 2 + dy); ctx.lineTo(bw / 2 + 8 + dx, -bh / 2 + dy); ctx.lineTo(bw / 2 - 8 + dx, bh / 2 + dy); ctx.lineTo(-bw / 2 - 8 + dx, bh / 2 + dy); ctx.closePath(); };
    ctx.fillStyle = INK; box(6, 7); ctx.fill();
    ctx.fillStyle = BONE; ctx.strokeStyle = INK; ctx.lineWidth = 5; box(0, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + size * 0.05));
    ctx.restore();
  },

  // ---------- Don Carlo's splash page ----------
  drawBoss(c, w, h) {
    const f = this.frame(c) + c.s, tall = h > w * 1.05, b = c.beats, t = c.t;
    const out = clamp((t - c.dur + 0.16) / 0.16, 0, 1);
    const slam = Math.max(0, ...[b.title, b.splash, b.reply].map(at => (at >= 0 && t >= at ? 1 - (t - at) / 0.22 : 0)));
    const m = Math.min(w, h);
    ctx.save();
    if (out) ctx.translate(-w * 1.1 * out * out, 0); // the page turns
    ctx.fillStyle = INK;
    ctx.fillRect(-60, -60, w + 120, h + 120);
    if (!calm.matches && slam > 0) ctx.translate((rnd(f, 1) - 0.5) * 26 * slam, (rnd(f, 2) - 0.5) * 26 * slam);

    if (t < b.splash) {
      const k = 1 + 0.9 * (1 - easeOut((t - b.title) / 0.13));
      this.focusLines(w / 2, h / 2, m * 0.42, w, h, f, '#2a3044', 60);
      const size = Math.min(w * 0.17, h * 0.22);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(k, k);
      this.lettering('HULING LABAN', 0, 0, size, '#fffaf0', { rot: -0.05, seed: 3, outline: RED });
      ctx.restore();
      ctx.restore();
      return;
    }

    const since = t - b.splash, cx = tall ? w * 0.5 : w * 0.44, cy = h * (tall ? 0.42 : 0.42);
    ctx.fillStyle = '#d3142f';
    ctx.fillRect(-60, -60, w + 120, h + 120);
    this.focusLines(cx, cy, m * 0.4, w, h, f, INK, 88);
    // dots thickening toward the floor
    ctx.fillStyle = 'rgba(18,21,31,0.5)';
    const g = clamp(m * 0.024, 9, 20);
    ctx.beginPath();
    for (let y = h * 0.55; y < h + g; y += g) {
      const r = ((y - h * 0.55) / (h * 0.45)) * g * 0.6;
      for (let x = ((y / g) % 2 < 1 ? 0 : g / 2); x < w + g; x += g) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
    }
    ctx.fill();
    if (ready(art.carlo)) {
      const img = art.carlo, bh = tall ? Math.min(h * 0.66, w * 1.22) : h, bw = bh * img.naturalWidth / img.naturalHeight;
      const rise = (1 - easeOut(since / 0.2)) * h * 0.4, z = 1 + since * 0.012;
      ctx.save();
      ctx.translate(cx, (tall ? h * 0.475 : h * 0.52) + rise);
      ctx.scale(z, z);
      ctx.drawImage(img, -bw / 2, -bh / 2, bw, bh);
      ctx.restore();
    }
    if (since < 0.08 && !calm.matches) { ctx.fillStyle = `rgba(255,250,235,${0.75 * (1 - since / 0.08)})`; ctx.fillRect(-60, -60, w + 120, h + 120); }

    // The name, as big as it goes
    const ns = tall ? w * 0.235 : Math.min(h * 0.22, w * 0.125), nx = tall ? w / 2 : w * 0.29, ny = tall ? h * 0.755 : h * 0.77, pop = 1 + 0.7 * (1 - easeOut((since - 0.16) / 0.13));
    if (since > 0.16) {
      ctx.save();
      ctx.translate(nx, ny);
      ctx.scale(pop, pop);
      this.lettering('DON CARLO', 0, 0, ns, YELLOW, { rot: -0.06, seed: 12, jitter: 0.6, outline: INK });
      ctx.restore();
      if (since > 0.34) this.caption('ANG BOSSING NG MAYNILA', tall ? w * 0.54 : w * 0.33, ny + ns * 0.74, w, clamp(ns * 0.27, 17, 40), (since - 0.34) / 0.1);
    }
    const ls = clamp(m * 0.058, 21, 44);
    if (t > b.talk) this.caption("TINGNAN NATIN KUNG UUBRA 'YANG PEW PEW MO!", tall ? w / 2 : w * 0.8, tall ? h * 0.085 : h * 0.2, tall ? w * 0.86 : w * 0.34, ls, (t - b.talk) / 0.1);

    // Indaun, unimpressed
    if (t > b.reply) {
      const k = (1 - easeOut((t - b.reply) / 0.17)), e = 26;
      const poly = tall ? [[-e, h * 0.61], [w + e, h * 0.55], [w + e, h + e], [-e, h + e]] : [[w * 0.6, -e], [w + e, -e], [w + e, h + e], [w * 0.5, h + e]];
      const path = () => { ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
      ctx.save();
      ctx.translate(tall ? 0 : w * 0.6 * k, tall ? h * 0.5 * k : 0);
      ctx.save();
      path(); ctx.clip();
      ctx.fillStyle = COBALT;
      ctx.fillRect(-60, -60, w + 120, h + 120);
      const ix = tall ? w * 0.5 : w * 0.79, iy = tall ? h * 0.78 : h * 0.44;
      this.focusLines(ix, iy, m * 0.3, w, h, f + 7, '#7fb0ff', 60);
      if (ready(art.bust)) {
        const bh = tall ? h * 0.52 : Math.min(h * 1.02, w * 0.56), bw = bh * art.bust.naturalWidth / art.bust.naturalHeight, z = 1 + (t - b.reply) * 0.015;
        ctx.translate(ix, iy); ctx.scale(z, z);
        ctx.drawImage(art.bust, -bw * 0.52, -bh * 0.38, bw, bh);
      }
      ctx.restore();
      path(); ctx.strokeStyle = INK; ctx.lineWidth = 18; ctx.stroke();
      path(); ctx.strokeStyle = BONE; ctx.lineWidth = 7; ctx.stroke();
      ctx.restore();
      if (t > b.reply + 0.35) this.caption('BOSSING, HINDI MO DAPAT INISTORBO ANG CHILL KO.', tall ? w / 2 : w * 0.785, tall ? h * 0.925 : h * 0.84, tall ? w * 0.88 : w * 0.4, ls, (t - b.reply - 0.35) / 0.1);
    }
    ctx.restore();
  },

  // ---------- Finisher: eyes, one line through everyone, silence ----------
  drawFinisher(c, at, w, h) {
    const f = this.frame(c) + c.s;
    if (c.t < c.eyes) {
      const inn = easeOut(c.t / 0.14), out = clamp((c.t - c.eyes + 0.1) / 0.1, 0, 1);
      const bh = clamp(h * 0.31, 130, 340) * inn * (1 - out * out);
      const open = c.t >= c.open, since = c.t - c.open;
      ctx.fillStyle = `rgba(10,11,16,${0.42 * inn * (1 - out)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h * 0.43);
      ctx.rotate(-0.075);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w, -bh / 2, w * 2, bh);
      ctx.clip();
      ctx.fillStyle = open ? TANGERINE : BONE;
      ctx.fillRect(-w, -bh / 2, w * 2, bh);
      ctx.fillStyle = open ? '#c9280a' : INK;
      for (let i = 0; i < 26; i++) { // sideways speed lines
        const y = (rnd(i, f) - 0.5) * bh, t = 1 + rnd(i + 40, f) * bh * 0.022, x = (rnd(i + 80, f) - 0.5) * w * 2, len = w * (0.3 + rnd(i + 120, f) * 0.6);
        ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x, y - t); ctx.lineTo(x + len / 2, y); ctx.lineTo(x, y + t); ctx.fill();
      }
      const img = art[open ? 'eyes-open' : 'eyes-closed'];
      if (ready(img)) {
        const full = clamp(h * 0.31, 130, 340);
        const zoom = (open ? 1.06 + 0.16 * (1 - easeOut(since / 0.16)) + since * 0.05 : 1.06 + c.t * 0.05);
        const ih = full * zoom, iw = ih * img.naturalWidth / img.naturalHeight;
        ctx.drawImage(img, -iw * 0.514, -ih * 0.5, iw, ih);
      }
      if (open && since < 0.09 && !calm.matches) { ctx.fillStyle = `rgba(255,250,235,${0.8 * (1 - since / 0.09)})`; ctx.fillRect(-w, -bh / 2, w * 2, bh); }
      ctx.restore();
      for (const [col, lw] of [[INK, 16], [BONE, 5]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(-w, -bh / 2); ctx.lineTo(w, -bh / 2); ctx.moveTo(-w, bh / 2); ctx.lineTo(w, bh / 2); ctx.stroke();
      }
      if (c.full && open && since > 0.12 && out === 0) {
        const text = 'TULOG NA KAYO.', n = Math.ceil((since - 0.12) / 0.022), size = clamp(Math.min(w * 0.105, h * 0.1), 30, 76);
        ctx.font = `${size}px Bangers, Impact, sans-serif`;
        const full = [...text].reduce((sum, ch) => sum + ctx.measureText(ch).width + size * 0.035, 0);
        this.lettering(text.slice(0, n), w / 2 - 24 - full, bh / 2 + size * 0.35, size, BONE, { align: 'left', jitter: 0.35, outline: INK });
      }
      ctx.restore();
      return;
    }
    // The slash
    const pts = [c.from, ...c.marks].map(at);
    const n = Math.min(c.marks.length, (c.t - c.eyes) / c.step + 0.4);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i <= Math.ceil(n); i++) {
        const k = Math.min(1, n - (i - 1)), a = pts[i - 1], b = pts[i];
        const over = i === c.marks.length && k === 1 ? 1.12 : k;
        ctx.lineTo(a.x + (b.x - a.x) * over, a.y + (b.y - a.y) * over);
      }
    };
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'butt';
    for (const [col, lw] of [[INK, 15], [TANGERINE, 9], ['#fffaf0', 4]]) { path(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
  }
};
