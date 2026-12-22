export const HOTSPOTS = [
  { id: 'sleepingDragon', label: 'Sleeping dragon', x: 20, y: 230, w: 340, h: 280 },
  { id: 'stainedGlass', label: 'Stained glass', x: 370, y: 60, w: 260, h: 170 },
  { id: 'tapestry', label: 'Tapestry', x: 370, y: 240, w: 200, h: 190 },
  { id: 'hoardTally', label: 'Hoard tally', x: 180, y: 110, w: 140, h: 90 },
  { id: 'hoardRug', label: 'Hoard rug', x: 20, y: 540, w: 340, h: 90 },
  { id: 'relicChest', label: 'Relic chest', x: 100, y: 460, w: 160, h: 90 },
  { id: 'floorGrate', label: 'Floor grate', x: 290, y: 510, w: 90, h: 70 },
  { id: 'brazierSocket', label: 'Brazier', x: 610, y: 470, w: 130, h: 140 },
  { id: 'runeKeypad', label: 'Rune keypad', x: 890, y: 175, w: 130, h: 170 },
  { id: 'mirrorArray', label: 'Mirror array', x: 640, y: 80, w: 210, h: 160 },
  { id: 'sunSeal', label: 'Sun seal', x: 760, y: 110, w: 110, h: 110 },
  { id: 'bellRack', label: 'Bell rack', x: 560, y: 250, w: 230, h: 110 },
  { id: 'warBanners', label: 'War banners', x: 500, y: 60, w: 130, h: 150 },
  { id: 'balanceScales', label: 'Balance scales', x: 620, y: 360, w: 190, h: 120 },
  { id: 'ledger', label: 'Ledger', x: 820, y: 360, w: 130, h: 100 },
  { id: 'dialVault', label: 'Dial vault', x: 1080, y: 360, w: 150, h: 150 },
  { id: 'potionShelf', label: 'Potion shelf', x: 900, y: 360, w: 170, h: 100 },
  { id: 'portcullis', label: 'Portcullis', x: 1000, y: 60, w: 260, h: 120 },
  { id: 'gearHousing', label: 'Gear housing', x: 820, y: 470, w: 170, h: 110 },
  { id: 'emberGate', label: 'Ember gate', x: 870, y: 80, w: 390, h: 560 },
  { id: 'treasurePiles', label: 'Treasure piles', x: 40, y: 420, w: 280, h: 90 },
  { id: 'knightStatue', label: 'Knight statue', x: 540, y: 470, w: 80, h: 150 },
  { id: 'bonePile', label: 'Bone pile', x: 420, y: 520, w: 130, h: 70 },
  { id: 'crystalCluster', label: 'Crystal cluster', x: 700, y: 490, w: 110, h: 90 },
];

export function hitHotspot(x, y) {
  let best = null;
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}
