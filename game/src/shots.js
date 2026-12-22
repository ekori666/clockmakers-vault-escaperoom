export const SHOT_NAMES = ['cover', 'title', 'keypad', 'late'];

export function applyShot(s, name) {
  s.phase = 'play';
  s.items = [];
  s.foundClues = new Set();
  s.lockCount = 0;
  s.relicChestOpen = false;
  s.emberGrateOpen = false;
  s.brazierLit = false;
  s.mirrorCrankFitted = false;
  s.mirrorAngles = [0, 0, 0];
  s.mirrorSolved = false;
  s.runesRevealed = false;
  s.keypadPowered = false;
  s.keypadSolved = false;
  s.keypadDigits = [];
  s.chimeCoverOpen = false;
  s.bellProgress = 0;
  s.bellSolved = false;
  s.portcullisLifted = false;
  s.scaleGems = 0;
  s.scalesSolved = false;
  s.gearHousingOpen = false;
  s.dialCoverOpen = false;
  s.dialSafeOpen = false;
  s.dialConfirmed = [];
  s.dialValue = 0;
  s.gateChainsWound = false;
  s.hatchGlow = false;
  s.doorOpen = false;
  s.journalOpen = false;
  s.zoomType = null;
  s.objectiveOverride = null;
  s.timer = 0;
  s.timerFrozen = true;
  s.hintsUsed = 0;

  const mark = (ids) => ids.forEach(id => s.foundClues.add(id));

  if (name === 'title') {
    s.phase = 'title';
    return;
  }
  if (name === 'cover') {
    s.items = ['jeweledKey', 'crowbar', 'loreScroll', 'magnifier', 'emberCrystal', 'mirrorCrank'];
    s.relicChestOpen = true;
    s.emberGrateOpen = true;
    s.brazierLit = true;
    s.keypadPowered = true;
    s.mirrorCrankFitted = true;
    s.mirrorAngles = [1, 2, 0];
    s.mirrorSolved = true;
    s.runesRevealed = true;
    s.lockCount = 1;
    mark(['sleepingDragon', 'stainedGlass', 'tapestry', 'hoardTally', 'hoardRug', 'relicChest', 'floorGrate', 'brazierSocket', 'runeKeypad', 'mirrorArray', 'sunSeal', 'warBanners', 'treasurePiles', 'crystalCluster']);
    s.objectiveOverride = 'Enter the rune code';
    s.timer = 251; // 04:11
    return;
  }
  if (name === 'keypad') {
    s.phase = 'zoom';
    s.zoomType = 'keypad';
    s.items = ['jeweledKey', 'crowbar', 'loreScroll', 'magnifier', 'emberCrystal', 'mirrorCrank'];
    s.relicChestOpen = true;
    s.emberGrateOpen = true;
    s.brazierLit = true;
    s.keypadPowered = true;
    s.mirrorCrankFitted = true;
    s.mirrorAngles = [1, 2, 0];
    s.mirrorSolved = true;
    s.runesRevealed = true;
    s.keypadDigits = [3, 1];
    s.lockCount = 1;
    s.timer = 302; // 05:02
    mark(['sleepingDragon', 'stainedGlass', 'tapestry', 'hoardTally', 'hoardRug', 'relicChest', 'floorGrate', 'brazierSocket', 'runeKeypad', 'mirrorArray', 'sunSeal', 'warBanners', 'treasurePiles']);
    s.journalOpen = true;
    s.objectiveOverride = 'Enter the rune code';
    return;
  }
  if (name === 'late') {
    s.phase = 'play';
    s.items = ['jeweledKey', 'crowbar', 'loreScroll', 'magnifier', 'mirrorCrank', 'bellMallet', 'gemPouch', 'potionFlask', 'gateCrank', 'emberKey', 'heartRuby'];
    s.relicChestOpen = true;
    s.emberGrateOpen = true;
    s.brazierLit = true;
    s.keypadPowered = true;
    s.keypadSolved = true;
    s.keypadDigits = [3, 1, 4, 7];
    s.chimeCoverOpen = true;
    s.mirrorCrankFitted = true;
    s.mirrorAngles = [1, 2, 0];
    s.mirrorSolved = true;
    s.runesRevealed = true;
    s.bellProgress = 4;
    s.bellSolved = true;
    s.portcullisLifted = true;
    s.scaleGems = 7;
    s.scalesSolved = true;
    s.gearHousingOpen = true;
    s.dialCoverOpen = true;
    s.dialSafeOpen = true;
    s.dialConfirmed = [12, 34, 56];
    s.gateChainsWound = true;
    s.hatchGlow = true;
    s.doorOpen = true;
    s.lockCount = 4;
    mark(['sleepingDragon', 'stainedGlass', 'tapestry', 'hoardTally', 'hoardRug', 'relicChest', 'floorGrate', 'brazierSocket', 'runeKeypad', 'mirrorArray', 'sunSeal', 'bellRack', 'warBanners', 'balanceScales', 'ledger', 'dialVault', 'potionShelf', 'portcullis', 'gearHousing', 'emberGate', 'treasurePiles', 'knightStatue', 'bonePile', 'crystalCluster']);
    s.objectiveOverride = 'Escape through the ember gate';
    s.timer = 707; // 11:47
    return;
  }
}
