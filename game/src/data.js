// The Ember Dragon Vault — data and puzzle definitions.
// Marketed numbers: 4 locks, 24 clue hotspots, 12 tools, 8 mechanisms. Asserted below.

export const LOCK_COUNT = 4;
export const CLUE_COUNT = 24;
export const TOOL_COUNT = 12;
export const MECHANISM_COUNT = 8;

// --- tools / inventory items ---
export const ITEMS = [
  { id: 'jeweledKey', name: 'Jeweled key', color: '#e040fb' },
  { id: 'crowbar', name: 'Crowbar', color: '#9aa0a6' },
  { id: 'loreScroll', name: 'Lore scroll', color: '#f2e6c9' },
  { id: 'magnifier', name: 'Magnifier', color: '#7fd1e8' },
  { id: 'emberCrystal', name: 'Ember crystal', color: '#ff8a3d' },
  { id: 'mirrorCrank', name: 'Mirror crank', color: '#c9a06a' },
  { id: 'bellMallet', name: 'Bell mallet', color: '#d4a017' },
  { id: 'gemPouch', name: 'Gem pouch', color: '#7fff9a' },
  { id: 'potionFlask', name: 'Potion flask', color: '#a060ff' },
  { id: 'gateCrank', name: 'Gate crank', color: '#b07a3a' },
  { id: 'emberKey', name: 'Ember key', color: '#ff5a3a' },
  { id: 'heartRuby', name: 'Heart Ruby', color: '#ff2a5a' },
];

// --- clues (24 hotspots) ---
export const CLUES = [
  { id: 'sleepingDragon', label: 'Sleeping dragon curls on the hoard' },
  { id: 'stainedGlass', label: 'Stained glass shows mirror angles' },
  { id: 'tapestry', label: 'Tapestry hides the mirror crank and runes' },
  { id: 'hoardTally', label: 'Hoard tally plaque gives two digits' },
  { id: 'hoardRug', label: 'Jeweled key under the hoard rug' },
  { id: 'relicChest', label: 'Relic chest holds crowbar, scroll, magnifier, mallet' },
  { id: 'floorGrate', label: 'Cracked floor grate hides ember crystal' },
  { id: 'brazierSocket', label: 'Brazier socket ignites the vault' },
  { id: 'runeKeypad', label: 'Rune keypad accepts four runes' },
  { id: 'mirrorArray', label: 'Mirror array bounces the light beam' },
  { id: 'sunSeal', label: 'Sun seal reveals two circled runes' },
  { id: 'bellRack', label: 'Four bells ring in banner order' },
  { id: 'warBanners', label: 'War banners set the bell order' },
  { id: 'balanceScales', label: 'Balance scales need gem weights' },
  { id: 'ledger', label: 'Ledger gives the scale total' },
  { id: 'dialVault', label: 'Dial vault needs three numbers' },
  { id: 'potionShelf', label: 'Potion flasks give dial numbers' },
  { id: 'portcullis', label: 'Portcullis chains lift after bells' },
  { id: 'gearHousing', label: 'Gear housing opens after scales' },
  { id: 'emberGate', label: 'Ember gate has four locks' },
  { id: 'treasurePiles', label: 'Treasure piles glitter on the hoard' },
  { id: 'knightStatue', label: 'Knight statue hides the gem pouch' },
  { id: 'bonePile', label: 'Bone pile of a failed thief' },
  { id: 'crystalCluster', label: 'Crystal cluster glows in the dark' },
];

export const HOTSPOT_IDS = CLUES.map(c => c.id);

// --- hint tiers per objective key ---
export const HINTS = {
  findKey: [
    'Something soft under the hoard hides metal.',
    'Lift the corner of the hoard rug.',
    'The jeweled key is under the hoard rug.',
  ],
  openChest: [
    'A jeweled lock guards the relic chest.',
    'Use the jeweled key on the relic chest.',
    'Select the jeweled key, then click the relic chest.',
  ],
  openGrate: [
    'A cracked floor grate is bolted down.',
    'The crowbar pries the grate open.',
    'Select the crowbar, then click the floor grate.',
  ],
  powerSystems: [
    'An empty socket sits in the brazier.',
    'Fit the ember crystal into the brazier socket.',
    'Select the ember crystal, then click the brazier socket.',
  ],
  mirrorCrank: [
    'The mirror array will not turn.',
    'A crank is hidden in the tapestry.',
    'Examine the tapestry to find the mirror crank.',
  ],
  mirrorAlign: [
    'The stained glass shows three mirror angles.',
    'Rotate each mirror to match the glass.',
    'Click mirrors until the beam hits the sun seal.',
  ],
  runeCode: [
    'The tally plaque and sun seal make four runes.',
    'Tally digits plus circled runes.',
    'Enter 3147: tally 31 plus runes 47.',
  ],
  bellSequence: [
    'Four bells wait on the rack.',
    'Ring them in the banner colour order.',
    'Ruby, emerald, sapphire, amber.',
  ],
  scales: [
    'The balance scale needs gem weights.',
    'Match the ledger total with the gems.',
    'Place gems until the scale reads the ledger total.',
  ],
  dialSafe: [
    'The potion flasks are coloured for a reason.',
    'Read the flask labels, then turn the dial.',
    'Turn to 12 (left), 34 (right), 56 (left), confirming each.',
  ],
  finalGate: [
    'The ember gate is the last barrier.',
    'Wind the crank, then use the ember key.',
    'Select the gate crank on the gate, then the ember key.',
  ],
};

