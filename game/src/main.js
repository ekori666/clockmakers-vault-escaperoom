import { LOCK_COUNT, CLUE_COUNT, TOOL_COUNT, MECHANISM_COUNT, ITEMS, CLUES, HINTS, objectiveFor, currentHintKey, assertCounts, RUNE_CODE, MIRROR_SOLUTION, BELL_SEQUENCE, SCALE_TOTAL, DIAL_SEQUENCE } from './data.js';
import { HOTSPOTS, hitHotspot } from './hotspots.js';
import { drawRoom } from './room.js';
import { drawInventory, addItem, removeItem, hasItem, itemDef, drawIcon } from './inventory.js';
import { drawKeypadZoom, openKeypad, pressKey, clearKeypad, KEYPAD_CODE } from './keypad.js';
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
    relicChestOpen: false,
    emberGrateOpen: false,
    brazierLit: false,
    mirrorCrankFitted: false,
    mirrorAngles: [0, 0, 0],
    mirrorSolved: false,
    runesRevealed: false,
    keypadPowered: false,
    keypadSolved: false,
    keypadDigits: [],
    keypadShake: 0,
    keypadWrong: false,
    chimeCoverOpen: false,
    bellProgress: 0,
    bellSolved: false,
    portcullisLifted: false,
    gemPouchFound: false,
    scaleGems: 0,
    scalesSolved: false,
    gearHousingOpen: false,
    dialCoverOpen: false,
    dialSafeOpen: false,
    dialConfirmed: [],
    dialValue: 0,
    gateChainsWound: false,
    hatchGlow: false,
    doorOpen: false,
    timer: 0,
    timerFrozen: false,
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

function flash(msg, dur = 2600) {
  state.message = { text: msg, t: 0, dur };
}

function hotspotCenter(id) {
  const h = HOTSPOTS.find(x => x.id === id);
  return h ? { x: h.x + h.w / 2, y: h.y + h.h / 2 } : { x: W / 2, y: H / 2 };
}

function mark(id) { state.foundClues.add(id); }

function examine(id) {
  audio.ensureAudio();
  mark(id);
  if (id === 'sleepingDragon') flash('The dragon sleeps on a mountain of gold.');
  else if (id === 'stainedGlass') flash('Stained glass shows mirror angles: 45, 90, 0.');
  else if (id === 'tapestry') {
    if (!state.items.includes('mirrorCrank')) {
      addItem(state, 'mirrorCrank', hotspotCenter('tapestry'));
      audio.keyJingle();
      flash('The tapestry hides a mirror crank.');
    } else flash('The tapestry shows circled runes 4 and 7.');
  } else if (id === 'hoardTally') flash('Hoard tally reads 31.');
  else if (id === 'hoardRug') {
    if (!state.items.includes('jeweledKey')) {
      addItem(state, 'jeweledKey', hotspotCenter('hoardRug'));
      audio.keyJingle();
      flash('You lift the hoard rug and find a jeweled key.');
    } else flash('The hoard rug is empty now.');
  } else if (id === 'relicChest') {
    if (state.relicChestOpen) { state.phase = 'zoom'; state.zoomType = 'chest'; }
    else flash('Locked. It wants a jeweled key.');
  } else if (id === 'floorGrate') {
    if (state.emberGrateOpen) flash('The grate stands open.');
    else flash('Cracked and bolted. Needs a crowbar.');
  } else if (id === 'brazierSocket') {
    if (state.brazierLit) flash('The brazier blazes.');
    else flash('Empty socket. An ember crystal would fit.');
  } else if (id === 'runeKeypad') {
    if (state.keypadPowered) { state.phase = 'zoom'; state.zoomType = 'keypad'; openKeypad(state); }
    else flash('The keypad is dark. It needs the brazier.');
  } else if (id === 'mirrorArray') {
    if (!state.brazierLit) flash('The mirrors are dark. Light the brazier first.');
    else if (!state.items.includes('mirrorCrank')) flash('The mirrors will not turn. Find the crank.');
    else if (!state.mirrorCrankFitted) flash('Fit the mirror crank first.');
    else { state.phase = 'zoom'; state.zoomType = 'mirror'; }
  } else if (id === 'sunSeal') {
    if (state.runesRevealed) flash('Circled runes: 4 and 7.');
    else flash('The sun seal is blank. Align the mirror beam.');
  } else if (id === 'bellRack') {
    if (!state.chimeCoverOpen) flash('The chime cover is locked. Open the keypad first.');
    else if (!state.items.includes('bellMallet')) flash('You need the bell mallet.');
    else { state.phase = 'zoom'; state.zoomType = 'bell'; }
  } else if (id === 'warBanners') flash('Banner order: ruby, emerald, sapphire, amber.');
  else if (id === 'balanceScales') {
    if (!state.items.includes('gemPouch')) flash('The scales need gem weights.');
    else { state.phase = 'zoom'; state.zoomType = 'scales'; }
  } else if (id === 'ledger') flash('Ledger total: 12 gems.');
  else if (id === 'dialVault') {
    if (state.dialCoverOpen && !state.dialSafeOpen) { state.phase = 'zoom'; state.zoomType = 'dial'; }
    else if (state.dialSafeOpen) flash('The vault stands open.');
    else flash('A dial vault. Ring the bells first.');
  } else if (id === 'potionShelf') {
    if (!state.items.includes('potionFlask')) {
      addItem(state, 'potionFlask', hotspotCenter('potionShelf'));
      audio.keyJingle();
      flash('A potion flask on the shelf. It reads 12, 34, 56.');
    } else flash('Potion flasks read 12, 34, 56.');
  } else if (id === 'portcullis') {
    flash(state.portcullisLifted ? 'The portcullis chains hang loose.' : 'Heavy chains block the gate.');
  } else if (id === 'gearHousing') {
    if (state.gearHousingOpen) {
      if (!state.items.includes('gateCrank')) {
        addItem(state, 'gateCrank', hotspotCenter('gearHousing'));
        audio.keyJingle();
        flash('The gear housing yields a gate crank.');
      } else flash('The gear housing is open.');
    } else flash('Locked tight. Balance the scales first.');
  } else if (id === 'emberGate') flash('Four locks guard the ember gate.');
  else if (id === 'treasurePiles') flash('Gold and jewels glitter on the hoard.');
  else if (id === 'knightStatue') {
    if (!state.items.includes('gemPouch')) {
      addItem(state, 'gemPouch', hotspotCenter('knightStatue'));
      audio.keyJingle();
      flash('The knight statue hides a gem pouch.');
    } else flash('The knight statue is empty now.');
  } else if (id === 'bonePile') flash('Bones of a thief who failed.');
  else if (id === 'crystalCluster') flash('Crystals pulse with ember light.');
}

