import { LOCK_COUNT, CLUE_COUNT, TOOL_COUNT, ITEMS, CLUES, HINTS, objectiveFor, currentHintKey, assertCounts } from './data.js';
import { HOTSPOTS, hitHotspot } from './hotspots.js';
import { drawRoom } from './room.js';
import { drawInventory, addItem, removeItem, hasItem, itemDef, drawIcon } from './inventory.js';
import { drawKeypadZoom, openKeypad, KEYPAD_CODE } from './keypad.js';
import { drawDialZoom, DIAL_SEQUENCE } from './dial.js';
import * as audio from './audio.js';
import { applyShot, SHOT_NAMES } from './shots.js';

assertCounts();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width = 1280;
const H = canvas.height = 720;

let state = createState();
let lastTime = performance.now();

// shot param
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName && SHOT_NAMES.includes(shotName)) {
  // start in play then apply after state
}

function createState() {
  return {
    phase: 'title',
    zoomType: null,
    selectedItemId: null,
    items: [],
    foundClues: new Set(),
    lockCount: 0,
    keypadPowered: false,
    keypadSolved: false,
    keypadDigits: [],
    keypadShake: 0,
    keypadWrong: false,
    dialSafeOpen: false,
    dialConfirmed: [],
    dialValue: 0,
    ventOpen: false,
    drawerOpen: false,
    fuseInserted: false,
    clockWound: false,
    keyholeGlow: false,
    doorOpen: false,
    timer: 0,
    hintsUsed: 0,
    hintLevels: {},
    message: null,
    hoverHotspotId: null,
    cycleIndex: 0,
    dust: null,
    flyItems: [],
    lockBursts: [],
    paused: false,
    journalOpen: false,
    helpOpen: false,
    zoomClicks: [],
    uiRects: [],
    objectiveOverride: null,
    lastSave: 0,
  };
}

function flash(msg, dur=2600) {
  state.message = { text: msg, t: 0, dur };
}

function hotspotCenter(id) {
  const h = HOTSPOTS.find(x=>x.id===id);
  return h ? { x: h.x + h.w/2, y: h.y + h.h/2 } : { x: W/2, y: H/2 };
}

function examine(id) {
  audio.ensureAudio();
  state.foundClues.add(id);
  const h = HOTSPOTS.find(x=>x.id===id);
  if (id === 'rug') {
    if (!state.items.includes('brassKey')) {
      addItem(state, 'brassKey', hotspotCenter('rug'));
      audio.keyJingle();
      flash('You lift the rug corner and find a brass key.');
    } else flash('The rug corner is empty now.');
  } else if (id === 'clock') {
    flash('The clock stopped at 07:15. Its hands never moved again.');
  } else if (id === 'poster') {
    flash('Two numbers on the blueprint are circled in red: 0 and 7.');
  } else if (id === 'books') {
    flash('Coloured spines read 12, 34, 56. Blueprint arrows: left, right, left.');
  } else if (id === 'plant') {
    flash('A spare hint coin in the pot. Hints are always available.');
  } else if (id === 'window') {
    flash('Moonlight over the rooftops. The street is empty.');
  } else if (id === 'workbench') {
    flash('Brass gears on the bench fit the great clock.');
  } else if (id === 'keypad') {
    if (state.keypadPowered) { state.phase='zoom'; state.zoomType='keypad'; openKeypad(state); }
    else flash('The keypad is dark. It needs power.');
  } else if (id === 'dialSafe') {
    if (state.keypadSolved && !state.dialSafeOpen) { state.phase='zoom'; state.zoomType='dial'; }
    else if (state.dialSafeOpen) flash('The safe stands open.');
    else flash('A dial safe. The keypad must open its cover first.');
  } else if (id === 'drawer') {
    if (state.drawerOpen) { state.phase='zoom'; state.zoomType='drawer'; }
    else flash('Locked. It wants a key.');
  } else if (id === 'vent') {
    if (state.ventOpen) { state.phase='zoom'; state.zoomType='vent'; }
    else flash('Screwed shut. Needs a screwdriver.');
  } else if (id === 'fuseBox') {
    flash(state.fuseInserted ? 'The fuse box hums with power.' : 'Empty slot. A fuse would fit.');
  }
}

