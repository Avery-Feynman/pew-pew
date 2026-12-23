// High-Craft Textured Manila Street-Pop Renderer featuring INDAUN!
import { getFloorPattern } from './textures.js';

// One color per enemy type, shared by bodies, brownout eyes and off-screen arrows
export const ENEMY_COLORS = {
  thug: '#ef4444',
  rusher: '#ff4fb0',
  shotgunner: '#ff9330',
  smg: '#22d3ee',
  sniper: '#b57bff',
  heavy: '#facc15',
  boss: '#f7f2e7'
};

export function renderGame(ctx, state, width, height) {
  const { stage, camera, player, enemies, npcs, bullets, pickups, decals, particles, floatTexts, bubbles, thrownGuns, time, bulletTime } = state;

  const dpr = state.dpr || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.fillStyle = '#141c2b';
  ctx.fillRect(0, 0, width, height);

  // Camera transform with zoom & screen shake
  const zoom = camera.zoom;
  ctx.translate(width / 2 + camera.shakeX, height / 2 + camera.shakeY);
  ctx.scale(zoom, zoom);
  ctx.translate(-camera.x, -camera.y);

  // 1. Pre-Baked Textured Arena Floor & Ambient Manila Street Details
  drawArenaFloor(ctx, stage, time, bulletTime);

  // 2. Persistent Battle Aftermath Decals
  drawDecals(ctx, decals);

  // 3. Detailed Tactical Pickups (Steaming Kape Medkits & Weapon Crates)
  drawPickups(ctx, pickups, time);

  // 4. Richly Textured Manila Obstacles (Jeepneys, Sari-Sari, HVAC Fans, Bars, Marble Pillars, Glass)
  drawObstacles(ctx, stage.obstacles, time);

  // 5. Tactical Sight
  drawPlayerSight(ctx, player);

  // 6. Dodge-Roll Afterimages
  for (const g of player.ghosts) {
    ctx.save();
    ctx.globalAlpha = g.alpha * 0.42;
    drawIndaun(ctx, g.x, g.y, g.angle, g.weaponId, 0, true, time, false, g.stepPhase);
    ctx.restore();
  }

  // 6.5 Living Manila Street Life (Aspins, Puspins, Tambays & Fleeing Snatchers!)
  if (npcs && npcs.length) {
    drawStreetNPCs(ctx, npcs, time);
  }

  // 7. Syndicate Enemies & Boss Don Carlo
  for (const e of enemies) {
    drawEnemy(ctx, e, time, state.takedownTarget === e);
  }

  // 8. Thrown Spinning Guns
  for (const tg of thrownGuns) {
    ctx.save();
    ctx.translate(tg.x, tg.y);
    ctx.rotate(tg.spin);
    ctx.fillStyle = '#1e2230';
    ctx.strokeStyle = '#ff5a1f';
    ctx.lineWidth = 2;
    ctx.fillRect(-11, -5, 22, 8);
    ctx.strokeRect(-11, -5, 22, 8);
    ctx.fillRect(-7, 2, 7, 8);
    ctx.restore();
  }

  // 9. HERO: INDAUN!
  drawIndaun(
    ctx,
    player.x,
    player.y,
    player.angle,
    player.weaponId,
    player.recoil,
    player.dodgeTimer > 0,
    time,
    bulletTime,
    player.stepPhase,
    player.hurtFlash,
    player.muzzleFlash,
    player.perfectCritReady
  );

  // 9.5 Club brownout: darkness with Indaun's flashlight cut out of it
  if (state.hazard.dark > 0.01) {
    drawDarkness(ctx, state, width, height, dpr);
    for (const e of enemies) drawGlowingEyes(ctx, e, state.hazard.dark);
  }

  // Sniper warnings always stay visible, even in the dark
  drawEnemyLasers(ctx, state);

  // 10. High-Visibility Glowing Bullets, Suction Darts & Pencils
  drawBullets(ctx, bullets);

  // 11. Particles & Sparks
  drawParticles(ctx, particles);

  // 12. Rain Streaks (Binondo / BGC Rooftop)
  if (stage.theme.rain) {
    drawRain(ctx, camera, width / zoom, height / zoom, time, bulletTime, state.hazard.wind);
  }
  if (Math.abs(state.hazard.wind) > 0.05) {
    drawWindStreaks(ctx, camera, width / zoom, height / zoom, time, state.hazard.wind);
  }

  // 13. Floating Damage / Crit Popups
  drawFloatTexts(ctx, floatTexts);

  // 14. In-World Comic Tagalog Speech Bubbles
  drawSpeechBubbles(ctx, bubbles);

  ctx.restore();

  // 14.5 Arrows pointing at enemies outside the view
  drawOffscreenArrows(ctx, state, width, height);

  // 15. Desktop Reticle
  if (!state.touchEnabled && state.mouse.active) {
    drawCrosshair(ctx, state.mouse.x, state.mouse.y, player.recoil, player.perfectCritReady, bulletTime);
  }
}

