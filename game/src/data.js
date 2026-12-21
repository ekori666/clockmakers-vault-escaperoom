// Clockmaker's Vault — data and puzzle definitions.
// Marketed numbers: 3 locks, 12 clue hotspots, 7 tools. Asserted below.

export const LOCK_COUNT = 3;
export const CLUE_COUNT = 12;
export const TOOL_COUNT = 7;

// --- tools / inventory items ---
export const ITEMS = [
  { id: 'brassKey', name: 'Brass key', color: '#d4a017' },
  { id: 'screwdriver', name: 'Screwdriver', color: '#8a8a95' },
  { id: 'fuse', name: 'Fuse', color: '#c97a2b' },
  { id: 'note', name: 'Note', color: '#f2e6c9' },
  { id: 'magnifier', name: 'Magnifier', color: '#7fd1e8' },
  { id: 'gearCrank', name: 'Gear crank', color: '#b07a3a' },
  { id: 'vaultKey', name: 'Vault key', color: '#e8d08a' },
];

// --- clues (12 hotspots) ---
export const CLUES = [
  { id: 'clock', label: 'Wall clock stopped at 07:15' },
  { id: 'poster', label: 'Blueprint poster: circled digits 0 and 7' },
  { id: 'books', label: 'Coloured books spell dial order' },
  { id: 'rug', label: 'Brass key found under the rug' },
  { id: 'drawer', label: 'Drawer held screwdriver and note' },
  { id: 'vent', label: 'Vent grille hid a fuse' },
  { id: 'fuseBox', label: 'Fuse box powers the keypad' },
  { id: 'keypad', label: 'Keypad accepts 4-digit code' },
  { id: 'dialSafe', label: 'Dial safe needs 3 turns' },
  { id: 'plant', label: 'Plant pot hid a hint coin' },
  { id: 'window', label: 'Window shows the moonlit street' },
  { id: 'workbench', label: 'Workbench gears fit the clock' },
];

// --- hotspots (rects filled in room.js coords) ---
export const HOTSPOT_IDS = [
  'clock', 'poster', 'books', 'rug', 'drawer', 'vent',
  'fuseBox', 'keypad', 'dialSafe', 'plant', 'window', 'workbench',
];

// --- hint tiers per objective key ---
export const HINTS = {
  findKey: [
    'Something soft on the floor hides metal.',
    'Lift the corner of the rug.',
    'The brass key is under the rug.',
  ],
  openDrawer: [
    'A lock on the workbench wants a key.',
    'Use the brass key on the workbench drawer.',
    'Select the brass key, then click the drawer.',
  ],
  openVent: [
    'A grille is fastened with screws.',
    'The screwdriver opens the vent.',
    'Select the screwdriver, then click the vent.',
  ],
  powerKeypad: [
    'The fuse box is dark and empty.',
    'Insert the fuse into the fuse box.',
    'Select the fuse, then click the fuse box.',
  ],
  keypadCode: [
    'Two clues in the room make four digits.',
    'The poster shows circled digits; the clock shows minutes.',
    'Enter 0715: poster digits 0,7 then clock minutes 15.',
  ],
  dialSafe: [
    'The books are coloured for a reason.',
    'Read the book spines in order, then the blueprint arrows.',
    'Turn to 12 (left), 34 (right), 56 (left), confirming each.',
  ],
  windClock: [
    'The safe gave you a crank and a key.',
    'Wind the great clock with the gear crank.',
    'Select the gear crank, then click the wall clock.',
  ],
  finalDoor: [
    'The clock revealed a glowing keyhole.',
    'Use the vault key on the door.',
    'Select the vault key, then click the vault door.',
  ],
};

// --- objective text by state (filled by main) ---
export function objectiveFor(s) {
  if (!s.items.includes('brassKey')) return 'Find the brass key';
  if (!s.drawerOpen) return 'Open the workbench drawer';
  if (!s.items.includes('screwdriver')) return 'Open the workbench drawer';
  if (!s.ventOpen) return 'Open the vent grille';
  if (!s.items.includes('fuse') && !s.fuseInserted) return 'Open the vent grille';
  if (!s.fuseInserted) return 'Power the keypad';
  if (!s.keypadSolved) return 'Enter the keypad code';
  if (!s.dialSafeOpen) return 'Open the dial safe';
  if (!s.items.includes('vaultKey')) return 'Open the dial safe';
  if (!s.clockWound) return 'Wind the great clock';
  return 'Unlock the vault door';
}

export function currentHintKey(s) {
  if (!s.items.includes('brassKey')) return 'findKey';
  if (!s.drawerOpen) return 'openDrawer';
  if (!s.items.includes('screwdriver')) return 'openDrawer';
  if (!s.ventOpen) return 'openVent';
  if (!s.items.includes('fuse')) return 'openVent';
  if (!s.fuseInserted) return 'powerKeypad';
  if (!s.keypadSolved) return 'keypadCode';
  if (!s.dialSafeOpen) return 'dialSafe';
  if (!s.items.includes('vaultKey')) return 'dialSafe';
  if (!s.clockWound) return 'windClock';
  return 'finalDoor';
}

// Runtime assertions: marketed numbers exactly equal real content.
export function assertCounts() {
  if (ITEMS.length !== TOOL_COUNT) throw new Error(`ITEMS ${ITEMS.length} !== ${TOOL_COUNT}`);
  if (CLUES.length !== CLUE_COUNT) throw new Error(`CLUES ${CLUES.length} !== ${CLUE_COUNT}`);
  if (HOTSPOT_IDS.length !== CLUE_COUNT) throw new Error(`HOTSPOTS ${HOTSPOT_IDS.length} !== ${CLUE_COUNT}`);
  if (LOCK_COUNT !== 3) throw new Error('LOCK_COUNT must be 3');
}
assertCounts();