function useItem(itemId, hotspotId) {
  audio.ensureAudio();
  if (itemId === 'brassKey' && hotspotId === 'drawer') {
    state.drawerOpen = true;
    state.lockCount = Math.min(LOCK_COUNT, state.lockCount + 1);
    state.lockBursts.push({ x: 210, y: 605, t: 0, color: '#1aff6a' });
    addItem(state, 'screwdriver', hotspotCenter('drawer'));
    addItem(state, 'note', hotspotCenter('drawer'));
    audio.keyJingle();
    flash('The drawer opens: a screwdriver and a note.');
    state.phase = 'zoom'; state.zoomType = 'drawer';
    return true;
  }
  if (itemId === 'screwdriver' && hotspotId === 'vent') {
    state.ventOpen = true;
    addItem(state, 'fuse', hotspotCenter('vent'));
    audio.clunk();
    flash('The vent opens. A fuse tumbles out.');
    state.phase = 'zoom'; state.zoomType = 'vent';
    return true;
  }
  if (itemId === 'fuse' && hotspotId === 'fuseBox') {
    state.fuseInserted = true;
    state.keypadPowered = true;
    removeItem(state, 'fuse');
    audio.beep();
    flash('The fuse clicks in. The keypad lights up.');
    return true;
  }
  if (itemId === 'magnifier' && hotspotId === 'poster') {
    flash('Through the magnifier: circled digits 0 and 7.');
    return true;
  }
  if (itemId === 'gearCrank' && hotspotId === 'clock') {
    if (!state.clockWound) {
      state.clockWound = true;
      state.keyholeGlow = true;
      audio.chime();
      flash('The clock winds and chimes. A keyhole on the door glows.');
    } else flash('The clock is already wound.');
    return true;
  }
  if (itemId === 'vaultKey' && (hotspotId === 'keypad' || hotspotId === 'dialSafe' || hotspotId === 'door' || hotspotId === 'clock')) {
    // final unlock
    state.doorOpen = true;
    audio.doorGroan();
    setTimeout(()=>{ state.phase = 'win'; state.doorOpen = true; }, 900);
    flash('The vault key turns. The door opens!');
    return true;
  }
  audio.buzz();
  flash('That does not seem to work here.');
  return false;
}

function hotspotAt(x,y) {
  return hitHotspot(x,y);
}

// --- input ---
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  if (state.phase === 'play') {
    const h = hitHotspot(x,y);
    state.hoverHotspotId = h ? h.id : null;
  }
});

canvas.addEventListener('click', e => {
  audio.ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);

  // UI buttons
  for (const b of state.uiRects) {
    if (x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h) { b.action(); return; }
  }

  if (state.phase === 'title') {
    // title buttons handled in uiRects
    return;
  }
  if (state.phase === 'win') {
    // play again button in uiRects
    return;
  }
  if (state.phase === 'zoom') {
    for (const z of state.zoomClicks) {
      if (x>=z.x && x<=z.x+z.w && y>=z.y && y<=z.y+z.h) { z.action(); return; }
    }
    // click outside closes
    state.phase = 'play'; state.zoomType = null;
    return;
  }
  if (state.paused || state.journalOpen || state.helpOpen) {
    state.paused = false; state.journalOpen = false; state.helpOpen = false;
    return;
  }
  // inventory click
  if (y >= H-96) {
    if (state.itemRects) {
      for (const ir of state.itemRects) {
        if (x>=ir.x && x<=ir.x+ir.w && y>=ir.y && y<=ir.y+ir.h) {
          state.selectedItemId = (state.selectedItemId === ir.id) ? null : ir.id;
          return;
        }
      }
    }
    state.selectedItemId = null;
    return;
  }
  const h = hitHotspot(x,y);
  if (!h) return;
  if (state.selectedItemId) {
    useItem(state.selectedItemId, h.id);
    state.selectedItemId = null;
  } else {
    examine(h.id);
  }
});

