// Hotspot rectangles in canvas coordinates (1280x720).
export const HOTSPOTS = [
  { id: 'clock',     label: 'Wall clock',       x: 150, y: 120, w: 260, h: 260 },
  { id: 'poster',    label: 'Blueprint poster', x: 560, y: 70,  w: 260, h: 200 },
  { id: 'books',     label: 'Bookshelf',        x: 1040, y: 80,  w: 200, h: 300 },
  { id: 'rug',       label: 'Rug',              x: 470, y: 540, w: 340, h: 150 },
  { id: 'drawer',    label: 'Workbench drawer', x: 120, y: 560, w: 180, h: 90  },
  { id: 'vent',      label: 'Vent grille',      x: 70,  y: 430, w: 120, h: 90  },
  { id: 'fuseBox',   label: 'Fuse box',         x: 210, y: 400, w: 100, h: 130 },
  { id: 'keypad',    label: 'Keypad panel',     x: 760, y: 300, w: 120, h: 160 },
  { id: 'dialSafe',  label: 'Dial safe',        x: 900, y: 360, w: 150, h: 150 },
  { id: 'plant',     label: 'Plant pot',        x: 1120, y: 560, w: 110, h: 130 },
  { id: 'window',    label: 'Window',           x: 60,  y: 60,  w: 280, h: 200 },
  { id: 'workbench', label: 'Workbench gears',  x: 250, y: 470, w: 260, h: 110 },
];

export function hitHotspot(x, y) {
  // last in array = topmost; iterate reverse
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}