function useItem(itemId, hotspotId) {
  audio.ensureAudio();
  if (itemId === 'jeweledKey' && hotspotId === 'relicChest') {
    state.relicChestOpen = true;
    state.lockCount = Math.min(LOCK_COUNT, state.lockCount + 1);
    state.lockBursts.push({ x: hotspotCenter('relicChest').x, y: hotspotCenter('relicChest').y, t: 0, color: '#1aff6a' });
    addItem(state, 'crowbar', hotspotCenter('relicChest'));
    addItem(state, 'loreScroll', hotspotCenter('relicChest'));
    addItem(state, 'magnifier', hotspotCenter('relicChest'));
    addItem(state, 'bellMallet', hotspotCenter('relicChest'));
    audio.keyJingle();
    flash('The chest opens: crowbar, lore scroll, magnifier, bell mallet.');
    state.phase = 'zoom'; state.zoomType = 'chest';
    return true;
  }
  if (itemId === 'crowbar' && hotspotId === 'floorGrate') {
    state.emberGrateOpen = true;
    addItem(state, 'emberCrystal', hotspotCenter('floorGrate'));
    audio.clunk();
    flash('The grate opens. An ember crystal tumbles out.');
    state.phase = 'zoom'; state.zoomType = 'vent';
    return true;
  }
  if (itemId === 'emberCrystal' && hotspotId === 'brazierSocket') {
    state.brazierLit = true;
    state.keypadPowered = true;
    removeItem(state, 'emberCrystal');
    audio.beep();
    flash('The crystal clicks in. Braziers ignite.');
    return true;
  }
  if (itemId === 'magnifier' && hotspotId === 'tapestry') {
    state.runesRevealed = true;
    mark('sunSeal');
    audio.keyJingle();
    flash('Through the magnifier: circled runes 4 and 7.');
    return true;
  }
  if (itemId === 'mirrorCrank' && hotspotId === 'mirrorArray') {
    if (!state.brazierLit) { flash('The mirrors are dark.'); return false; }
    state.mirrorCrankFitted = true;
    removeItem(state, 'mirrorCrank');
    audio.clunk();
    flash('The mirror crank is fitted.');
    state.phase = 'zoom'; state.zoomType = 'mirror';
    return true;
  }
  if (itemId === 'bellMallet' && hotspotId === 'bellRack') {
    if (!state.chimeCoverOpen) { flash('The chime cover is locked.'); return false; }
    state.phase = 'zoom'; state.zoomType = 'bell';
    return true;
  }
  if (itemId === 'gemPouch' && hotspotId === 'balanceScales') {
    state.phase = 'zoom'; state.zoomType = 'scales';
    return true;
  }
  if (itemId === 'gateCrank' && hotspotId === 'emberGate') {
    if (!state.gateChainsWound) {
      state.gateChainsWound = true;
      state.hatchGlow = true;
      audio.chime();
      flash('The gate chains wind tight. The ember gate glows.');
    } else flash('The chains are already wound.');
    return true;
  }
  if (itemId === 'emberKey' && hotspotId === 'emberGate') {
    state.doorOpen = true;
    state.lockCount = Math.min(LOCK_COUNT, state.lockCount + 1);
    state.lockBursts.push({ x: hotspotCenter('emberGate').x, y: hotspotCenter('emberGate').y, t: 0, color: '#ff5a3a' });
    audio.doorGroan();
    setTimeout(() => { state.phase = 'win'; state.doorOpen = true; }, 900);
    flash('The ember key turns. The gate opens!');
    return true;
  }
  audio.buzz();
  flash('That does not seem to work here.');
  return false;
}