window.addEventListener('keydown', e => {
  audio.ensureAudio();
  if (e.key === 'Escape') {
    if (state.phase === 'zoom') { state.phase='play'; state.zoomType=null; }
    else { state.journalOpen=false; state.helpOpen=false; state.paused=false; }
    return;
  }
  if (state.phase !== 'play') return;
  if (e.key === 'h' || e.key === 'H') {
    const key = currentHintKey(state);
    const lvl = state.hintLevels[key] || 0;
    if (lvl < 3) {
      flash('Hint: ' + HINTS[key][lvl]);
      state.hintLevels[key] = lvl + 1;
      state.hintsUsed++;
    } else {
      flash('Hint: ' + HINTS[key][2]);
    }
    return;
  }
  if (e.key === 'j' || e.key === 'J') { state.journalOpen = !state.journalOpen; return; }
  if (e.key === 'm' || e.key === 'M') { audio.setMuted(!audio.isMuted()); return; }
  if (e.key === 'p' || e.key === 'P') { state.paused = !state.paused; return; }
  if (e.key === 'r' || e.key === 'R') { resetToTitle(); return; }
  if (e.key === 'Tab') {
    e.preventDefault();
    const dir = e.shiftKey ? -1 : 1;
    state.cycleIndex = (state.cycleIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
    state.hoverHotspotId = HOTSPOTS[state.cycleIndex].id;
    return;
  }
  if (e.key === 'Enter') {
    if (state.hoverHotspotId) {
      if (state.selectedItemId) { useItem(state.selectedItemId, state.hoverHotspotId); state.selectedItemId=null; }
      else examine(state.hoverHotspotId);
    }
    return;
  }
});

function resetToTitle() {
  state = createState();
  if (shotName && SHOT_NAMES.includes(shotName)) applyShot(state, shotName);
}

function saveProgress() {
  try { localStorage.setItem('cv_save', JSON.stringify({ items: state.items, found: [...state.foundClues], lockCount: state.lockCount, timer: state.timer, hintsUsed: state.hintsUsed })); } catch(e){}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem('cv_save');
    if (!raw) return false;
    const d = JSON.parse(raw);
    state.items = d.items || [];
    state.foundClues = new Set(d.found || []);
    state.lockCount = d.lockCount || 0;
    state.timer = d.timer || 0;
    state.hintsUsed = d.hintsUsed || 0;
    return true;
  } catch(e){ return false; }
}

