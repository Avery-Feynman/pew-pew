// The title screen is a komiks cover: Indaun, speed lines and dots, drawn with the same pens as the cut-ins.

import { komiks, art, ready, INK, TANGERINE, YELLOW } from './komiks.js';

const canvas = document.getElementById('cover-art');
const ctx = canvas.getContext('2d');
const caption = document.querySelector('.cover-caption'), burst = document.querySelector('.cover-burst'), foot = document.querySelector('.cover-foot');
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let last = '', bornAt = 0;

export function drawCover(ts, w, h, dpr) {
  if (!ready(art.bust)) return;
  if (!bornAt) bornAt = ts;
  const intro = still.matches ? 1 : Math.min(1, (ts - bornAt) / 260);
  // Eight ink frames a second is plenty, and kind to phone batteries
  const beat = still.matches ? 0 : intro < 1 ? ts : Math.floor(ts / 125);
  const key = `${beat}|${w}|${h}|${dpr}|${foot.offsetHeight}`;
  if (key === last) return;
  last = key;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }

  const wide = w > h * 1.1;
  const slab = foot.offsetTop + caption.offsetTop - (caption.offsetParent === foot ? 0 : foot.offsetTop) + caption.offsetHeight / 2;
  const cx = wide ? w * 0.72 : w * 0.5, cy = wide ? h * 0.46 : h * 0.44;
  komiks.on(ctx, () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = TANGERINE;
    ctx.fillRect(0, 0, w, h);
    komiks.focusLines(cx, cy, Math.min(w, h) * 0.3, w, h, still.matches ? 3 : Math.floor(ts / 250) % 5 + 3, YELLOW, 76);
    // dots thickening toward the bottom
    const g = Math.max(9, Math.min(18, Math.min(w, h) * 0.026)), top = h * 0.5;
    ctx.fillStyle = 'rgba(150,36,4,0.55)';
    ctx.beginPath();
    for (let y = top, row = 0; y < h + g; y += g, row++) {
      const r = ((y - top) / (h - top)) * g * 0.62;
      for (let x = row % 2 ? g / 2 : 0; x < w + g; x += g) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
    }
    ctx.fill();

    const img = art.bust, ratio = img.naturalWidth / img.naturalHeight;
    const bh = wide ? Math.min(h * 1.06, w * 0.56 / ratio) : Math.min(h * 0.66, w * 1.16 / ratio, (slab - h * 0.21) / 0.6), bw = bh * ratio;
    const breathe = still.matches ? 0 : Math.sin(ts / 900) * bh * 0.006;
    const pop = 1 + 0.35 * Math.pow(1 - intro, 3);
    const by = wide ? h - bh * 0.46 : h * 0.21 + bh / 2;
    ctx.save();
    ctx.translate(cx, by + breathe);
    ctx.scale(pop, pop);
    ctx.rotate(0.02);
    ctx.drawImage(img, -bw * 0.52, -bh / 2, bw, bh);
    ctx.restore();

    if (!wide) { // the ink slab the buttons sit on
      burst.style.bottom = `${h - slab + 14}px`; // the sticker rides just above it
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(0, slab + 18); ctx.lineTo(w, slab - 18); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      ctx.strokeStyle = '#f7f2e7';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-5, slab + 18); ctx.lineTo(w + 5, slab - 18); ctx.stroke();
    }
  });
}