// ==================== TEXTURED MANILA ARENA FLOORS ====================
function drawArenaFloor(ctx, stage, time, bulletTime) {
  const { width: w, height: h, theme, id } = stage;

  // Fill with pre-baked procedural surface pattern (asphalt / terrazzo / concrete / marble)
  const pat = getFloorPattern(ctx, id);
  ctx.fillStyle = pat || theme.floorA;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient edge vignette grounding the arena walls
  const edgeGrad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
  edgeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  edgeGrad.addColorStop(1, 'rgba(8, 12, 20, 0.42)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, w, h);

  // STAGE 1: BINONDO STREET MARKINGS, SIDEWALK CURBS, CROSSWALKS, MANHOLES & STREAMLAMP POOLS
  if (id === 1) {
    // Top & bottom concrete sidewalks with slab seams
    ctx.fillStyle = '#394559';
    ctx.fillRect(0, 0, w, 62);
    ctx.fillRect(0, h - 56, w, 56);
    ctx.fillStyle = '#182030';
    ctx.fillRect(0, 60, w, 5);
    ctx.fillRect(0, h - 61, w, 5);
    // Sidewalk curb expansion joints
    ctx.strokeStyle = 'rgba(18, 24, 36, 0.5)';
    ctx.lineWidth = 2;
    for (let sx = 80; sx < w; sx += 80) {
      ctx.beginPath();
      ctx.moveTo(sx, 0); ctx.lineTo(sx, 60);
      ctx.moveTo(sx, h - 56); ctx.lineTo(sx, h);
      ctx.stroke();
    }

    // Faded painted yellow double-center Manila road lines
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
    for (let rx = 70; rx < w - 70; rx += 96) {
      ctx.fillRect(rx, h / 2 - 9, 52, 5);
      ctx.fillRect(rx, h / 2 + 4, 52, 5);
    }
    // White zebra pedestrian crosswalks on left & right!
    ctx.fillStyle = 'rgba(247, 242, 231, 0.28)';
    for (let cy = 110; cy < h - 110; cy += 44) {
      ctx.fillRect(82, cy, 74, 22);
      ctx.fillRect(w - 156, cy, 74, 22);
    }
    ctx.restore();

    // Cast-iron Manila manhole covers & storm grates
    drawManhole(ctx, 510, 340);
    drawManhole(ctx, 910, 680);
    drawStormGrate(ctx, 430, 68);
    drawStormGrate(ctx, 980, 68);
    drawStormGrate(ctx, 700, h - 86);

    // Warm streetlamp pools spilling from top sidewalk
    for (const lx of [260, 710, 1160]) {
      const lg = ctx.createRadialGradient(lx, 75, 10, lx, 150, 210);
      lg.addColorStop(0, 'rgba(255, 185, 80, 0.22)');
      lg.addColorStop(0.6, 'rgba(255, 120, 40, 0.08)');
      lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, 140, 210, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // STAGE 2: CLUB MANILA LED DANCEFLOOR & VELVET CARPET BORDERS
  if (theme.clubPulse) {
    const beat = 0.5 + 0.5 * Math.sin(time * 8.4);
    ctx.save();
    // Recessed dancefloor tile grid
    const dfX = 430, dfY = 325, dfW = w - 860, dfH = h - 650;
    ctx.fillStyle = 'rgba(18, 14, 38, 0.58)';
    ctx.fillRect(dfX, dfY, dfW, dfH);
    const cols = 8, rows = 5;
    const cw = dfW / cols, ch = dfH / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5 + r * 0.9 + c * 0.7);
        const isBlue = (r + c) % 2 === 0;
        ctx.fillStyle = isBlue
          ? `rgba(59, 130, 246, ${0.12 + pulse * 0.16})`
          : `rgba(244, 63, 94, ${0.1 + pulse * 0.14})`;
        ctx.fillRect(dfX + c * cw + 3, dfY + r * ch + 3, cw - 6, ch - 6);
      }
    }
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.35 + beat * 0.35})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(dfX, dfY, dfW, dfH);

    // Sweeping club spotlights
    for (let i = 0; i < 2; i++) {
      const a = time * (i === 0 ? 0.7 : -0.55) + i * 2;
      const sx = w / 2 + Math.cos(a) * 320;
      const sy = h / 2 + Math.sin(a) * 210;
      const rg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 230);
      rg.addColorStop(0, i === 0 ? 'rgba(244,63,94,0.22)' : 'rgba(56,189,248,0.2)');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, 230, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // STAGE 3: BGC ROOFTOP HELIPAD WITH HAZARD STRIPES & LANDING BEACONS
  if (theme.helipad) {
    ctx.save();
    // Diagonal hazard safety stripe border along top & bottom edges
    drawHazardStrip(ctx, 20, 56, w - 40, 18);
    drawHazardStrip(ctx, 20, h - 74, w - 40, 18);

    // Bolted metal deck grates
    drawStormGrate(ctx, 410, 260);
    drawStormGrate(ctx, w - 470, 260);
    drawStormGrate(ctx, 410, h - 290);
    drawStormGrate(ctx, w - 470, h - 290);

    // Painted Helipad Pad
    ctx.translate(w / 2, h / 2);
    ctx.fillStyle = 'rgba(22, 28, 36, 0.38)';
    ctx.beginPath();
    ctx.arc(0, 0, 205, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 172, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([24, 16]);
    ctx.strokeStyle = 'rgba(247, 242, 231, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 200, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Big painted H
    ctx.fillStyle = 'rgba(250, 204, 21, 0.42)';
    ctx.font = '900 164px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 0, 8);

    // Blinking helipad perimeter landing beacons!
    const blink = Math.sin(time * 6) > 0;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const bx = Math.cos(a) * 212;
      const by = Math.sin(a) * 212;
      ctx.fillStyle = '#181e28';
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = blink ? '#ff5a1f' : '#7c2d12';
      ctx.beginPath();
      ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // STAGE 4: CONTINENTAL MAYNILA WOVEN CRIMSON RUNNER CARPET & BRASS MEDALLION
  if (theme.marble) {
    ctx.save();
    const rx = w / 2 - 122, ry = 76, rw = 244, rh = h - 152;
    // Deep woven crimson carpet
    const cg = ctx.createLinearGradient(rx, 0, rx + rw, 0);
    cg.addColorStop(0, '#5c0b1e');
    cg.addColorStop(0.5, '#7f122a');
    cg.addColorStop(1, '#5c0b1e');
    ctx.fillStyle = cg;
    ctx.fillRect(rx, ry, rw, rh);
    // Double gold ornamental trim
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.strokeRect(rx + 8, ry + 8, rw - 16, rh - 16);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 18, ry + 18, rw - 36, rh - 36);
    // Gold fringe along top & bottom carpet edges
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    for (let fx = rx + 6; fx < rx + rw - 4; fx += 8) {
      ctx.beginPath();
      ctx.moveTo(fx, ry); ctx.lineTo(fx, ry - 9);
      ctx.moveTo(fx, ry + rh); ctx.lineTo(fx, ry + rh + 9);
      ctx.stroke();
    }
    // Center brass Continental crest medallion
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Glowing Rain Puddles with Ripples
  if (theme.rain) {
    const puddles = [
      { x: 310, y: 155, rx: 110, ry: 44, c: 'rgba(255, 90, 31, 0.16)' },
      { x: 710, y: 185, rx: 130, ry: 48, c: 'rgba(59, 130, 246, 0.18)' },
      { x: 1120, y: 165, rx: 105, ry: 42, c: 'rgba(250, 204, 21, 0.16)' },
      { x: 480, y: 830, rx: 120, ry: 46, c: 'rgba(59, 130, 246, 0.14)' },
      { x: 960, y: 870, rx: 115, ry: 44, c: 'rgba(255, 90, 31, 0.15)' }
    ];
    for (const p of puddles) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(247, 242, 231, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const rProg = (time * 1.35 + p.x * 0.01) % 1;
      ctx.strokeStyle = `rgba(247, 242, 231, ${(1 - rProg) * 0.24})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rProg * 34, rProg * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Arena Perimeter Architectural Frame
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 12;
  ctx.strokeRect(0, 0, w, h);
  ctx.strokeStyle = bulletTime ? '#3b82f6' : theme.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  // Framed Neon Manila Shop Signboards along top wall
  if (theme.neonSigns) {
    for (const s of theme.neonSigns) {
      const flicker = Math.sin(time * 17 + s.x) > -0.92 ? 1 : 0.55;
      ctx.save();
      ctx.font = '700 16px Chakra Petch, sans-serif';
      const tw = ctx.measureText(s.text).width + 28;
      // Signboard metal frame
      ctx.fillStyle = '#141824';
      ctx.strokeStyle = '#12151f';
      ctx.lineWidth = 3;
      roundRect(ctx, s.x - tw / 2, 12, tw, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = flicker;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.8;
      roundRect(ctx, s.x - tw / 2 + 2, 14, tw - 4, 26, 4);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, s.x, 28);
      ctx.restore();
    }
  }
}

function drawManhole(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1b2230';
  ctx.strokeStyle = '#10141e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247, 242, 231, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();
  // Crosshatch iron pattern
  for (let i = -12; i <= 12; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, -14); ctx.lineTo(i, 14);
    ctx.moveTo(-14, i); ctx.lineTo(14, i);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStormGrate(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#151b26';
  ctx.strokeStyle = '#3c4960';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, 56, 22);
  ctx.strokeRect(x, y, 56, 22);
  ctx.fillStyle = '#2b3648';
  for (let gx = x + 6; gx < x + 52; gx += 8) {
    ctx.fillRect(gx, y + 3, 4, 16);
  }
  ctx.restore();
}

function drawHazardStrip(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#181c24';
  for (let sx = x - h; sx < x + w + h; sx += 28) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + 14, y + h);
    ctx.lineTo(sx + 14 + h, y);
    ctx.lineTo(sx + h, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

// ==================== PERSISTENT AFTERMATH DECALS ====================
function drawDecals(ctx, decals) {
  for (const d of decals) {
    ctx.save();
    ctx.globalAlpha = d.alpha;
    ctx.translate(d.x, d.y);
    ctx.rotate(d.angle || 0);
    if (d.type === 'shell') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.7;
      ctx.fillRect(-3.8, -1.7, 7.6, 3.4);
      ctx.strokeRect(-3.8, -1.7, 7.6, 3.4);
    } else if (d.type === 'scorch') {
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, d.r);
      rg.addColorStop(0, 'rgba(12, 10, 12, 0.85)');
      rg.addColorStop(0.55, 'rgba(255, 90, 31, 0.28)');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'fishball') {
      ctx.fillStyle = '#ff8a1f';
      ctx.strokeStyle = '#12151f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(-d.r * 0.3, -d.r * 0.3, d.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'glass') {
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-d.r, 0);
      ctx.lineTo(0, -d.r * 0.65);
      ctx.lineTo(d.r, d.r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'ko') {
      ctx.strokeStyle = d.color || 'rgba(255, 90, 31, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

// ==================== RICH TEXTURED MANILA OBSTACLES ====================
function drawObstacles(ctx, obstacles, time) {
  for (const o of obstacles) {
    if (o.broken) continue;
    ctx.save();

    // Soft layered ground shadow for 2.5D depth
    ctx.fillStyle = 'rgba(8, 10, 18, 0.42)';
    roundRect(ctx, o.x + 10, o.y + 12, o.w, o.h, 10);
    ctx.fill();

    if (o.type === 'jeepney') {
      drawJeepney(ctx, o, time);
    } else if (o.type === 'kwek') {
      drawKwekCart(ctx, o, time);
    } else if (o.type === 'glass') {
      drawGlassPartition(ctx, o);
    } else if (o.type === 'bar') {
      drawClubBar(ctx, o);
    } else if (o.type === 'pillar') {
      if (o.label === 'DJ') drawDJBooth(ctx, o, time);
      else drawMarblePillar(ctx, o);
    } else if (o.label === 'SARI-SARI') {
      drawSariSari(ctx, o, time);
    } else if (o.label && (o.label.startsWith('HVAC') || o.label === 'POWER' || o.label === 'COMMS')) {
      drawIndustrialUnit(ctx, o, time);
    } else {
      drawCargoCrate(ctx, o);
    }
    ctx.restore();
  }
}

function drawJeepney(ctx, o, time) {
  const { x, y, w, h, label } = o;

  // Warm headlight cones projected onto the wet Manila street!
  ctx.save();
  for (const hy of [y + 18, y + h - 18]) {
    const beam = ctx.createLinearGradient(x, hy, x - 115, hy);
    beam.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
    beam.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, hy - 6);
    ctx.lineTo(x - 115, hy - 32);
    ctx.lineTo(x - 115, hy + 32);
    ctx.lineTo(x, hy + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Rear chrome bumper & front stainless bullbar
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.fillRect(x - 6, y + 10, 8, h - 20);
  ctx.strokeRect(x - 6, y + 10, 8, h - 20);
  ctx.fillRect(x + w - 2, y + 12, 6, h - 24);
  ctx.strokeRect(x + w - 2, y + 12, 6, h - 24);

  // Side mirrors
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 30, y - 7, 10, 7);
  ctx.fillRect(x + 30, y + h, 10, 7);

  // Sculpted Jeepney Body (Cobalt Stainless + Tangerine & Sun-Gold Pinoy Livery!)
  const bodyG = ctx.createLinearGradient(x, y, x, y + h);
  bodyG.addColorStop(0, '#1e40af');
  bodyG.addColorStop(0.5, '#2563eb');
  bodyG.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = bodyG;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Stainless steel front hood with air scoop & silver horse ornament!
  const hoodG = ctx.createLinearGradient(x, y, x + 46, y + h);
  hoodG.addColorStop(0, '#e2e8f0');
  hoodG.addColorStop(0.5, '#94a3b8');
  hoodG.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = hoodG;
  roundRect(ctx, x + 2, y + 7, 38, h - 14, 7);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Hood vents & iconic silver horse crest
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 12, y + 16, 16, 4);
  ctx.fillRect(x + 12, y + h - 20, 16, 4);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(x + 10, y + h / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Tinted Curved Windshield with Glossy Glare Streaks
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, x + 40, y + 8, 22, h - 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247, 242, 231, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 16); ctx.lineTo(x + 56, y + 28);
  ctx.moveTo(x + 44, y + 36); ctx.lineTo(x + 58, y + 50);
  ctx.stroke();

  // Colorful Roof Panel + Pinoy Racing Stripes + Roof Rack Bars!
  const roofX = x + 65, roofW = w - 73;
  ctx.fillStyle = '#f7f2e7';
  roundRect(ctx, roofX, y + 7, roofW, h - 14, 7);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tangerine & Gold Festive Stripes along roof
  ctx.fillStyle = '#ff5a1f';
  ctx.fillRect(roofX + 4, y + 12, roofW - 8, 9);
  ctx.fillRect(roofX + 4, y + h - 21, roofW - 8, 9);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(roofX + 4, y + 21, roofW - 8, 4);
  ctx.fillRect(roofX + 4, y + h - 25, roofW - 8, 4);

  // Metal Roof Rack Crossbars
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  for (let rx = roofX + 18; rx < roofX + roofW - 10; rx += 26) {
    ctx.beginPath();
    ctx.moveTo(rx, y + 10);
    ctx.lineTo(rx, y + h - 10);
    ctx.stroke();
  }

  // Dual Glowing Headlights & Red Taillights
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x - 2, y + 12, 6, 12);
  ctx.fillRect(x - 2, y + h - 24, 6, 12);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(x + w - 4, y + 14, 5, 11);
  ctx.fillRect(x + w - 4, y + h - 25, 5, 11);

  // Destination Signboard on Roof
  if (label) {
    ctx.fillStyle = '#12151f';
    roundRect(ctx, roofX + 10, y + h / 2 - 10, roofW - 20, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = '700 10.5px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, roofX + roofW / 2, y + h / 2 + 0.5);
  }
}

function drawSariSari(ctx, o, time) {
  const { x, y, w, h } = o;
  // Wooden kiosk body
  ctx.fillStyle = '#7c4a2d';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Corrugated galvanized tin roof planks + festive Pinoy striped awning!
  const stripes = 9;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ff5a1f' : '#f7f2e7';
    ctx.fillRect(x + i * sw, y + 2, sw, h - 18);
    // Corrugated ridge shadow
    ctx.fillStyle = 'rgba(18, 21, 31, 0.14)';
    ctx.fillRect(x + i * sw, y + 2, 3, h - 18);
  }
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y + 2, w, h - 18);

  // Hanging colorful snack sachets along bottom counter lip!
  const snackColors = ['#facc15', '#f43f5e', '#2563eb', '#a3e635', '#ff5a1f'];
  for (let sx = x + 12; sx < x + w - 12; sx += 14) {
    ctx.fillStyle = snackColors[Math.floor(sx) % snackColors.length];
    ctx.fillRect(sx, y + h - 15, 9, 11);
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, y + h - 15, 9, 11);
  }

  // Painted signboard on roof
  ctx.fillStyle = '#12151f';
  roundRect(ctx, x + w / 2 - 48, y + 18, 96, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.font = '700 13px Chakra Petch, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SARI-SARI', x + w / 2, y + 30);

  // Warm hanging bulb glow
  const glow = ctx.createRadialGradient(x + w / 2, y + h, 2, x + w / 2, y + h + 10, 48);
  glow.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h + 8, 48, 0, Math.PI * 2);
  ctx.fill();
}

function drawCargoCrate(ctx, o) {
  const { x, y, w, h, label } = o;
  // Warm weathered timber slats
  ctx.fillStyle = '#9a6b3e';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();

  // Horizontal wooden plank grooves & grain
  const planks = 5;
  const ph = h / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 235, 200, 0.08)' : 'rgba(30, 18, 8, 0.12)';
    ctx.fillRect(x + 2, y + i * ph, w - 4, ph);
    ctx.strokeStyle = '#4a2f16';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + i * ph);
    ctx.lineTo(x + w - 2, y + i * ph);
    ctx.stroke();
  }

  // Diagonal timber brace & iron corner straps
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 7;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 5);
  ctx.stroke();

  // Bolted steel corner brackets
  ctx.fillStyle = '#334155';
  for (const [bx, by] of [[x, y], [x + w - 14, y], [x, y + h - 14], [x + w - 14, y + h - 14]]) {
    ctx.fillRect(bx, by, 14, 14);
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 14, 14);
  }

  if (label) {
    ctx.fillStyle = 'rgba(18, 21, 31, 0.78)';
    ctx.fillRect(x + w / 2 - 36, y + h / 2 - 10, 72, 20);
    ctx.fillStyle = '#f7f2e7';
    ctx.font = '700 11px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }
}

function drawIndustrialUnit(ctx, o, time) {
  const { x, y, w, h, label } = o;
  // Brushed gunmetal steel housing
  const mg = ctx.createLinearGradient(x, y, x + w, y + h);
  mg.addColorStop(0, '#526075');
  mg.addColorStop(0.5, '#3b4758');
  mg.addColorStop(1, '#2b3442');
  ctx.fillStyle = mg;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Recessed panel seam + corner bolts
  ctx.strokeStyle = 'rgba(247, 242, 231, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);

  // Spinning industrial fan turbine inside protective grate!
  const fx = x + w * 0.36;
  const fy = y + h * 0.5;
  const fr = Math.min(w, h) * 0.34;
  ctx.fillStyle = '#11161f';
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(time * 5.2);
  ctx.fillStyle = '#94a3b8';
  for (let b = 0; b < 5; b++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(fr * 0.48, 0, fr * 0.42, fr * 0.18, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Protective wire grate rings
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.arc(fx, fy, fr * 0.58, 0, Math.PI * 2);
  ctx.stroke();

  // Control box & blinking LED on right side
  const cx = x + w * 0.68;
  ctx.fillStyle = '#1e2532';
  ctx.fillRect(cx, y + 14, w * 0.24, h - 28);
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx, y + 14, w * 0.24, h - 28);
  ctx.fillStyle = Math.sin(time * 7 + x) > 0 ? '#a3e635' : '#ff5a1f';
  ctx.beginPath();
  ctx.arc(cx + 10, y + 24, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.font = '700 9.5px Chakra Petch, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w * 0.8, y + h - 18);
}

function drawKwekCart(ctx, o, time) {
  const { x, y, w, h } = o;
  ctx.strokeStyle = '#12151f';

  // Wheels
  ctx.fillStyle = '#12151f';
  for (const wx of [x + 10, x + w - 30]) {
    ctx.fillRect(wx, y - 5, 18, 7);
    ctx.fillRect(wx, y + h - 2, 18, 7);
  }

  // Red cart with a steel tray
  ctx.fillStyle = '#dc2626';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.fillRect(x + 6, y + 6, w - 34, h - 24);
  ctx.strokeRect(x + 6, y + 6, w - 34, h - 24);

  // Orange kwek-kwek in rows
  ctx.fillStyle = '#ff8a1f';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(x + 14 + (i % 4) * 11, y + 14 + Math.floor(i / 4) * 13, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // LPG tank: the part that goes boom
  const pulse = 0.5 + Math.sin(time * 5) * 0.5;
  ctx.strokeStyle = `rgba(250, 204, 21, ${0.35 + pulse * 0.5})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w - 14, y + 18, 14 + pulse * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x + w - 14, y + 18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f7f2e7';
  ctx.font = '700 8px Chakra Petch, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LPG', x + w - 14, y + 18.5);

  ctx.fillStyle = '#facc15';
  ctx.font = '700 10px Chakra Petch, sans-serif';
  ctx.fillText('KWEK-KWEK', x + w / 2, y + h - 8);
}

function drawGlassPartition(ctx, o) {
  const { x, y, w, h } = o;
  const horiz = w >= h;

  // Translucent frosted architectural glass
  const gg = ctx.createLinearGradient(x, y, x + w, y + h);
  gg.addColorStop(0, 'rgba(186, 230, 253, 0.52)');
  gg.addColorStop(0.5, 'rgba(247, 242, 231, 0.28)');
  gg.addColorStop(1, 'rgba(56, 189, 248, 0.45)');
  ctx.fillStyle = gg;
  ctx.fillRect(x, y, w, h);

  // Diagonal glossy specular sheen streaks
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 5;
  for (let s = -40; s < Math.max(w, h) + 40; s += 38) {
    ctx.beginPath();
    ctx.moveTo(x + s, y);
    ctx.lineTo(x + s - 18, y + h);
    ctx.stroke();
  }
  ctx.restore();

  // Metallic top trim & steel end posts
  ctx.strokeStyle = '#f7f2e7';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  if (horiz) {
    ctx.fillRect(x - 3, y - 2, 10, h + 4); ctx.strokeRect(x - 3, y - 2, 10, h + 4);
    ctx.fillRect(x + w - 7, y - 2, 10, h + 4); ctx.strokeRect(x + w - 7, y - 2, 10, h + 4);
  } else {
    ctx.fillRect(x - 2, y - 3, w + 4, 10); ctx.strokeRect(x - 2, y - 3, w + 4, 10);
    ctx.fillRect(x - 2, y + h - 7, w + 4, 10); ctx.strokeRect(x - 2, y + h - 7, w + 4, 10);
  }

  // Spiderweb cracks when damaged!
  if (o.hp < o.maxHp) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    const cx = x + w * 0.5, cy = y + h * 0.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y); ctx.lineTo(cx, cy); ctx.lineTo(x + w * 0.8, y + h);
    ctx.moveTo(x + w * 0.7, y); ctx.lineTo(cx, cy); ctx.lineTo(x + w * 0.3, y + h);
    ctx.stroke();
  }
}