// --- rendering helpers ---
function drawTitle() {
  // overlay
  ctx.fillStyle = 'rgba(8,6,12,0.42)';
  ctx.fillRect(0,0,W,H);
  // panel
  const pw=760, ph=520;
  const px=(W-pw)/2, py=(H-ph)/2;
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'rgba(30,22,18,0.92)');
  g.addColorStop(1,'rgba(14,10,8,0.96)');
  ctx.fillStyle=g;
  roundRect(ctx,px,py,pw,ph,20); ctx.fill();
  ctx.strokeStyle='rgba(212,160,23,0.6)'; ctx.lineWidth=3;
  roundRect(ctx,px,py,pw,ph,20); ctx.stroke();

  ctx.textAlign='center';
  ctx.fillStyle='#f2e6c9';
  ctx.font='bold 46px serif';
  ctx.fillText("The Clockmaker's Vault", px+pw/2, py+70);
  ctx.font='italic 16px serif';
  ctx.fillStyle='#c9b89a';
  ctx.fillText('A single room. Three locks. Twelve clues. Seven tools.', px+pw/2, py+100);

  // pills
  const pills = ['3 locks','12 clues','7 tools'];
  let pxp = px+pw/2 - 150;
  for (const p of pills) {
    ctx.fillStyle='rgba(212,160,23,0.25)';
    roundRect(ctx,pxp,py+120,95,30,15); ctx.fill();
    ctx.strokeStyle='rgba(212,160,23,0.7)'; ctx.lineWidth=1.5;
    roundRect(ctx,pxp,py+120,95,30,15); ctx.stroke();
    ctx.fillStyle='#ffd36a'; ctx.font='bold 14px system-ui';
    ctx.fillText(p, pxp+47.5, py+140);
    pxp += 105;
  }

  // story
  ctx.fillStyle='#e8d9b8'; ctx.font='15px system-ui'; ctx.textAlign='left';
  const lines = [
    'You are trapped in the master clockmaker\'s vault-room at midnight.',
    'The great clock has stopped. Three locks guard the door.',
    'Every code is written somewhere in this room — in plain sight.',
    'Find the tools, read the clues, and escape before dawn.',
  ];
  let ly = py+175;
  for (const ln of lines) { ctx.fillText(ln, px+40, ly); ly += 24; }

  // rules
  ctx.fillStyle='#c9b89a'; ctx.font='13px system-ui';
  const rules = [
    'Rules: click to examine. Select a tool in the inventory, then click a target.',
    'Wrong pairings only give a gentle hint. No lockouts. Hints always available (H).',
  ];
  ly += 6;
  for (const r of rules) { ctx.fillText(r, px+40, ly); ly += 20; }

  // fairness
  ctx.fillStyle='#ffd36a'; ctx.font='italic 13px system-ui';
  ctx.fillText('Fairness: Every code is written somewhere in this room — no guessing, no lockouts, hints always available.', px+40, ly+6);

  // buttons
  state.uiRects = [];
  const by = py+ph-90;
  drawUIButton(px+60, by, 170, 48, 'Play', '#5a3a1a', () => { audio.ensureAudio(); audio.startAmbient(); state.phase='play'; state.timer=0; });
  drawUIButton(px+295, by, 170, 48, 'How to play', '#3a3a4a', () => { state.helpOpen=true; });
  drawUIButton(px+530, by, 170, 48, 'Continue', '#3a5a3a', () => { if (loadProgress()) state.phase='play'; else flash('No saved game yet.'); });
  // help overlay
  if (state.helpOpen) {
    ctx.fillStyle='rgba(0,0,0,0.7)';
    ctx.fillRect(0,0,W,H);
    // reuse panel
    ctx.fillStyle='rgba(20,16,12,0.95)';
    roundRect(ctx,px+40,py+40,pw-80,ph-80,12); ctx.fill();
    ctx.fillStyle='#f2e6c9'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('How to play', px+pw/2, py+80);
    ctx.font='14px system-ui'; ctx.textAlign='left';
    const help = [
      '• Click glowing hotspots to examine them. Examined clues are checked in the journal (J).',
      '• Pick up tools into the inventory bar at the bottom.',
      '• Select a tool, then click a target to use it. Wrong pairings are harmless.',
      '• Tab cycles hotspots, Enter examines/uses, H gives a 3-tier hint, J opens journal,',
      '  M mutes, P pauses, Esc closes zooms, R returns to title.',
      '• Zooms: keypad close-up for code entry; dial close-up for the safe combination.',
      '• Three locks guard the door: brass lock, keypad, dial safe. Open all three,',
      '  wind the clock, then use the vault key on the door to escape.',
    ];
    let hy = py+110;
    for (const line of help) { ctx.fillText(line, px+60, hy); hy += 26; }
    drawUIButton(px+pw/2-70, py+ph-110, 140, 40, 'Close', '#3a3a3a', () => { state.helpOpen=false; });
  }
}

