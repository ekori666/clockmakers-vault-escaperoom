import { ITEMS, TOOL_COUNT } from './data.js';

export function hasItem(s, id) { return s.items.includes(id); }

export function addItem(s, id, flyFrom) {
  if (s.items.includes(id)) return false;
  s.items.push(id);
  if (flyFrom) s.flyItems.push({ id, from: flyFrom, t: 0 });
  return true;
}

export function removeItem(s, id) {
  const i = s.items.indexOf(id);
  if (i >= 0) s.items.splice(i, 1);
}

export function itemDef(id) { return ITEMS.find(i => i.id === id); }

export function drawIcon(ctx, id, x, y, size) {
  const def = itemDef(id);
  ctx.save();
  ctx.translate(x, y);
  // simple icon shapes
  if (id === 'brassKey') {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(0,0,size*0.35,0,Math.PI*2); ctx.fill();
    ctx.fillRect(size*0.25, -size*0.1, size*0.6, size*0.2);
    ctx.fillRect(size*0.7, -size*0.25, size*0.15, size*0.5);
  } else if (id === 'screwdriver') {
    ctx.fillStyle = '#8a8a95';
    ctx.fillRect(-size*0.15, -size*0.7, size*0.3, size*1.0);
    ctx.fillStyle = '#c97a2b';
    ctx.fillRect(-size*0.25, size*0.2, size*0.5, size*0.25);
  } else if (id === 'fuse') {
    ctx.fillStyle = def.color;
    ctx.fillRect(-size*0.15, -size*0.5, size*0.3, size*1.0);
    ctx.fillStyle = '#333';
    ctx.fillRect(-size*0.05, -size*0.6, size*0.1, size*0.2);
  } else if (id === 'note') {
    ctx.fillStyle = def.color;
    ctx.fillRect(-size*0.5, -size*0.4, size*1.0, size*0.8);
    ctx.strokeStyle = '#8a7a5a'; ctx.strokeRect(-size*0.5,-size*0.4,size*1.0,size*0.8);
    ctx.beginPath(); ctx.moveTo(-size*0.3,-size*0.1); ctx.lineTo(size*0.3,-size*0.1); ctx.moveTo(-size*0.3,size*0.15); ctx.lineTo(size*0.2,size*0.15); ctx.stroke();
  } else if (id === 'magnifier') {
    ctx.strokeStyle = def.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0,0,size*0.35,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size*0.25,size*0.25); ctx.lineTo(size*0.6,size*0.6); ctx.stroke();
  } else if (id === 'gearCrank') {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(0,0,size*0.4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-size*0.1,-size*0.7,size*0.2,size*0.4);
  } else if (id === 'vaultKey') {
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(0,0,size*0.3,0,Math.PI*2); ctx.fill();
    ctx.fillRect(size*0.2,-size*0.08,size*0.6,size*0.16);
    ctx.fillRect(size*0.65,-size*0.2,size*0.12,size*0.4);
  }
  ctx.restore();
}

export function drawInventory(ctx, s, canvasW, canvasH) {
  const barH = 78;
  const y = canvasH - barH;
  // bar
  const grad = ctx.createLinearGradient(0,y,0,canvasH);
  grad.addColorStop(0,'rgba(20,16,12,0.85)');
  grad.addColorStop(1,'rgba(10,8,6,0.95)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,y,canvasW,barH);
  ctx.strokeStyle = 'rgba(180,140,80,0.5)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvasW,y); ctx.stroke();

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#c9b89a';
  ctx.textAlign = 'left';
  ctx.fillText('Inventory (click to select, then click a target)', 14, y+16);

  const slotSize = 52;
  const startX = 14;
  const slotY = y + 22;
  s.itemRects = [];
  s.items.forEach((id, i) => {
    const x = startX + i*(slotSize+10);
    const rect = { x, y: slotY, w: slotSize, h: slotSize, id };
    s.itemRects.push(rect);
    const selected = s.selectedItemId === id;
    ctx.fillStyle = selected ? 'rgba(212,160,23,0.35)' : 'rgba(60,50,40,0.7)';
    roundRect(ctx, x, slotY, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd36a' : 'rgba(180,140,80,0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, slotY, slotSize, slotSize, 8);
    ctx.stroke();
    drawIcon(ctx, id, x+slotSize/2, slotY+slotSize/2-4, 22);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = '#e8d9b8';
    ctx.textAlign = 'center';
    ctx.fillText(itemDef(id).name, x+slotSize/2, slotY+slotSize-4);
  });
  // empty slots
  const totalSlots = TOOL_COUNT;
  for (let i = s.items.length; i < totalSlots; i++) {
    const x = startX + i*(slotSize+10);
    ctx.strokeStyle = 'rgba(120,100,70,0.25)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, slotY, slotSize, slotSize, 8);
    ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);
  ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);
  ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}