function drawClubBar(ctx, o) {
  const { x, y, w, h, label } = o;
  // Stitched barstools flanking the counter
  for (let sy = y + 26; sy < y + h - 18; sy += 42) {
    const sx = x < 600 ? x + w + 14 : x - 14;
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(sx - 3, sy - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Polished mahogany woodgrain bar top
  const bg = ctx.createLinearGradient(x, y, x + w, y);
  bg.addColorStop(0, '#4c1d24');
  bg.addColorStop(0.5, '#6b2737');
  bg.addColorStop(1, '#3b151c');
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Tiny cocktail bottles & glowing coasters along counter
  const bottles = ['#38bdf8', '#a3e635', '#facc15', '#ff5a1f'];
  for (let i = 0; i < 4; i++) {
    const by = y + 26 + i * 40;
    ctx.fillStyle = '#f7f2e7';
    ctx.beginPath();
    ctx.arc(x + w / 2, by, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bottles[i];
    ctx.beginPath();
    ctx.arc(x + w / 2, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (label) {
    ctx.fillStyle = '#facc15';
    ctx.font = '700 11px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h - 10);
  }
}

function drawDJBooth(ctx, o, time) {
  const { x, y, w, h } = o;
  ctx.fillStyle = '#181c2b';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Twin spinning vinyl turntables!
  for (const dx of [x + 30, x + w - 30]) {
    ctx.fillStyle = '#090b12';
    ctx.beginPath();
    ctx.arc(dx, y + 36, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dx, y + 36, 13, 0, Math.PI * 2);
    ctx.stroke();
    // Spinning tangerine record label
    ctx.save();
    ctx.translate(dx, y + 36);
    ctx.rotate(time * 4);
    ctx.fillStyle = '#ff5a1f';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7f2e7';
    ctx.fillRect(-1, -6, 2, 4);
    ctx.restore();
  }

  // Animated LED equalizer bars along front of booth!
  for (let i = 0; i < 7; i++) {
    const bh = 8 + Math.abs(Math.sin(time * 9 + i * 0.8)) * 22;
    ctx.fillStyle = i % 2 === 0 ? '#a3e635' : '#facc15';
    ctx.fillRect(x + 14 + i * 12, y + h - 12 - bh, 8, bh);
  }
}

function drawMarblePillar(ctx, o) {
  const { x, y, w, h } = o;
  const cx = x + w / 2, cy = y + h / 2;
  // Stepped square stone plinth
  ctx.fillStyle = '#d6cfc2';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Recessed gold bezel trim
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);

  // Fluted round marble column top
  const r = Math.min(w, h) * 0.36;
  const cg = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, r);
  cg.addColorStop(0, '#fffdf9');
  cg.addColorStop(0.7, '#d4cab8');
  cg.addColorStop(1, '#9b9181');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner brass cap ring
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
}

// ==================== DETAILED TACTICAL PICKUPS ====================
function drawPickups(ctx, pickups, time) {
  for (const p of pickups) {
    const bob = Math.sin(time * 5 + p.x) * 4;
    ctx.save();
    ctx.translate(p.x, p.y + bob);

    const color = p.kind === 'medkit' ? '#a3e635' : p.weaponId === 'dart' ? '#f43f5e' : p.weaponId === 'pencil' ? '#facc15' : '#ff5a1f';

    // Pulsing tactical ring on ground
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + Math.sin(time * 6) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    if (p.kind === 'medkit') {
      // Steaming Manila Kape Cup (+HP)!
      ctx.fillStyle = '#f7f2e7';
      ctx.strokeStyle = '#12151f';
      ctx.lineWidth = 2.5;
      roundRect(ctx, -12, -11, 24, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff5a1f';
      ctx.fillRect(-11, -3, 22, 8);
      ctx.fillStyle = '#12151f';
      ctx.font = '700 9px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+HP', 0, 1);
    } else {
      // Weapon Supply Case
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#12151f';
      ctx.lineWidth = 2.5;
      roundRect(ctx, -18, -13, 36, 26, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-16, -11, 32, 6);
      ctx.fillStyle = '#f7f2e7';
      ctx.font = '700 9.5px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, 0, 3);
    }

    // Crisp floating label pill
    ctx.fillStyle = '#f7f2e7';
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 2;
    const tag = p.subLabel || '';
    if (tag) {
      ctx.font = '700 9.5px Chakra Petch, sans-serif';
      const tw = ctx.measureText(tag).width + 10;
      roundRect(ctx, -tw / 2, -34, tw, 15, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#12151f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, 0, -26.5);
    }
    ctx.restore();
  }
}

function drawPlayerSight(ctx, player) {
  if (player.dodgeTimer <= 0) {
    ctx.save();
    const lx = player.x + Math.cos(player.angle) * 26;
    const ly = player.y + Math.sin(player.angle) * 26;
    const endX = player.x + Math.cos(player.angle) * 440;
    const endY = player.y + Math.sin(player.angle) * 440;
    const lg = ctx.createLinearGradient(lx, ly, endX, endY);
    lg.addColorStop(0, player.perfectCritReady ? 'rgba(250, 204, 21, 0.85)' : 'rgba(163, 230, 53, 0.55)');
    lg.addColorStop(1, 'rgba(163, 230, 53, 0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = player.perfectCritReady ? 2.8 : 2;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnemyLasers(ctx, state) {
  for (const e of state.enemies) {
    if (e.laserTelegraph > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(244, 63, 94, ${0.45 + Math.sin(state.time * 40) * 0.25})`;
      ctx.lineWidth = e.type === 'boss' ? 3.5 : 2.2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.angle) * 760, e.y + Math.sin(e.angle) * 760);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ==================== LIVING MANILA STREET NPCs ====================
function drawStreetNPCs(ctx, npcs, time) {
  for (const n of npcs) {
    ctx.save();
    ctx.translate(n.x, n.y);

    if (n.kind === 'aspin') {
      drawAspinDog(ctx, n, time);
    } else if (n.kind === 'puspin') {
      drawPuspinCat(ctx, n, time);
    } else if (n.kind === 'tambay') {
      drawTambay(ctx, n, time);
    } else if (n.kind === 'snatcher') {
      drawSnatcher(ctx, n, time);
    }

    ctx.restore();
  }
}

function drawAspinDog(ctx, n, time) {
  // Ground shadow
  ctx.fillStyle = 'rgba(8, 10, 18, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(n.angle);

  // Wagging curved tail!
  const wag = Math.sin(time * (n.excited ? 22 : 10) + n.seed) * 0.55;
  ctx.save();
  ctx.translate(-12, 0);
  ctx.rotate(wag);
  ctx.strokeStyle = n.coat;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -4, -12, 1);
  ctx.stroke();
  ctx.restore();

  // Animated trotting paws
  const trot = Math.sin(n.stepPhase) * 4;
  ctx.fillStyle = '#f7f2e7';
  ctx.beginPath();
  ctx.arc(6 + trot, -7, 3, 0, Math.PI * 2);
  ctx.arc(6 - trot, 7, 3, 0, Math.PI * 2);
  ctx.arc(-6 - trot, -7, 3, 0, Math.PI * 2);
  ctx.arc(-6 + trot, 7, 3, 0, Math.PI * 2);
  ctx.fill();

  // Dog torso + spotted Aspin patch
  ctx.fillStyle = n.coat;
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (n.spot) {
    ctx.fillStyle = n.spot;
    ctx.beginPath();
    ctx.ellipse(-3, 2.5, 5.5, 3.8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head + Snout + Floppy Ears + Black Nose
  ctx.fillStyle = n.coat;
  ctx.beginPath();
  ctx.arc(11, 0, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Floppy Aspin ears
  ctx.fillStyle = n.earColor;
  ctx.beginPath();
  ctx.ellipse(9, -7.5, 4.5, 2.8, -0.4, 0, Math.PI * 2);
  ctx.ellipse(9, 7.5, 4.5, 2.8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Muzzle & wet black nose
  ctx.fillStyle = '#f5deb3';
  ctx.beginPath();
  ctx.ellipse(17, 0, 4.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12151f';
  ctx.beginPath();
  ctx.arc(20.5, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  // Red street collar
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.lineTo(6, 6);
  ctx.stroke();
}

function drawPuspinCat(ctx, n, time) {
  // Ground shadow
  ctx.fillStyle = 'rgba(8, 10, 18, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(n.angle);

  // Sinuous twitching cat tail
  const flick = Math.sin(time * 9 + n.seed) * 5;
  ctx.strokeStyle = n.coat;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.bezierCurveTo(-15, flick, -19, -flick, -22, flick * 0.6);
  ctx.stroke();

  // Sleek cat body
  ctx.fillStyle = n.coat;
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tabby stripes / calico patches
  ctx.strokeStyle = n.stripe;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -5); ctx.lineTo(-4, 5);
  ctx.moveTo(1, -5);  ctx.lineTo(1, 5);
  ctx.stroke();

  // Cat head + pointed triangular ears!
  ctx.fillStyle = n.coat;
  ctx.beginPath();
  ctx.arc(9, 0, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = n.coat;
  ctx.beginPath();
  ctx.moveTo(7, -4); ctx.lineTo(5, -9.5); ctx.lineTo(11, -5.5); ctx.closePath();
  ctx.moveTo(7, 4);  ctx.lineTo(5, 9.5);  ctx.lineTo(11, 5.5);  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny pink nose
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(14.5, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawTambay(ctx, n, time) {
  // Ground shadow
  ctx.fillStyle = 'rgba(8, 10, 18, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 17, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(n.angle);
  if (n.panicking) {
    ctx.scale(0.92, 0.92);
  }

  // Flip-flops (tsinelas!) stepping
  const stride = Math.sin(n.stepPhase) * 5;
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-3 + stride, -9, 9, 4.5);
  ctx.fillRect(-3 - stride, 4.5, 9, 4.5);

  // Sando (Pinoy sleeveless tank top) shoulders + tanned arms
  ctx.fillStyle = '#d29368';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sando fabric torso
  ctx.fillStyle = n.shirt;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iced drink / kape cup in hand if chilling!
  if (!n.panicking) {
    ctx.fillStyle = '#f7f2e7';
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(12, 11, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff5a1f';
    ctx.beginPath();
    ctx.arc(12, 11, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head + messy black hair
  ctx.fillStyle = '#d29368';
  ctx.beginPath();
  ctx.arc(1, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(-1.5, 0, 8.8, Math.PI * 0.45, Math.PI * 1.55);
  ctx.fill();
  ctx.restore();
}

function drawSnatcher(ctx, n, time) {
  // Flashing golden bounty target ring!
  ctx.strokeStyle = Math.sin(time * 16) > 0 ? '#facc15' : '#ff5a1f';
  ctx.lineWidth = 2.8;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Shadow
  ctx.fillStyle = 'rgba(8, 10, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 17, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(n.angle);

  // Fast sprinting sneakers
  const stride = Math.sin(n.stepPhase) * 8;
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(-4 + stride, -9, 10, 5);
  ctx.fillRect(-4 - stride, 4, 10, 5);

  // Dark street hoodie + neon sling bag
  ctx.fillStyle = n.hurtFlash > 0 ? '#ffffff' : '#18181b';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing stolen smartphone clutched in hand!
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 1.5;
  ctx.fillRect(11, 6, 6, 10);
  ctx.strokeRect(11, 6, 6, 10);

  // Head + Backwards Baseball Cap!
  ctx.fillStyle = '#c98e6b';
  ctx.beginPath();
  ctx.arc(2, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Backwards cap brim pointing behind!
  ctx.fillStyle = '#12151f';
  ctx.fillRect(-14, -5, 6, 10);
  ctx.restore();

  // Floating "SNATCHER! +500" Bounty Pill!
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  roundRect(ctx, -44, -38, 88, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#12151f';
  ctx.font = '700 9.5px Chakra Petch, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SNATCHER +500', 0, -30);
}

// ==================== HERO SPRITE: INDAUN ====================
function drawIndaun(ctx, x, y, angle, weaponId, recoil, dodging, time, bulletTime, stepPhase = 0, hurtFlash = 0, muzzleFlash = 0, critReady = false) {
  ctx.save();
  ctx.translate(x, y);

  if (bulletTime) {
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.82)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 32 + Math.sin(time * 12) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(8, 10, 18, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 23, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lime ring so Indaun is always the easiest thing to find
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.6)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 3, 27, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(angle);
  if (dodging) ctx.scale(1.18, 0.84);

  // 1. Chunky Orange/Black/White High-Top Sneakers
  const stride = Math.sin(stepPhase) * 7;
  drawSneaker(ctx, -4 + stride, -11);
  drawSneaker(ctx, -4 - stride, 11);

  // 2. Black "Indaun Approved" Hoodie with fabric rim highlight
  const hg = ctx.createRadialGradient(-4, -5, 2, -2, 0, 22);
  hg.addColorStop(0, hurtFlash > 0 ? '#ff6b8b' : '#313545');
  hg.addColorStop(1, hurtFlash > 0 ? '#e11d48' : '#14161e');
  ctx.fillStyle = hg;
  ctx.strokeStyle = critReady ? '#facc15' : '#090a0f';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 17.5, 21.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic Orange Hoodie Drawstrings
  ctx.strokeStyle = '#ff6a14';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(8, -5); ctx.lineTo(15, -7);
  ctx.moveTo(8, 5); ctx.lineTo(15, 7);
  ctx.stroke();

  // 3. Arms + Weapon Rendering
  const kick = Math.min(recoil * 1.1, 10);
  drawIndaunWeapon(ctx, weaponId, kick, muzzleFlash);

  // 4. BIG ORANGE OVER-EAR HEADPHONES with Gloss & WHITE BULLSEYE RINGS!
  ctx.strokeStyle = '#2d313d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 16, -Math.PI * 0.62, Math.PI * 0.62);
  ctx.stroke();

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-1, side * 17.5);
    const eg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9);
    eg.addColorStop(0, '#ff9436');
    eg.addColorStop(1, '#ea580c');
    ctx.fillStyle = eg;
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.8, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Head + Warm Skin + Silver-White Goatee
  ctx.fillStyle = '#e89d6d';
  ctx.strokeStyle = '#2c1810';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(2, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(10, -6.5);
  ctx.quadraticCurveTo(19.5, 0, 10, 6.5);
  ctx.quadraticCurveTo(13, 0, 10, -6.5);
  ctx.fill();

  // 6. Wavy Swept-Up Dark Hair
  ctx.fillStyle = '#1f1916';
  ctx.beginPath();
  ctx.ellipse(-2.5, 0, 12, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#473a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, -3, 6, 0.3, 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-2, 3, 6, 3.4, 5.4);
  ctx.stroke();

  // 7. ICONIC RED-AND-YELLOW SUCTION-CUP DART ON HIS FOREHEAD!
  const dartWobble = Math.sin(time * 16 + stepPhase) * 0.14 + recoil * 0.03;
  ctx.save();
  ctx.translate(9, -6);
  ctx.rotate(-0.65 + dartWobble);
  ctx.fillStyle = '#e52521';
  ctx.beginPath();
  ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(2, -1.8, 10, 3.6);
  ctx.fillStyle = '#ff1e27';
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(16, -5.5);
  ctx.lineTo(14.5, 0);
  ctx.lineTo(16, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawSneaker(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff5a1f';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 1.6;
  roundRect(ctx, -6, -4, 13, 8, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fillRect(3, -3, 3.5, 6);
  ctx.restore();
}

function drawIndaunWeapon(ctx, weaponId, kick, muzzleFlash) {
  const bx = 14 - kick;
  ctx.save();

  if (weaponId === 'pistol' || weaponId === 'smg') {
    const len = weaponId === 'smg' ? 19 : 16;
    const h = weaponId === 'smg' ? 5.5 : 4.5;
    for (const side of [-1, 1]) {
      const hy = side * 12;
      ctx.fillStyle = '#e89d6d';
      ctx.beginPath();
      ctx.arc(bx, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#151822';
      ctx.strokeStyle = weaponId === 'smg' ? '#a3e635' : '#facc15';
      ctx.lineWidth = 1.4;
      ctx.fillRect(bx + 1, hy - h / 2, len, h);
      ctx.strokeRect(bx + 1, hy - h / 2, len, h);

      if (muzzleFlash > 0) {
        drawMuzzleFlash(ctx, bx + len + 4, hy, weaponId === 'smg' ? '#a3e635' : '#facc15', 20);
      }
    }
  } else if (weaponId === 'shotgun') {
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 2, 7, 4.5, 0, Math.PI * 2);
    ctx.arc(bx + 12, 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#202430';
    ctx.strokeStyle = '#ff5a1f';
    ctx.lineWidth = 1.8;
    ctx.fillRect(bx - 2, 1, 27, 7);
    ctx.strokeRect(bx - 2, 1, 27, 7);
    if (muzzleFlash > 0) drawMuzzleFlash(ctx, bx + 28, 4.5, '#ff5a1f', 24);
  } else if (weaponId === 'dart') {
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 3, 7, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a1f';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.fillRect(bx, 1, 23, 8);
    ctx.strokeRect(bx, 1, 23, 8);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(bx + 25, 5, 4, 0, Math.PI * 2);
    ctx.fill();
    if (muzzleFlash > 0) drawMuzzleFlash(ctx, bx + 28, 5, '#facc15', 16);
  } else if (weaponId === 'pencil') {
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 4, 9, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx + 2, 7, 22, 4.5);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(bx - 2, 7, 4, 4.5);
    ctx.fillStyle = '#12151f';
    ctx.beginPath();
    ctx.moveTo(bx + 24, 7);
    ctx.lineTo(bx + 30, 9.25);
    ctx.lineTo(bx + 24, 11.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMuzzleFlash(ctx, x, y, color, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(4, 0, size * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff9e6';
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.moveTo(-2, -size * 0.42);
  ctx.lineTo(size * 1.35, 0);
  ctx.lineTo(-2, size * 0.42);
  ctx.lineTo(size * 0.45, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ==================== ENEMIES & BOSS ====================
function enemyShape(ctx, type, R) {
  const poly = (pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * R, py * R) : ctx.moveTo(px * R, py * R)));
    ctx.closePath();
  };
  if (type === 'rusher') poly([[1.25, 0], [-0.85, -1.1], [-0.4, 0], [-0.85, 1.1]]); // arrowhead
  else if (type === 'shotgunner') poly([[0.7, -1.15], [0.7, 1.15], [-0.7, 1.15], [-0.7, -1.15]]); // wide block
  else if (type === 'smg') poly([[1.15, 0], [0, 1.2], [-1.05, 0], [0, -1.2]]); // diamond
  else if (type === 'sniper') poly([[1.1, 0], [-0.9, 1.15], [-0.9, -1.15]]); // triangle
  else if (type === 'heavy') poly([[1, -0.45], [1, 0.45], [0.45, 1.1], [-0.45, 1.1], [-1, 0.45], [-1, -0.45], [-0.45, -1.1], [0.45, -1.1]]); // octagon
  else { ctx.beginPath(); ctx.ellipse(0, 0, R * 0.9, R * 1.06, 0, 0, Math.PI * 2); } // thug & boss: round shoulders
}

function drawEnemy(ctx, e, time, isTakedownTarget) {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (isTakedownTarget) {
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 13 + Math.sin(time * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (e.type === 'boss') {
    ctx.strokeStyle = e.phase === 2 ? '#f43f5e' : '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 9 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(8, 10, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 10, e.radius * 0.96, e.radius * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(e.angle);

  const color = ENEMY_COLORS[e.type] || ENEMY_COLORS.thug;
  const R = e.radius;
  const trim = e.type === 'boss' ? '#f43f5e' : '#12151f';

  // Bright, type-specific silhouette: cream rim, ink line, solid color.
  // Shape and color both identify the type, so it reads without color vision too.
  ctx.lineJoin = 'round';
  enemyShape(ctx, e.type, R);
  ctx.strokeStyle = '#f7f2e7';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.fillStyle = e.hurtFlash > 0 ? '#ffffff' : color;
  ctx.fill();

  if (e.type === 'heavy') {
    // Armor plates
    ctx.fillStyle = '#12151f';
    ctx.fillRect(-R * 0.3, -R * 1.02, R * 0.6, R * 0.34);
    ctx.fillRect(-R * 0.3, R * 0.68, R * 0.6, R * 0.34);
  }

  // Accent shoulder trim / tie
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(4, -e.radius * 0.65);
  ctx.lineTo(e.radius * 0.72, 0);
  ctx.lineTo(4, e.radius * 0.65);
  ctx.stroke();

  // Weapon
  if (e.type === 'rusher') {
    // Bolo
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(R * 0.7, 6); ctx.lineTo(R * 0.7 + 21, 3); ctx.lineTo(R * 0.7 + 24, 9); ctx.lineTo(R * 0.7, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (e.type === 'boss') {
    // Rotating rotary minigun barrels!
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(14, 3, 35, 13);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 3, 35, 13);
    ctx.fillStyle = '#ff5a1f';
    ctx.fillRect(42, 5 + Math.sin(time * 24) * 2, 7, 3);
    ctx.fillRect(42, 11 - Math.sin(time * 24) * 2, 7, 3);
  } else {
    ctx.fillStyle = '#12151f';
    const len = { sniper: 40, shotgunner: 24, heavy: 26 }[e.type] || 18;
    const thick = { shotgunner: 8, heavy: 10 }[e.type] || 5;
    ctx.strokeStyle = '#f7f2e7';
    ctx.lineWidth = 2;
    ctx.strokeRect(R * 0.45, 5, len, thick);
    ctx.fillRect(R * 0.45, 5, len, thick);
    if (e.type === 'smg') { // dual SMGs
      ctx.strokeRect(R * 0.45, -10, len, thick);
      ctx.fillRect(R * 0.45, -10, len, thick);
    }
  }

  // Head + Shades
  ctx.fillStyle = e.type === 'boss' ? '#d9966b' : '#c98e6b';
  ctx.strokeStyle = '#12151f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(2, 0, e.radius * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = e.type === 'boss' ? '#2c2c34' : '#16161c';
  ctx.beginPath();
  ctx.arc(-1, 0, e.radius * 0.52, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  ctx.fillStyle = e.type === 'boss' ? '#facc15' : '#090a10';
  ctx.fillRect(e.radius * 0.25, -e.radius * 0.36, 4.5, e.radius * 0.72);

  if (e.stuckDart > 0) {
    ctx.fillStyle = '#ff1e27';
    ctx.beginPath();
    ctx.arc(e.radius * 0.55, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(e.radius * 0.55 + 2, -2, 11, 4);
  }

  ctx.restore();

  if (e.stunTimer > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16, -e.radius - 10 + Math.sin(a) * 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (e.type !== 'boss' && e.hp < e.maxHp) {
    const bw = 36;
    ctx.fillStyle = '#12151f';
    ctx.fillRect(-bw / 2 - 1, -e.radius - 15, bw + 2, 7);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(-bw / 2, -e.radius - 14, bw * Math.max(0, e.hp / e.maxHp), 5);
  }

  ctx.restore();
}

function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    if (b.isDart) {
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(-12, -2.5, 14, 5);
      ctx.fillStyle = '#ff1e27';
      ctx.beginPath();
      ctx.arc(4, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-16, -5, 6, 10);
    } else if (b.isPencil) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-14, -2.5, 22, 5);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-18, -2.5, 4, 5);
      ctx.fillStyle = '#12151f';
      ctx.beginPath();
      ctx.moveTo(8, -2.5);
      ctx.lineTo(14, 0);
      ctx.lineTo(8, 2.5);
      ctx.closePath();
      ctx.fill();
    } else {
      const len = b.tracerLen || 42;
      const g = ctx.createLinearGradient(-len, 0, 8, 0);
      g.addColorStop(0, 'rgba(255, 255, 255, 0)');
      g.addColorStop(0.4, b.color);
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g;
      ctx.lineWidth = b.fromPlayer ? 6.5 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(4, 0, b.fromPlayer ? 9 : 7, b.fromPlayer ? 4.8 : 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#fffdf5';
      ctx.beginPath();
      ctx.ellipse(5, 0, b.fromPlayer ? 6.5 : 4.8, b.fromPlayer ? 2.8 : 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.lineWidth || 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawRain(ctx, camera, viewW, viewH, time, bulletTime, wind = 0) {
  ctx.save();
  ctx.strokeStyle = bulletTime ? 'rgba(186, 230, 253, 0.42)' : 'rgba(226, 232, 240, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const count = 65;
  const speed = bulletTime ? 260 : 980;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const rx = camera.x - viewW * 0.6 + ((seed * 31 + time * 190) % (viewW * 1.2));
    const ry = camera.y - viewH * 0.6 + ((seed * 53 + time * speed) % (viewH * 1.2));
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7 + wind * 26, ry + 22);
  }
  ctx.stroke();
  ctx.restore();
}

// ==================== STAGE TWISTS ====================
let darkCanvas = null;

function drawDarkness(ctx, state, width, height, dpr) {
  const { camera, player, hazard } = state;
  const S = 0.5; // half resolution is plenty for soft light
  if (!darkCanvas) darkCanvas = document.createElement('canvas');
  const W = Math.ceil(width * S), H = Math.ceil(height * S);
  if (darkCanvas.width !== W || darkCanvas.height !== H) { darkCanvas.width = W; darkCanvas.height = H; }
  const d = darkCanvas.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, W, H);
  d.fillStyle = `rgba(4, 6, 16, ${0.93 * hazard.dark})`;
  d.fillRect(0, 0, W, H);

  const z = camera.zoom * S;
  d.translate(W / 2 + camera.shakeX * S + (player.x - camera.x) * z, H / 2 + camera.shakeY * S + (player.y - camera.y) * z);
  d.scale(z, z);
  d.globalCompositeOperation = 'destination-out';

  // Pool of light around Indaun, bigger when he fires
  const pool = player.muzzleFlash > 0 ? 250 : 165;
  let g = d.createRadialGradient(0, 0, 20, 0, 0, pool);
  g.addColorStop(0, 'rgba(0,0,0,0.95)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  d.fillStyle = g;
  d.beginPath(); d.arc(0, 0, pool, 0, Math.PI * 2); d.fill();

  // Flashlight, two passes for a soft edge
  d.rotate(player.angle);
  for (const [half, a] of [[0.52, 0.45], [0.36, 0.85]]) {
    g = d.createRadialGradient(0, 0, 30, 0, 0, 620);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(0.6, `rgba(0,0,0,${a * 0.8})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g;
    d.beginPath(); d.moveTo(0, 0); d.arc(0, 0, 620, -half, half); d.closePath(); d.fill();
  }

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.drawImage(darkCanvas, 0, 0, W / S, H / S);
  ctx.restore();
}

function drawGlowingEyes(ctx, e, dark) {
  ctx.save();
  ctx.globalAlpha = dark;
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  ctx.fillStyle = ENEMY_COLORS[e.type] || '#ef4444';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(e.radius * 0.42, side * e.radius * 0.26, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWindStreaks(ctx, camera, viewW, viewH, time, wind) {
  ctx.save();
  ctx.strokeStyle = `rgba(247, 242, 231, ${0.34 * Math.min(1, Math.abs(wind))})`;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const dir = Math.sign(wind);
  const span = viewW * 1.3;
  for (let i = 0; i < 26; i++) {
    const seed = i * 137.5;
    const t = (seed * 17 + time * (900 + (i % 5) * 130)) % span;
    const wx = camera.x + dir * (t - span / 2);
    const wy = camera.y - viewH * 0.6 + ((seed * 41) % (viewH * 1.2)) + Math.sin(time * 3 + i) * 8;
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx - dir * (50 + (i % 4) * 22), wy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawOffscreenArrows(ctx, state, width, height) {
  const { camera, enemies, touchEnabled, time } = state;
  const portrait = width <= 520;
  const left = 24, right = width - 24;
  const top = portrait ? 134 : 100;
  const bottom = height - (portrait ? 84 : 78);
  const cx = width / 2, cy = (top + bottom) / 2;
  const placed = [];

  for (const e of [...enemies].sort((a, b) => (b.type === 'boss') - (a.type === 'boss'))) {
    const sx = width / 2 + (e.x - camera.x) * camera.zoom;
    const sy = height / 2 + (e.y - camera.y) * camera.zoom;
    const m = e.radius * camera.zoom * 0.5;
    if (sx > -m && sx < width + m && sy > -m && sy < height + m) continue;

    // Where the line from the middle of the view to the enemy leaves the safe area
    const dx = sx - cx, dy = sy - cy;
    const k = Math.min(
      dx > 0 ? (right - cx) / dx : dx < 0 ? (left - cx) / dx : Infinity,
      dy > 0 ? (bottom - cy) / dy : dy < 0 ? (top - cy) / dy : Infinity
    );
    let ax = cx + dx * k, ay = cy + dy * k;
    // Keep clear of the thumb buttons
    if (touchEnabled && ax > width - 190 && ay > height - 300) ay = height - 300;
    // Enemies in the same direction share one arrow
    if (placed.some(([qx, qy]) => Math.hypot(qx - ax, qy - ay) < 26)) continue;
    placed.push([ax, ay]);

    const boss = e.type === 'boss';
    const size = (boss ? 17 : 12) + (e.laserTelegraph > 0 ? 4 + Math.sin(time * 14) * 2 : 0);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(size, 0);
    ctx.lineTo(-size * 0.75, -size * 0.8);
    ctx.lineTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.75, size * 0.8);
    ctx.closePath();
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = boss ? '#f43f5e' : ENEMY_COLORS[e.type];
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatTexts(ctx, floatTexts) {
  for (const t of floatTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, t.life / (t.maxLife * 0.45));
    ctx.font = `${t.big ? '900 22px Bangers' : '700 15px Chakra Petch'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#12151f';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
}

function drawSpeechBubbles(ctx, bubbles) {
  for (const b of bubbles) {
    ctx.save();
    const alpha = Math.min(1, b.life / 0.35);
    ctx.globalAlpha = alpha;
    ctx.font = '700 13px Outfit, sans-serif';
    const textW = ctx.measureText(b.text).width;
    const bw = textW + 20;
    const bh = 28;
    const bx = b.x - bw / 2;
    const by = b.y - bh - 12;

    ctx.fillStyle = b.isPlayer ? '#f7f2e7' : '#ffe4e6';
    ctx.strokeStyle = '#12151f';
    ctx.lineWidth = 2.5;
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(b.x - 6, by + bh);
    ctx.lineTo(b.x, by + bh + 7);
    ctx.lineTo(b.x + 6, by + bh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#12151f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, b.x, by + bh / 2 + 1);
    ctx.restore();
  }
}

function drawCrosshair(ctx, x, y, recoil, critReady, bulletTime) {
  const spread = 10 + Math.min(recoil * 1.4, 16);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = critReady ? '#facc15' : bulletTime ? '#3b82f6' : '#ff5a1f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, spread, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-spread - 6, 0); ctx.lineTo(-spread + 3, 0);
  ctx.moveTo(spread - 3, 0);  ctx.lineTo(spread + 6, 0);
  ctx.moveTo(0, -spread - 6); ctx.lineTo(0, -spread + 3);
  ctx.moveTo(0, spread - 3);  ctx.lineTo(0, spread + 6);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