function drawHUD() {
  state.uiRects = state.uiRects || [];
  // objective banner
  const obj = state.objectiveOverride || objectiveFor(state);
  ctx.fillStyle='rgba(20,16,12,0.85)';
  roundRect(ctx, 20, 16, W-40, 46, 10); ctx.fill();
  ctx.strokeStyle='rgba(212,160,23,0.5)'; ctx.lineWidth=1.5;
  roundRect(ctx, 20, 16, W-40, 46, 10); ctx.stroke();
  ctx.fillStyle='#ffd36a'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('OBJECTIVE', 36, 34);
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 18px system-ui';
  ctx.fillText(obj, 130, 44);

  // lock progress (huge)
  ctx.fillStyle='rgba(20,16,12,0.85)';
  roundRect(ctx, W-230, 70, 200, 70, 12); ctx.fill();
  ctx.strokeStyle='rgba(120,255,120,0.4)'; ctx.lineWidth=1.5;
  roundRect(ctx, W-230, 70, 200, 70, 12); ctx.stroke();
  ctx.fillStyle='#c9b89a'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('LOCKS', W-214, 92);
  ctx.fillStyle='#7fff9a'; ctx.font='bold 34px system-ui';
  ctx.fillText(`${state.lockCount}/${LOCK_COUNT}`, W-214, 128);

  // timer
  ctx.fillStyle='rgba(20,16,12,0.85)';
  roundRect(ctx, 20, 70, 150, 50, 12); ctx.fill();
  ctx.fillStyle='#c9b89a'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('TIME', 36, 90);
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 22px monospace';
  ctx.fillText(formatTime(state.timer), 36, 112);

  // clues count
  ctx.fillStyle='rgba(20,16,12,0.85)';
  roundRect(ctx, 180, 70, 150, 50, 12); ctx.fill();
  ctx.fillStyle='#c9b89a'; ctx.font='bold 12px system-ui';
  ctx.fillText('CLUES', 196, 90);
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 22px monospace';
  ctx.fillText(`${state.foundClues.size}/${CLUE_COUNT}`, 196, 112);

  // buttons top right area
  let bx = W-470;
  const by = 18;
  drawSmallButton(bx, by, 70, 30, 'Hint (H)', () => {
    const key = currentHintKey(state);
    const lvl = state.hintLevels[key] || 0;
    if (lvl < 3) { flash('Hint: ' + HINTS[key][lvl]); state.hintLevels[key]=lvl+1; state.hintsUsed++; }
    else flash('Hint: ' + HINTS[key][2]);
  });
  bx += 78;
  drawSmallButton(bx, by, 80, 30, 'Journal (J)', () => { state.journalOpen = !state.journalOpen; });
  bx += 88;
  drawSmallButton(bx, by, 70, 30, 'Pause (P)', () => { state.paused = !state.paused; });
  bx += 78;
  drawSmallButton(bx, by, 60, 30, audio.isMuted()?'Unmute':'Mute', () => { audio.setMuted(!audio.isMuted()); });
  bx += 68;
  drawSmallButton(bx, by, 70, 30, 'Restart', () => { resetToTitle(); });

  // journal panel
  if (state.journalOpen) {
    const jx = 20, jy = 130, jw = 340, jh = 420;
    ctx.fillStyle='rgba(20,16,12,0.92)';
    roundRect(ctx,jx,jy,jw,jh,12); ctx.fill();
    ctx.strokeStyle='rgba(212,160,23,0.5)'; ctx.lineWidth=1.5;
    roundRect(ctx,jx,jy,jw,jh,12); ctx.stroke();
    ctx.fillStyle='#ffd36a'; ctx.font='bold 16px system-ui'; ctx.textAlign='left';
    ctx.fillText('Clue Journal', jx+16, jy+26);
    ctx.fillStyle='#c9b89a'; ctx.font='12px system-ui';
    ctx.fillText(`${state.foundClues.size}/${CLUE_COUNT} clues found`, jx+16, jy+46);
    let yy = jy+70;
    for (const c of CLUES) {
      const found = state.foundClues.has(c.id);
      ctx.fillStyle = found ? '#7fff9a' : '#5a5a5a';
      ctx.font='14px system-ui';
      ctx.fillText(found ? '✓ ' + c.label : '· ' + c.label, jx+16, yy);
      yy += 22;
    }
    // derivation hints
    if (state.foundClues.has('clock') && state.foundClues.has('poster')) {
      ctx.fillStyle='#ffd36a'; ctx.font='italic 12px system-ui';
      ctx.font='11px system-ui';
      ctx.fillText('Derivation: poster digits (0,7)', jx+16, yy+12);
      ctx.fillText('+ clock minutes (15) = 0715', jx+16, yy+30);
    }
    if (state.foundClues.has('books') && state.foundClues.has('poster')) {
      ctx.fillStyle='#ffd36a'; ctx.font='italic 12px system-ui';
      ctx.fillText('Dial: 12 (left), 34 (right), 56 (left)', jx+16, yy+48);
    }
  }

  // message
  if (state.message) {
    const m = state.message;
    m.t += 16;
    const alpha = m.t < 400 ? m.t/400 : (m.t > m.dur-400 ? (m.dur-m.t)/400 : 1);
    if (m.t > m.dur) state.message = null;
    else {
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle='rgba(20,16,12,0.9)';
      const tw = ctx.measureText(m.text).width + 40;
      roundRect(ctx, W/2 - tw/2, H-110, tw, 34, 8); ctx.fill();
      ctx.strokeStyle='rgba(212,160,23,0.6)'; ctx.lineWidth=1.5;
      roundRect(ctx, W/2 - tw/2, H-110, tw, 34, 8); ctx.stroke();
      ctx.fillStyle='#f2e6c9'; ctx.font='14px system-ui'; ctx.textAlign='center';
      ctx.fillText(m.text, W/2, H-88);
      ctx.globalAlpha = 1;
    }
  }

  // fly items
  for (const f of state.flyItems) {
    f.t += 0.03;
    const invX = 14 + state.items.indexOf(f.id)*(52+10) + 26;
    const invY = H - 96 + 24 + 26;
    const x = f.from.x + (invX - f.from.x)*f.t;
    const y = f.from.y + (invY - f.from.y)*f.t;
    const scale = 1 - f.t*0.4;
    drawIcon(ctx, f.id, x, y, 22*scale);
    if (f.t >= 1) f.done = true;
  }
  state.flyItems = state.flyItems.filter(f=>!f.done);

  // lock bursts
  for (const b of state.lockBursts) {
    b.t += 0.04;
    const r = b.t*60;
    ctx.globalAlpha = Math.max(0, 1-b.t);
    ctx.strokeStyle = b.color; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(b.x,b.y,r,0,Math.PI*2); ctx.stroke();
    // particles
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      ctx.fillStyle=b.color;
      ctx.beginPath(); ctx.arc(b.x+Math.cos(a)*r, b.y+Math.sin(a)*r, 3,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
    if (b.t >= 1) b.done=true;
  }
  state.lockBursts = state.lockBursts.filter(b=>!b.done);

  // inventory
  drawInventory(ctx, state, W, H);
}

function drawSmallButton(x,y,w,h,label,action){
  // store rect
  state.uiRects.push({x,y,w,h,action});
  ctx.fillStyle='rgba(60,50,40,0.8)';
  roundRect(ctx,x,y,w,h,6); ctx.fill();
  ctx.strokeStyle='rgba(212,160,23,0.5)'; ctx.lineWidth=1.2;
  roundRect(ctx,x,y,w,h,6); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='11px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+4);
}

function drawUIButton(x,y,w,h,label,color,action){
  state.uiRects.push({x,y,w,h,action});
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5;
  roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+6);
}

