// THE END CARD: one komiks page made from the run that just ended.
// Panels use real moments: the game canvas is snapped at the best takedown and the
// best finisher, then "printed" as ink on paper.

import { komiks, art, ready, INK, BONE, TANGERINE, YELLOW, RED, COBALT } from './komiks.js';
import { getComboRank } from './lines.js';

const W = 1080, H = 1350, URL_TEXT = 'pewpew.feynmanstudio.com';

// ---------- Moments worth a panel ----------
export const moments = {
  best: {}, want: [],
  reset() { this.best = {}; this.want = []; },
  // Ask for a picture of the next drawn frame. Only a better moment replaces the one we have.
  ask(kind, rank, points, data = {}) {
    if (this.best[kind] && this.best[kind].rank >= rank) return;
    this.want.push({ kind, rank, points: points.map(p => ({ x: p.x, y: p.y })), data });
  },
  // Called right after the game is drawn
  snap(gameCanvas, state) {
    for (const m of this.want) {
      if (this.best[m.kind] && this.best[m.kind].rank >= m.rank) continue;
      const xs = m.points.map(p => p.x), ys = m.points.map(p => p.y);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const ww = Math.max(m.kind === 'finisher' ? 330 : 250, Math.max(...xs) - Math.min(...xs) + 190, (Math.max(...ys) - Math.min(...ys) + 170) * 1.6), wh = ww / 1.6;
      const k = state.camera.zoom * state.dpr, cam = state.camera;
      const px = (x) => (state.width / 2) * state.dpr + (x - cam.x) * k, py = (y) => (state.height / 2) * state.dpr + (y - cam.y) * k;
      const cv = document.createElement('canvas');
      cv.width = 640; cv.height = 400;
      const c = cv.getContext('2d', { willReadFrequently: true });
      c.fillStyle = '#141c2b';
      c.fillRect(0, 0, 640, 400);
      c.drawImage(gameCanvas, px(cx - ww / 2), py(cy - wh / 2), ww * k, wh * k, 0, 0, 640, 400);
      const s = 640 / ww;
      this.best[m.kind] = { rank: m.rank, data: m.data, cv, r: 25 * s, at: m.points.map(p => ({ x: 320 + (p.x - cx) * s, y: 200 + (p.y - cy) * s })) };
    }
    this.want = [];
  }
};

// Dull colours flip to paper, bright ones stay: Manila at night becomes ink on newsprint
function print(shot) {
  if (shot.printed) return shot.cv;
  const c = shot.cv.getContext('2d'), im = c.getImageData(0, 0, 640, 400), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max - min;
    const lum = r * 0.3 + g * 0.59 + b * 0.11;
    const paper = Math.max(0, Math.min(1, (255 - lum - 95) / 118)); // inverted, then hard contrast
    let keep = Math.max(0, Math.min(1, (sat - 62) / 40));
    const x = (i >> 2) % 640, y = (i >> 2) / 640 | 0;
    for (const p of shot.at) { // the fighters keep their own colours
      const near = shot.r - Math.hypot(x - p.x, y - p.y);
      if (near > 0) keep = Math.max(keep, Math.min(1, near / 2));
    }
    d[i] = (18 + 229 * paper) * (1 - keep) + Math.min(255, r * 1.12) * keep;
    d[i + 1] = (21 + 221 * paper) * (1 - keep) + Math.min(255, g * 1.12) * keep;
    d[i + 2] = (31 + 200 * paper) * (1 - keep) + Math.min(255, b * 1.12) * keep;
  }
  c.putImageData(im, 0, 0);
  shot.printed = true;
  return shot.cv;
}

// ---------- Layout ----------
const PANELS = [
  [[36, 172], [694, 172], [622, 552], [36, 552]],       // the takedown
  [[714, 172], [1044, 172], [1044, 552], [642, 552]],   // Indaun's line
  [[36, 572], [650, 572], [720, 880], [36, 880]],       // the finisher
  [[670, 572], [1044, 572], [1044, 880], [740, 880]],   // combo
  [[36, 900], [462, 900], [412, 1232], [36, 1232]],     // how it ended
  [[482, 900], [1044, 900], [1044, 1232], [432, 1232]]  // score and rank
];
export const VIDEO_PANEL = PANELS[4];