function hotspotAt(x, y) { return hitHotspot(x, y); }

canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  if (state.phase === 'play') {
    const h = hitHotspot(x, y);
    state.hoverHotspotId = h ? h.id : null;
  }
});

canvas.addEventListener('click', e => {
  audio.ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);

  for (const b of state.uiRects) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  }

  if (state.phase === 'title') return;
  if (state.phase === 'win') return;
  if (state.phase === 'zoom') {
    for (const z of state.zoomClicks) {
      const hit = z.contains ? z.contains(x, y) : (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
      if (hit) { z.action(); return; }
    }
    state.phase = 'play'; state.zoomType = null;
    return;
  }
  if (state.paused || state.journalOpen || state.helpOpen) {
    state.paused = false; state.journalOpen = false; state.helpOpen = false;
    return;
  }
  if (y >= H - 100) {
    if (state.itemRects) {
      for (const ir of state.itemRects) {
        if (x >= ir.x && x <= ir.x + ir.w && y >= ir.y && y <= ir.y + ir.h) {
          state.selectedItemId = (state.selectedItemId === ir.id) ? null : ir.id;
          return;
        }
      }
    }
    state.selectedItemId = null;
    return;
  }
  const h = hitHotspot(x, y);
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
    if (state.phase === 'zoom') { state.phase = 'play'; state.zoomType = null; }
    else { state.journalOpen = false; state.helpOpen = false; state.paused = false; }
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
      if (state.selectedItemId) { useItem(state.selectedItemId, state.hoverHotspotId); state.selectedItemId = null; }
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
  try { localStorage.setItem('edv_save', JSON.stringify({ items: state.items, found: [...state.foundClues], lockCount: state.lockCount, timer: state.timer, hintsUsed: state.hintsUsed })); } catch (e) { }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem('edv_save');
    if (!raw) return false;
    const d = JSON.parse(raw);
    state.items = d.items || [];
    state.foundClues = new Set(d.found || []);
    state.lockCount = d.lockCount || 0;
    state.timer = d.timer || 0;
    state.hintsUsed = d.hintsUsed || 0;
    return true;
  } catch (e) { return false; }
}

