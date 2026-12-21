import { ITEMS } from './data.js';

export function itemDef(id) { return ITEMS.find(i => i.id === id); }

export function addItem(state, id, from) {
  if (state.items.includes(id)) return;
  state.items.push(id);
  if (from) state.flyItems = state.flyItems || [];
  if (from) state.flyItems.push({ id, from, t: 0 });
}

export function removeItem(state, id) {
  state.items = state.items.filter(x => x !== id);
}

export function hasItem(state, id) { return state.items.includes(id); }

export function drawIcon(ctx, id, cx, cy, size) {
  const def = itemDef(id);
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  ctx.fillStyle = def ? def.color : '#888';
  if (id === 'brassKey') {
    ctx.fillRect(-s*0.35, -s*0.1, s*0.7, s*0.2);
    ctx.beginPath(); ctx.arc(-s*0.35, 0, s*0.18, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s*0.35,0,s*0.08,0,Math.PI*2); ctx.fill();
  } else if (id === 'wrench') {
    ctx.fillRect(-s*0.4, -s*0.08, s*0.8, s*0.16);
    ctx.beginPath(); ctx.arc(-s*0.4,0,s*0.18,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(s*0.35,0,s*0.12,0,Math.PI*2); ctx.fill();
  } else if (id === 'fuseCell') {
    ctx.fillRect(-s*0.25, -s*0.4, s*0.5, s*0.8);
    ctx.fillStyle = '#ffcc66'; ctx.fillRect(-s*0.15, -s*0.3, s*0.3, s*0.2);
    ctx.fillStyle = '#ffcc66'; ctx.fillRect(-s*0.15, s*0.1, s*0.3, s*0.2);
  } else if (id === 'diveNote') {
    ctx.fillRect(-s*0.3, -s*0.35, s*0.6, s*0.7);
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-s*0.2, -s*0.2, s*0.4, 0.08*s);
    ctx.fillRect(-s*0.2, 0, s*0.4, 0.08*s);
  } else if (id === 'loupe') {
    ctx.strokeStyle = def.color; ctx.lineWidth = Math.max(2, s*0.1);
    ctx.beginPath(); ctx.arc(0,0,s*0.32,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s*0.22,s*0.22); ctx.lineTo(s*0.45,s*0.45); ctx.stroke();
  } else if (id === 'valveHandle') {
    ctx.beginPath(); ctx.arc(0,0,s*0.22,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0,0,s*0.08,0,Math.PI*2); ctx.fill();
    ctx.fillRect(-s*0.05, -s*0.4, s*0.1, s*0.8);
  } else if (id === 'sonarStylus') {
    ctx.fillRect(-s*0.08, -s*0.4, s*0.16, s*0.8);
    ctx.beginPath(); ctx.arc(0, -s*0.4, s*0.12, 0, Math.PI*2); ctx.fill();
  } else if (id === 'winchCrank') {
    ctx.fillRect(-s*0.4, -s*0.06, s*0.8, s*0.12);
    ctx.beginPath(); ctx.arc(-s*0.35,0,s*0.16,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(s*0.35,0,s*0.16,0,Math.PI*2); ctx.fill();
  } else if (id === 'hatchKey') {
    ctx.fillRect(-s*0.35, -s*0.1, s*0.7, s*0.2);
    ctx.beginPath(); ctx.arc(-s*0.35, 0, s*0.18, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s*0.35,0,s*0.08,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = def.color; ctx.fillRect(s*0.25, -s*0.06, s*0.15, s*0.12);
  } else {
    ctx.beginPath(); ctx.arc(0,0,s*0.3,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx, state, W, H) {
  const barH = 104;
  const y = H - barH;
  ctx.fillStyle = 'rgba(8,14,22,0.88)';
  ctx.fillRect(0, y, W, barH);
  ctx.strokeStyle = 'rgba(80,160,200,0.3)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
  ctx.fillStyle = '#9fd6e8'; ctx.font = '12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('Inventory (click to select, then click a target)', 14, y + 16);

  const slotSize = 56;
  const startX = 14;
  const slotY = y + 24;
  const step = slotSize + 10;
  state.itemRects = [];
  let i = 0;
  for (const id of state.items) {
    const x = startX + i * step;
    const sel = state.selectedItemId === id;
    ctx.fillStyle = sel ? 'rgba(60,120,160,0.55)' : 'rgba(20,30,40,0.7)';
    roundRect(ctx, x, slotY, slotSize, slotSize, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#7fd1e8' : 'rgba(80,160,200,0.4)';
    ctx.lineWidth = sel ? 2.5 : 1.2;
    roundRect(ctx, x, slotY, slotSize, slotSize, 10); ctx.stroke();
    drawIcon(ctx, id, x + slotSize/2, slotY + slotSize/2 - 4, 26);
    ctx.fillStyle = '#cfeaf2'; ctx.font = '9px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(itemDef(id).name, x + slotSize/2, slotY + slotSize + 12);
    state.itemRects.push({ id, x, y: slotY, w: slotSize, h: slotSize });
    i++;
  }
  // empty slots up to TOOL_COUNT
  for (; i < 9; i++) {
    const x = startX + i * step;
    ctx.fillStyle = 'rgba(20,30,40,0.35)';
    roundRect(ctx, x, slotY, slotSize, slotSize, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(80,160,200,0.2)'; ctx.lineWidth = 1;
    roundRect(ctx, x, slotY, slotSize, slotSize, 10); ctx.stroke();
  }
  // ensure enough slots for 9 tools
  // (no-op)
}

function roundRect(ctx,x,y,w,h,r){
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