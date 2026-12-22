import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;

  // stone block walls with mortar + gradient shading
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#2a1e34');
  wall.addColorStop(0.4, '#3a2a48');
  wall.addColorStop(0.75, '#2a1e34');
  wall.addColorStop(1, '#140e1e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);

  // mortar lines
  ctx.strokeStyle = 'rgba(20,12,30,0.5)';
  ctx.lineWidth = 1;
  for (let y = 0; y < H; y += 32) {
    const off = (Math.floor(y / 32) % 2) * 40;
    for (let x = off; x < W; x += 80) {
      ctx.strokeRect(x + 1, y + 1, 78, 30);
    }
  }

  // arched ceiling ribs
  ctx.strokeStyle = 'rgba(60,40,80,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = 100 + i * 260;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 40, 60, x + 80, 0);
    ctx.stroke();
  }

  // pillars at edges
  for (const px of [0, W - 52]) {
    const pg = ctx.createLinearGradient(px, 0, px + 52, 0);
    pg.addColorStop(0, '#3a2a44');
    pg.addColorStop(0.5, '#5a4a64');
    pg.addColorStop(1, '#2a1a34');
    ctx.fillStyle = pg;
    ctx.fillRect(px, 0, 52, H);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, 0, 52, H);
    // capitals
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(px - 4, 58, 60, 8);
    ctx.fillRect(px - 4, 62, 60, 4);
  }

  // floor flagstones with perspective
  const floorY = 612;
  const floor = ctx.createLinearGradient(0, floorY, 0, H);
  floor.addColorStop(0, '#2a1a18');
  floor.addColorStop(1, '#0a0608');
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    const x = (i / 22) * W;
    ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 90, H); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(80,60,40,0.3)';
  for (let y = floorY; y < H; y += 18) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // warm brazier glow pools + cool window light
  const glow1 = ctx.createRadialGradient(540, 300, 20, 540, 300, 260);
  glow1.addColorStop(0, 'rgba(255,140,40,0.18)');
  glow1.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow1; ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(320, 200, 20, 320, 200, 220);
  glow2.addColorStop(0, 'rgba(120,180,240,0.12)');
  glow2.addColorStop(1, 'rgba(120,180,240,0)');
  ctx.fillStyle = glow2; ctx.fillRect(0, 0, W, H);

  // ember particles
  drawEmbers(ctx, t);

  // LEFT THIRD
  drawHoardTally(ctx, s);
  drawDragon(ctx, s, t);
  drawTreasurePiles(ctx, s, t);
  drawRelicChest(ctx, s, t);
  drawFloorGrate(ctx, s);
  drawHoardRug(ctx, s);
  drawBonePile(ctx, s);
  drawKnightStatue(ctx, s);

  // CENTRE
  drawStainedGlass(ctx, s, t);
  drawWarBanners(ctx, s);
  drawTapestry(ctx, s);
  drawBellRack(ctx, s, t);
  drawMirrorArray(ctx, s, t);
  drawSunSeal(ctx, s, t);
  drawBrazier(ctx, s, t);
  drawBalanceScales(ctx, s, t);
  drawLedger(ctx, s);
  drawPotionShelf(ctx, s);
  drawCrystalCluster(ctx, s, t);

  // RIGHT
  drawEmberGate(ctx, s, t);

  // hover highlight
  if (s.hoverHotspotId) {
    const h = HOTSPOTS.find(x => x.id === s.hoverHotspotId);
    if (h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,180,90,0.95)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(255,140,60,0.9)';
      ctx.shadowBlur = 14;
      roundRect(ctx, h.x - 5, h.y - 5, h.w + 10, h.h + 10, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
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

function drawEmbers(ctx, t) {
  for (let i = 0; i < 70; i++) {
    const x = (i * 47 + Math.sin(t * 0.001 + i) * 20) % 1280;
    const y = (720 - ((t * 0.05 + i * 37) % 720));
    const r = 1 + (i % 3);
    const a = 0.3 + 0.3 * Math.sin(t * 0.003 + i);
    ctx.fillStyle = `rgba(255,${120 + (i % 60)},40,${a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDragon(ctx, s, t) {
  const dx = 200, dy = 250;
  // body with scales gradient
  const body = ctx.createRadialGradient(dx, dy, 30, dx, dy, 170);
  body.addColorStop(0, '#2a6a4a');
  body.addColorStop(0.5, '#1a4a3a');
  body.addColorStop(1, '#0a2a1a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(dx, dy, 150, 85, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // scale arcs
  ctx.strokeStyle = 'rgba(80,180,120,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 50 + (i % 6) * 12;
    const x = dx + Math.cos(a) * r * 0.7;
    const y = dy + Math.sin(a) * r * 0.4;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  // gold belly plates
  const belly = ctx.createRadialGradient(dx + 25, dy + 20, 10, dx + 25, dy + 20, 90);
  belly.addColorStop(0, 'rgba(230,200,100,0.9)');
  belly.addColorStop(0.6, 'rgba(190,150,60,0.6)');
  belly.addColorStop(1, 'rgba(190,150,60,0)');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(dx + 25, dy + 20, 95, 55, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // belly plate arcs
  ctx.strokeStyle = 'rgba(120,90,30,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(dx + 25, dy + 20, 90 - i * 14, 50 - i * 10, -0.25, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }
  // head with snout
  const hx = dx - 100, hy = dy - 30;
  ctx.fillStyle = '#1a4a3a';
  ctx.beginPath();
  ctx.ellipse(hx, hy, 58, 40, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // snout
  ctx.fillStyle = '#2a5a4a';
  ctx.beginPath();
  ctx.ellipse(hx - 46, hy + 8, 22, 14, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // nostril
  ctx.fillStyle = '#0a2a1a';
  ctx.beginPath(); ctx.arc(hx - 58, hy + 6, 4, 0, Math.PI * 2); ctx.fill();
  // smoke puffs
  const smoke = 0.5 + 0.5 * Math.sin(t * 0.004);
  ctx.fillStyle = `rgba(220,220,230,${0.4 * smoke})`;
  for (let i = 0; i < 4; i++) {
    const sx = hx - 70 - i * 12;
    const sy = hy + 2 - i * 10 + Math.sin(t * 0.003 + i) * 5;
    ctx.beginPath(); ctx.arc(sx, sy, 5 + i * 2, 0, Math.PI * 2); ctx.fill();
  }
  // ear frill
  ctx.fillStyle = '#2a5a4a';
  ctx.beginPath();
  ctx.moveTo(hx + 18, hy - 20);
  ctx.lineTo(hx + 40, hy - 40);
  ctx.lineTo(hx + 34, hy - 8);
  ctx.closePath();
  ctx.fill();
  // jaw line
  ctx.strokeStyle = '#0a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx - 30, hy + 18);
  ctx.lineTo(hx - 58, hy + 10);
  ctx.stroke();
  // horns
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.moveTo(hx - 6, hy - 34); ctx.lineTo(hx - 22, hy - 78); ctx.lineTo(hx + 2, hy - 36); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx + 14, hy - 30); ctx.lineTo(hx + 32, hy - 72); ctx.lineTo(hx + 8, hy - 32); ctx.closePath(); ctx.fill();
  // closed eye with lashes
  ctx.strokeStyle = '#0a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 20, hy - 6);
  ctx.quadraticCurveTo(hx - 8, hy + 1, hx + 4, hy - 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(hx - 18 + i * 6, hy - 6);
    ctx.lineTo(hx - 18 + i * 6, hy - 12);
    ctx.stroke();
  }
  // folded wing with membrane ribs
  ctx.fillStyle = 'rgba(20,60,40,0.75)';
  ctx.beginPath();
  ctx.moveTo(dx + 70, dy - 55);
  ctx.quadraticCurveTo(dx + 180, dy - 130, dx + 140, dy - 10);
  ctx.quadraticCurveTo(dx + 100, dy - 40, dx + 70, dy - 55);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,100,60,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(dx + 75 + i * 16, dy - 50);
    ctx.lineTo(dx + 95 + i * 12, dy - 15);
    ctx.stroke();
  }
  // foreleg with claws draped over coins
  ctx.fillStyle = '#1a4a3a';
  ctx.beginPath();
  ctx.ellipse(dx - 30, dy + 75, 28, 18, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  for (let i = 0; i < 4; i++) {
    const cx2 = dx - 46 + i * 12;
    const cy2 = dy + 88;
    ctx.beginPath();
    ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 - 5, cy2 + 14); ctx.lineTo(cx2 + 5, cy2 + 14); ctx.closePath(); ctx.fill();
  }
  // tail curling with spade tip
  ctx.strokeStyle = '#1a4a3a';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx + 130, dy + 30);
  ctx.quadraticCurveTo(dx + 210, dy + 70, dx + 195, dy + 130);
  ctx.quadraticCurveTo(dx + 140, dy + 150, dx + 80, dy + 110);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#2a5a4a';
  ctx.beginPath();
  ctx.moveTo(dx + 72, dy + 104);
  ctx.lineTo(dx + 58, dy + 92);
  ctx.lineTo(dx + 58, dy + 116);
  ctx.closePath();
  ctx.fill();
}

function drawHoardTally(ctx, s) {
  const x = 60, y = 76, w = 130, h = 70;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#c9a06a');
  g.addColorStop(1, '#8a6a3a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#1a1a1e';
  ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOARD TALLY', x + w / 2, y + 20);
  ctx.font = 'bold 30px monospace';
  ctx.fillText('31', x + w / 2, y + 40);
  ctx.font = '20px EmberSans, system-ui, sans-serif';
  ctx.fillText('gold marks', x + w / 2, y + 66);
}

function drawTreasurePiles(ctx, s, t) {
  const x = 40, y = 350, w = 280, h = 70;
  ctx.fillStyle = 'rgba(10,6,16,0.5)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212,160,23,0.4)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('TREASURE PILES', x + 8, y + 22);
  // coin mounds
  for (let m = 0; m < 3; m++) {
    const mx = x + 40 + m * 110;
    const my = y + 50;
    for (let i = 0; i < 12; i++) {
      const cx2 = mx + (i * 11) % 40 - 20;
      const cy2 = my + (i * 7) % 16 - 8;
      ctx.fillStyle = i % 2 === 0 ? '#d4a017' : '#e8d08a';
      ctx.beginPath(); ctx.arc(cx2, cy2, 6 + (i % 2) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(cx2, cy2, 6 + (i % 2) * 2, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // goblets, crown, gems
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(x + 50, y + 24, 8, 20);
  ctx.beginPath(); ctx.arc(x + 54, y + 22, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e040fb';
  ctx.beginPath(); ctx.arc(x + 150, y + 30, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fff9a';
  ctx.beginPath(); ctx.arc(x + 250, y + 28, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d4a017';
  // crown
  ctx.beginPath();
  ctx.moveTo(x + 200, y + 24);
  ctx.lineTo(x + 204, y + 16);
  ctx.lineTo(x + 208, y + 24);
  ctx.lineTo(x + 212, y + 14);
  ctx.lineTo(x + 216, y + 24);
  ctx.lineTo(x + 220, y + 16);
  ctx.lineTo(x + 224, y + 24);
  ctx.closePath();
  ctx.fill();
  // sparkles
  const sp = 0.5 + 0.5 * Math.sin(t * 0.005);
  ctx.fillStyle = `rgba(255,240,180,${0.7 * sp})`;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(x + 20 + i * 40, y + 20 + (i % 3) * 12, 2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRelicChest(ctx, s, t) {
  const x = 40, y = 430, w = 150, h = 70;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#5a3a1e');
  g.addColorStop(1, '#2a1a0e');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // lid
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(x + 8, y + 8, w - 16, 16);
  ctx.strokeStyle = '#d4a017';
  ctx.strokeRect(x + 8, y + 8, w - 16, 16);
  // lock
  ctx.fillStyle = '#e040fb';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 34, 11, 0, Math.PI * 2); ctx.fill();
  // bands
  ctx.strokeStyle = 'rgba(212,160,23,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 8, y + h / 2); ctx.lineTo(x + w - 8, y + h / 2); ctx.stroke();
  // spilling jewels if open
  if (s.relicChestOpen) {
    ctx.fillStyle = 'rgba(120,255,120,0.12)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath(); ctx.arc(x + w - 12, y + h - 8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fd1e8';
    ctx.beginPath(); ctx.arc(x + w - 22, y + h - 4, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('RELIC CHEST', x + 8, y + 22);
}

function drawFloorGrate(ctx, s) {
  const x = 200, y = 425, w = 80, h = 70;
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5a5a6a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(x + 8, y + 8 + i * 9, w - 16, 5);
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('GRATE', x + 6, y + 14);
  if (s.emberGrateOpen) {
    ctx.fillStyle = 'rgba(255,120,40,0.25)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawHoardRug(ctx, s) {
  const x = 40, y = 540, w = 340, h = 60;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#5a2a1e');
  g.addColorStop(1, '#2a1410');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,180,40,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // fringe
  ctx.strokeStyle = 'rgba(224,180,40,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 18, y + 2);
    ctx.lineTo(x + 10 + i * 18, y - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 18, y + h - 2);
    ctx.lineTo(x + 10 + i * 18, y + h + 6);
    ctx.stroke();
  }
  // border bands
  ctx.strokeStyle = 'rgba(224,180,40,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  // repeated diamonds
  ctx.fillStyle = 'rgba(224,180,40,0.4)';
  for (let i = 0; i < 4; i++) {
    const dx2 = x + 40 + i * 85;
    const dy2 = y + h / 2;
    ctx.beginPath();
    ctx.moveTo(dx2, dy2 - 12);
    ctx.lineTo(dx2 + 12, dy2);
    ctx.lineTo(dx2, dy2 + 12);
    ctx.lineTo(dx2 - 12, dy2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('HOARD RUG', x + 8, y + 22);
}

function drawBonePile(ctx, s) {
  const x = 300, y = 500, w = 120, h = 40;
  ctx.fillStyle = '#c9c0a8';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(x + 12 + i * 15, y + 26 + (i % 3) * 6);
    ctx.rotate(i * 0.35);
    ctx.fillRect(-11, -3, 22, 6);
    ctx.beginPath(); ctx.arc(-11, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.font = '16px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('BONE', x + 4, y - 24);
  ctx.fillText('PILE', x + 4, y - 8);
}

function drawKnightStatue(ctx, s) {
  const x = 370, y = 280, w = 60, h = 220;
  // base
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(x + 8, y + h - 20, w - 16, 20);
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x + 4, y + h - 12, w - 8, 6);
  // legs
  ctx.fillStyle = '#5a5a6a';
  ctx.fillRect(x + 12, y + 150, 12, 60);
  ctx.fillRect(x + 36, y + 150, 12, 60);
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(x + 10, y + 205, 16, 8);
  ctx.fillRect(x + 34, y + 205, 16, 8);
  // cape
  ctx.fillStyle = '#5a2a6a';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 46);
  ctx.lineTo(x - 6, y + 170);
  ctx.lineTo(x + w + 6, y + 170);
  ctx.lineTo(x + w - 10, y + 46);
  ctx.closePath();
  ctx.fill();
  // body armor
  const body = ctx.createLinearGradient(x, y + 50, x + w, y + 150);
  body.addColorStop(0, '#7a7a8a');
  body.addColorStop(1, '#4a4a5a');
  ctx.fillStyle = body;
  ctx.fillRect(x + 10, y + 50, w - 20, 105);
  // shoulders
  ctx.fillStyle = '#6a6a7a';
  ctx.fillRect(x + 4, y + 46, w - 8, 12);
  // head
  ctx.fillStyle = '#8a8a9a';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 34, 16, 0, Math.PI * 2); ctx.fill();
  // helmet
  ctx.fillStyle = '#4a4a5a';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 30, 18, Math.PI, 0);
  ctx.fill();
  // plume
  ctx.fillStyle = '#e040fb';
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 6, y + 14);
  ctx.quadraticCurveTo(x + w / 2, y - 12, x + w / 2 + 6, y + 14);
  ctx.fill();
  // visor
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x + w / 2 - 12, y + 32, 24, 7);
  // arms
  ctx.fillStyle = '#6a6a7a';
  ctx.fillRect(x - 2, y + 58, 10, 60);
  ctx.fillRect(x + w - 8, y + 58, 10, 60);
  // shield
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(x + w - 6, y + 60);
  ctx.lineTo(x + w + 14, y + 72);
  ctx.lineTo(x + w + 14, y + 118);
  ctx.lineTo(x + w - 6, y + 132);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d4a017';
  ctx.font = 'bold 20px EmberDisplay, Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('GEM', x + w + 4, y + 100);
  // sword
  ctx.strokeStyle = '#c0c8d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 50);
  ctx.lineTo(x - 4, y + 150);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x - 8, y + 148, 8, 6);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('KNIGHT', x - 34, y - 4);
}
function drawStainedGlass(ctx, s, t) {
  const x = 430, y = 70, w = 240, h = 150;
  // arched top
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 20);
  ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + 20);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 20);
  ctx.quadraticCurveTo(x + w / 2, y - 20, x + w, y + 20);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();
  // panes
  const colors = ['#e040fb', '#ff8a3d', '#7fd1e8', '#7fff9a', '#a060ff', '#ffcc66'];
  const rows = 3, cols = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = colors[(r * cols + c) % colors.length];
      ctx.globalAlpha = 0.6;
      ctx.fillRect(x + 8 + c * 56, y + 22 + r * 42, 50, 36);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 8 + c * 56, y + 22 + r * 42, 50, 36);
    }
  }
  // lead lines
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + h / 2); ctx.lineTo(x + w - 8, y + h / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + w - 8, y + h - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 8, y + 8); ctx.lineTo(x + 8, y + h - 8); ctx.stroke();
  // sun/moon motif
  ctx.fillStyle = 'rgba(255,220,120,0.8)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,30,60,0.9)';
  ctx.beginPath(); ctx.arc(x + w / 2 + 6, y + h / 2 - 4, 14, 0, Math.PI * 2); ctx.fill();
  // mirror angle glyphs
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MIRROR ANGLES', x + w / 2, y + h - 10);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('STAINED GLASS', x + 8, y + 22);
}

function drawWarBanners(ctx, s) {
  const x = 690, y = 70, w = 180, h = 160;
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('WAR BANNERS', x + 8, y + 22);
  const colors = ['#e040fb', '#7fff9a', '#7fd1e8', '#ff8a3d'];
  const names = ['RUBY', 'EMERALD', 'SAPPHIRE', 'AMBER'];
  for (let i = 0; i < 4; i++) {
    const bx = x + 10 + i * 38;
    const by = y + 32;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 30, by);
    ctx.lineTo(bx + 30, by + 50);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(bx - 3, by - 4, 4, 58);
  }
  ctx.fillStyle = '#cfeaf2'; ctx.font = '15px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Order: ruby, emerald,', x + w / 2, y + h - 28);
  ctx.fillText('sapphire, amber', x + w / 2, y + h - 12);
}

function drawTapestry(ctx, s) {
  const x = 430, y = 230, w = 200, h = 110;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a1a4a');
  g.addColorStop(1, '#1a0a2a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#a060ff';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  // woven border
  ctx.strokeStyle = 'rgba(160,96,255,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  // dragon motif
  ctx.fillStyle = 'rgba(120,60,180,0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, 40, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // circled runes
  ctx.fillStyle = '#ff8a3d';
  ctx.font = 'bold 32px EmberDisplay, Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('4', x + 55, y + 52);
  ctx.fillText('7', x + 145, y + 88);
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 55, y + 42, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 145, y + 78, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('TAPESTRY', x + 8, y + 22);
}

function drawBellRack(ctx, s, t) {
  const x = 640, y = 230, w = 210, h = 110;
  ctx.fillStyle = 'rgba(20,16,30,0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('BELL RACK', x + 8, y + 22);
  const colors = ['#e040fb', '#7fff9a', '#7fd1e8', '#ff8a3d'];
  for (let i = 0; i < 4; i++) {
    const bx = x + 26 + i * 48;
    const by = y + 52;
    // dome
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.arc(bx, by, 18, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 18, Math.PI, 0); ctx.stroke();
    // clapper
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(bx, by + 4, 4, 0, Math.PI * 2); ctx.fill();
    // rope
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, y + 12); ctx.lineTo(bx, by - 18); ctx.stroke();
  }
  if (s.bellSolved) {
    ctx.fillStyle = 'rgba(120,255,120,0.15)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawMirrorArray(ctx, s, t) {
  const x = 430, y = 430, w = 190, h = 95;
  ctx.fillStyle = 'rgba(16,20,30,0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#7fd1e8';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('MIRROR ARRAY', x + 8, y + 22);
  // 3 framed mirrors
  for (let i = 0; i < 3; i++) {
    const mx = x + 28 + i * 62;
    const my = y + 60;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate((s.mirrorAngles ? s.mirrorAngles[i] : i) * Math.PI / 4);
    // frame
    ctx.fillStyle = '#3a3a4a';
    ctx.fillRect(-8, -38, 16, 76);
    ctx.fillStyle = 'rgba(180,220,240,0.75)';
    ctx.fillRect(-4, -34, 8, 68);
    ctx.strokeStyle = '#7fd1e8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-4, -34, 8, 68);
    ctx.restore();
  }
  // light beam
  if (s.brazierLit) {
    ctx.strokeStyle = 'rgba(255,220,120,0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,200,100,0.8)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + h - 14);
    ctx.lineTo(x + w - 12, y + 14);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  if (s.mirrorSolved) {
    ctx.fillStyle = 'rgba(120,255,120,0.12)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawSunSeal(ctx, s, t) {
  const x = 625, y = 425, w = 110, h = 110;
  ctx.fillStyle = 'rgba(30,20,10,0.9)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = s.runesRevealed ? '#ff8a3d' : 'rgba(255,138,61,0.25)';
  ctx.font = 'bold 24px EmberDisplay, Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('4', x + w / 2 - 14, y + h / 2 + 8);
  ctx.fillText('7', x + w / 2 + 14, y + h / 2 + 8);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SUN SEAL', x + 8, y + 14);
}

function drawBrazier(ctx, s, t) {
  const x = 740, y = 415, w = 120, h = 120;
  ctx.fillStyle = 'rgba(20,16,30,0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('BRAZIER', x + 8, y + 22);
  // socket
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 22, 0, Math.PI * 2); ctx.stroke();
  if (s.brazierLit) {
    const flick = 0.9 + 0.1 * Math.sin(t * 0.01);
    for (let i = 0; i < 3; i++) {
      const fx = x + w / 2 - 14 + i * 14;
      const fh = 46 + Math.sin(t * 0.008 + i) * 10;
      const fg = ctx.createLinearGradient(fx, y + 62, fx, y + 62 - fh);
      fg.addColorStop(0, 'rgba(255,80,20,0.9)');
      fg.addColorStop(0.6, 'rgba(255,180,40,0.7)');
      fg.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx - 8, y + 62);
      ctx.quadraticCurveTo(fx, y + 62 - fh, fx + 8, y + 62);
      ctx.fill();
    }
    const gl = ctx.createRadialGradient(x + w / 2, y + 50, 4, x + w / 2, y + 50, 60);
    gl.addColorStop(0, 'rgba(255,140,40,0.3)');
    gl.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - 16, y - 16, w + 32, h + 32);
  } else {
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 62, 7, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBalanceScales(ctx, s, t) {
  const x = 430, y = 545, w = 200, h = 60;
  ctx.fillStyle = 'rgba(20,30,20,0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#7fff9a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('BALANCE SCALES', x + 8, y + 8);
  // base
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x + w / 2 - 3, y + 22, 6, 36);
  ctx.fillRect(x + 24, y + 56, w - 48, 6);
  // beam
  const tip = s.scalesSolved ? 0 : -0.12;
  ctx.save();
  ctx.translate(x + w / 2, y + 26);
  ctx.rotate(tip);
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(55, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(200,200,210,0.5)';
  ctx.beginPath(); ctx.ellipse(-55, 14, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(55, 14, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (s.scaleGems > 0) {
    ctx.fillStyle = '#7fff9a';
    for (let i = 0; i < 3; i++) {
      if ((s.scaleGems >> i) & 1) {
        ctx.beginPath(); ctx.arc(x + w / 2 - 60 + i * 14, y + 38, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  const total = (s.scaleGems & 1 ? 5 : 0) + (s.scaleGems & 2 ? 4 : 0) + (s.scaleGems & 4 ? 3 : 0);
  ctx.fillStyle = '#cfeaf2'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(s.scalesSolved ? 'BALANCED' : `total ${total}/12`, x + w / 2, y + h - 14);
}

function drawLedger(ctx, s) {
  const x = 640, y = 535, w = 200, h = 75;
  // book cover
  ctx.fillStyle = '#6a4a2a';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  // pages
  ctx.fillStyle = '#f0e8d8';
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 4);
  ctx.fill();
  // spine
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x + w / 2 - 2, y + 6, 4, h - 12);
  ctx.font = '15px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Gem total: 12', x + 12, y + 36);
  ctx.fillText('rubies 5, emeralds 4', x + 12, y + 52);
  ctx.fillText('sapphires 3', x + 12, y + 68);
  ctx.fillStyle = '#1a2a34'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('LEDGER', x + 8, y + 20);
}
function drawPotionShelf(ctx, s) {
  const x = 430, y = 350, w = 170, h = 70;
  ctx.fillStyle = 'rgba(20,16,30,0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#a060ff';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('POTION SHELF', x + 8, y + 22);
  const cols = ['#e040fb', '#7fd1e8', '#ff8a3d'];
  const nums = ['12', '34', '56'];
  for (let i = 0; i < 3; i++) {
    const fx = x + 30 + i * 50;
    const fy = y + 40;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy - 14);
    ctx.lineTo(fx + 10, fy - 14);
    ctx.lineTo(fx + 12, fy + 16);
    ctx.lineTo(fx - 12, fy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
    ctx.fillText(nums[i], fx, fy + 4);
  }
}

function drawCrystalCluster(ctx, s, t) {
  const x = 640, y = 340, w = 100, h = 70;
  const gl = 0.6 + 0.4 * Math.sin(t * 0.006);
  const colors = ['#7fd1e8', '#a060ff', '#ff8a3d'];
  for (let i = 0; i < 5; i++) {
    const cx2 = x + 18 + i * 18;
    const top = y + 14 + (i % 3) * 6;
    ctx.globalAlpha = gl;
    // left half
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x + 12 + i * 18, y + h);
    ctx.lineTo(cx2, top);
    ctx.lineTo(cx2, y + h);
    ctx.closePath();
    ctx.fill();
    // right half darker
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(cx2, top);
    ctx.lineTo(x + 24 + i * 18, y + h);
    ctx.lineTo(cx2, y + h);
    ctx.closePath();
    ctx.fill();
    // facet edge
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx2, top);
    ctx.lineTo(cx2, y + h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('CRYSTALS', x + 8, y + 14);
}

function drawEmberGate(ctx, s, t) {
  const x = 880, y = 70, w = 380, h = 540;
  // stone arch surround
  ctx.fillStyle = '#1a0e08';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + h);
  ctx.lineTo(x - 16, y + 30);
  ctx.quadraticCurveTo(x + w / 2, y - 24, x + w + 16, y + 30);
  ctx.lineTo(x + w + 16, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + h);
  ctx.lineTo(x - 16, y + 30);
  ctx.quadraticCurveTo(x + w / 2, y - 24, x + w + 16, y + 30);
  ctx.lineTo(x + w + 16, y + h);
  ctx.stroke();
  // door
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#3a2018');
  g.addColorStop(0.5, '#5a3828');
  g.addColorStop(1, '#2a1810');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 40);
  ctx.quadraticCurveTo(x + w / 2, y - 8, x + w, y + 40);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // riveted iron plates seams
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 60 + i * 78);
    ctx.lineTo(x + w - 20, y + 60 + i * 78);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (i + 1) * (w / 5), y + 40);
    ctx.lineTo(x + (i + 1) * (w / 5), y + h - 20);
    ctx.stroke();
  }
  // rivets
  ctx.fillStyle = '#9a8a6a';
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.arc(x + 24 + j * 88, y + 50 + i * 62, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // brass trim
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h - 8);
  ctx.lineTo(x + 8, y + 44);
  ctx.quadraticCurveTo(x + w / 2, y - 4, x + w - 8, y + 44);
  ctx.lineTo(x + w - 8, y + h - 8);
  ctx.stroke();
  // title clear of stripes
  ctx.fillStyle = 'rgba(212,160,23,0.95)';
  ctx.font = 'bold 24px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('EMBER GATE', x + w / 2, y + 58);
  // glowing ember rune ring
  ctx.strokeStyle = 'rgba(255,120,40,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 20, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,40,0.15)';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 20, 150, 0, Math.PI * 2);
  ctx.fill();
  // inner ember detail
  ctx.strokeStyle = 'rgba(255,120,40,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 20, 90, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 20, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 90, y + h / 2 - 20);
  ctx.lineTo(x + w / 2 + 90, y + h / 2 - 20);
  ctx.moveTo(x + w / 2, y + h / 2 - 110);
  ctx.lineTo(x + w / 2, y + h / 2 + 70);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,40,0.25)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 - 20, 28, 0, Math.PI * 2); ctx.fill();
  // rune glyphs around ring
  ctx.fillStyle = 'rgba(255,180,80,0.9)';
  ctx.font = 'bold 19px EmberDisplay, Georgia, serif'; ctx.textAlign = 'center';
  const glyphs = ['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ'];
  for (let i = 0; i < glyphs.length; i++) {
    const a = (i / glyphs.length) * Math.PI * 2;
    const gx = x + w / 2 + Math.cos(a) * 150;
    const gy = y + h / 2 - 20 + Math.sin(a) * 150;
    ctx.fillText(glyphs[i], gx, gy + 5);
  }
  // chain draped across
  ctx.strokeStyle = '#9a8a6a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 40);
  for (let i = 0; i <= 8; i++) {
    ctx.lineTo(x + 20 + i * (w - 40) / 8, y + 40 + Math.sin(i * 0.8) * 12);
  }
  ctx.stroke();
  // FOUR locks in a 2x2 grid
  // lock 1: jeweled keyhole plate (top-left)
  const l1x = x + 50, l1y = y + 90;
  ctx.fillStyle = '#2a2a33';
  roundRect(ctx, l1x - 36, l1y - 36, 72, 84, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2;
  roundRect(ctx, l1x - 36, l1y - 36, 72, 84, 8);
  ctx.stroke();
  // brass keyhole plate
  ctx.fillStyle = '#b07a3a';
  ctx.beginPath(); ctx.arc(l1x, l1y, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(l1x, l1y - 6, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(l1x - 4, l1y - 2, 8, 18);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '16px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.textAlign = 'center';
  ctx.fillText('JEWEL', l1x, l1y + 44);
  if (s.lockCount >= 1) { ctx.strokeStyle = 'rgba(120,255,120,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(l1x, l1y, 28, 0, Math.PI * 2); ctx.stroke(); }

  // lock 2: rune keypad (top-right)
  const kx = x + 190, ky = y + 100;
  ctx.fillStyle = '#2a2a33';
  roundRect(ctx, kx - 8, ky - 8, 146, 186, 10); ctx.fill();
  ctx.fillStyle = '#1a1a22';
  roundRect(ctx, kx, ky, 130, 170, 10); ctx.fill();
  ctx.strokeStyle = '#5a5a6a'; ctx.lineWidth = 2; roundRect(ctx, kx, ky, 130, 170, 10); ctx.stroke();
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#0a2a1a';
  ctx.fillRect(kx + 14, ky + 14, 102, 36);
  ctx.fillStyle = s.keypadPowered ? '#0a2a1a' : '#0a1a10';
  ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
  const code = s.keypadSolved ? '3147' : (s.keypadDigits.join('') || '----');
  ctx.fillText(code, kx + 65, ky + 40);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const num = r * 3 + c + 1;
    ctx.fillStyle = '#2a2a33';
    ctx.fillRect(kx + 16 + c * 34, ky + 60 + r * 30, 28, 26);
    ctx.fillStyle = '#c9c9d4'; ctx.font = '17px monospace'; ctx.textAlign = 'center';
    ctx.fillText(num, kx + 30 + c * 34, ky + 78 + r * 30);
  }
  ctx.fillStyle = '#2a2a33'; ctx.fillRect(kx + 16 + 34, ky + 60 + 3 * 30, 28, 26);
  ctx.fillStyle = '#c9c9d4'; ctx.fillText('0', kx + 30 + 34, ky + 78 + 3 * 30);
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#333';
  ctx.beginPath(); ctx.arc(kx + 118, ky + 14, 5, 0, Math.PI * 2); ctx.fill();
  if (s.keypadSolved) { ctx.fillStyle = 'rgba(120,255,120,0.2)'; ctx.fillRect(kx, ky, 130, 170); }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RUNE KEYPAD', kx + 65, ky - 10);

  // lock 3: numbered dial (bottom-left)
  const dx = x + 70, dy = y + h - 150;
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(dx, dy, 72, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(dx, dy, 66, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = '#e8d9b8'; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
    ctx.fillText(i, dx + Math.cos(a) * 48, dy + Math.sin(a) * 48 + 4);
    ctx.strokeStyle = 'rgba(212,160,23,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx + Math.cos(a) * 56, dy + Math.sin(a) * 56);
    ctx.lineTo(dx + Math.cos(a) * 66, dy + Math.sin(a) * 66);
    ctx.stroke();
  }
  const ang = ((s.dialValue || 0) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang);
  ctx.fillStyle = '#d4a017'; ctx.fillRect(-4, -56, 8, 20);
  ctx.restore();
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(dx, dy, 14, 0, Math.PI * 2); ctx.fill();
  if (s.dialSafeOpen) { ctx.fillStyle = 'rgba(120,255,120,0.6)'; ctx.beginPath(); ctx.arc(dx, dy, 20, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('DIAL VAULT', dx, dy + 92);

  // lock 4: chain + crank wheel (bottom-right)
  const cx = x + w - 80, cy = y + h - 150;
  ctx.fillStyle = '#2a2a33';
  roundRect(ctx, cx - 70, cy - 60, 140, 120, 10);
  ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2;
  roundRect(ctx, cx - 70, cy - 60, 140, 120, 10);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PORTCULLIS', cx, cy - 52);
  // chains
  ctx.strokeStyle = '#8a8a95';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 40 + i * 40, cy - 30);
    ctx.lineTo(cx - 40 + i * 40, cy + 10);
    ctx.stroke();
  }
  // crank wheel
  ctx.fillStyle = '#b07a3a';
  ctx.beginPath(); ctx.arc(cx, cy + 30, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a30';
  ctx.beginPath(); ctx.arc(cx, cy + 30, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 30);
    ctx.lineTo(cx + Math.cos(a) * 20, cy + 30 + Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('CRANK', cx, cy + 8);
  if (s.gateChainsWound) {
    ctx.fillStyle = 'rgba(255,180,80,0.25)';
    ctx.fillRect(cx - 70, cy - 60, 140, 120);
  }

  if (s.hatchGlow) {
    const gl = ctx.createRadialGradient(x + w / 2, y + h - 40, 4, x + w / 2, y + h - 40, 110);
    gl.addColorStop(0, 'rgba(255,200,100,0.9)');
    gl.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 40, 110, 0, Math.PI * 2); ctx.fill();
  }

  if (s.doorOpen) {
    const gl = ctx.createLinearGradient(x, y, x + w, y);
    gl.addColorStop(0, 'rgba(255,180,80,0.35)');
    gl.addColorStop(0.6, 'rgba(255,140,60,0.18)');
    gl.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 12; i++) {
      const bx = x + w - 10 - (i * 13) % 40;
      const by = y + (t * 0.06 + i * 31) % h;
      ctx.fillStyle = 'rgba(255,230,180,0.35)';
      ctx.beginPath(); ctx.arc(bx, by, (i % 3) + 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawLamp(ctx, t) { }
function drawBubbles(ctx, t) { }
function drawDust(ctx, s, t) {
  for (let i = 0; i < 30; i++) {
    const dx = (i * 37) % 1280;
    const dy = (i * 53 + t * 0.02) % 720;
    ctx.fillStyle = 'rgba(255,180,100,0.12)';
    ctx.beginPath(); ctx.arc(dx, dy, 1.2, 0, Math.PI * 2); ctx.fill();
  }
}