function drawTitle() {
  ctx.fillStyle = 'rgba(10,6,16,0.2)';
  ctx.fillRect(0, 0, W, H);
  const pw = 800, ph = 580;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  const g = ctx.createLinearGradient(px, py, px, py + ph);
  g.addColorStop(0, 'rgba(60,28,70,0.92)');
  g.addColorStop(1, 'rgba(24,12,36,0.96)');
  ctx.fillStyle = g;
  roundRect(ctx, px, py, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,138,61,0.6)';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 20); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe8d0';
  ctx.font = 'bold 46px EmberDisplay, Georgia, serif';
  ctx.fillText('The Ember Dragon Vault', px + pw / 2, py + 74);
  ctx.font = 'italic 20px EmberDisplay, Georgia, serif';
  ctx.fillStyle = '#ff8a3d';
  ctx.fillText('A single vault. Four locks. Twenty-four clues. Twelve tools. Eight mechanisms.', px + pw / 2, py + 106);

  const pills = ['4 locks', '24 clues', '12 tools', '8 mechanisms'];
  let pxp = px + pw / 2 - 264;
  for (const p of pills) {
    ctx.fillStyle = 'rgba(255,138,61,0.22)';
    roundRect(ctx, pxp, py + 128, 124, 30, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(255,138,61,0.7)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, pxp, py + 128, 124, 30, 15); ctx.stroke();
    ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 18px EmberSans, system-ui, sans-serif';
    ctx.fillText(p, pxp + 62, py + 148);
    pxp += 132;
  }

  ctx.fillStyle = '#f0dcd0'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  const lines = [
    'You are trapped in a dragon-guarded treasure vault.',
    'Four locks guard the ember gate. The dragon sleeps on the hoard.',
    'Every code is written somewhere in this vault — in plain sight.',
    'Steal the Heart Ruby and escape before the dragon wakes.',
  ];
  let ly = py + 184;
  for (const ln of lines) { ctx.fillText(ln, px + 40, ly); ly += 24; }

  ctx.fillStyle = '#ff8a3d'; ctx.font = '18px EmberSans, system-ui, sans-serif';
  const rules = [
    'Rules: click to examine. Select a tool in the inventory, then click a target.',
    'Wrong pairings only give a gentle hint. No lockouts. Hints always available (H).',
  ];
  ly += 6;
  for (const r of rules) { ctx.fillText(r, px + 40, ly); ly += 20; }

  ctx.fillStyle = '#7fd1e8'; ctx.font = 'italic 18px EmberSans, system-ui, sans-serif';
  ctx.fillStyle = '#7fd1e8'; ctx.font = 'italic 18px EmberSans, system-ui, sans-serif';
  ctx.fillText('Fairness: Every code is written somewhere in this vault -', px + 40, ly + 6);
  ctx.fillText('no guessing, no lockouts, hints always available.', px + 40, ly + 28);
  state.uiRects = [];
  const by = py + ph - 96;
  drawUIButton(px + 90, by, 190, 48, 'Play', '#5a2a1a', () => { audio.ensureAudio(); audio.startAmbient(); state.phase = 'play'; state.timer = 0; });
  drawUIButton(px + 305, by, 190, 48, 'How to play', '#3a2a3a', () => { state.helpOpen = true; });
  drawUIButton(px + 520, by, 190, 48, 'Continue', '#2a5a3a', () => { if (loadProgress()) state.phase = 'play'; else flash('No saved game yet.'); });

  if (state.helpOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(12,6,20,0.97)';
    roundRect(ctx, px + 40, py + 40, pw - 80, ph - 80, 12); ctx.fill();
    ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('How to play', px + pw / 2, py + 80);
    ctx.font = '19px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
    const help = [
      '• Click glowing hotspots to examine them. Examined clues are checked in the journal (J).',
      '• Pick up tools into the inventory bar at the bottom.',
      '• Select a tool, then click a target to use it. Wrong pairings are harmless.',
      '• Tab cycles hotspots, Enter examines/uses, H gives a 3-tier hint, J opens journal,',
      '  M mutes, P pauses, Esc closes zooms, R returns to title.',
      '• Zooms: rune keypad, mirror beam, bell chime, balance scales, dial vault, relic chest, vent.',
      '• Four locks guard the gate: relic chest, rune keypad, dial vault, ember gate. Open all four,',
      '  wind the gate chains, then use the ember key on the gate to escape with the Heart Ruby.',
    ];
    let hy = py + 110;
    for (const line of help) { ctx.fillText(line, px + 60, hy); hy += 26; }
    drawUIButton(px + pw / 2 - 70, py + ph - 110, 140, 40, 'Close', '#3a3a3a', () => { state.helpOpen = false; });
  }
}

