export const SHOT_NAMES = ['cover','title','keypad','late'];

export function applyShot(s, name) {
  // reset base
  s.phase = 'play';
  s.items = [];
  s.foundClues = new Set();
  s.lockCount = 0;
  s.chartDrawerOpen = false;
  s.ventOpen = false;
  s.fuseInserted = false;
  s.keypadPowered = false;
  s.keypadSolved = false;
  s.keypadDigits = [];
  s.sonarPowered = false;
  s.sonarSolved = false;
  s.sonarProgress = 0;
  s.valveCoverOpen = false;
  s.valveHandleFitted = false;
  s.pressureEqualised = false;
  s.valveProgress = 0;
  s.dialSafeOpen = false;
  s.dialConfirmed = [];
  s.dialValue = 0;
  s.winchWound = false;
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
    // mid-game: 1 lock open, keypad lit, 5 tools
    s.items = ['brassKey','wrench','diveNote','loupe','sonarStylus'];
    s.chartDrawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.sonarPowered = true;
    s.lockCount = 1;
    mark(['porthole','depthGauge','sonarChart','signalFlags','floorMat','chartDrawer','ventGrille','fuseBox','keypad','specimenJars','oxygenGauge']);
    s.objectiveOverride = 'Enter the keypad code';
    s.timer = 251; // 04:11
    return;
  }
  if (name === 'keypad') {
    s.phase = 'zoom';
    s.zoomType = 'keypad';
    s.items = ['brassKey','wrench','diveNote','loupe','sonarStylus','fuseCell','note' in s.items ? 'diveNote' : 'diveNote'];
    s.items = ['brassKey','wrench','diveNote','loupe','sonarStylus'];
    s.chartDrawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.sonarPowered = true;
    s.keypadDigits = [4,2,0,7];
    // not solved yet for zoom view? show partial
    s.keypadDigits = [4,2];
    s.lockCount = 1;
    s.timer = 302; // 05:02
    mark(['porthole','depthGauge','sonarChart','signalFlags','floorMat','chartDrawer','ventGrille','fuseBox','keypad','specimenJars','oxygenGauge','bunk','diveHelmet']);
    s.journalOpen = true;
    s.objectiveOverride = 'Enter the keypad code';
    return;
  }
  if (name === 'late') {
    s.phase = 'play';
    s.items = ['brassKey','wrench','diveNote','loupe','sonarStylus','valveHandle','winchCrank','hatchKey'];
    s.chartDrawerOpen = true;
    s.ventOpen = true;
    s.fuseInserted = true;
    s.keypadPowered = true;
    s.keypadSolved = true;
    s.keypadDigits = [4,2,0,7];
    s.sonarPowered = true;
    s.sonarSolved = true;
    s.sonarProgress = 3;
    s.valveCoverOpen = true;
    s.valveHandleFitted = true;
    s.pressureEqualised = true;
    s.valveProgress = 3;
    s.dialSafeOpen = true;
    s.dialConfirmed = [12,34,56];
    s.winchWound = true;
    s.hatchGlow = true;
    s.doorOpen = true;
    s.lockCount = 3;
    mark(['porthole','depthGauge','sonarChart','signalFlags','floorMat','chartDrawer','ventGrille','fuseBox','keypad','valvePanel','dialSafe','specimenJars','specimenCabinet','oxygenGauge','bunk','diveHelmet','pipeManifold','winch']);
    s.objectiveOverride = 'Escape through the hatch';
    s.timer = 589; // 09:49
    return;
  }
}