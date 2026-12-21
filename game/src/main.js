import { LOCK_COUNT, CLUE_COUNT, TOOL_COUNT, MECHANISM_COUNT, ITEMS, CLUES, HINTS, objectiveFor, currentHintKey, assertCounts, KEYPAD_CODE, SONAR_SEQUENCE, VALVE_SEQUENCE_COLORS, DIAL_SEQUENCE } from './data.js';
import { HOTSPOTS, hitHotspot } from './hotspots.js';
import { drawRoom } from './room.js';
import { drawInventory, addItem, removeItem, hasItem, itemDef, drawIcon } from './inventory.js';
import { drawKeypadZoom, openKeypad } from './keypad.js';
import { drawDialZoom } from './dial.js';
import * as audio from './audio.js';
import { applyShot, SHOT_NAMES } from './shots.js';

assertCounts();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width = 1280;
const H = canvas.height = 720;

let state = createState();
let lastTime = performance.now();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

function createState() {
  return {
    phase: 'title',
    zoomType: null,
    selectedItemId: null,
    items: [],
    foundClues: new Set(),
    lockCount: 0,
    chartDrawerOpen: false,
    ventOpen: false,
    fuseInserted: false,
    keypadPowered: false,
    keypadSolved: false,
    keypadDigits: [],
    keypadShake: 0,
    keypadWrong: false,
    sonarPowered: false,
    sonarSolved: false,
    sonarProgress: 0,
    sonarShake: 0,
    sonarWrong: false,
    valveCoverOpen: false,
    valveHandleFitted: false,
    pressureEqualised: false,
    valveProgress: 0,
    valveWrong: false,
    valveShake: 0,
    dialSafeOpen: false,
    dialConfirmed: [],
    dialValue: 0,
    winchWound: false,
    hatchGlow: false,
    doorOpen: false,
    timer: 0,
    hintsUsed: 0,
    hintLevels: {},
    message: null,
    hoverHotspotId: null,
    cycleIndex: 0,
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
  if (id === 'floorMat') {
    if (!state.items.includes('brassKey')) {
      addItem(state, 'brassKey', hotspotCenter('floorMat'));
      audio.keyJingle();
      flash('You lift the floor mat and find a brass key.');
    } else flash('The floor mat is empty now.');
  } else if (id === 'porthole') {
    if (!state.items.includes('sonarStylus')) {
      addItem(state, 'sonarStylus', hotspotCenter('porthole'));
      audio.keyJingle();
      flash('A sonar stylus was hooked by the porthole.');
    } else flash('The porthole shows the wreck on the seabed.');
  } else if (id === 'depthGauge') {
    flash('Depth gauge reads 420 metres.');
  } else if (id === 'sonarChart') {
    if (!state.sonarPowered) flash('The sonar chart is dark. It needs power.');
    else if (!state.items.includes('sonarStylus')) flash('You need the sonar stylus.');
    else { state.phase='zoom'; state.zoomType='sonar'; }
  } else if (id === 'signalFlags') {
    flash('Signal flags read: red, teal, amber.');
  } else if (id === 'chartDrawer') {
    if (state.chartDrawerOpen) { state.phase='zoom'; state.zoomType='drawer'; }
    else flash('Locked. It wants a key.');
  } else if (id === 'ventGrille') {
    if (state.ventOpen) { state.phase='zoom'; state.zoomType='vent'; }
    else flash('Bolted shut. Needs a wrench.');
  } else if (id === 'fuseBox') {
    flash(state.fuseInserted ? 'The fuse box hums with power.' : 'Empty slot. A fuse cell would fit.');
  } else if (id === 'keypad') {
    if (state.keypadPowered) { state.phase='zoom'; state.zoomType='keypad'; openKeypad(state); }
    else flash('The keypad is dark. It needs power.');
  } else if (id === 'valvePanel') {
    if (!state.keypadSolved) flash('The valve cover is locked. Open the keypad first.');
    else if (!state.valveHandleFitted) flash('Fit the valve handle first.');
    else { state.phase='zoom'; state.zoomType='valve'; }
  } else if (id === 'dialSafe') {
    if (state.keypadSolved && !state.dialSafeOpen) { state.phase='zoom'; state.zoomType='dial'; }
    else if (state.dialSafeOpen) flash('The safe stands open.');
    else flash('A dial safe. The keypad must open its cover first.');
  } else if (id === 'specimenJars') {
    flash('Coloured jars read 12, 34, 56.');
  } else if (id === 'specimenCabinet') {
    if (!state.items.includes('valveHandle')) {
      addItem(state, 'valveHandle', hotspotCenter('specimenCabinet'));
      audio.keyJingle();
      flash('The cabinet hides a valve handle.');
    } else flash('The cabinet is empty now.');
  } else if (id === 'oxygenGauge') {
    flash('Oxygen is falling. Work quickly.');
  } else if (id === 'bunk') {
    flash('A damp dive note under the pillow.');
  } else if (id === 'diveHelmet') {
    flash('The helmet once held a sonar stylus.');
  } else if (id === 'pipeManifold') {
    flash(state.pressureEqualised ? 'Pressure equalised. Pipes hiss softly.' : 'Three coloured pipes feed the valves.');
  } else if (id === 'winch') {
    if (!state.items.includes('winchCrank')) flash('The winch needs a crank.');
    else if (!state.winchWound) {
      state.winchWound = true;
      state.hatchGlow = true;
      audio.chime();
      flash('The winch winds tight. The hatch keyhole glows.');
    } else flash('The winch is already wound.');
  }
}

function useItem(itemId, hotspotId) {
  audio.ensureAudio();
  if (itemId === 'brassKey' && hotspotId === 'chartDrawer') {
    state.chartDrawerOpen = true;
    state.lockCount = Math.min(LOCK_COUNT, state.lockCount + 1);
    state.lockBursts.push({ x: hotspotCenter('chartDrawer').x, y: hotspotCenter('chartDrawer').y, t: 0, color: '#1aff6a' });
    addItem(state, 'wrench', hotspotCenter('chartDrawer'));
    addItem(state, 'diveNote', hotspotCenter('chartDrawer'));
    addItem(state, 'loupe', hotspotCenter('chartDrawer'));
    audio.keyJingle();
    flash('The drawer opens: wrench, dive note, loupe.');
    state.phase = 'zoom'; state.zoomType = 'drawer';
    return true;
  }
  if (itemId === 'wrench' && hotspotId === 'ventGrille') {
    state.ventOpen = true;
    addItem(state, 'fuseCell', hotspotCenter('ventGrille'));
    audio.clunk();
    flash('The vent opens. A fuse cell tumbles out.');
    state.phase = 'zoom'; state.zoomType = 'vent';
    return true;
  }
  if (itemId === 'fuseCell' && hotspotId === 'fuseBox') {
    state.fuseInserted = true;
    state.keypadPowered = true;
    state.sonarPowered = true;
    removeItem(state, 'fuseCell');
    audio.beep();
    flash('The fuse cell clicks in. Systems power up.');
    return true;
  }
  if (itemId === 'loupe' && hotspotId === 'sonarChart') {
    flash('Through the loupe: circled digits 0 and 7.');
    return true;
  }
  if (itemId === 'sonarStylus' && hotspotId === 'sonarChart') {
    if (!state.sonarPowered) { flash('The sonar chart is dark.'); return false; }
    state.phase = 'zoom'; state.zoomType = 'sonar';
    return true;
  }
  if (itemId === 'valveHandle' && hotspotId === 'valvePanel') {
    if (!state.keypadSolved) { flash('The valve cover is locked.'); return false; }
    state.valveHandleFitted = true;
    removeItem(state, 'valveHandle');
    audio.clunk();
    flash('The valve handle is fitted.');
    state.phase = 'zoom'; state.zoomType = 'valve';
    return true;
  }
  if (itemId === 'winchCrank' && hotspotId === 'winch') {
    if (!state.winchWound) {
      state.winchWound = true;
      state.hatchGlow = true;
      audio.chime();
      flash('The winch winds tight. The hatch keyhole glows.');
    } else flash('The winch is already wound.');
    return true;
  }
  if (itemId === 'hatchKey' && (hotspotId === 'keypad' || hotspotId === 'dialSafe' || hotspotId === 'door' || hotspotId === 'winch')) {
    state.doorOpen = true;
    audio.doorGroan();
    setTimeout(()=>{ state.phase = 'win'; state.doorOpen = true; }, 900);
    flash('The hatch key turns. The hatch opens!');
    return true;
  }
  audio.buzz();
  flash('That does not seem to work here.');
  return false;
}

function hotspotAt(x,y) { return hitHotspot(x,y); }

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

  for (const b of state.uiRects) {
    if (x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h) { b.action(); return; }
  }

  if (state.phase === 'title') return;
  if (state.phase === 'win') return;
  if (state.phase === 'zoom') {
    for (const z of state.zoomClicks) {
      const hit = z.contains ? z.contains(x,y) : (x>=z.x && x<=z.x+z.w && y>=z.y && y<=z.y+z.h);
      if (hit) { z.action(); return; }
    }
    state.phase = 'play'; state.zoomType = null;
    return;
  }
  if (state.paused || state.journalOpen || state.helpOpen) {
    state.paused = false; state.journalOpen = false; state.helpOpen = false;
    return;
  }
  if (y >= H-104) {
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
  try { localStorage.setItem('bh_save', JSON.stringify({ items: state.items, found: [...state.foundClues], lockCount: state.lockCount, timer: state.timer, hintsUsed: state.hintsUsed })); } catch(e){}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem('bh_save');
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

function drawTitle() {
  ctx.fillStyle = 'rgba(6,10,18,0.45)';
  ctx.fillRect(0,0,W,H);
  const pw=780, ph=560;
  const px=(W-pw)/2, py=(H-ph)/2;
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'rgba(12,24,34,0.94)');
  g.addColorStop(1,'rgba(6,12,20,0.98)');
  ctx.fillStyle=g;
  roundRect(ctx,px,py,pw,ph,20); ctx.fill();
  ctx.strokeStyle='rgba(80,180,220,0.6)'; ctx.lineWidth=3;
  roundRect(ctx,px,py,pw,ph,20); ctx.stroke();

  ctx.textAlign='center';
  ctx.fillStyle='#e8f6fa';
  ctx.font='bold 44px serif';
  ctx.fillText('The Bathysphere Hatch', px+pw/2, py+70);
  ctx.font='italic 16px serif';
  ctx.fillStyle='#9fd6e8';
  ctx.fillText('A single cabin. Three locks. Eighteen clues. Nine tools. Six mechanisms.', px+pw/2, py+102);

  const pills = ['3 locks','18 clues','9 tools','6 mechanisms'];
  let pxp = px+pw/2 - 210;
  for (const p of pills) {
    ctx.fillStyle='rgba(80,180,220,0.22)';
    roundRect(ctx,pxp,py+124,100,30,15); ctx.fill();
    ctx.strokeStyle='rgba(80,180,220,0.7)'; ctx.lineWidth=1.5;
    roundRect(ctx,pxp,py+124,100,30,15); ctx.stroke();
    ctx.fillStyle='#9fd6e8'; ctx.font='bold 13px system-ui';
    ctx.fillText(p, pxp+50, py+144);
    pxp += 112;
  }

  ctx.fillStyle='#dceef4'; ctx.font='15px system-ui'; ctx.textAlign='left';
  const lines = [
    'You are trapped in a bathysphere on the ocean floor.',
    'Three locks guard the hatch. Oxygen is falling.',
    'Every code is written somewhere in this cabin — in plain sight.',
    'Find the tools, read the clues, and escape before dawn.',
  ];
  let ly = py+180;
  for (const ln of lines) { ctx.fillText(ln, px+40, ly); ly += 24; }

  ctx.fillStyle='#9fd6e8'; ctx.font='13px system-ui';
  const rules = [
    'Rules: click to examine. Select a tool in the inventory, then click a target.',
    'Wrong pairings only give a gentle hint. No lockouts. Hints always available (H).',
  ];
  ly += 6;
  for (const r of rules) { ctx.fillText(r, px+40, ly); ly += 20; }

  ctx.fillStyle='#7fd1e8'; ctx.font='italic 13px system-ui';
  ctx.fillText('Fairness: Every code is written somewhere in this cabin — no guessing, no lockouts, hints always available.', px+40, ly+6);

  state.uiRects = [];
  const by = py+ph-90;
  drawUIButton(px+80, by, 180, 48, 'Play', '#1a4a5a', () => { audio.ensureAudio(); audio.startAmbient(); state.phase='play'; state.timer=0; });
  drawUIButton(px+300, by, 180, 48, 'How to play', '#2a3a4a', () => { state.helpOpen=true; });
  drawUIButton(px+520, by, 180, 48, 'Continue', '#2a5a3a', () => { if (loadProgress()) state.phase='play'; else flash('No saved game yet.'); });

  if (state.helpOpen) {
    ctx.fillStyle='rgba(0,0,0,0.7)';
    ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(8,16,24,0.96)';
    roundRect(ctx,px+40,py+40,pw-80,ph-80,12); ctx.fill();
    ctx.fillStyle='#e8f6fa'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('How to play', px+pw/2, py+80);
    ctx.font='14px system-ui'; ctx.textAlign='left';
    const help = [
      '• Click glowing hotspots to examine them. Examined clues are checked in the journal (J).',
      '• Pick up tools into the inventory bar at the bottom.',
      '• Select a tool, then click a target to use it. Wrong pairings are harmless.',
      '• Tab cycles hotspots, Enter examines/uses, H gives a 3-tier hint, J opens journal,',
      '  M mutes, P pauses, Esc closes zooms, R returns to title.',
      '• Zooms: keypad, sonar ping sequence, dial safe, drawer, vent.',
      '• Three locks guard the hatch: chart drawer, keypad, dial safe. Open all three,',
      '  wind the winch, then use the hatch key on the hatch to escape.',
    ];
    let hy = py+110;
    for (const line of help) { ctx.fillText(line, px+60, hy); hy += 26; }
    drawUIButton(px+pw/2-70, py+ph-110, 140, 40, 'Close', '#3a3a3a', () => { state.helpOpen=false; });
  }
}

function drawHUD() {
  state.uiRects = state.uiRects || [];
  const obj = state.objectiveOverride || objectiveFor(state);
  ctx.fillStyle='rgba(8,14,22,0.88)';
  roundRect(ctx, 20, 16, W-40, 46, 10); ctx.fill();
  ctx.strokeStyle='rgba(80,180,220,0.5)'; ctx.lineWidth=1.5;
  roundRect(ctx, 20, 16, W-40, 46, 10); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('OBJECTIVE', 36, 34);
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 18px system-ui';
  ctx.fillText(obj, 130, 44);

  // locks huge
  ctx.fillStyle='rgba(8,14,22,0.88)';
  roundRect(ctx, W-230, 70, 200, 70, 12); ctx.fill();
  ctx.strokeStyle='rgba(80,220,160,0.4)'; ctx.lineWidth=1.5;
  roundRect(ctx, W-230, 70, 200, 70, 12); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('LOCKS', W-214, 92);
  ctx.fillStyle='#7fff9a'; ctx.font='bold 34px system-ui';
  ctx.fillText(`${state.lockCount}/${LOCK_COUNT}`, W-214, 128);

  // timer
  ctx.fillStyle='rgba(8,14,22,0.88)';
  roundRect(ctx, 20, 70, 150, 50, 12); ctx.fill();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('TIME', 36, 90);
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 22px monospace';
  ctx.fillText(formatTime(state.timer), 36, 112);

  // clues
  ctx.fillStyle='rgba(8,14,22,0.88)';
  roundRect(ctx, 180, 70, 150, 50, 12); ctx.fill();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui';
  ctx.fillText('CLUES', 196, 90);
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 22px monospace';
  ctx.fillText(`${state.foundClues.size}/${CLUE_COUNT}`, 196, 112);

  // buttons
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

  // journal
  if (state.journalOpen) {
    const jx = 20, jy = 130, jw = 360, jh = 560;
    ctx.fillStyle='rgba(8,14,22,0.94)';
    roundRect(ctx,jx,jy,jw,jh,12); ctx.fill();
    ctx.strokeStyle='rgba(80,180,220,0.5)'; ctx.lineWidth=1.5;
    roundRect(ctx,jx,jy,jw,jh,12); ctx.stroke();
    ctx.fillStyle='#9fd6e8'; ctx.font='bold 16px system-ui'; ctx.textAlign='left';
    ctx.fillText('Clue Journal', jx+16, jy+26);
    ctx.fillStyle='#cfeaf2'; ctx.font='12px system-ui';
    ctx.fillText(`${state.foundClues.size}/${CLUE_COUNT} clues found`, jx+16, jy+46);
    let yy = jy+70;
    for (const c of CLUES) {
      const found = state.foundClues.has(c.id);
      ctx.fillStyle = found ? '#7fff9a' : '#5a6a7a';
      ctx.font='13px system-ui';
      ctx.fillText(found ? '✓ ' + c.label : '· ' + c.label, jx+16, yy);
      yy += 20;
    }
    // derivations
    ctx.fillStyle='#7fd1e8'; ctx.font='italic 11px system-ui';
    let dy = yy + 8;
    if (state.foundClues.has('depthGauge') && state.foundClues.has('sonarChart')) {
      ctx.fillText('Keypad code: depth tens 42 + sonar 07 = 4207', jx+16, dy); dy += 16;
    }
    if (state.foundClues.has('signalFlags') && state.foundClues.has('specimenJars')) {
      ctx.fillText('Valves: red, teal, amber (signal flags)', jx+16, dy); dy += 16;
      ctx.fillText('Dial: 12 (left), 34 (right), 56 (left)', jx+16, dy); dy += 16;
    }
  }

  if (state.message) {
    const m = state.message;
    m.t += 16;
    const alpha = m.t < 400 ? m.t/400 : (m.t > m.dur-400 ? (m.dur-m.t)/400 : 1);
    if (m.t > m.dur) state.message = null;
    else {
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle='rgba(8,14,22,0.9)';
      const tw = ctx.measureText(m.text).width + 40;
      roundRect(ctx, W/2 - tw/2, H-110, tw, 34, 8); ctx.fill();
      ctx.strokeStyle='rgba(80,180,220,0.6)'; ctx.lineWidth=1.5;
      roundRect(ctx, W/2 - tw/2, H-110, tw, 34, 8); ctx.stroke();
      ctx.fillStyle='#e8f6fa'; ctx.font='14px system-ui'; ctx.textAlign='center';
      ctx.fillText(m.text, W/2, H-88);
      ctx.globalAlpha = 1;
    }
  }

  for (const f of state.flyItems) {
    f.t += 0.03;
    const invX = 14 + state.items.indexOf(f.id)*(56+10) + 28;
    const invY = H - 104 + 24 + 28;
    const x = f.from.x + (invX - f.from.x)*f.t;
    const y = f.from.y + (invY - f.from.y)*f.t;
    const scale = 1 - f.t*0.4;
    drawIcon(ctx, f.id, x, y, 22*scale);
    if (f.t >= 1) f.done = true;
  }
  state.flyItems = state.flyItems.filter(f=>!f.done);

  for (const b of state.lockBursts) {
    b.t += 0.04;
    const r = b.t*60;
    ctx.globalAlpha = Math.max(0, 1-b.t);
    ctx.strokeStyle = b.color; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(b.x,b.y,r,0,Math.PI*2); ctx.stroke();
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      ctx.fillStyle=b.color;
      ctx.beginPath(); ctx.arc(b.x+Math.cos(a)*r, b.y+Math.sin(a)*r, 3,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
    if (b.t >= 1) b.done=true;
  }
  state.lockBursts = state.lockBursts.filter(b=>!b.done);

  drawInventory(ctx, state, W, H);
}

function drawSmallButton(x,y,w,h,label,action){
  state.uiRects.push({x,y,w,h,action});
  ctx.fillStyle='rgba(12,24,34,0.8)';
  roundRect(ctx,x,y,w,h,6); ctx.fill();
  ctx.strokeStyle='rgba(80,180,220,0.5)'; ctx.lineWidth=1.2;
  roundRect(ctx,x,y,w,h,6); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='11px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+4);
}

function drawUIButton(x,y,w,h,label,color,action){
  state.uiRects.push({x,y,w,h,action});
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5;
  roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+6);
}

function drawZoom() {
  if (state.zoomType === 'keypad') drawKeypadZoom(ctx, state, performance.now());
  else if (state.zoomType === 'dial') drawDialZoom(ctx, state, performance.now());
  else if (state.zoomType === 'drawer') drawDrawerZoom(ctx, state);
  else if (state.zoomType === 'vent') drawVentZoom(ctx, state);
  else if (state.zoomType === 'sonar') drawSonarZoom(ctx, state);
  else if (state.zoomType === 'valve') drawValveZoom(ctx, state);
}

function drawDrawerZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-420)/2, py=(H-320)/2;
  ctx.fillStyle='#1a2a34'; roundRect(ctx,px,py,420,320,16); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=3; roundRect(ctx,px,py,420,320,16); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Chart Drawer', px+210, py+36);
  drawIcon(ctx,'wrench', px+110, py+120, 40);
  drawIcon(ctx,'diveNote', px+210, py+120, 40);
  drawIcon(ctx,'loupe', px+310, py+120, 40);
  ctx.fillStyle='#cfeaf2'; ctx.font='14px system-ui'; ctx.textAlign='center';
  ctx.fillText('Wrench', px+110, py+170);
  ctx.fillText('Dive note', px+210, py+170);
  ctx.fillText('Loupe', px+310, py+170);
  ctx.font='12px system-ui'; ctx.fillStyle='#9fd6e8';
  ctx.fillText('The chart stopped at the bathysphere birthday.', px+210, py+220);
  state.zoomClicks = [];
  state.zoomClicks.push({ x:px+70,y:py+80,w:80,h:80, action:()=>{ if(!state.items.includes('wrench')) addItem(state,'wrench',hotspotCenter('chartDrawer')); flash('Picked up wrench.'); }});
  state.zoomClicks.push({ x:px+170,y:py+80,w:80,h:80, action:()=>{ if(!state.items.includes('diveNote')) addItem(state,'diveNote',hotspotCenter('chartDrawer')); flash('Picked up dive note.'); }});
  state.zoomClicks.push({ x:px+270,y:py+80,w:80,h:80, action:()=>{ if(!state.items.includes('loupe')) addItem(state,'loupe',hotspotCenter('chartDrawer')); flash('Picked up loupe.'); }});
  drawButton(ctx, px+140, py+260, 140, 40, 'CLOSE', '#2a3a4a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+140,y:py+260,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawVentZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-360)/2, py=(H-260)/2;
  ctx.fillStyle='#1a1a22'; roundRect(ctx,px,py,360,260,16); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=3; roundRect(ctx,px,py,360,260,16); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Vent Grille', px+180, py+36);
  drawIcon(ctx,'fuseCell', px+180, py+130, 50);
  ctx.fillStyle='#cfeaf2'; ctx.font='14px system-ui';
  ctx.fillText('A fuse cell sits inside.', px+180, py+190);
  state.zoomClicks = [];
  state.zoomClicks.push({ x:px+130,y:py+80,w:100,h:100, action:()=>{ if(!state.items.includes('fuseCell')) addItem(state,'fuseCell',hotspotCenter('ventGrille')); flash('Picked up a fuse cell.'); }});
  drawButton(ctx, px+110, py+210, 140, 40, 'CLOSE', '#2a3a4a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+110,y:py+210,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawSonarZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-520)/2, py=(H-420)/2;
  ctx.fillStyle='#0a1a22'; roundRect(ctx,px,py,520,420,16); ctx.fill();
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=3; roundRect(ctx,px,py,520,420,16); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Sonar Chart', px+260, py+36);
  // chart rings
  const cx=px+260, cy=py+200;
  const rings=[{r:120,label:'1'},{r:80,label:'2'},{r:40,label:'3'}];
  state.zoomClicks = [];
  for (let i=0;i<rings.length;i++) {
    const rg=rings[i];
    ctx.strokeStyle = s.sonarProgress>i ? 'rgba(80,220,160,0.9)' : 'rgba(60,160,200,0.7)';
    ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx,cy,rg.r,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#e8f6fa'; ctx.font='bold 18px system-ui'; ctx.textAlign='center';
    ctx.fillText(rg.label, cx, cy-rg.r+6);
    // click ring (annulus)
    state.zoomClicks.push({ contains:(px,py)=>{ const d=Math.hypot(px-cx,py-cy); return d>=rg.r-14 && d<=rg.r+14; }, action:()=>{
      if (s.sonarProgress === i) {
        s.sonarProgress++;
        audio.beep();
        flash(`Ping ${i+1} recorded.`);
        if (s.sonarProgress === 3) {
          s.sonarSolved = true;
          s.lockCount = Math.min(LOCK_COUNT, s.lockCount+1);
          s.lockBursts.push({ x: hotspotCenter('sonarChart').x, y: hotspotCenter('sonarChart').y, t:0, color:'#1aff6a'});
          audio.chime();
          flash('Sonar reveals circled digits 0 and 7.');
        }
      } else {
        s.sonarProgress = 0;
        s.sonarWrong = true;
        s.sonarShake = 10;
        audio.buzz();
        flash('Wrong ping order. Try again.');
      }
    }});
  }
  // shake
  if (s.sonarShake>0) s.sonarShake=Math.max(0,s.sonarShake-1);
  ctx.fillStyle='#9fd6e8'; ctx.font='12px system-ui'; ctx.textAlign='center';
  ctx.fillText('Click the rings in the marked order.', cx, py+360);
  drawButton(ctx, px+190, py+370, 140, 40, 'CLOSE', '#2a3a4a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+190,y:py+370,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawValveZoom(ctx,s) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(0,0,W,H);
  const px=(W-520)/2, py=(H-400)/2;
  ctx.fillStyle='#1a2228'; roundRect(ctx,px,py,520,400,16); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=3; roundRect(ctx,px,py,520,400,16); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('Valve Panel', px+260, py+36);
  const colors=['#e05a3a','#3aa0c9','#d4a017'];
  const names=['Red','Teal','Amber'];
  state.zoomClicks = [];
  for (let i=0;i<3;i++) {
    const vx = px+120+i*140;
    const vy = py+120;
    ctx.fillStyle = colors[i];
    ctx.beginPath(); ctx.arc(vx, vy, 46, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(vx, vy, 46, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle='#0a0a0a';
    ctx.fillRect(vx-6, vy-34, 12, 68);
    ctx.fillStyle='#e8f6fa'; ctx.font='bold 14px system-ui'; ctx.textAlign='center';
    ctx.fillText(names[i], vx, vy+70);
    state.zoomClicks.push({ x:vx-46, y:vy-46, w:92, h:92, action:()=>{
      if (s.valveProgress === i) {
        s.valveProgress++;
        audio.beep();
        flash(`${names[i]} valve turned.`);
        if (s.valveProgress === 3) {
          s.pressureEqualised = true;
          s.dialSafeOpen = true;
          s.lockCount = Math.min(LOCK_COUNT, s.lockCount+1);
          s.lockBursts.push({ x: hotspotCenter('valvePanel').x, y: hotspotCenter('valvePanel').y, t:0, color:'#1aff6a'});
          audio.chime();
          flash('Pressure equalised. Dial safe unlocked.');
        }
      } else {
        s.valveProgress = 0;
        s.valveWrong = true;
        s.valveShake = 10;
        audio.buzz();
        flash('Wrong valve order. Try again.');
      }
    }});
  }
  if (s.valveShake>0) s.valveShake=Math.max(0,s.valveShake-1);
  // pressure gauge
  const gx=px+260, gy=py+300;
  ctx.fillStyle='#1a2228';
  ctx.beginPath(); ctx.arc(gx,gy,40,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = s.pressureEqualised ? '#7fff9a' : '#e05a3a';
  ctx.lineWidth=4;
  ctx.beginPath(); ctx.arc(gx,gy,40,0,Math.PI*2); ctx.stroke();
  const ang = s.pressureEqualised ? Math.PI*0.8 : -Math.PI*0.3;
  ctx.save(); ctx.translate(gx,gy); ctx.rotate(ang);
  ctx.fillStyle='#e8f6fa'; ctx.fillRect(-3,-32,6,32);
  ctx.restore();
  ctx.fillStyle='#e8f6fa'; ctx.font='11px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.pressureEqualised ? 'EQUALISED' : 'PRESSURE', gx, gy+58);
  drawButton(ctx, px+190, py+345, 140, 40, 'CLOSE', '#2a3a4a', ()=>{ state.phase='play'; state.zoomType=null; });
  state.zoomClicks.push({ x:px+190,y:py+345,w:140,h:40, action:()=>{ state.phase='play'; state.zoomType=null; }});
}

function drawButton(ctx,x,y,w,h,label,color,action){
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+6);
}

function formatTime(t) {
  const m = Math.floor(t/60);
  const s = Math.floor(t%60);
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function drawWin() {
  ctx.fillStyle='rgba(6,10,18,0.65)';
  ctx.fillRect(0,0,W,H);
  const pw=640, ph=480;
  const px=(W-pw)/2, py=(H-ph)/2;
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'rgba(12,30,40,0.96)');
  g.addColorStop(1,'rgba(6,16,24,0.98)');
  ctx.fillStyle=g; roundRect(ctx,px,py,pw,ph,20); ctx.fill();
  ctx.strokeStyle='rgba(80,220,160,0.6)'; ctx.lineWidth=3; roundRect(ctx,px,py,pw,ph,20); ctx.stroke();
  ctx.textAlign='center';
  ctx.fillStyle='#7fff9a'; ctx.font='bold 44px serif';
  ctx.fillText('You Escaped!', px+pw/2, py+70);
  ctx.fillStyle='#cfeaf2'; ctx.font='16px system-ui';
  ctx.fillText('The hatch opens to the open ocean.', px+pw/2, py+100);
  const score = Math.max(0, 1000 - state.timer*2 - state.hintsUsed*50 + state.lockCount*100);
  const stars = state.hintsUsed<=1 && state.timer<300 ? 3 : state.hintsUsed<=3 ? 2 : 1;
  ctx.fillStyle='#7fd1e8'; ctx.font='bold 20px system-ui';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3-stars), px+pw/2, py+140);
  ctx.fillStyle='#e8f6fa'; ctx.font='16px system-ui';
  ctx.fillText(`Time: ${formatTime(state.timer)}`, px+pw/2, py+180);
  ctx.fillText(`Hints used: ${state.hintsUsed}`, px+pw/2, py+206);
  ctx.fillText(`Locks opened: ${state.lockCount}/${LOCK_COUNT}`, px+pw/2, py+232);
  ctx.fillText(`Clues found: ${state.foundClues.size}/${CLUE_COUNT}`, px+pw/2, py+258);
  ctx.fillStyle='#7fff9a'; ctx.font='bold 24px system-ui';
  ctx.fillText(`Score: ${score}`, px+pw/2, py+296);
  state.uiRects = [];
  drawUIButton(px+pw/2-80, py+ph-90, 160, 48, 'Play again', '#1a4a5a', () => { resetToTitle(); });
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
      ctx.fillStyle='#e8f6fa'; ctx.font='bold 36px system-ui'; ctx.textAlign='center';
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

if (shotName && SHOT_NAMES.includes(shotName)) {
  applyShot(state, shotName);
}

window.renderShot = (name) => { if (SHOT_NAMES.includes(name)) applyShot(state, name); };

requestAnimationFrame(loop);