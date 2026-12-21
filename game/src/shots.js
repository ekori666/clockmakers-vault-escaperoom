import { addItem } from './inventory.js';

export const SHOT_NAMES = ['title','cover','keypad','late','win'];

export function applyShot(s, name) {
  // reset base
  s.phase = 'play';
  s.items = [];
  s.foundClues = new Set();
  s.lockCount = 0;
  s.keypadPowered = false;
  s.keypadSolved = false;
  s.keypadDigits = [];
  s.dialSafeOpen = false;
  s.dialConfirmed = [];
  s.dialValue = 0;
  s.ventOpen = false;
  s.drawerOpen = false;
  s.fuseInserted = false;
  s.clockWound = false;
  s.keyholeGlow = false;
  s.doorOpen = false;
  s.timer = 247;
  s.hintsUsed = 2;
  s.message = null;
  s.selectedItemId = null;
  s.zoomType = null;
  s.journalOpen = false;

  // mark clues
  const mark = (ids) => ids.forEach(id => s.foundClues.add(id));

  if (name === 'title') {
    s.phase = 'title';
    return;
  }
  if (name === 'cover') {
    // mid-game: 1 lock open, keypad lit, 4 tools
    s.items = ['brassKey','screwdriver','note','magnifier'];
    // fuse consumed to power keypad
    s.drawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.lockCount = 1;
    mark(['clock','poster','books','rug','drawer','vent','fuseBox','window']);
    s.objectiveOverride = 'Enter the keypad code';
    return;
  }
  if (name === 'keypad') {
    s.phase = 'zoom';
    s.zoomType = 'keypad';
    s.items = ['brassKey','screwdriver','fuse','note','magnifier'];
    s.drawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.lockCount = 1;
    s.keypadDigits = ['0','7'];
    s.journalOpen = true;
    mark(['clock','poster','books','rug','drawer','vent','fuseBox','keypad','window','workbench']);
    return;
  }
  if (name === 'late') {
    s.phase = 'play';
    s.items = ['brassKey','screwdriver','fuse','note','magnifier','gearCrank','vaultKey'];
    // remove consumed? keep all for inventory fuller; but fuse inserted? keep fuse item? We'll remove fuse
    s.items = ['brassKey','screwdriver','note','magnifier','gearCrank','vaultKey'];
    s.drawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.keypadSolved = true;
    s.dialSafeOpen = true;
    s.lockCount = 3;
    s.clockWound = true;
    s.keyholeGlow = true;
    s.doorOpen = true;
    mark(['clock','poster','books','rug','drawer','vent','fuseBox','keypad','dialSafe','plant','window','workbench']);
    s.objectiveOverride = 'Unlock the vault door';
    return;
  }
  if (name === 'win') {
    s.phase = 'win';
    s.items = ['brassKey','screwdriver','note','magnifier','gearCrank','vaultKey'];
    s.lockCount = 3;
    s.clockWound = true;
    s.doorOpen = true;
    mark(['clock','poster','books','rug','drawer','vent','fuseBox','keypad','dialSafe','plant','window','workbench']);
    s.timer = 312;
    s.hintsUsed = 2;
    return;
  }
}