// The Bathysphere Hatch — data and puzzle definitions.
// Marketed numbers: 3 locks, 18 clue hotspots, 9 tools. Asserted below.

export const LOCK_COUNT = 3;
export const CLUE_COUNT = 18;
export const TOOL_COUNT = 9;
export const MECHANISM_COUNT = 6;

// --- tools / inventory items ---
export const ITEMS = [
  { id: 'brassKey', name: 'Brass key', color: '#d4a017' },
  { id: 'wrench', name: 'Wrench', color: '#8a8a95' },
  { id: 'fuseCell', name: 'Fuse cell', color: '#c97a2b' },
  { id: 'diveNote', name: 'Dive note', color: '#f2e6c9' },
  { id: 'loupe', name: 'Loupe', color: '#7fd1e8' },
  { id: 'valveHandle', name: 'Valve handle', color: '#e05a3a' },
  { id: 'sonarStylus', name: 'Sonar stylus', color: '#3aa0c9' },
  { id: 'winchCrank', name: 'Winch crank', color: '#b07a3a' },
  { id: 'hatchKey', name: 'Hatch key', color: '#e8d08a' },
];

// --- clues (18 hotspots) ---
export const CLUES = [
  { id: 'porthole', label: 'Porthole shows the wreck silhouette' },
  { id: 'depthGauge', label: 'Depth gauge reads 420 metres' },
  { id: 'sonarChart', label: 'Sonar chart circles two digits' },
  { id: 'signalFlags', label: 'Signal flags order the valves' },
  { id: 'floorMat', label: 'Brass key under the floor mat' },
  { id: 'chartDrawer', label: 'Drawer held tools and note' },
  { id: 'ventGrille', label: 'Vent grille hid the fuse cell' },
  { id: 'fuseBox', label: 'Fuse box powers keypad and sonar' },
  { id: 'keypad', label: 'Keypad accepts 4-digit code' },
  { id: 'valvePanel', label: 'Valve panel equalises pressure' },
  { id: 'dialSafe', label: 'Dial safe needs left-right turns' },
  { id: 'specimenJars', label: 'Specimen jars give dial numbers' },
  { id: 'specimenCabinet', label: 'Cabinet hid the valve handle' },
  { id: 'oxygenGauge', label: 'Oxygen gauge counts down' },
  { id: 'bunk', label: 'Bunk hides the dive note' },
  { id: 'diveHelmet', label: 'Helmet hid the sonar stylus' },
  { id: 'pipeManifold', label: 'Pipes hiss at equal pressure' },
  { id: 'winch', label: 'Winch raises the hatch' },
];

export const HOTSPOT_IDS = [
  'porthole','depthGauge','sonarChart','signalFlags','floorMat','chartDrawer',
  'ventGrille','fuseBox','keypad','valvePanel','dialSafe','specimenJars',
  'specimenCabinet','oxygenGauge','bunk','diveHelmet','pipeManifold','winch',
];

// --- hint tiers per objective key ---
export const HINTS = {
  findKey: [
    'Something soft on the floor hides metal.',
    'Lift the corner of the floor mat.',
    'The brass key is under the floor mat.',
  ],
  openDrawer: [
    'A lock on the chart drawer wants a key.',
    'Use the brass key on the chart drawer.',
    'Select the brass key, then click the chart drawer.',
  ],
  openVent: [
    'A grille is fastened with bolts.',
    'The wrench opens the vent.',
    'Select the wrench, then click the vent grille.',
  ],
  powerSystems: [
    'The fuse box is dark and empty.',
    'Insert the fuse cell into the fuse box.',
    'Select the fuse cell, then click the fuse box.',
  ],
  sonarPing: [
    'The sonar chart shows three echo rings.',
    'Ping the rings in the order the chart marks.',
    'Ping rings 1, 2, 3 in order; use the sonar stylus on the chart.',
  ],
  keypadCode: [
    'The depth gauge and sonar chart make four digits.',
    'Depth gauge tens plus sonar-circled digits.',
    'Enter 4207: depth tens 42 plus sonar digits 07.',
  ],
  valveSequence: [
    'Signal flags set the valve order.',
    'Turn red, then teal, then amber.',
    'Click the red, teal, amber valves in that order.',
  ],
  pressure: [
    'Equalise pressure before the dial safe.',
    'Turn the valves in signal-flag order.',
    'Red, teal, amber valves; wait for the gauge to go green.',
  ],
  dialSafe: [
    'The specimen jars are coloured for a reason.',
    'Read the jar labels, then the blueprint arrows.',
    'Turn to 12 (left), 34 (right), 56 (left), confirming each.',
  ],
  winch: [
    'The safe gave you a crank and a key.',
    'Wind the winch with the crank.',
    'Select the winch crank, then click the winch.',
  ],
  finalHatch: [
    'The hatch keyhole glows.',
    'Use the hatch key on the hatch.',
    'Select the hatch key, then click the hatch.',
  ],
};

