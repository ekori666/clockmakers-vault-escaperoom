export const HOTSPOTS = [
  { id: 'porthole', label: 'Porthole', x: 60, y: 90, w: 300, h: 300 },
  { id: 'depthGauge', label: 'Depth gauge', x: 400, y: 110, w: 130, h: 130 },
  { id: 'sonarChart', label: 'Sonar chart', x: 560, y: 80, w: 250, h: 190 },
  { id: 'signalFlags', label: 'Signal flags', x: 760, y: 60, w: 460, h: 70 },
  { id: 'floorMat', label: 'Floor mat', x: 280, y: 560, w: 280, h: 120 },
  { id: 'chartDrawer', label: 'Chart drawer', x: 80, y: 500, w: 170, h: 90 },
  { id: 'ventGrille', label: 'Vent grille', x: 60, y: 390, w: 120, h: 90 },
  { id: 'fuseBox', label: 'Fuse box', x: 200, y: 370, w: 100, h: 130 },
  { id: 'keypad', label: 'Keypad panel', x: 800, y: 260, w: 120, h: 160 },
  { id: 'valvePanel', label: 'Valve panel', x: 300, y: 360, w: 260, h: 160 },
  { id: 'dialSafe', label: 'Dial safe', x: 950, y: 370, w: 150, h: 150 },
  { id: 'specimenJars', label: 'Specimen jars', x: 1080, y: 120, w: 140, h: 160 },
  { id: 'specimenCabinet', label: 'Specimen cabinet', x: 1100, y: 300, w: 130, h: 200 },
  { id: 'oxygenGauge', label: 'Oxygen gauge', x: 540, y: 280, w: 100, h: 100 },
  { id: 'bunk', label: 'Bunk', x: 260, y: 480, w: 200, h: 100 },
  { id: 'diveHelmet', label: 'Dive helmet', x: 470, y: 480, w: 80, h: 80 },
  { id: 'pipeManifold', label: 'Pipe manifold', x: 180, y: 320, w: 150, h: 130 },
  { id: 'winch', label: 'Winch', x: 1080, y: 520, w: 150, h: 140 },
];

export function hitHotspot(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}