export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole', x: 64, y: 110, w: 256, h: 256 },
  { id: 'depthGauge', label: 'Depth gauge', x: 400, y: 330, w: 100, h: 100 },
  { id: 'sonarChart', label: 'Sonar chart', x: 384, y: 70, w: 360, h: 160 },
  { id: 'signalFlags', label: 'Signal flags', x: 384, y: 240, w: 360, h: 60 },
  { id: 'floorMat', label: 'Floor mat', x: 16, y: 500, w: 220, h: 100 },
  { id: 'chartDrawer', label: 'Chart drawer', x: 200, y: 370, w: 150, h: 90 },
  { id: 'ventGrille', label: 'Vent grille', x: 32, y: 370, w: 150, h: 90 },
  { id: 'fuseBox', label: 'Fuse box', x: 384, y: 535, w: 120, h: 85 },
  { id: 'keypad', label: 'Keypad panel', x: 820, y: 200, w: 130, h: 170 },
  { id: 'valvePanel', label: 'Valve panel', x: 420, y: 535, w: 260, h: 85 },
  { id: 'dialSafe', label: 'Dial safe', x: 1020, y: 300, w: 150, h: 150 },
  { id: 'specimenJars', label: 'Specimen jars', x: 384, y: 460, w: 360, h: 70 },
  { id: 'specimenCabinet', label: 'Specimen cabinet', x: 700, y: 310, w: 60, h: 190 },
  { id: 'oxygenGauge', label: 'Oxygen gauge', x: 624, y: 330, w: 100, h: 100 },
  { id: 'bunk', label: 'Bunk', x: 16, y: 430, w: 180, h: 70 },
  { id: 'diveHelmet', label: 'Dive helmet', x: 300, y: 120, w: 64, h: 64 },
  { id: 'pipeManifold', label: 'Pipe manifold', x: 384, y: 490, w: 360, h: 40 },
  { id: 'winch', label: 'Winch', x: 700, y: 500, w: 60, h: 100 },
];

export function hitHotspot(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}