export const KEYPAD_CODE = '4207';
export const SONAR_SEQUENCE = [0, 1, 2];
export const VALVE_SEQUENCE_COLORS = ['red', 'teal', 'amber'];
export const DIAL_SEQUENCE = [12, 34, 56];

export function objectiveFor(s) {
  if (!s.items.includes('brassKey')) return 'Find the brass key';
  if (!s.chartDrawerOpen) return 'Open the chart drawer';
  if (!s.items.includes('wrench')) return 'Open the chart drawer';
  if (!s.ventOpen) return 'Open the vent grille';
  if (!s.items.includes('fuseCell') && !s.fuseInserted) return 'Open the vent grille';
  if (!s.fuseInserted) return 'Power the systems';
  if (!s.items.includes('sonarStylus')) return 'Find the sonar stylus';
  if (!s.sonarSolved) return 'Ping the sonar chart';
  if (!s.keypadSolved) return 'Enter the keypad code';
  if (!s.valveCoverOpen) return 'Open the valve cover';
  if (!s.items.includes('valveHandle')) return 'Find the valve handle';
  if (!s.pressureEqualised) return 'Equalise the pressure';
  if (!s.dialSafeOpen) return 'Open the dial safe';
  if (!s.items.includes('hatchKey')) return 'Open the dial safe';
  if (!s.winchWound) return 'Wind the winch';
  return 'Unlock the hatch';
}

export function currentHintKey(s) {
  if (!s.items.includes('brassKey')) return 'findKey';
  if (!s.chartDrawerOpen) return 'openDrawer';
  if (!s.items.includes('wrench')) return 'openDrawer';
  if (!s.ventOpen) return 'openVent';
  if (!s.items.includes('fuseCell')) return 'openVent';
  if (!s.fuseInserted) return 'powerSystems';
  if (!s.items.includes('sonarStylus')) return 'powerSystems';
  if (!s.sonarSolved) return 'sonarPing';
  if (!s.keypadSolved) return 'keypadCode';
  if (!s.valveCoverOpen) return 'keypadCode';
  if (!s.items.includes('valveHandle')) return 'valveSequence';
  if (!s.pressureEqualised) return 'valveSequence';
  if (!s.dialSafeOpen) return 'dialSafe';
  if (!s.items.includes('hatchKey')) return 'dialSafe';
  if (!s.winchWound) return 'winch';
  return 'finalHatch';
}

export function assertCounts() {
  if (ITEMS.length !== TOOL_COUNT) throw new Error(`ITEMS ${ITEMS.length} !== ${TOOL_COUNT}`);
  if (CLUES.length !== CLUE_COUNT) throw new Error(`CLUES ${CLUES.length} !== ${CLUE_COUNT}`);
  if (HOTSPOT_IDS.length !== CLUE_COUNT) throw new Error(`HOTSPOTS ${HOTSPOT_IDS.length} !== ${CLUE_COUNT}`);
  if (LOCK_COUNT !== 3) throw new Error('LOCK_COUNT must be 3');
  if (MECHANISM_COUNT !== 6) throw new Error('MECHANISM_COUNT must be 6');
}
assertCounts();
