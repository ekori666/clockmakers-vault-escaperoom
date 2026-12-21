export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole', x: 76, y: 100, w: 224, h: 224 },
  { id: 'depthGauge', label: 'Depth gauge', x: 400, y: 325, w: 90, h: 90 },
  { id: 'sonarChart', label: 'Sonar chart', x: 384, y: 70, w: 400, h: 150 },
  { id: 'signalFlags', label: 'Signal flags', x: 384, y: 225, w: 400, h: 60 },
  { id: 'floorMat', label: 'Floor mat', x: 16, y: 520, w: 220, h: 80 },
  { id: 'chartDrawer', label: 'Chart drawer', x: 200, y: 340, w: 150, h: 90 },
  { id: 'ventGrille', label: 'Vent grille', x: 32, y: 340, w: 150, h: 90 },
  { id: 'fuseBox', label: 'Fuse box', x: 640, y: 540, w: 144, h: 70 },
  { id: 'keypad', label: 'Keypad panel', x: 830, y: 200, w: 130, h: 170 },
  { id: 'valvePanel', label: 'Valve panel', x: 384, y: 540, w: 256, h: 70 },
  { id: 'dialSafe', label: 'Dial safe', x: 1040, y: 300, w: 150, h: 150 },
  { id: 'specimenJars', label: 'Specimen jars', x: 384, y: 475, w: 400, h: 60 },
  { id: 'specimenCabinet', label: 'Specimen cabinet', x: 720, y: 465, w: 60, h: 80 },
  { id: 'oxygenGauge', label: 'Oxygen gauge', x: 674, y: 325, w: 90, h: 90 },
  { id: 'bunk', label: 'Bunk', x: 16, y: 440, w: 180, h: 70 },
  { id: 'diveHelmet', label: 'Dive helmet', x: 300, y: 100, w: 64, h: 64 },
  { id: 'pipeManifold', label: 'Pipe manifold', x: 384, y: 440, w: 400, h: 30 },
  { id: 'winch', label: 'Winch', x: 384, y: 510, w: 160, h: 30 },
];

export function hitHotspot(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}