function drawHUD() {
  state.uiRects = state.uiRects || [];
  const obj = state.objectiveOverride || objectiveFor(state);
  ctx.fillStyle = 'rgba(10,6,16,0.96)';
  ctx.fillRect(0, 0, W, 64);
  ctx.strokeStyle = 'rgba(255,138,61,0.4)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(W, 64); ctx.stroke();

  ctx.fillStyle = '#ff8a3d'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('OBJECTIVE', 20, 22);
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif';
  ctx.fillText(obj, 20, 46);

  function chip(cx, label, value, color) {
    ctx.fillStyle = 'rgba(20,10,30,0.9)';
    roundRect(ctx, cx, 14, 118, 44, 8); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5;
    roundRect(ctx, cx, 14, 118, 44, 8); ctx.stroke();
    ctx.fillStyle = '#ff8a3d'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(label, cx + 10, 28);
    ctx.fillStyle = '#ffe8d0'; ctx.font = "bold 26px EmberSans, system-ui, sans-serif";
    ctx.fillText(value, cx + 10, 46);
  }
  chip(400, 'TIME', formatTime(state.timer), 'rgba(255,138,61,0.6)');
  chip(526, 'CLUES', `${state.foundClues.size}/${CLUE_COUNT}`, 'rgba(255,138,61,0.6)');
  chip(652, 'LOCKS', `${state.lockCount}/${LOCK_COUNT}`, 'rgba(120,255,160,0.6)');

  let bx = 790;
  const by = 16;
  drawSmallButton(bx, by, 64, 30, 'Hint', () => {
    const key = currentHintKey(state);
    const lvl = state.hintLevels[key] || 0;
    if (lvl < 3) { flash('Hint: ' + HINTS[key][lvl]); state.hintLevels[key] = lvl + 1; state.hintsUsed++; }
    else flash('Hint: ' + HINTS[key][2]);
  });
  bx += 74;
  drawSmallButton(bx, by, 76, 30, 'Journal', () => { state.journalOpen = !state.journalOpen; });
  bx += 86;
  drawSmallButton(bx, by, 64, 30, 'Pause', () => { state.paused = !state.paused; });
  bx += 74;
  drawSmallButton(bx, by, 60, 30, audio.isMuted() ? 'Unmute' : 'Mute', () => { audio.setMuted(!audio.isMuted()); });
  bx += 70;
  drawSmallButton(bx, by, 74, 30, 'Restart', () => { resetToTitle(); });

  if (state.journalOpen) {
    const jx = 20, jy = 70, jw = 520, jh = 560;
    ctx.fillStyle = 'rgba(10,6,16,0.98)';
    roundRect(ctx, jx, jy, jw, jh, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,138,61,0.6)'; ctx.lineWidth = 1.5;
    roundRect(ctx, jx, jy, jw, jh, 12); ctx.stroke();
    ctx.fillStyle = '#ff8a3d'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Clue Journal', jx + 16, jy + 26);
    ctx.fillStyle = '#f0dcd0'; ctx.font = '15px EmberSans, system-ui, sans-serif';
    ctx.fillText(`${state.foundClues.size}/${CLUE_COUNT} clues found`, jx + 16, jy + 46);
    let yy = jy + 70;
    for (const c of CLUES) {
      const found = state.foundClues.has(c.id);
      ctx.fillStyle = found ? '#7fff9a' : '#6a5a6a';
      ctx.font = '15px EmberSans, system-ui, sans-serif';
      ctx.fillText(found ? '✓ ' + c.label : '· ' + c.label, jx + 16, yy);
      yy += 18;
    }
    ctx.fillStyle = '#7fd1e8'; ctx.font = 'italic 20px EmberSans, system-ui, sans-serif';
    let dy = yy + 8;
    if (state.foundClues.has('hoardTally') && state.runesRevealed) {
      ctx.fillText('Rune code: tally 31 + runes 47 = 3147', jx + 16, dy); dy += 16;
    }
    if (state.foundClues.has('warBanners')) {
      ctx.fillText('Bells: ruby, emerald, sapphire, amber', jx + 16, dy); dy += 16;
    }
    if (state.foundClues.has('ledger')) {
      ctx.fillText('Scales total: 12 (5+4+3)', jx + 16, dy); dy += 16;
    }
    if (state.foundClues.has('potionShelf')) {
      ctx.fillText('Dial: 12 (left), 34 (right), 56 (left)', jx + 16, dy); dy += 16;
    }
  }

  if (state.message) {
    const m = state.message;
    m.t += 16;
    const alpha = m.t < 400 ? m.t / 400 : (m.t > m.dur - 400 ? (m.dur - m.t) / 400 : 1);
    if (m.t > m.dur) state.message = null;
    else {
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = 'rgba(10,6,16,0.9)';
      const tw = ctx.measureText(m.text).width + 40;
      roundRect(ctx, W / 2 - tw / 2, H - 110, tw, 34, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,138,61,0.6)'; ctx.lineWidth = 1.5;
      roundRect(ctx, W / 2 - tw / 2, H - 110, tw, 34, 8); ctx.stroke();
      ctx.fillStyle = '#ffe8d0'; ctx.font = '19px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(m.text, W / 2, H - 88);
      ctx.globalAlpha = 1;
    }
  }

  for (const f of state.flyItems) {
    f.t += 0.03;
    const invX = 14 + state.items.indexOf(f.id) * 100 + 30;
    const invY = H - 100 + 24 + 28;
    const x = f.from.x + (invX - f.from.x) * f.t;
    const y = f.from.y + (invY - f.from.y) * f.t;
    const scale = 1 - f.t * 0.4;
    drawIcon(ctx, f.id, x, y, 22 * scale);
    if (f.t >= 1) f.done = true;
  }
  state.flyItems = state.flyItems.filter(f => !f.done);

  for (const b of state.lockBursts) {
    b.t += 0.04;
    const r = b.t * 60;
    ctx.globalAlpha = Math.max(0, 1 - b.t);
    ctx.strokeStyle = b.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (b.t >= 1) b.done = true;
  }
  state.lockBursts = state.lockBursts.filter(b => !b.done);

  drawInventory(ctx, state, W, H);
}

function drawSmallButton(x, y, w, h, label, action) {
  state.uiRects.push({ x, y, w, h, action });
  ctx.fillStyle = 'rgba(20,10,30,0.8)';
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,138,61,0.5)'; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 6); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = '20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 4);
}

