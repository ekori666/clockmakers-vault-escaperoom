export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole', x: 76, y: 94, w: 224, h: 224 },
  { id: 'depthGauge', label: 'Depth gauge', x: 400, y: 296, w: 80, h: 80 },
  { id: 'sonarChart', label: 'Sonar chart', x: 384, y: 70, w: 400, h: 148 },
  { id: 'signalFlags', label: 'Signal flags', x: 384, y: 226, w: 400, h: 54 },
  { id: 'floorMat', label: 'Floor mat', x: 16, y: 526, w: 352, h: 88 },
  { id: 'chartDrawer', label: 'Chart drawer', x: 200, y: 332, w: 150, h: 96 },
  { id: 'ventGrille', label: 'Vent grille', x: 32, y: 332, w: 150, h: 96 },
  { id: 'fuseBox', label: 'Fuse box', x: 648, y: 510, w: 136, h: 104 },
  { id: 'keypad', label: 'Keypad panel', x: 830, y: 190, w: 130, h: 170 },
  { id: 'valvePanel', label: 'Valve panel', x: 384, y: 510, w: 262, h: 104 },
  { id: 'dialSafe', label: 'Dial safe', x: 1030, y: 360, w: 140, h: 140 },
  { id: 'specimenJars', label: 'Specimen jars', x: 384, y: 424, w: 400, h: 78 },
  { id: 'specimenCabinet', label: 'Specimen cabinet', x: 728, y: 442, w: 50, h: 48 },
  { id: 'oxygenGauge', label: 'Oxygen gauge', x: 674, y: 296, w: 80, h: 80 },
  { id: 'bunk', label: 'Bunk', x: 16, y: 436, w: 352, h: 82 },
  { id: 'diveHelmet', label: 'Dive helmet', x: 292, y: 86, w: 80, h: 80 },
  { id: 'pipeManifold', label: 'Pipe manifold', x: 384, y: 510, w: 262, h: 24 },
  { id: 'winch', label: 'Winch', x: 648, y: 590, w: 136, h: 24 },
];

export function hitHotspot(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}