export const RUNE_CODE = '3147';
export const MIRROR_SOLUTION = [1, 2, 0];
export const BELL_SEQUENCE = ['ruby', 'emerald', 'sapphire', 'amber'];
export const SCALE_TOTAL = 12;
export const DIAL_SEQUENCE = [12, 34, 56];

export function objectiveFor(s) {
  if (!s.items.includes('jeweledKey')) return 'Find the jeweled key';
  if (!s.relicChestOpen) return 'Open the relic chest';
  if (!s.items.includes('crowbar')) return 'Open the relic chest';
  if (!s.emberGrateOpen) return 'Pry open the floor grate';
  if (!s.items.includes('emberCrystal')) return 'Pry open the floor grate';
  if (!s.brazierLit) return 'Ignite the brazier';
  if (!s.items.includes('mirrorCrank')) return 'Find the mirror crank';
  if (!s.mirrorSolved) return 'Align the mirror beam';
  if (!s.runesRevealed) return 'Reveal the circled runes';
  if (!s.keypadSolved) return 'Enter the rune code';
  if (!s.chimeCoverOpen) return 'Enter the rune code';
  if (!s.items.includes('bellMallet')) return 'Find the bell mallet';
  if (!s.bellSolved) return 'Ring the bells';
  if (!s.items.includes('gemPouch')) return 'Find the gem pouch';
  if (!s.scalesSolved) return 'Balance the scales';
  if (!s.dialCoverOpen) return 'Unlock the dial cover';
  if (!s.dialSafeOpen) return 'Open the dial vault';
  if (!s.items.includes('emberKey')) return 'Open the dial vault';
  if (!s.gateChainsWound) return 'Wind the gate chains';
  if (!s.items.includes('emberKey')) return 'Unlock the ember gate';
  return 'Unlock the ember gate';
}

export function currentHintKey(s) {
  if (!s.items.includes('jeweledKey')) return 'findKey';
  if (!s.relicChestOpen) return 'openChest';
  if (!s.items.includes('crowbar')) return 'openChest';
  if (!s.emberGrateOpen) return 'openGrate';
  if (!s.items.includes('emberCrystal')) return 'openGrate';
  if (!s.brazierLit) return 'powerSystems';
  if (!s.items.includes('mirrorCrank')) return 'mirrorCrank';
  if (!s.mirrorSolved) return 'mirrorAlign';
  if (!s.runesRevealed) return 'runeCode';
  if (!s.keypadSolved) return 'runeCode';
  if (!s.chimeCoverOpen) return 'runeCode';
  if (!s.items.includes('bellMallet')) return 'bellSequence';
  if (!s.bellSolved) return 'bellSequence';
  if (!s.items.includes('gemPouch')) return 'scales';
  if (!s.scalesSolved) return 'scales';
  if (!s.dialSafeOpen) return 'dialSafe';
  if (!s.items.includes('emberKey')) return 'dialSafe';
  if (!s.gateChainsWound) return 'finalGate';
  return 'finalGate';
}

export function assertCounts() {
  if (ITEMS.length !== TOOL_COUNT) throw new Error(`ITEMS ${ITEMS.length} !== ${TOOL_COUNT}`);
  if (CLUES.length !== CLUE_COUNT) throw new Error(`CLUES ${CLUES.length} !== ${CLUE_COUNT}`);
  if (HOTSPOT_IDS.length !== CLUE_COUNT) throw new Error(`HOTSPOTS ${HOTSPOT_IDS.length} !== ${CLUE_COUNT}`);
  if (LOCK_COUNT !== 4) throw new Error('LOCK_COUNT must be 4');
  if (MECHANISM_COUNT !== 8) throw new Error('MECHANISM_COUNT must be 8');
}
assertCounts();