function drawUIButton(x, y, w, h, label, color, action) {
  state.uiRects.push({ x, y, w, h, action });
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
}

function drawZoom() {
  if (state.zoomType === 'keypad') drawKeypadZoom(ctx, state, performance.now());
  else if (state.zoomType === 'dial') drawDialZoom(ctx, state, performance.now());
  else if (state.zoomType === 'chest') drawChestZoom(ctx, state);
  else if (state.zoomType === 'vent') drawVentZoom(ctx, state);
  else if (state.zoomType === 'mirror') drawMirrorZoom(ctx, state);
  else if (state.zoomType === 'bell') drawBellZoom(ctx, state);
  else if (state.zoomType === 'scales') drawScalesZoom(ctx, state);
}

function drawChestZoom(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H);
  const px = (W - 440) / 2, py = (H - 320) / 2;
  ctx.fillStyle = '#2a1a34'; roundRect(ctx, px, py, 440, 320, 16); ctx.fill();
  ctx.strokeStyle = '#a060ff'; ctx.lineWidth = 3; roundRect(ctx, px, py, 440, 320, 16); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Relic Chest', px + 220, py + 36);
  const items = ['crowbar', 'loreScroll', 'magnifier', 'bellMallet'];
  const names = ['Crowbar', 'Lore scroll', 'Magnifier', 'Bell mallet'];
  state.zoomClicks = [];
  for (let i = 0; i < items.length; i++) {
    const ix = px + 60 + i * 95;
    drawIcon(ctx, items[i], ix, py + 120, 40);
    ctx.fillStyle = '#f0dcd0'; ctx.font = '15px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(names[i], ix, py + 170);
    state.zoomClicks.push({ x: ix - 40, y: py + 80, w: 80, h: 80, action: () => { if (!s.items.includes(items[i])) addItem(s, items[i], hotspotCenter('relicChest')); flash('Picked up ' + names[i] + '.'); } });
  }
  drawButton(ctx, px + 150, py + 260, 140, 40, 'CLOSE', '#3a3a3a', () => { state.phase = 'play'; state.zoomType = null; });
  state.zoomClicks.push({ x: px + 150, y: py + 260, w: 140, h: 40, action: () => { state.phase = 'play'; state.zoomType = null; } });
}

function drawVentZoom(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H);
  const px = (W - 360) / 2, py = (H - 260) / 2;
  ctx.fillStyle = '#1a1a22'; roundRect(ctx, px, py, 360, 260, 16); ctx.fill();
  ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3; roundRect(ctx, px, py, 360, 260, 16); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Floor Grate', px + 180, py + 36);
  drawIcon(ctx, 'emberCrystal', px + 180, py + 130, 50);
  ctx.fillStyle = '#f0dcd0'; ctx.font = '19px EmberSans, system-ui, sans-serif';
  ctx.fillText('An ember crystal sits inside.', px + 180, py + 190);
  state.zoomClicks = [];
  state.zoomClicks.push({ x: px + 130, y: py + 80, w: 100, h: 100, action: () => { if (!s.items.includes('emberCrystal')) addItem(s, 'emberCrystal', hotspotCenter('floorGrate')); flash('Picked up an ember crystal.'); } });
  drawButton(ctx, px + 110, py + 210, 140, 40, 'CLOSE', '#3a3a3a', () => { state.phase = 'play'; state.zoomType = null; });
  state.zoomClicks.push({ x: px + 110, y: py + 210, w: 140, h: 40, action: () => { state.phase = 'play'; state.zoomType = null; } });
}

function drawMirrorZoom(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 0, W, H);
  const pw = 520, ph = 460;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  ctx.fillStyle = '#1a1a2e'; roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = '#7fd1e8'; ctx.lineWidth = 3; roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 22px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Mirror Array', px + pw / 2, py + 36);
  // 3 mirrors
  const mx0 = px + 90;
  state.zoomClicks = [];
  for (let i = 0; i < 3; i++) {
    const mx = mx0 + i * 120;
    const my = py + 180;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(s.mirrorAngles[i] * Math.PI / 4);
    ctx.fillStyle = 'rgba(180,220,240,0.7)';
    ctx.fillRect(-6, -60, 12, 120);
    ctx.strokeStyle = '#7fd1e8'; ctx.lineWidth = 2;
    ctx.strokeRect(-6, -60, 12, 120);
    ctx.restore();
    ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 19px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Mirror ' + (i + 1), mx, my + 90);
    ctx.fillStyle = '#ff8a3d'; ctx.font = '17px monospace';
    ctx.fillText('angle ' + (s.mirrorAngles[i] * 45) + '°', mx, my + 110);
    const ang = s.mirrorAngles[i];
    state.zoomClicks.push({ x: mx - 30, y: my - 70, w: 60, h: 140, action: () => {
      s.mirrorAngles[i] = (s.mirrorAngles[i] + 1) % 3;
      audio.beep();
      checkMirror(s);
    } });
  }
  // sun seal indicator
  ctx.fillStyle = s.mirrorSolved ? '#7fff9a' : '#555';
  ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(s.mirrorSolved ? 'Sun seal revealed: 4  7' : 'Rotate mirrors to hit the sun seal', px + pw / 2, py + 360);
  drawButton(ctx, px + (pw - 140) / 2, py + ph - 70, 140, 40, 'CLOSE', '#3a3a3a', () => { state.phase = 'play'; state.zoomType = null; });
  state.zoomClicks.push({ x: px + (pw - 140) / 2, y: py + ph - 70, w: 140, h: 40, action: () => { state.phase = 'play'; state.zoomType = null; } });
}

