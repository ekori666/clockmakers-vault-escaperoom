export const HOTSPOTS = [
  { id: 'sleepingDragon', name: 'Sleeping Dragon', x: 40, y: 150, w: 320, h: 200 },
  { id: 'stainedGlass', name: 'Stained Glass', x: 430, y: 70, w: 240, h: 150 },
  { id: 'warBanners', name: 'War Banners', x: 690, y: 70, w: 220, h: 150 },
  { id: 'tapestry', name: 'Tapestry', x: 430, y: 230, w: 200, h: 110 },
  { id: 'hoardTally', name: 'Hoard Tally', x: 60, y: 76, w: 130, h: 70 },
  { id: 'hoardRug', name: 'Hoard Rug', x: 40, y: 540, w: 340, h: 60 },
  { id: 'relicChest', name: 'Relic Chest', x: 40, y: 430, w: 150, h: 70 },
  { id: 'floorGrate', name: 'Floor Grate', x: 200, y: 425, w: 80, h: 70 },
  { id: 'brazierSocket', name: 'Brazier', x: 740, y: 415, w: 120, h: 120 },
  { id: 'runeKeypad', name: 'Rune Keypad', x: 1062, y: 162, w: 146, h: 186 },
  { id: 'mirrorArray', name: 'Mirror Array', x: 430, y: 430, w: 190, h: 105 },
  { id: 'sunSeal', name: 'Sun Seal', x: 625, y: 425, w: 110, h: 110 },
  { id: 'bellRack', name: 'Bell Rack', x: 640, y: 230, w: 210, h: 110 },
  { id: 'balanceScales', name: 'Balance Scales', x: 430, y: 545, w: 200, h: 60 },
  { id: 'ledger', name: 'Ledger', x: 640, y: 545, w: 200, h: 60 },
  { id: 'dialVault', name: 'Dial Vault', x: 880, y: 390, w: 140, h: 140 },
  { id: 'potionShelf', name: 'Potion Shelf', x: 430, y: 350, w: 170, h: 70 },
  { id: 'portcullis', name: 'Portcullis', x: 1110, y: 400, w: 140, h: 120 },
  { id: 'gearHousing', name: 'Gear Housing', x: 1025, y: 390, w: 75, h: 90 },
  { id: 'emberGate', name: 'Ember Gate', x: 880, y: 70, w: 380, h: 540 },
  { id: 'treasurePiles', name: 'Treasure Piles', x: 40, y: 350, w: 280, h: 70 },
  { id: 'knightStatue', name: 'Knight Statue', x: 370, y: 280, w: 60, h: 220 },
  { id: 'bonePile', name: 'Bone Pile', x: 300, y: 500, w: 120, h: 40 },
  { id: 'crystalCluster', name: 'Crystal Cluster', x: 640, y: 340, w: 100, h: 70 },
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