function drawZoom() {
  if (state.zoomType === 'keypad') drawKeypadZoom(ctx, state, performance.now());
  else if (state.zoomType === 'dial') drawDialZoom(ctx, state, performance.now());
  else if (state.zoomType === 'drawer') drawDrawerZoom(ctx, state);
  else if (state.zoomType === 'vent') drawVentZoom(ctx, state);
}

function drawDrawerZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-420)/2, py=(H-320)/2;
  ctx.fillStyle='#3a2a1e'; roundRect(ctx,px,py,420,320,16); ctx.fill();
  ctx.strokeStyle='#8a6a3a'; ctx.lineWidth=3; roundRect(ctx,px,py,420,320,16); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Workbench Drawer', px+210, py+36);
  // items
  ctx.fillStyle='#c97a2b'; 
  // screwdriver
  drawIcon(ctx,'screwdriver', px+120, py+130, 40);
  ctx.fillStyle='#e8d9b8'; ctx.font='14px system-ui'; ctx.textAlign='center';
  ctx.fillText('Screwdriver', px+120, py+180);
  // note
  drawIcon(ctx,'note', px+300, py+130, 40);
  ctx.fillText('Note', px+300, py+180);
  ctx.font='12px system-ui'; ctx.fillStyle='#c9b89a';
  ctx.fillText('The clock stopped at the vault\'s birthday.', px+210, py+230);
  state.zoomClicks = [];
  state.zoomClicks.push({ x:px+80,y:py+90,w:80,h:80, action:()=>{ if(!state.items.includes('screwdriver')) addItem(state,'screwdriver',hotspotCenter('drawer')); flash('Picked up screwdriver.'); }});
  state.zoomClicks.push({ x:px+260,y:py+90,w:80,h:80, action:()=>{ if(!state.items.includes('note')) addItem(state,'note',hotspotCenter('drawer')); flash('Picked up a note.'); }});
  drawButton(ctx, px+140, py+260, 140, 40, 'CLOSE', '#3a3a3a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+140,y:py+260,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawVentZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-360)/2, py=(H-260)/2;
  ctx.fillStyle='#2a2a2a'; roundRect(ctx,px,py,360,260,16); ctx.fill();
  ctx.strokeStyle='#5a5a5a'; ctx.lineWidth=3; roundRect(ctx,px,py,360,260,16); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Vent Grille', px+180, py+36);
  drawIcon(ctx,'fuse', px+180, py+130, 50);
  ctx.fillStyle='#e8d9b8'; ctx.font='14px system-ui';
  ctx.fillText('A fuse sits inside.', px+180, py+190);
  state.zoomClicks = [];
  state.zoomClicks.push({ x:px+130,y:py+80,w:100,h:100, action:()=>{ if(!state.items.includes('fuse')) addItem(state,'fuse',hotspotCenter('vent')); flash('Picked up a fuse.'); }});
  drawButton(ctx, px+110, py+210, 140, 40, 'CLOSE', '#3a3a3a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+110,y:py+210,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawButton(ctx,x,y,w,h,label,color,action){
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+6);
}