function checkMirror(s) {
  if (s.mirrorAngles[0] === MIRROR_SOLUTION[0] && s.mirrorAngles[1] === MIRROR_SOLUTION[1] && s.mirrorAngles[2] === MIRROR_SOLUTION[2]) {
    s.mirrorSolved = true;
    s.runesRevealed = true;
    s.foundClues.add('sunSeal');
    s.lockBursts.push({ x: hotspotCenter('mirrorArray').x, y: hotspotCenter('mirrorArray').y, t: 0, color: '#1aff6a' });
    audio.chime();
    flash('The beam hits the sun seal. Runes 4 and 7 revealed.');
  }
}

function drawBellZoom(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 0, W, H);
  const pw = 520, ph = 420;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  ctx.fillStyle = '#1a1a2e'; roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3; roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 22px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Bell Chime', px + pw / 2, py + 36);
  const colors = ['#e040fb', '#7fff9a', '#7fd1e8', '#ff8a3d'];
  const names = ['Ruby', 'Emerald', 'Sapphire', 'Amber'];
  const ids = ['ruby', 'emerald', 'sapphire', 'amber'];
  state.zoomClicks = [];
  for (let i = 0; i < 4; i++) {
    const bx = px + 70 + i * 105;
    const by = py + 150;
    ctx.fillStyle = colors[i];
    ctx.beginPath(); ctx.arc(bx, by, 34, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, 34, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 17px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(names[i], bx, by + 56);
    state.zoomClicks.push({ x: bx - 34, y: by - 34, w: 68, h: 68, action: () => {
      const expected = BELL_SEQUENCE[s.bellProgress];
      if (ids[i] === expected) {
        s.bellProgress++;
        audio.beep();
        flash(names[i] + ' bell rings.');
        if (s.bellProgress === BELL_SEQUENCE.length) {
          s.bellSolved = true;
          s.dialCoverOpen = true;
          s.portcullisLifted = true;
          s.lockBursts.push({ x: hotspotCenter('bellRack').x, y: hotspotCenter('bellRack').y, t: 0, color: '#1aff6a' });
          audio.chime();
          flash('Bells chime. Portcullis lifts. Dial cover unlocks.');
        }
      } else {
        s.bellProgress = 0;
        audio.buzz();
        flash('Wrong bell order. Try again.');
      }
    } });
  }
  ctx.fillStyle = '#f0dcd0'; ctx.font = '17px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Progress: ' + s.bellProgress + '/4', px + pw / 2, py + 260);
  ctx.fillText('Ring in banner order.', px + pw / 2, py + 280);
  drawButton(ctx, px + (pw - 140) / 2, py + ph - 70, 140, 40, 'CLOSE', '#3a3a3a', () => { state.phase = 'play'; state.zoomType = null; });
  state.zoomClicks.push({ x: px + (pw - 140) / 2, y: py + ph - 70, w: 140, h: 40, action: () => { state.phase = 'play'; state.zoomType = null; } });
}

