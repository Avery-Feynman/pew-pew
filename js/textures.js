// Procedural Offscreen Texture Generator — Pre-baked once for crisp 60fps on iPhone & Desktop!

const patternCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function getFloorPattern(ctx, stageId) {
  if (patternCache.has(stageId)) return patternCache.get(stageId);

  let tile;
  if (stageId === 1) tile = buildBinondoAsphalt();
  else if (stageId === 2) tile = buildClubTerrazzo();
  else if (stageId === 3) tile = buildRooftopConcrete();
  else tile = buildContinentalMarble();

  const pat = ctx.createPattern(tile, 'repeat');
  patternCache.set(stageId, pat);
  return pat;
}

// STAGE 1: Rain-Slicked Binondo Asphalt with mineral aggregate, micro-cracks & subtle stone pavers
function buildBinondoAsphalt() {
  const size = 256;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rand = seededRand(101);

  // Rich twilight slate-blue wet asphalt base
  g.fillStyle = '#243043';
  g.fillRect(0, 0, size, size);

  // Broad mottled damp patches
  for (let i = 0; i < 18; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 55;
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, rand() > 0.5 ? 'rgba(14, 20, 32, 0.34)' : 'rgba(56, 74, 102, 0.22)');
    grad.addColorStop(1, 'transparent');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Fine asphalt stone grit & wet specular flecks
  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand();
    if (v < 0.45) g.fillStyle = 'rgba(11, 16, 26, 0.42)';
    else if (v < 0.85) g.fillStyle = 'rgba(72, 92, 122, 0.26)';
    else g.fillStyle = 'rgba(247, 242, 231, 0.16)';
    const s = 1 + rand() * 2.2;
    g.fillRect(x, y, s, s);
  }

  // Subtle expansion seams & hairline street cracks
  g.strokeStyle = 'rgba(12, 16, 24, 0.42)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, 128);
  g.lineTo(size, 128);
  g.moveTo(128, 0);
  g.lineTo(128, size);
  g.stroke();

  g.strokeStyle = 'rgba(10, 14, 22, 0.5)';
  g.lineWidth = 1.2;
  g.beginPath();
  let cx = 36, cy = 40;
  g.moveTo(cx, cy);
  for (let k = 0; k < 6; k++) {
    cx += 10 + rand() * 14;
    cy += (rand() - 0.45) * 18;
    g.lineTo(cx, cy);
  }
  g.stroke();

  return c;
}

// STAGE 2: Club Manila Speckled Indigo Terrazzo & Brass Geometric Inlay
function buildClubTerrazzo() {
  const size = 192;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rand = seededRand(202);

  g.fillStyle = '#252144';
  g.fillRect(0, 0, size, size);

  // Subtle alternating polished tiles
  const half = size / 2;
  g.fillStyle = '#2c2750';
  g.fillRect(0, 0, half, half);
  g.fillRect(half, half, half, half);

  // Terrazzo stone chips (coral, cobalt, cream, gold)
  const chipColors = ['#3b82f6', '#f43f5e', '#facc15', '#f7f2e7', '#1e1b4b', '#6366f1'];
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    g.fillStyle = chipColors[Math.floor(rand() * chipColors.length)];
    g.globalAlpha = 0.16 + rand() * 0.18;
    g.beginPath();
    const r = 1.5 + rand() * 3.8;
    g.moveTo(x - r, y);
    g.lineTo(x + rand() * r, y - r);
    g.lineTo(x + r, y + rand() * r);
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 1;

  // Brass geometric tile grout lines & diamond accents
  g.strokeStyle = 'rgba(250, 204, 21, 0.24)';
  g.lineWidth = 1.5;
  g.strokeRect(0.75, 0.75, half - 1.5, half - 1.5);
  g.strokeRect(half + 0.75, 0.75, half - 1.5, half - 1.5);
  g.strokeRect(0.75, half + 0.75, half - 1.5, half - 1.5);
  g.strokeRect(half + 0.75, half + 0.75, half - 1.5, half - 1.5);

  // Tiny brass corner diamonds
  g.fillStyle = 'rgba(250, 204, 21, 0.35)';
  for (const [dx, dy] of [[0, 0], [half, half], [half, 0], [0, half]]) {
    g.save();
    g.translate(dx, dy);
    g.rotate(Math.PI / 4);
    g.fillRect(-3.5, -3.5, 7, 7);
    g.restore();
  }

  return c;
}