const trace = (c, poly) => { c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

function panel(c, i, draw) {
  c.save();
  trace(c, PANELS[i]);
  c.clip();
  draw();
  c.restore();
  c.lineJoin = 'miter';
  trace(c, PANELS[i]);
  c.strokeStyle = INK;
  c.lineWidth = 9;
  c.stroke();
}

function cover(c, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
  c.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s);
  return (p) => ({ x: x + (w - iw * s) / 2 + p.x * s, y: y + (h - ih * s) / 2 + p.y * s });
}

function halftone(c, x, y, w, h, color, dir = 1) {
  c.fillStyle = color;
  const g = 17;
  for (let r = 0; r * g < h; r++) {
    const k = r * g / h, rad = (dir > 0 ? k : 1 - k) * g * 0.62;
    if (rad < 1) continue;
    for (let q = -1; q * g < w + g; q++) { c.beginPath(); c.arc(x + q * g + (r % 2) * g / 2, y + r * g, rad, 0, 7); c.fill(); }
  }
}

function strip(c, img, cx, cy, h) {
  const w = h * img.naturalWidth / img.naturalHeight;
  c.drawImage(img, cx - w * 0.514, cy - h / 2, w, h);
}

function small(c, text, x, y, size, color, align = 'left') {
  c.font = `700 ${size}px "Chakra Petch", sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(text, x, y);
}

export function drawPage(c, run) {
  komiks.on(c, () => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = BONE;
    c.fillRect(0, 0, W, H);

    // Masthead
    komiks.lettering('PEW PEW', 40, 92, 118, TANGERINE, { align: 'left', jitter: 0.5, seed: 4, outline: INK });
    small(c, 'INDAUN: ANG BABA YAGA NG MAYNILA', 1044, 74, 28, INK, 'right');
    c.font = '700 30px "Chakra Petch", sans-serif';
    const hw = Math.min(560, c.measureText(run.headline).width + 44);
    c.fillStyle = INK;
    c.beginPath(); c.moveTo(1044 - hw, 94); c.lineTo(1044, 94); c.lineTo(1044, 144); c.lineTo(1044 - hw - 14, 144); c.fill();
    small(c, run.headline, 1044 - hw / 2 - 4, 130, 30, YELLOW, 'center');

    const { takedown, finisher, kill, last } = moments.best;

    // 1. The takedown (or the best kill, or just him if the run was that short)
    panel(c, 0, () => {
      const shot = takedown || kill || last;
      if (shot) {
        const at = cover(c, print(shot), 36, 118, 658, 411)({
          x: shot.at.reduce((a, p) => a + p.x, 0) / shot.at.length, y: shot.at.reduce((a, p) => a + p.y, 0) / shot.at.length
        });
        komiks.focusLines(at.x, at.y, 165, W, 800, 7, INK, 70);
        komiks.burstWord(takedown ? 'KABLAG!' : kill ? 'BLAG!' : 'ARAY!', 338, 490, 80, YELLOW, RED, 3);
      } else {
        c.fillStyle = COBALT; c.fillRect(0, 0, W, H);
        komiks.focusLines(330, 360, 120, W, 800, 3, '#7fb0ff', 60);
        if (ready(art['eyes-closed'])) strip(c, art['eyes-closed'], 330, 370, 330);
      }
    });
    komiks.caption(takedown ? `GUN-FU x${run.takedowns}` : `NAUBOS: ${run.kills}`, 160, 204, 300, 40, 1);

    // 2. His line
    panel(c, 1, () => {
      c.fillStyle = TANGERINE; c.fillRect(0, 0, W, H);
      komiks.focusLines(860, 340, 130, W, 900, 11, YELLOW, 60);
      if (ready(art.bust)) c.drawImage(art.bust, 640, 188, 442, 470);
    });
    komiks.caption((takedown && takedown.data.line) || 'WALANG PERSONALAN, TRABAHO LANG.', 852, 512, 360, 32, 1);

    // 3. The finisher, or proof he never needed it
    panel(c, 2, () => {
      if (finisher) {
        const map = cover(c, print(finisher), 36, 520, 684, 428), pts = finisher.at.map(map);
        c.lineJoin = 'miter';
        for (const [col, lw] of [[INK, 20], [TANGERINE, 12], ['#fffaf0', 5]]) {
          c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
          c.strokeStyle = col; c.lineWidth = lw; c.stroke();
        }
        c.lineCap = 'round';
        for (const [col, lw] of [[INK, 19], [RED, 10]]) {
          c.beginPath();
          for (const p of pts.slice(1)) { c.moveTo(p.x - 26, p.y - 26); c.lineTo(p.x + 26, p.y + 26); c.moveTo(p.x + 26, p.y - 26); c.lineTo(p.x - 26, p.y + 26); }
          c.strokeStyle = col; c.lineWidth = lw; c.stroke();
        }
        c.lineCap = 'butt';
        // Inset strip: the eyes
        c.save();
        const eye = [[20, 560], [420, 560], [386, 676], [20, 690]];
        trace(c, eye); c.save(); c.clip();
        c.fillStyle = TANGERINE; c.fillRect(0, 540, 460, 170);
        if (ready(art['eyes-open'])) strip(c, art['eyes-open'], 210, 632, 176);
        c.restore();
        trace(c, eye); c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
        c.restore();
      } else {
        c.fillStyle = BONE; c.fillRect(0, 500, W, 500);
        halftone(c, 36, 572, 690, 308, 'rgba(18,21,31,0.28)');
        if (ready(art['eyes-closed'])) strip(c, art['eyes-closed'], 350, 730, 320);
      }
    });
    komiks.caption(finisher ? 'TULOG NA KAYO.' : 'DI PA SIYA SERYOSO.', finisher ? 200 : 214, 846, 420, 38, 1);
    if (finisher) komiks.burstWord(`TULOG x${finisher.rank}!`, 530, 800, 66, YELLOW, RED, 8);

    // 4. Combo
    panel(c, 3, () => {
      c.fillStyle = YELLOW; c.fillRect(600, 540, 500, 400);
      komiks.focusLines(882, 726, 120, 700, 600, 5, '#ffa21f', 60);
      halftone(c, 640, 760, 430, 130, 'rgba(255,90,31,0.75)');
      komiks.lettering(`x${run.combo}`, 884, 726, run.combo > 9 ? 176 : 205, '#fffaf0', { rot: -0.08, seed: 2, outline: INK, jitter: 0.5 });
    });
    komiks.caption('MAX COMBO', 940, 604, 260, 34, 1);
    komiks.caption(run.combo > 1 ? getComboRank(run.combo).label : 'PEW LANG!', 900, 848, 300, 32, 1);

    // 5. How it ended
    panel(c, 4, () => {
      if (run.victory) {
        c.fillStyle = '#c4122f'; c.fillRect(0, 880, 500, 400);
        komiks.focusLines(230, 1050, 120, 600, 700, 9, INK, 60);
        if (ready(art['carlo-ko'])) { c.save(); c.translate(226, 1096); c.rotate(-0.16); c.drawImage(art['carlo-ko'], -198, -178, 396, 425); c.restore(); }
        komiks.burstWord('BAGSAK!!', 226, 1176, 82, YELLOW, TANGERINE, 6);
      } else {
        c.fillStyle = '#2b3a67'; c.fillRect(0, 880, 500, 400);
        if (ready(art.bust)) { c.save(); c.translate(230, 1110); c.rotate(0.13); c.drawImage(art.bust, -196, -168, 392, 417); c.restore(); }
        c.fillStyle = 'rgba(22,28,60,0.42)'; c.fillRect(0, 880, 500, 400);
        c.fillStyle = INK; // gloom lines falling from the top
        for (let i = 0; i < 26; i++) { const x = 40 + i * 16.5, l = 70 + komiks.rnd(i, 3) * 120; c.beginPath(); c.moveTo(x - 3, 890); c.lineTo(x + 3, 890); c.lineTo(x, 890 + l); c.fill(); }
      }
    });
    if (!run.victory) komiks.caption('INYAAAA...', 330, 1196, 260, 38, 1);

    // 6. Score, rank and the last word
    panel(c, 5, () => {
      c.fillStyle = '#ffffff'; c.fillRect(400, 880, 700, 400);
      halftone(c, 420, 1120, 640, 116, 'rgba(37,99,235,0.28)');
    });
    small(c, 'SCORE', 516, 950, 30, INK);
    const s = run.score.toLocaleString('en-US');
    c.font = '100px Bangers, Impact, sans-serif';
    komiks.lettering(s, 508, 1022, Math.min(124, 28500 / (c.measureText(s).width + s.length * 3.5)), TANGERINE, { align: 'left', jitter: 0.25, seed: 6, outline: INK });
    small(c, `NAUBOS ${run.kills}   CRITS ${run.crits}`, 494, 1128, 28, INK);
    c.save();
    c.translate(936, 1024);
    c.rotate(0.12);
    komiks.star(0, 0, 88, 88, 16, '#a3e635', 9);
    small(c, 'RANK', 0, -46, 22, INK, 'center');
    komiks.lettering(run.rank, 0, 18, 96, '#fffaf0', { jitter: 0.2, outline: INK });
    c.restore();
    c.font = '46px Bangers, Impact, sans-serif';
    c.textAlign = 'right';
    c.textBaseline = 'alphabetic';
    c.fillStyle = INK;
    c.fillText(run.victory ? 'WAKAS.' : 'ITUTULOY...', 1024, 1214);

    // The dare
    komiks.lettering("KAYA MO 'TO?", 40, 1294, 82, YELLOW, { align: 'left', jitter: 0.4, seed: 9, outline: INK });
    small(c, URL_TEXT, 1044, 1306, 34, INK, 'right');
  });
}

// ---------- Drawing it in, panel by panel ----------
let playing = 0;
export async function showPage(canvas, run, thump) {
  const mine = ++playing;
  await Promise.race([
    Promise.all([
      ...Object.values(art).map(i => i.decode().catch(() => {})),
      document.fonts.load('80px Bangers'), document.fonts.load('700 30px "Chakra Petch"')
    ]).catch(() => {}),
    new Promise(r => setTimeout(r, 1500))
  ]);
  if (mine !== playing) return null;
  const full = document.createElement('canvas');
  full.width = W; full.height = H;
  drawPage(full.getContext('2d'), run);

  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), gap = 260;
  let hit = -1;
  const frame = () => {
    if (mine !== playing) return;
    const t = still ? 1e9 : performance.now() - t0 - 200;
    if (t > gap * PANELS.length + 260) { c.drawImage(full, 0, 0); return; }
    c.fillStyle = BONE;
    c.fillRect(0, 0, W, H);
    c.drawImage(full, 0, 0, W, 160, 0, 0, W, 160);
    PANELS.forEach((poly, i) => {
      const k = (t - i * gap) / 150;
      if (k < 0) return;
      if (i > hit) { hit = i; thump(i); }
      const mx = (poly[0][0] + poly[1][0]) / 2, my = (poly[0][1] + poly[2][1]) / 2, z = 1 + 0.22 * Math.pow(1 - Math.min(1, k), 2);
      c.save();
      c.translate(mx, my); c.scale(z, z); c.translate(-mx, -my);
      trace(c, poly.map(([x, y], j) => [x + (j === 0 || j === 3 ? -5 : 5), y + (j < 2 ? -5 : 5)]));
      c.clip();
      c.drawImage(full, 0, 0);
      c.restore();
    });
    requestAnimationFrame(frame);
  };
  frame();
  return full;
}
export function stopPage() { playing++; }
