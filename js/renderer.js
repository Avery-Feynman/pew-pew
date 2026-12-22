// High-juice 2.5D Neon-Noir Manila Renderer featuring INDAUN!

export function renderGame(ctx, state, width, height) {
  const { stage, camera, player, enemies, bullets, pickups, decals, particles, floatTexts, bubbles, thrownGuns, time, bulletTime } = state;

  const dpr = state.dpr || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.fillStyle = '#1b2434';
  ctx.fillRect(0, 0, width, height);

  // Camera transform with zoom (smart mobile framing) & screen shake
  const zoom = camera.zoom;
  ctx.translate(width / 2 + camera.shakeX, height / 2 + camera.shakeY);
  ctx.scale(zoom, zoom);
  ctx.translate(-camera.x, -camera.y);

  // 1. Arena Floor & Manila Theme Details
  drawArenaFloor(ctx, stage, time, bulletTime);

  // 2. Persistent Battle Aftermath Decals (brass shells, scorch marks, glass shards, knockouts)
  drawDecals(ctx, decals);

  // 3. Pickups (dropped weapons, medkits, ammo)
  drawPickups(ctx, pickups, time);

  // 4. Obstacles (Jeepneys, Sari-sari crates, VIP Bars, Shatterable Glass!)
  drawObstacles(ctx, stage.obstacles, time);

  // 5. Laser Telegraphs (Snipers & Boss) + Player Tactical Laser Sight
  drawLasers(ctx, state);

  // 6. Dodge-Roll Afterimages
  for (const g of player.ghosts) {
    ctx.save();
    ctx.globalAlpha = g.alpha * 0.42;
    drawIndaun(ctx, g.x, g.y, g.angle, g.weaponId, 0, true, time, false, g.stepPhase);
    ctx.restore();
  }

  // 7. Enemies
  for (const e of enemies) {
    drawEnemy(ctx, e, time, state.takedownTarget === e);
  }

  // 8. Thrown spinning guns (pure John Wick!)
  for (const tg of thrownGuns) {
    ctx.save();
    ctx.translate(tg.x, tg.y);
    ctx.rotate(tg.spin);
    ctx.fillStyle = '#222633';
    ctx.strokeStyle = '#ff9a2e';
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

  // 10. Bullets, Incendiary Trails, Suction Darts, & Pencils
  drawBullets(ctx, bullets);

  // 11. Particles & Muzzle Sparks
  drawParticles(ctx, particles);

  // 12. Rain Streaks (Binondo / BGC Rooftop)
  if (stage.theme.rain) {
    drawRain(ctx, camera, width / zoom, height / zoom, time, bulletTime);
  }

  // 13. Floating Damage / Crit / "PEW PEW!" Popups
  drawFloatTexts(ctx, floatTexts);

  // 14. In-World Comic Tagalog Speech Bubbles
  drawSpeechBubbles(ctx, bubbles);

  ctx.restore();

  // 15. Screen-Space Desktop Reticle (only when mouse is active & touch is off)
  if (!state.touchEnabled && state.mouse.active) {
    drawCrosshair(ctx, state.mouse.x, state.mouse.y, player.recoil, player.perfectCritReady, bulletTime);
  }
}

function drawArenaFloor(ctx, stage, time, bulletTime) {
  const { width: w, height: h, theme } = stage;

  // Base floor fill
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.floorA);
  grad.addColorStop(1, theme.floorB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle tile / asphalt grid
  const tile = theme.marble ? 90 : 72;
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += tile) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y <= h; y += tile) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Stage-specific floor landmarks
  if (theme.clubPulse) {
    const beat = 0.5 + 0.5 * Math.sin(time * 8.4);
    ctx.save();
    ctx.fillStyle = `rgba(255, 30, 86, ${0.07 + beat * 0.08})`;
    ctx.fillRect(460, 330, w - 920, h - 660);
    ctx.strokeStyle = `rgba(255, 203, 71, ${0.24 + beat * 0.28})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(460, 330, w - 920, h - 660);
    for (let i = 0; i < 2; i++) {
      const a = time * (i === 0 ? 0.7 : -0.55) + i * 2;
      const sx = w / 2 + Math.cos(a) * 320;
      const sy = h / 2 + Math.sin(a) * 210;
      const rg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 220);
      rg.addColorStop(0, i === 0 ? 'rgba(255,30,86,0.2)' : 'rgba(255,203,71,0.16)');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, 220, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (theme.helipad) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.32)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([22, 16]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 205, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.24)';
    ctx.font = '900 170px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 0, 8);
    ctx.restore();
  }

  if (theme.marble) {
    // Crimson Continental runner carpet
    ctx.fillStyle = 'rgba(130, 14, 34, 0.45)';
    ctx.fillRect(w / 2 - 115, 70, 230, h - 140);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.42)';
    ctx.lineWidth = 3;
    ctx.strokeRect(w / 2 - 115, 70, 230, h - 140);
  }

  if (theme.rain) {
    // Glowing neon puddles reflecting Manila Sunset Noir signage
    const puddles = [
      { x: 320, y: 150, rx: 120, ry: 48, c: 'rgba(255, 203, 71, 0.14)' },
      { x: 780, y: 180, rx: 140, ry: 52, c: 'rgba(255, 30, 86, 0.14)' },
      { x: 1180, y: 160, rx: 115, ry: 45, c: 'rgba(30, 242, 166, 0.12)' },
      { x: 520, y: 860, rx: 130, ry: 50, c: 'rgba(255, 30, 86, 0.12)' },
      { x: 1020, y: 920, rx: 125, ry: 46, c: 'rgba(255, 203, 71, 0.13)' }
    ];
    for (const p of puddles) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rain ripple ring
      const rProg = (time * 1.4 + p.x * 0.01) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - rProg) * 0.16})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rProg * 36, rProg * 18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Arena perimeter bold street-pop border
  ctx.strokeStyle = bulletTime ? '#3b82f6' : theme.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Top Manila Neon Signs with warm glow
  if (theme.neonSigns) {
    for (const s of theme.neonSigns) {
      const flicker = Math.sin(time * 17 + s.x) > -0.92 ? 1 : 0.45;
      ctx.save();
      ctx.globalAlpha = flicker;
      ctx.font = '700 18px Chakra Petch, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, s.x, s.y + 12);
      ctx.restore();
    }
  }
}

function drawDecals(ctx, decals) {
  for (const d of decals) {
    ctx.save();
    ctx.globalAlpha = d.alpha;
    ctx.translate(d.x, d.y);
    ctx.rotate(d.angle || 0);
    if (d.type === 'shell') {
      ctx.fillStyle = '#f5c249';
      ctx.fillRect(-3.5, -1.6, 7, 3.2);
    } else if (d.type === 'scorch') {
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, d.r);
      rg.addColorStop(0, 'rgba(15, 10, 8, 0.85)');
      rg.addColorStop(0.55, 'rgba(255, 80, 10, 0.25)');
      rg.addColorStop(1, 'transparent');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, d.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'glass') {
      ctx.fillStyle = '#9bf6ff';
      ctx.beginPath();
      ctx.moveTo(-d.r, 0);
      ctx.lineTo(0, -d.r * 0.6);
      ctx.lineTo(d.r, d.r * 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (d.type === 'ko') {
      // Stylized comic knockout ring + stars (keeps it fun & punchy!)
      ctx.strokeStyle = d.color || 'rgba(255, 106, 0, 0.38)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

function drawObstacles(ctx, obstacles, time) {
  for (const o of obstacles) {
    if (o.broken) continue;
    ctx.save();
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
    ctx.fillRect(o.x + 8, o.y + 10, o.w, o.h);

    if (o.type === 'jeepney') {
      // Iconic Cobalt & Tangerine Manila Street-Pop Jeepney!
      const g = ctx.createLinearGradient(o.x, o.y, o.x + o.w, o.y + o.h);
      g.addColorStop(0, '#1d4ed8');
      g.addColorStop(0.55, '#2563eb');
      g.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = g;
      roundRect(ctx, o.x, o.y, o.w, o.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#12151f';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Bold tangerine racing stripe & windshield
      ctx.fillStyle = '#ff5a1f';
      ctx.fillRect(o.x + 54, o.y + 8, o.w - 66, 10);
      ctx.fillRect(o.x + 54, o.y + o.h - 18, o.w - 66, 10);
      ctx.fillStyle = '#f7f2e7';
      ctx.globalAlpha = 0.72;
      ctx.fillRect(o.x + 14, o.y + 10, 30, o.h - 20);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(o.x - 2, o.y + 12, 6, 14);
      ctx.fillRect(o.x - 2, o.y + o.h - 26, 6, 14);
      if (o.label) {
        ctx.fillStyle = '#f7f2e7';
        ctx.font = '700 12px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(o.label, o.x + o.w / 2 + 14, o.y + o.h / 2 + 4);
      }
    } else if (o.type === 'glass') {
      // Breakable bright sky-blue architectural glass!
      ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = '#f7f2e7';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(o.x, o.y, o.w, o.h);
      // Cracks if damaged
      if (o.hp < o.maxHp) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(o.x + o.w * 0.3, o.y);
        ctx.lineTo(o.x + o.w * 0.5, o.y + o.h * 0.55);
        ctx.lineTo(o.x + o.w * 0.72, o.y + o.h);
        ctx.stroke();
      }
    } else if (o.type === 'bar' || o.type === 'pillar') {
      ctx.fillStyle = o.type === 'bar' ? '#25152b' : '#26211c';
      roundRect(ctx, o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.strokeStyle = o.type === 'bar' ? '#ff2a85' : '#ffd166';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      if (o.label) {
        ctx.fillStyle = '#fff';
        ctx.font = '700 13px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(o.label, o.x + o.w / 2, o.y + o.h / 2 + 5);
      }
    } else {
      // Tactical Sari-Sari / HVAC crate
      ctx.fillStyle = '#1d2231';
      roundRect(ctx, o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#4f5d78';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 106, 0, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(o.x + 8, o.y + 8, o.w - 16, o.h - 16);
      if (o.label) {
        ctx.fillStyle = '#ff9a2e';
        ctx.font = '700 12px Chakra Petch, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(o.label, o.x + o.w / 2, o.y + o.h / 2 + 4);
      }
    }
    ctx.restore();
  }
}

function drawPickups(ctx, pickups, time) {
  for (const p of pickups) {
    const bob = Math.sin(time * 5 + p.x) * 4;
    ctx.save();
    ctx.translate(p.x, p.y + bob);

    // Glowing ground halo
    const color = p.kind === 'medkit' ? '#38ef7d' : p.weaponId === 'dart' ? '#ff2a55' : p.weaponId === 'pencil' ? '#ffd166' : '#ff9a2e';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + Math.sin(time * 6) * 2.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(10, 12, 22, 0.88)';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.font = '700 11px Chakra Petch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, 0, 0);

    // Floating tag above
    ctx.fillStyle = '#fff';
    ctx.font = '700 10px Chakra Petch, sans-serif';
    ctx.fillText(p.subLabel || '', 0, -26);
    ctx.restore();
  }
}

function drawLasers(ctx, state) {
  const { player, enemies } = state;

  // Player subtle tactical orange/cyan laser sight
  if (player.dodgeTimer <= 0) {
    ctx.save();
    const lx = player.x + Math.cos(player.angle) * 26;
    const ly = player.y + Math.sin(player.angle) * 26;
    const endX = player.x + Math.cos(player.angle) * 440;
    const endY = player.y + Math.sin(player.angle) * 440;
    const lg = ctx.createLinearGradient(lx, ly, endX, endY);
    lg.addColorStop(0, player.perfectCritReady ? 'rgba(255, 203, 71, 0.78)' : 'rgba(30, 242, 166, 0.45)');
    lg.addColorStop(1, 'rgba(30, 242, 166, 0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = player.perfectCritReady ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();
  }

  // Sniper & Boss crimson warning beams
  for (const e of enemies) {
    if (e.laserTelegraph > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 30, 80, ${0.4 + Math.sin(state.time * 40) * 0.25})`;
      ctx.lineWidth = e.type === 'boss' ? 3.5 : 2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.angle) * 760, e.y + Math.sin(e.angle) * 760);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ==================== HERO SPRITE: INDAUN ====================
