import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;

  // arched stone vault background
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#3a2a48');
  wall.addColorStop(0.35, '#4a3a58');
  wall.addColorStop(0.7, '#3a2a48');
  wall.addColorStop(1, '#201628');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);

  // stone brick texture
  ctx.strokeStyle = 'rgba(60,40,70,0.35)';
  ctx.lineWidth = 1;
  for (let y = 0; y < H; y += 28) {
    const off = (Math.floor(y / 28) % 2) * 36;
    for (let x = off; x < W; x += 72) {
      ctx.strokeRect(x + 1, y + 1, 70, 26);
    }
  }

  // arched ceiling highlight
  const arch = ctx.createRadialGradient(W/2, 0, 20, W/2, 0, 420);
  arch.addColorStop(0, 'rgba(255,180,90,0.18)');
  arch.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = arch;
  ctx.fillRect(0, 0, W, H);

  // pillars
  for (const px of [0, W - 48]) {
    const pg = ctx.createLinearGradient(px, 0, px + 48, 0);
    pg.addColorStop(0, '#3a2a44');
    pg.addColorStop(0.5, '#5a4a64');
    pg.addColorStop(1, '#2a1a34');
    ctx.fillStyle = pg;
    ctx.fillRect(px, 0, 48, H);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, 0, 48, H);
  }

  // floor
  const floorY = 630;
  const floor = ctx.createLinearGradient(0, floorY, 0, H);
  floor.addColorStop(0, '#2a1a18');
  floor.addColorStop(1, '#0a0608');
  ctx.fillStyle = floor;
  ctx.fillRect(0, floorY, W, H - floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 20; i++) {
    const x = (i / 20) * W;
    ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 80, H); ctx.stroke();
  }

  // god rays from stained glass
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const gx = 420 + i * 30;
    const g = ctx.createLinearGradient(gx, 60, gx + 120, H);
    g.addColorStop(0, 'rgba(255,200,120,0.12)');
    g.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(gx, 60);
    ctx.lineTo(gx + 24, 60);
    ctx.lineTo(gx + 140, H);
    ctx.lineTo(gx + 80, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // ember particles
  drawEmbers(ctx, t);

  // left zone: dragon on hoard
  drawDragon(ctx, s, t);
  drawHoardTally(ctx, s);
  drawRelicChest(ctx, s, t);
  drawFloorGrate(ctx, s);
  drawHoardRug(ctx, s);
  drawTreasurePiles(ctx, s, t);

  // centre: stained glass, tapestry, mirror, sun seal, bells, banners, scales, ledger, brazier, knight, bones, crystals
  drawStainedGlass(ctx, s, t);
  drawTapestry(ctx, s);
  drawWarBanners(ctx, s);
  drawBellRack(ctx, s, t);
  drawMirrorArray(ctx, s, t);
  drawSunSeal(ctx, s, t);
  drawBrazier(ctx, s, t);
  drawBalanceScales(ctx, s, t);
  drawLedger(ctx, s);
  drawKnightStatue(ctx, s);
  drawBonePile(ctx, s);
  drawCrystalCluster(ctx, s, t);

  // right zone: ember gate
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
  for (let i = 0; i < 60; i++) {
    const x = (i * 47 + Math.sin(t * 0.001 + i) * 20) % 1280;
    const y = (720 - ((t * 0.05 + i * 37) % 720));
    const r = 1 + (i % 3);
    const a = 0.3 + 0.3 * Math.sin(t * 0.003 + i);
    ctx.fillStyle = `rgba(255,${120 + (i % 60)},40,${a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDragon(ctx, s, t) {
  // dragon curled on hoard, left of centre
  const dx = 180, dy = 360;
  // body
  const body = ctx.createRadialGradient(dx, dy, 40, dx, dy, 180);
  body.addColorStop(0, '#2a6a4a');
  body.addColorStop(0.6, '#1a4a3a');
  body.addColorStop(1, '#0a2a1a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(dx, dy, 150, 90, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // scales texture
  ctx.fillStyle = 'rgba(80,160,100,0.35)';
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = 60 + (i % 5) * 10;
    ctx.beginPath();
    ctx.arc(dx + Math.cos(a) * r * 0.7, dy + Math.sin(a) * r * 0.4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // gold belly
  const belly = ctx.createRadialGradient(dx + 20, dy + 20, 10, dx + 20, dy + 20, 80);
  belly.addColorStop(0, 'rgba(220,190,90,0.85)');
  belly.addColorStop(1, 'rgba(180,140,50,0)');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(dx + 20, dy + 20, 90, 50, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // head
  const hx = dx - 90, hy = dy - 40;
  ctx.fillStyle = '#1a4a3a';
  ctx.beginPath();
  ctx.ellipse(hx, hy, 52, 38, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // horns
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.moveTo(hx - 10, hy - 30); ctx.lineTo(hx - 24, hy - 70); ctx.lineTo(hx, hy - 34); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx + 10, hy - 28); ctx.lineTo(hx + 26, hy - 66); ctx.lineTo(hx + 4, hy - 32); ctx.closePath(); ctx.fill();
  // closed eye
  ctx.strokeStyle = '#0a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 18, hy - 4);
  ctx.quadraticCurveTo(hx - 8, hy + 2, hx + 2, hy - 4);
  ctx.stroke();
  // nostril smoke puffs
  const smoke = 0.5 + 0.5 * Math.sin(t * 0.004);
  ctx.fillStyle = `rgba(220,220,230,${0.35 * smoke})`;
  for (let i = 0; i < 3; i++) {
    const sx = hx + 46 + i * 14;
    const sy = hy + 6 - i * 8 + Math.sin(t * 0.003 + i) * 6;
    ctx.beginPath(); ctx.arc(sx, sy, 6 + i * 2, 0, Math.PI * 2); ctx.fill();
  }
  // wing folded
  ctx.fillStyle = 'rgba(20,60,40,0.7)';
  ctx.beginPath();
  ctx.moveTo(dx + 60, dy - 60);
  ctx.quadraticCurveTo(dx + 160, dy - 120, dx + 120, dy - 20);
  ctx.quadraticCurveTo(dx + 90, dy - 40, dx + 60, dy - 60);
  ctx.fill();
  // tail curling
  ctx.strokeStyle = '#1a4a3a';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx + 120, dy + 40);
  ctx.quadraticCurveTo(dx + 200, dy + 80, dx + 180, dy + 140);
  ctx.quadraticCurveTo(dx + 120, dy + 160, dx + 60, dy + 120);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // claws
  ctx.fillStyle = '#d4a017';
  for (let i = 0; i < 4; i++) {
    const cx2 = dx - 60 + i * 30;
    const cy2 = dy + 70;
    ctx.beginPath();
    ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 - 6, cy2 + 18); ctx.lineTo(cx2 + 6, cy2 + 18); ctx.closePath(); ctx.fill();
  }
  // label
  ctx.fillStyle = 'rgba(255,200,120,0.7)';
  ctx.font = '11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('SLEEPING DRAGON', dx, dy + 160);
}

function drawHoardTally(ctx, s) {
  const x = 180, y = 110, w = 140, h = 90;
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
  ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('HOARD TALLY', x + w / 2, y + 22);
  ctx.font = 'bold 34px monospace';
  ctx.fillText('31', x + w / 2, y + 62);
  ctx.font = '10px system-ui';
  ctx.fillText('gold marks', x + w / 2, y + 80);
}

function drawRelicChest(ctx, s, t) {
  const x = 100, y = 460, w = 160, h = 90;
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
  ctx.fillRect(x + 8, y + 8, w - 16, 18);
  ctx.strokeStyle = '#d4a017';
  ctx.strokeRect(x + 8, y + 8, w - 16, 18);
  // lock
  ctx.fillStyle = '#e040fb';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 34, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('JEWEL', x + w / 2, y + 38);
  // bands
  ctx.strokeStyle = 'rgba(212,160,23,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 8, y + h / 2); ctx.lineTo(x + w - 8, y + h / 2); ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('RELIC CHEST', x + 8, y + 12);
  if (s.relicChestOpen) {
    ctx.fillStyle = 'rgba(120,255,120,0.15)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawFloorGrate(ctx, s) {
  const x = 290, y = 510, w = 90, h = 70;
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#5a5a6a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(x + 8, y + 10 + i * 9, w - 16, 5);
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('GRATE', x + 6, y + 10);
  if (s.emberGrateOpen) {
    ctx.fillStyle = 'rgba(255,120,40,0.25)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawHoardRug(ctx, s) {
  const x = 20, y = 540, w = 340, h = 90;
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
  ctx.strokeStyle = 'rgba(224,180,40,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(x + 16, y + 18 + i * 9); ctx.lineTo(x + w - 16, y + 18 + i * 9); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(224,180,40,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.fillStyle = 'rgba(224,180,40,0.4)';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 18);
  ctx.lineTo(x + w / 2 + 20, y + h / 2);
  ctx.lineTo(x + w / 2, y + h - 12);
  ctx.lineTo(x + w / 2 - 20, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('HOARD RUG', x + 8, y + 14);
}

function drawTreasurePiles(ctx, s, t) {
  const x = 40, y = 420, w = 280, h = 90;
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('TREASURE PILES', x + 8, y + 12);
  // coins
  for (let i = 0; i < 18; i++) {
    const cx2 = x + 10 + (i * 17) % (w - 20);
    const cy2 = y + 24 + (i * 13) % (h - 30);
    const r = 4 + (i % 3);
    ctx.fillStyle = i % 2 === 0 ? '#d4a017' : '#e8d08a';
    ctx.beginPath(); ctx.arc(cx2, cy2, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx2, cy2, r, 0, Math.PI * 2); ctx.stroke();
  }
  // goblets
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(x + 40, y + 30, 10, 24);
  ctx.beginPath(); ctx.arc(x + 45, y + 28, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e040fb';
  ctx.beginPath(); ctx.arc(x + 120, y + 40, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fff9a';
  ctx.beginPath(); ctx.arc(x + 160, y + 36, 5, 0, Math.PI * 2); ctx.fill();
  // sparkle
  const sp = 0.5 + 0.5 * Math.sin(t * 0.005);
  ctx.fillStyle = `rgba(255,240,180,${0.6 * sp})`;
  for (let i = 0; i < 6; i++) {
    const sx = x + 20 + i * 40;
    const sy = y + 20 + (i % 3) * 12;
    ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStainedGlass(ctx, s, t) {
  const x = 370, y = 60, w = 260, h = 170;
  ctx.fillStyle = '#1a1a2e';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  // panes
  const colors = ['#e040fb', '#ff8a3d', '#7fd1e8', '#7fff9a', '#a060ff'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = colors[(r * 4 + c) % colors.length];
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x + 12 + c * 62, y + 14 + r * 52, 54, 44);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 12 + c * 62, y + 14 + r * 52, 54, 44);
    }
  }
  // lead lines
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + h / 2); ctx.lineTo(x + w - 8, y + h / 2); ctx.stroke();
  // mirror angle hint: three small arrows
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('MIRROR ANGLES', x + w / 2, y + h - 6);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('STAINED GLASS', x + 8, y + 14);
}

function drawTapestry(ctx, s) {
  const x = 370, y = 240, w = 200, h = 190;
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
  // pattern
  ctx.strokeStyle = 'rgba(160,96,255,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 20 + i * 20);
    ctx.lineTo(x + w - 10, y + 20 + i * 20);
    ctx.stroke();
  }
  // circled runes (visible after magnifier)
  ctx.fillStyle = '#ff8a3d';
  ctx.font = 'bold 28px serif'; ctx.textAlign = 'center';
  ctx.fillText('4', x + 60, y + 90);
  ctx.fillText('7', x + 140, y + 130);
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 60, y + 82, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 140, y + 122, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('TAPESTRY', x + 8, y + 14);
  ctx.font = '9px system-ui';
  ctx.fillText('mirror crank hidden', x + 8, y + h - 8);
}

function drawWarBanners(ctx, s) {
  const x = 500, y = 60, w = 130, h = 150;
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('WAR BANNERS', x + 8, y + 12);
  const colors = ['#e040fb', '#7fff9a', '#7fd1e8', '#ff8a3d'];
  const names = ['RUBY', 'EMERALD', 'SAPPHIRE', 'AMBER'];
  for (let i = 0; i < 4; i++) {
    const bx = x + 10 + i * 30;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(bx, y + 20);
    ctx.lineTo(bx + 22, y + 20);
    ctx.lineTo(bx + 22, y + 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(bx - 3, y + 16, 4, 40);
    ctx.fillStyle = '#e8f6fa'; ctx.font = '8px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(names[i], bx + 11, y + 62 + i * 0);
  }
  ctx.fillStyle = '#cfeaf2'; ctx.font = '9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('Order: ruby, emerald, sapphire, amber', x + w / 2, y + h - 8);
}

function drawBellRack(ctx, s, t) {
  const x = 560, y = 250, w = 230, h = 110;
  ctx.fillStyle = '#1e1a28';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('BELL RACK', x + 8, y + 14);
  const colors = ['#e040fb', '#7fff9a', '#7fd1e8', '#ff8a3d'];
  for (let i = 0; i < 4; i++) {
    const bx = x + 30 + i * 52;
    const by = y + 55;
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
  }
  if (s.bellSolved) {
    ctx.fillStyle = 'rgba(120,255,120,0.15)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawMirrorArray(ctx, s, t) {
  const x = 640, y = 80, w = 210, h = 160;
  ctx.fillStyle = '#1a1a28';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#7fd1e8';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('MIRROR ARRAY', x + 8, y + 14);
  // 3 mirrors
  for (let i = 0; i < 3; i++) {
    const mx = x + 30 + i * 62;
    const my = y + 60;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate((s.mirrorAngles ? s.mirrorAngles[i] : i) * Math.PI / 4);
    ctx.fillStyle = 'rgba(180,220,240,0.7)';
    ctx.fillRect(-4, -34, 8, 68);
    ctx.strokeStyle = '#7fd1e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(-4, -34, 8, 68);
    ctx.restore();
  }
  // light beam
  if (s.brazierLit) {
    ctx.strokeStyle = 'rgba(255,220,120,0.8)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,200,100,0.8)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h - 20);
    ctx.lineTo(x + w - 10, y + 20);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  if (s.mirrorSolved) {
    ctx.fillStyle = 'rgba(120,255,120,0.15)';
    ctx.fillRect(x, y, w, h);
  }
}

function drawSunSeal(ctx, s, t) {
  const x = 760, y = 110, w = 110, h = 110;
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 48, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 48, 0, Math.PI * 2); ctx.stroke();
  // runes
  ctx.fillStyle = s.runesRevealed ? '#ff8a3d' : 'rgba(255,138,61,0.2)';
  ctx.font = 'bold 22px serif'; ctx.textAlign = 'center';
  ctx.fillText('4', x + w / 2 - 12, y + h / 2 + 6);
  ctx.fillText('7', x + w / 2 + 12, y + h / 2 + 6);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('SUN SEAL', x + 8, y + 12);
}

function drawBrazier(ctx, s, t) {
  const x = 610, y = 470, w = 130, h = 140;
  ctx.fillStyle = '#1e1a28';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('BRAZIER', x + 8, y + 14);
  // socket
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff8a3d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 24, 0, Math.PI * 2); ctx.stroke();
  if (s.brazierLit) {
    // flames
    const flick = 0.9 + 0.1 * Math.sin(t * 0.01);
    for (let i = 0; i < 3; i++) {
      const fx = x + w / 2 - 12 + i * 12;
      const fh = 40 + Math.sin(t * 0.008 + i) * 8;
      const fg = ctx.createLinearGradient(fx, y + 70, fx, y + 70 - fh);
      fg.addColorStop(0, 'rgba(255,80,20,0.9)');
      fg.addColorStop(0.6, 'rgba(255,180,40,0.7)');
      fg.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx - 8, y + 70);
      ctx.quadraticCurveTo(fx, y + 70 - fh, fx + 8, y + 70);
      ctx.fill();
    }
    // glow
    const gl = ctx.createRadialGradient(x + w / 2, y + 50, 4, x + w / 2, y + 50, 70);
    gl.addColorStop(0, 'rgba(255,140,40,0.35)');
    gl.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - 20, y - 20, w + 40, h + 40);
  } else {
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 8, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBalanceScales(ctx, s, t) {
  const x = 620, y = 360, w = 190, h = 120;
  ctx.fillStyle = '#1e1a28';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#7fff9a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('BALANCE SCALES', x + 8, y + 14);
  // base
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x + w / 2 - 4, y + 30, 8, 60);
  ctx.fillRect(x + 20, y + 88, w - 40, 8);
  // beam
  const tip = s.scalesSolved ? 0 : -0.15;
  ctx.save();
  ctx.translate(x + w / 2, y + 34);
  ctx.rotate(tip);
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.stroke();
  // pans
  ctx.fillStyle = 'rgba(200,200,210,0.5)';
  ctx.beginPath(); ctx.ellipse(-60, 18, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(60, 18, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // gems on left pan
  if (s.scaleGems > 0) {
    ctx.fillStyle = '#7fff9a';
    for (let i = 0; i < (s.scaleGems || 0); i++) {
      ctx.beginPath(); ctx.arc(x + w / 2 - 70 + i * 14, y + 50, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#cfeaf2'; ctx.font = '9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(s.scalesSolved ? 'BALANCED' : `total ${s.scaleGems || 0}/${12}`, x + w / 2, y + h - 8);
}

function drawLedger(ctx, s) {
  const x = 820, y = 360, w = 130, h = 100;
  ctx.fillStyle = '#e8f0f4';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#5a9ab0';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#1a2a34'; ctx.font = 'bold 12px serif'; ctx.textAlign = 'center';
  ctx.fillText('LEDGER', x + w / 2, y + 20);
  ctx.font = '12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('Gem total: 12', x + 12, y + 44);
  ctx.fillText('rubies 5', x + 12, y + 60);
  ctx.fillText('emeralds 4', x + 12, y + 74);
  ctx.fillText('sapphires 3', x + 12, y + 88);
}

function drawKnightStatue(ctx, s) {
  const x = 540, y = 470, w = 80, h = 150;
  ctx.fillStyle = '#6a6a7a';
  // body
  ctx.fillRect(x + 20, y + 40, w - 40, h - 40);
  // head
  ctx.beginPath(); ctx.arc(x + w / 2, y + 28, 18, 0, Math.PI * 2); ctx.fill();
  // shield
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(x + w / 2 + 10, y + 50);
  ctx.lineTo(x + w - 5, y + 60);
  ctx.lineTo(x + w - 5, y + 95);
  ctx.lineTo(x + w / 2 + 10, y + 110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ctx.font = 'bold 10px serif'; ctx.textAlign = 'center';
  ctx.fillText('GEM', x + w - 12, y + 82);
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('KNIGHT', x + 8, y + 14);
}

function drawBonePile(ctx, s) {
  const x = 420, y = 520, w = 130, h = 70;
  ctx.fillStyle = '#c9c0a8';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(x + 10 + i * 18, y + 20 + (i % 3) * 12);
    ctx.rotate((i * 0.4));
    ctx.fillRect(-12, -3, 24, 6);
    ctx.beginPath(); ctx.arc(-12, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('BONE PILE', x + 8, y + 12);
}

function drawCrystalCluster(ctx, s, t) {
  const x = 700, y = 490, w = 110, h = 90;
  const gl = 0.6 + 0.4 * Math.sin(t * 0.006);
  const colors = ['#7fd1e8', '#a060ff', '#ff8a3d'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = gl;
    ctx.beginPath();
    ctx.moveTo(x + 20 + i * 16, y + h);
    ctx.lineTo(x + 26 + i * 16, y + 20 + (i % 3) * 8);
    ctx.lineTo(x + 32 + i * 16, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('CRYSTALS', x + 8, y + 12);
}

function drawEmberGate(ctx, s, t) {
  const x = 870, y = 80, w = 390, h = 560;
  // frame
  ctx.fillStyle = '#1a0e08';
  ctx.fillRect(x - 12, y - 10, w + 24, h + 20);
  // door
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#3a2018');
  g.addColorStop(0.5, '#5a3828');
  g.addColorStop(1, '#2a1810');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  // brass trim
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 4;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 14);
  ctx.stroke();
  // stencils
  ctx.fillStyle = 'rgba(212,160,23,0.85)';
  ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('EMBER GATE', x + w / 2, y + 34);
  // warning stripes
  for (let band = 0; band < 2; band++) {
    const by = band === 0 ? y + 14 : y + h - 28;
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 14, by, w - 28, 14); ctx.clip();
    ctx.translate(x + 14, by);
    ctx.rotate(-Math.PI / 6);
    for (let i = -4; i < 30; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(224,180,40,0.9)' : 'rgba(20,20,20,0.9)';
      ctx.fillRect(i * 18, -40, 12, 100);
    }
    ctx.restore();
  }
  // rivets
  ctx.fillStyle = '#9a8a6a';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.arc(x + 16, y + 40 + i * 44, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 16, y + 40 + i * 44, 4, 0, Math.PI * 2); ctx.fill();
  }
  // lock 1: jeweled key lock
  const lx = x + 60, ly = y + 120;
  ctx.fillStyle = '#2a2a33';
  roundRect(ctx, lx - 34, ly - 34, 68, 78, 6); ctx.fill();
  ctx.fillStyle = '#e040fb';
  ctx.beginPath(); ctx.arc(lx, ly, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('KEY', lx, ly + 4);
  if (s.lockCount >= 1) { ctx.fillStyle = 'rgba(120,255,120,0.9)'; ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.fill(); }

  // lock 2: rune keypad panel
  const kx = x + 90, ky = y + 110;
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
    ctx.fillStyle = '#c9c9d4'; ctx.font = '12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(num, kx + 30 + c * 34, ky + 78 + r * 30);
  }
  ctx.fillStyle = '#2a2a33'; ctx.fillRect(kx + 16 + 34, ky + 60 + 3 * 30, 28, 26);
  ctx.fillStyle = '#c9c9d4'; ctx.fillText('0', kx + 30 + 34, ky + 78 + 3 * 30);
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#333';
  ctx.beginPath(); ctx.arc(kx + 118, ky + 14, 5, 0, Math.PI * 2); ctx.fill();
  if (s.keypadSolved) { ctx.fillStyle = 'rgba(120,255,120,0.2)'; ctx.fillRect(kx, ky, 130, 170); }

  // lock 3: dial vault
  const dx = x + w - 90, dy = y + 320;
  ctx.fillStyle = '#2a2a33';
  ctx.beginPath(); ctx.arc(dx, dy, 78, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(dx, dy, 70, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = 'rgba(212,160,23,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx + Math.cos(a) * 56, dy + Math.sin(a) * 56);
    ctx.lineTo(dx + Math.cos(a) * 70, dy + Math.sin(a) * 70);
    ctx.stroke();
  }
  const ang = ((s.dialValue || 0) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang);
  ctx.fillStyle = '#d4a017'; ctx.fillRect(-5, -62, 10, 24);
  ctx.restore();
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(dx, dy, 16, 0, Math.PI * 2); ctx.fill();
  if (s.dialSafeOpen) { ctx.fillStyle = 'rgba(120,255,120,0.6)'; ctx.beginPath(); ctx.arc(dx, dy, 22, 0, Math.PI * 2); ctx.fill(); }

  // lock 4: portcullis chains + crank area (bottom)
  const cx = x + w / 2, cy = y + h - 60;
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(x + 40, y + h - 120, w - 80, 90);
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 40, y + h - 120, w - 80, 90);
  ctx.fillStyle = '#9fd6e8'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('PORTCULLIS', cx, y + h - 96);
  // chains
  ctx.strokeStyle = '#8a8a95';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 60 + i * 100, y + h - 118);
    ctx.lineTo(x + 60 + i * 100, y + h - 40);
    ctx.stroke();
  }
  // crank
  ctx.fillStyle = '#b07a3a';
  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a30';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '9px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('CRANK', cx, cy + 34);

  if (s.gateChainsWound) {
    ctx.fillStyle = 'rgba(255,180,80,0.25)';
    ctx.fillRect(x + 40, y + h - 120, w - 80, 90);
  }

  // door open light spill
  if (s.doorOpen) {
    const gl = ctx.createLinearGradient(x, y, x + w, y);
    gl.addColorStop(0, 'rgba(255,180,80,0.9)');
    gl.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 24; i++) {
      const bx = x + w - 10 - (i * 13) % 40;
      const by = y + (t * 0.06 + i * 31) % h;
      ctx.fillStyle = 'rgba(255,230,180,0.7)';
      ctx.beginPath(); ctx.arc(bx, by, (i % 4) + 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (s.hatchGlow) {
    const gl = ctx.createRadialGradient(x + w / 2, y + h - 40, 4, x + w / 2, y + h - 40, 100);
    gl.addColorStop(0, 'rgba(255,200,100,0.9)');
    gl.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 40, 100, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLamp(ctx, t) { /* no-op: vault uses brazier light */ }
function drawBubbles(ctx, t) { /* no-op */ }
function drawDust(ctx, s, t) {
  for (let i = 0; i < 30; i++) {
    const dx = (i * 37) % 1280;
    const dy = (i * 53 + t * 0.02) % 720;
    ctx.fillStyle = 'rgba(255,180,100,0.12)';
    ctx.beginPath(); ctx.arc(dx, dy, 1.2, 0, Math.PI * 2); ctx.fill();
  }
}