function drawScalesZoom(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(0, 0, W, H);
  const pw = 520, ph = 420;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  ctx.fillStyle = '#1a2e1a'; roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = '#7fff9a'; ctx.lineWidth = 3; roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 22px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Balance Scales', px + pw / 2, py + 36);
  const gems = [5, 4, 3];
  const colors = ['#e040fb', '#7fd1e8', '#ff8a3d'];
  const names = ['Ruby 5', 'Sapphire 4', 'Amber 3'];
  state.zoomClicks = [];
  for (let i = 0; i < 3; i++) {
    const gx = px + 80 + i * 130;
    const gy = py + 160;
    const placed = (s.scaleGems >> i) & 1;
    ctx.fillStyle = placed ? colors[i] : 'rgba(100,100,110,0.5)';
    ctx.beginPath(); ctx.arc(gx, gy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe8d0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx, gy, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 17px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(names[i], gx, gy + 52);
    ctx.fillText(placed ? 'placed' : 'click to place', gx, gy + 70);
    state.zoomClicks.push({ x: gx - 30, y: gy - 30, w: 60, h: 60, action: () => {
      s.scaleGems ^= (1 << i);
      const total = (s.scaleGems & 1 ? 5 : 0) + (s.scaleGems & 2 ? 4 : 0) + (s.scaleGems & 4 ? 3 : 0);
      audio.dialClick();
      if (total === SCALE_TOTAL && s.scaleGems === 7) {
        s.scalesSolved = true;
        s.gearHousingOpen = true;
        s.lockBursts.push({ x: hotspotCenter('balanceScales').x, y: hotspotCenter('balanceScales').y, t: 0, color: '#1aff6a' });
        audio.chime();
        flash('Scales balance. Gear housing opens.');
      }
    } });
  }
  const total = (s.scaleGems & 1 ? 5 : 0) + (s.scaleGems & 2 ? 4 : 0) + (s.scaleGems & 4 ? 3 : 0);
  ctx.fillStyle = '#f0dcd0'; ctx.font = '19px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Current total: ' + total + ' / ' + SCALE_TOTAL, px + pw / 2, py + 300);
  drawButton(ctx, px + (pw - 140) / 2, py + ph - 70, 140, 40, 'CLOSE', '#3a3a3a', () => { state.phase = 'play'; state.zoomType = null; });
  state.zoomClicks.push({ x: px + (pw - 140) / 2, y: py + ph - 70, w: 140, h: 40, action: () => { state.phase = 'play'; state.zoomType = null; } });
}

function drawButton(ctx, x, y, w, h, label, color, action) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5; roundRect(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.fillStyle = '#f2e6c9'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
}

function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawWin() {
  ctx.fillStyle = 'rgba(10,6,16,0.65)';
  ctx.fillRect(0, 0, W, H);
  const pw = 640, ph = 500;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  const g = ctx.createLinearGradient(px, py, px, py + ph);
  g.addColorStop(0, 'rgba(40,18,50,0.96)');
  g.addColorStop(1, 'rgba(12,6,20,0.98)');
  ctx.fillStyle = g; roundRect(ctx, px, py, pw, ph, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,160,0.6)'; ctx.lineWidth = 3; roundRect(ctx, px, py, pw, ph, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff7aa0'; ctx.font = 'bold 44px EmberDisplay, Georgia, serif';
  ctx.fillText('You Escaped!', px + pw / 2, py + 70);
  ctx.fillStyle = '#f0dcd0'; ctx.font = '20px EmberSans, system-ui, sans-serif';
  ctx.fillText('You stole the Heart Ruby and fled the ember gate.', px + pw / 2, py + 100);
  const score = Math.max(0, 1000 - state.timer * 2 - state.hintsUsed * 50 + state.lockCount * 100);
  const stars = state.hintsUsed <= 1 && state.timer < 300 ? 3 : state.hintsUsed <= 3 ? 2 : 1;
  ctx.fillStyle = '#ff8a3d'; ctx.font = 'bold 20px EmberSans, system-ui, sans-serif';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), px + pw / 2, py + 140);
  ctx.fillStyle = '#ffe8d0'; ctx.font = '20px EmberSans, system-ui, sans-serif';
  ctx.fillText(`Time: ${formatTime(state.timer)}`, px + pw / 2, py + 180);
  ctx.fillText(`Hints used: ${state.hintsUsed}`, px + pw / 2, py + 206);
  ctx.fillText(`Locks opened: ${state.lockCount}/${LOCK_COUNT}`, px + pw / 2, py + 232);
  ctx.fillText(`Clues found: ${state.foundClues.size}/${CLUE_COUNT}`, px + pw / 2, py + 258);
  ctx.fillStyle = '#7fff9a'; ctx.font = 'bold 24px EmberSans, system-ui, sans-serif';
  ctx.fillText(`Score: ${score}`, px + pw / 2, py + 296);
  state.uiRects = [];
  drawUIButton(px + pw / 2 - 80, py + ph - 90, 160, 48, 'Play again', '#5a2a1a', () => { resetToTitle(); });
  saveProgress();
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

function update(dt) {
  if (state.phase === 'play' && !state.paused && !state.journalOpen && !state.helpOpen && !state.timerFrozen) {
    state.timer += dt / 1000;
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  drawRoom(ctx, state, performance.now());
  if (state.phase === 'title') {
    drawTitle();
  } else {
    drawHUD();
    if (state.paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffe8d0'; ctx.font = 'bold 36px EmberSans, system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Paused', W / 2, H / 2);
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