// STAGE 3: BGC Rooftop Brushed Architectural Concrete Slabs
function buildRooftopConcrete() {
  const size = 240;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rand = seededRand(303);

  g.fillStyle = '#303b48';
  g.fillRect(0, 0, size, size);

  // Subtle slab shade variations (2x2 concrete panels)
  const half = size / 2;
  const shades = ['#2e3845', '#34404e', '#323d4b', '#2c3642'];
  shades.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect((i % 2) * half, Math.floor(i / 2) * half, half, half);
  });

  // Brushed concrete horizontal grain streaks
  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 10 + rand() * 28;
    g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(10,14,20,0.08)';
    g.fillRect(x, y, len, 1.3);
  }

  // Fine mineral pitting
  for (let i = 0; i < 420; i++) {
    g.fillStyle = rand() > 0.4 ? 'rgba(14, 18, 26, 0.25)' : 'rgba(220, 232, 245, 0.12)';
    g.fillRect(rand() * size, rand() * size, 1.8, 1.8);
  }

  // Recessed expansion joint lines + bolted drainage corners
  g.strokeStyle = 'rgba(15, 20, 28, 0.55)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(0, half); g.lineTo(size, half);
  g.moveTo(half, 0); g.lineTo(half, size);
  g.stroke();

  g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, half + 2); g.lineTo(size, half + 2);
  g.moveTo(half + 2, 0); g.lineTo(half + 2, size);
  g.stroke();

  return c;
}

// STAGE 4: Hotel Continental Maynila Veined Marble Checkerboard
function buildContinentalMarble() {
  const size = 200;
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const rand = seededRand(404);
  const half = size / 2;

  // Alternating obsidian & warm stone marble tiles
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 2; col++) {
      const dark = (r + col) % 2 === 0;
      const x0 = col * half;
      const y0 = r * half;
      g.fillStyle = dark ? '#2a2629' : '#423c38';
      g.fillRect(x0, y0, half, half);

      // Organic marble veins inside each tile
      g.save();
      g.beginPath();
      g.rect(x0, y0, half, half);
      g.clip();
      for (let v = 0; v < 4; v++) {
        g.strokeStyle = dark ? 'rgba(250, 204, 21, 0.14)' : 'rgba(247, 242, 231, 0.16)';
        g.lineWidth = 0.8 + rand() * 1.4;
        g.beginPath();
        let vx = x0 + rand() * half;
        let vy = y0;
        g.moveTo(vx, vy);
        for (let s = 0; s < 5; s++) {
          vx += (rand() - 0.5) * 32;
          vy += half / 4;
          g.lineTo(vx, vy);
        }
        g.stroke();
      }
      // Polished diagonal specular highlight
      const sg = g.createLinearGradient(x0, y0, x0 + half, y0 + half);
      sg.addColorStop(0, 'rgba(255,255,255,0.06)');
      sg.addColorStop(0.5, 'transparent');
      sg.addColorStop(1, 'rgba(0,0,0,0.08)');
      g.fillStyle = sg;
      g.fillRect(x0, y0, half, half);
      g.restore();

      // Gold grout frame
      g.strokeStyle = 'rgba(250, 204, 21, 0.22)';
      g.lineWidth = 1.4;
      g.strokeRect(x0 + 0.7, y0 + 0.7, half - 1.4, half - 1.4);
    }
  }

  return c;
}