function formatTime(t) {
  const m = Math.floor(t/60);
  const s = Math.floor(t%60);
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function drawWin() {
  ctx.fillStyle='rgba(8,6,12,0.6)';
  ctx.fillRect(0,0,W,H);
  const pw=620, ph=460;
  const px=(W-pw)/2, py=(H-ph)/2;
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'rgba(30,40,20,0.95)');
  g.addColorStop(1,'rgba(10,16,8,0.98)');
  ctx.fillStyle=g; roundRect(ctx,px,py,pw,ph,20); ctx.fill();
  ctx.strokeStyle='rgba(120,255,120,0.6)'; ctx.lineWidth=3; roundRect(ctx,px,py,pw,ph,20); ctx.stroke();
  ctx.textAlign='center';
  ctx.fillStyle='#7fff9a'; ctx.font='bold 44px serif';
  ctx.fillText('You Escaped!', px+pw/2, py+70);
  ctx.fillStyle='#e8d9b8'; ctx.font='16px system-ui';
  ctx.fillText('The clockmaker\'s vault opens to the moonlit street.', px+pw/2, py+100);
  const score = Math.max(0, 1000 - state.timer*2 - state.hintsUsed*50 + state.lockCount*100);
  const stars = state.hintsUsed<=1 && state.timer<300 ? 3 : state.hintsUsed<=3 ? 2 : 1;
  ctx.fillStyle='#ffd36a'; ctx.font='bold 20px system-ui';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3-stars), px+pw/2, py+140);
  ctx.fillStyle='#f2e6c9'; ctx.font='16px system-ui';
  ctx.fillText(`Time: ${formatTime(state.timer)}`, px+pw/2, py+180);
  ctx.fillText(`Hints used: ${state.hintsUsed}`, px+pw/2, py+206);
  ctx.fillText(`Locks opened: ${state.lockCount}/${LOCK_COUNT}`, px+pw/2, py+232);
  ctx.fillText(`Clues found: ${state.foundClues.size}/${CLUE_COUNT}`, px+pw/2, py+258);
  ctx.fillStyle='#7fff9a'; ctx.font='bold 24px system-ui';
  ctx.fillText(`Score: ${score}`, px+pw/2, py+296);
  state.uiRects = [];
  drawUIButton(px+pw/2-80, py+ph-90, 160, 48, 'Play again', '#5a3a1a', () => { resetToTitle(); });
  saveProgress();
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

// --- main loop ---
function update(dt) {
  if (state.phase === 'play' && !state.paused && !state.journalOpen && !state.helpOpen) {
    state.timer += dt/1000;
  }
}

function render() {
  ctx.clearRect(0,0,W,H);
  drawRoom(ctx, state, performance.now());
  if (state.phase === 'title') {
    drawTitle();
  } else {
    drawHUD();
    if (state.paused) {
      ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#f2e6c9'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
      ctx.fillText('Paused', W/2, H/2);
    }
    if (state.phase === 'zoom') drawZoom();
    if (state.phase === 'win') drawWin();
  }
}

function loop(now) {
  const dt = now - lastTime;
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// init shot
if (shotName && SHOT_NAMES.includes(shotName)) {
  applyShot(state, shotName);
}

// expose
window.renderShot = (name) => { if (SHOT_NAMES.includes(name)) applyShot(state, name); };

requestAnimationFrame(loop);