function drawIndaun(ctx, x, y, angle, weaponId, recoil, dodging, time, bulletTime, stepPhase = 0, hurtFlash = 0, muzzleFlash = 0, critReady = false) {
  ctx.save();
  ctx.translate(x, y);

  // Bullet-time aura ring around Indaun
  if (bulletTime) {
    ctx.strokeStyle = 'rgba(30, 242, 166, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 32 + Math.sin(time * 12) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(angle);

  // Dodge-roll squash/spin look
  if (dodging) {
    ctx.scale(1.18, 0.84);
  }

  // 1. Chunky Orange/Black/White High-Top Sneakers stepping!
  const stride = Math.sin(stepPhase) * 7;
  drawSneaker(ctx, -4 + stride, -11);
  drawSneaker(ctx, -4 - stride, 11);

  // 2. Black "Indaun Approved" Hoodie Shoulders & Torso
  ctx.fillStyle = hurtFlash > 0 ? '#ff4466' : '#1b1d26';
  ctx.strokeStyle = critReady ? '#ffd166' : '#0b0c12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 17, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic Orange Hoodie Drawstrings at chest!
  ctx.strokeStyle = '#ff7714';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(8, -5);
  ctx.lineTo(15, -7);
  ctx.moveTo(8, 5);
  ctx.lineTo(15, 7);
  ctx.stroke();

  // 3. Arms + Weapon Rendering (with real recoil!)
  const kick = Math.min(recoil * 1.1, 10);
  drawIndaunWeapon(ctx, weaponId, kick, muzzleFlash);

  // 4. BIG ORANGE OVER-EAR HEADPHONES with WHITE BULLSEYE TARGET RINGS!
  // Headband arc across top of head
  ctx.strokeStyle = '#2d313d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 16, -Math.PI * 0.62, Math.PI * 0.62);
  ctx.stroke();

  // Left & Right Chunky Orange Earcups
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-1, side * 17.5);
    ctx.fillStyle = '#ff6a00';
    ctx.strokeStyle = '#1b120b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // White Bullseye Target Logo on Earcup!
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

  // 5. Head & Warm Skin Tone + Silver-White Goatee Beard!
  ctx.fillStyle = '#e89d6d';
  ctx.strokeStyle = '#3a2216';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(2, 0, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature Silver-White Goatee peeking forward on his chin!
  ctx.fillStyle = '#f2f4f8';
  ctx.beginPath();
  ctx.moveTo(10, -6.5);
  ctx.quadraticCurveTo(19, 0, 10, 6.5);
  ctx.quadraticCurveTo(13, 0, 10, -6.5);
  ctx.fill();

  // 6. Wavy Swept-Up Dark Hair!
  ctx.fillStyle = '#1f1916';
  ctx.beginPath();
  ctx.ellipse(-2.5, 0, 12, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hair wave highlights
  ctx.strokeStyle = '#3c312b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, -3, 6, 0.3, 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-2, 3, 6, 3.4, 5.4);
  ctx.stroke();

  // 7. THE ICONIC RED-AND-YELLOW SUCTION-CUP DART STUCK ON HIS FOREHEAD!!
  // Wiggles slightly as he shoots or runs!
  const dartWobble = Math.sin(time * 16 + stepPhase) * 0.14 + recoil * 0.03;
  ctx.save();
  ctx.translate(9, -6);
  ctx.rotate(-0.65 + dartWobble);
  // Red suction cup base
  ctx.fillStyle = '#e52521';
  ctx.beginPath();
  ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  // Yellow shaft sticking out
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(2, -1.8, 10, 3.6);
  // Red tail fins!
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
  ctx.fillStyle = '#ff6a00';
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 1.5;
  roundRect(ctx, -6, -4, 13, 8, 3);
  ctx.fill();
  ctx.stroke();
  // White sneaker toe cap
  ctx.fillStyle = '#fff';
  ctx.fillRect(3, -3, 3.5, 6);
  ctx.restore();
}

function drawIndaunWeapon(ctx, weaponId, kick, muzzleFlash) {
  const bx = 14 - kick;
  ctx.save();

  if (weaponId === 'pistol' || weaponId === 'smg') {
    // Dual John Wick Tactical Pistols / Micro-SMGs!
    const len = weaponId === 'smg' ? 19 : 16;
    const h = weaponId === 'smg' ? 5.5 : 4.5;
    for (const side of [-1, 1]) {
      const hy = side * 12;
      // Hand
      ctx.fillStyle = '#e89d6d';
      ctx.beginPath();
      ctx.arc(bx, hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Matte black gun slide
      ctx.fillStyle = '#151822';
      ctx.strokeStyle = weaponId === 'smg' ? '#00e5ff' : '#ff9a2e';
      ctx.lineWidth = 1.3;
      ctx.fillRect(bx + 1, hy - h / 2, len, h);
      ctx.strokeRect(bx + 1, hy - h / 2, len, h);

      if (muzzleFlash > 0) {
        drawMuzzleFlash(ctx, bx + len + 4, hy, weaponId === 'smg' ? '#1ef2a6' : '#ffcb47', 20);
      }
    }
  } else if (weaponId === 'shotgun') {
    // Heavy Dragon's Breath Shotgun
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 2, 7, 4.5, 0, Math.PI * 2);
    ctx.arc(bx + 12, 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#202430';
    ctx.strokeStyle = '#ff5722';
    ctx.lineWidth = 1.6;
    ctx.fillRect(bx - 2, 1, 27, 7);
    ctx.strokeRect(bx - 2, 1, 27, 7);
    if (muzzleFlash > 0) {
      drawMuzzleFlash(ctx, bx + 28, 4.5, '#ff6a00', 22);
    }
  } else if (weaponId === 'dart') {
    // Indaun's Orange & Red Tactical Suction Dart Blaster!
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 3, 7, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6a00';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.5;
    ctx.fillRect(bx, 1, 23, 8);
    ctx.strokeRect(bx, 1, 23, 8);
    // Loaded red suction dart tip peeking out!
    ctx.fillStyle = '#ff1e42';
    ctx.beginPath();
    ctx.arc(bx + 25, 5, 4, 0, Math.PI * 2);
    ctx.fill();
    if (muzzleFlash > 0) {
      drawMuzzleFlash(ctx, bx + 28, 5, '#ffd166', 14);
    }
  } else if (weaponId === 'pencil') {
    // Legendary John Wick No. 2 Yellow Pencil!
    ctx.fillStyle = '#e89d6d';
    ctx.beginPath();
    ctx.arc(bx + 4, 9, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(bx + 2, 7, 22, 4.5);
    // Pink eraser
    ctx.fillStyle = '#ff6b9d';
    ctx.fillRect(bx - 2, 7, 4, 4.5);
    // Sharp graphite tip
    ctx.fillStyle = '#222';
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
  // Outer blaze halo
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(4, 0, size * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Crisp star spike flash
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
function drawEnemy(ctx, e, time, isTakedownTarget) {
  ctx.save();
  ctx.translate(e.x, e.y);

  // Pulsing orange Gun-Fu Takedown Ring when player is close enough!
  if (isTakedownTarget) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 13 + Math.sin(time * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Boss glowing menace ring
  if (e.type === 'boss') {
    ctx.strokeStyle = e.phase === 2 ? '#ff2a85' : '#ffd166';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 9 + Math.sin(time * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 10, e.radius * 0.95, e.radius * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(e.angle);

  // Body color by syndicate archetype
  let suit = '#1c202c';
  let trim = '#ff3355';
  if (e.type === 'rusher') { suit = '#2e1625'; trim = '#ff2a85'; }
  if (e.type === 'shotgunner') { suit = '#2a1d17'; trim = '#ff6a00'; }
  if (e.type === 'smg') { suit = '#142636'; trim = '#00e5ff'; }
  if (e.type === 'sniper') { suit = '#1a152e'; trim = '#d946ef'; }
  if (e.type === 'heavy') { suit = '#22262e'; trim = '#ffd166'; }
  if (e.type === 'boss') { suit = '#f3f4f8'; trim = '#ff2a85'; }

  if (e.hurtFlash > 0) suit = '#ffffff';

  // Shoulders
  ctx.fillStyle = suit;
  ctx.strokeStyle = trim;
  ctx.lineWidth = e.type === 'boss' || e.type === 'heavy' ? 3 : 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, e.radius * 0.85, e.radius * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Enemy weapon
  ctx.fillStyle = '#0d0f15';
  if (e.type === 'rusher') {
    // Neon tactical baton/blade
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(e.radius * 0.5, 6, 20, 4);
  } else if (e.type === 'boss') {
    // Massive rotary minigun!
    ctx.fillStyle = '#252936';
    ctx.fillRect(14, 4, 34, 12);
    ctx.strokeStyle = '#ff6a00';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 4, 34, 12);
  } else {
    ctx.fillRect(e.radius * 0.45, 5, e.type === 'sniper' ? 28 : 18, 5);
  }

  // Head
  ctx.fillStyle = e.type === 'boss' ? '#d9966b' : '#c98e6b';
  ctx.beginPath();
  ctx.arc(2, 0, e.radius * 0.56, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Tactical Shades
  ctx.fillStyle = e.type === 'boss' ? '#2c2c34' : '#16161c';
  ctx.beginPath();
  ctx.arc(-1, 0, e.radius * 0.52, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  // Cool sunglasses for syndicate goons & Don Carlo!
  ctx.fillStyle = e.type === 'boss' ? '#ffd166' : '#090a10';
  ctx.fillRect(e.radius * 0.25, -e.radius * 0.36, 4.5, e.radius * 0.72);

  // If stuck with Indaun's Suction Dart — draw blinking dart right on their face!!
  if (e.stuckDart > 0) {
    ctx.fillStyle = '#ff1e27';
    ctx.beginPath();
    ctx.arc(e.radius * 0.55, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(e.radius * 0.55 + 2, -2, 11, 4);
  }

  ctx.restore();

  // Stun stars if stunned by gun throw or dart!
  if (e.stunTimer > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16, -e.radius - 10 + Math.sin(a) * 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Compact HP bar above damaged non-boss enemies
  if (e.type !== 'boss' && e.hp < e.maxHp) {
    const bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-bw / 2, -e.radius - 14, bw, 5);
    ctx.fillStyle = '#ff3355';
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
      // High-velocity red & yellow suction dart!
      ctx.fillStyle = '#ffd60a';
      ctx.fillRect(-12, -2.5, 14, 5);
      ctx.fillStyle = '#ff1e27';
      ctx.beginPath();
      ctx.arc(4, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-16, -5, 6, 10);
    } else if (b.isPencil) {
      // Flying golden John Wick No. 2 Pencil!
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-14, -2.5, 22, 5);
      ctx.fillStyle = '#ff6b9d';
      ctx.fillRect(-18, -2.5, 4, 5);
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.moveTo(8, -2.5);
      ctx.lineTo(14, 0);
      ctx.lineTo(8, 2.5);
      ctx.closePath();
      ctx.fill();
    } else {
      // HIGH-VISIBILITY GLOWING BULLET SLUG & TRACER!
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

      // Glowing outer aura around bullet tip
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(4, 0, b.fromPlayer ? 9 : 7, b.fromPlayer ? 4.8 : 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Crisp hot-white brass slug core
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

function drawRain(ctx, camera, viewW, viewH, time, bulletTime) {
  ctx.save();
  ctx.strokeStyle = bulletTime ? 'rgba(120, 240, 255, 0.34)' : 'rgba(180, 220, 255, 0.2)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const count = 65;
  const speed = bulletTime ? 260 : 980;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const rx = camera.x - viewW * 0.6 + ((seed * 31 + time * 190) % (viewW * 1.2));
    const ry = camera.y - viewH * 0.6 + ((seed * 53 + time * speed) % (viewH * 1.2));
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 22);
  }
  ctx.stroke();
  ctx.restore();
}

function drawFloatTexts(ctx, floatTexts) {
  for (const t of floatTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, t.life / (t.maxLife * 0.45));
    ctx.font = `${t.big ? '900 22px Bangers' : '700 15px Chakra Petch'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#09090f';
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

    // Pointer triangle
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
  ctx.strokeStyle = critReady ? '#ffd166' : bulletTime ? '#00e5ff' : '#ff9a2e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, spread, 0, Math.PI * 2);
  ctx.stroke();
  // Cross ticks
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
