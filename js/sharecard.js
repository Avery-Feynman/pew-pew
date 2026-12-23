// Shareable score card: a 1080x1350 image with Indaun, the rank and a dare.

const URL_TEXT = 'pewpew.feynmanstudio.com';
export const GAME_URL = 'https://pewpew.feynmanstudio.com';
const C = { ink: '#12151f', paper: '#f7f2e7', tangerine: '#ff5a1f', cobalt: '#2563eb', lime: '#a3e635', sun: '#facc15' };

function box(ctx, x, y, w, h, r, fill, shadow = 10, line = 7) {
  const path = (ox, oy) => { ctx.beginPath(); ctx.roundRect(x + ox, y + oy, w, h, r); };
  if (shadow) { ctx.fillStyle = C.ink; path(shadow, shadow); ctx.fill(); }
  ctx.fillStyle = fill; path(0, 0); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = line; ctx.stroke();
}

function comic(ctx, text, x, y, size, fill, shadow = 8) {
  ctx.font = `400 ${size}px Bangers, Impact, sans-serif`;
  ctx.lineJoin = 'round';
  ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = size * 0.06;
  ctx.fillText(text, x + shadow, y + shadow); ctx.strokeText(text, x + shadow, y + shadow);
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

// Shrink a font until the text fits
function fit(ctx, text, font, size, maxW) {
  do { ctx.font = font(size); size -= 2; } while (ctx.measureText(text).width > maxW && size > 14);
}

export async function makeScoreCard({ score, rank, kills, combo, takedowns, headline, img }) {
  try {
    await Promise.race([
      Promise.all([document.fonts.load('400 80px Bangers'), document.fonts.load('700 30px "Chakra Petch"'), document.fonts.load('800 30px Outfit')]),
      new Promise(r => setTimeout(r, 1500))
    ]);
  } catch { /* fall back to system fonts */ }

  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  const ctx = cv.getContext('2d');
  const label = (s) => `700 ${s}px "Chakra Petch", sans-serif`;

  // Backdrop: bone cream with a tangerine slab behind Indaun
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = 'rgba(18,21,31,0.045)'; ctx.lineWidth = 3;
  for (let i = -1350; i < 1080; i += 24) { ctx.beginPath(); ctx.moveTo(i, 1350); ctx.lineTo(i + 1350, 0); ctx.stroke(); }
  ctx.fillStyle = C.tangerine; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(560, -10); ctx.lineTo(470, 800); ctx.lineTo(-10, 860); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Indaun
  ctx.save();
  ctx.translate(285, 402); ctx.rotate(-0.035);
  box(ctx, -215, -322, 430, 644, 34, C.ink, 14, 9);
  if (img && img.naturalWidth) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(-211, -318, 422, 636, 30); ctx.clip();
    const s = Math.max(422 / img.naturalWidth, 636 / img.naturalHeight);
    ctx.drawImage(img, -img.naturalWidth * s / 2, -318, img.naturalWidth * s, img.naturalHeight * s);
    ctx.restore();
  }
  ctx.restore();

  // Logo, headline, rank
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
  comic(ctx, 'PEW', 690, 190, 150, C.tangerine);
  comic(ctx, 'PEW', 905, 190, 150, C.sun);
  ctx.fillStyle = C.ink; ctx.font = label(34);
  ctx.fillText('RANK', 797, 286);
  comic(ctx, rank, 797, 560, 300, C.lime, 14);
  box(ctx, 570, 622, 454, 84, 20, C.cobalt, 8, 6);
  ctx.fillStyle = '#fff'; fit(ctx, headline, label, 36, 410);
  ctx.textBaseline = 'middle'; ctx.fillText(headline, 797, 666); ctx.textBaseline = 'alphabetic';

  // Score
  box(ctx, 56, 800, 968, 214, 30, '#ffffff', 12, 8);
  ctx.fillStyle = C.ink; ctx.font = label(34); ctx.fillText('SCORE', 540, 856);
  ctx.fillStyle = '#c93b0a';
  fit(ctx, score.toLocaleString(), (s) => `400 ${s}px Bangers, Impact, sans-serif`, 150, 900);
  ctx.fillText(score.toLocaleString(), 540, 986);

  // Stats
  [['NAUBOS', kills], ['MAX COMBO', `x${combo}`], ['GUN-FU', takedowns]].forEach(([k, v], i) => {
    const x = 56 + i * 330;
    box(ctx, x, 1048, 308, 104, 20, C.paper, 7, 5);
    ctx.fillStyle = C.ink; ctx.font = label(24); ctx.fillText(k, x + 154, 1084);
    ctx.fillStyle = C.cobalt; ctx.font = label(44); ctx.fillText(String(v), x + 154, 1134);
  });

  // The dare
  box(ctx, 56, 1186, 968, 122, 28, C.lime, 12, 8);
  ctx.textAlign = 'left'; ctx.fillStyle = C.ink;
  ctx.font = '400 84px Bangers, Impact, sans-serif'; ctx.fillText("KAYA MO 'TO?", 92, 1277);
  ctx.textAlign = 'right';
  fit(ctx, URL_TEXT, label, 34, 460); ctx.fillText(URL_TEXT, 988, 1260);

  return new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9));
}
