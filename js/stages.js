// Handcrafted Manila Street-Pop Stages for PEW PEW!

export const STAGES = [
  {
    id: 1,
    twist: 'kwek',
    short: 'S1 · BINONDO',
    name: 'ESKINITANG BINONDO',
    subtitle: 'BINONDO TWILIGHT ALLEY · 6:45 PM',
    quote: '"Kape muna sana ako eh. Sige na nga, PEW PEW!"',
    width: 1420,
    height: 1040,
    theme: {
      floorA: '#232e42',
      floorB: '#2b3850',
      grid: 'rgba(247, 242, 231, 0.08)',
      accent: '#ff5a1f',
      accent2: '#facc15',
      rain: true,
      clubPulse: false,
      neonSigns: [
        { x: 260, y: 24, text: 'PARES OVERLOAD 24/7', color: '#facc15' },
        { x: 710, y: 24, text: 'PEW PEW ARCADE', color: '#ff5a1f' },
        { x: 1160, y: 24, text: 'KWEK-KWEK EXPRESS', color: '#a3e635' }
      ]
    },
    obstacles: [
      { x: 230, y: 240, w: 185, h: 84, type: 'jeepney', label: 'MANILA EXPRESS' },
      { x: 990, y: 230, w: 165, h: 80, type: 'crate', label: 'SARI-SARI' },
      { x: 630, y: 440, w: 160, h: 30, type: 'glass', hp: 55 },
      { x: 630, y: 580, w: 160, h: 30, type: 'glass', hp: 55 },
      { x: 260, y: 700, w: 148, h: 78, type: 'crate', label: 'CARGO' },
      { x: 980, y: 690, w: 175, h: 82, type: 'jeepney', label: 'QUIAPO - DIVISORIA' },
      // Kwek-kwek carts: shoot the LPG tank and everything nearby gets cooked
      { x: 482, y: 352, w: 82, h: 54, type: 'kwek', hp: 40 },
      { x: 868, y: 532, w: 82, h: 54, type: 'kwek', hp: 40 }
    ],
    waves: [
      { enemies: [{ type: 'thug', count: 5 }, { type: 'rusher', count: 2 }] },
      { enemies: [{ type: 'thug', count: 4 }, { type: 'shotgunner', count: 2 }, { type: 'rusher', count: 3 }], drop: 'shotgun' }
    ]
  },
  {
    id: 2,
    twist: 'brownout',
    short: 'S2 · CLUB MNL',
    name: 'CLUB MANILA',
    subtitle: 'ELECTRIC COBALT VIP LOUNGE · 1:15 AM',
    quote: '"Huwag niyo galawin ang headphones ko!"',
    width: 1460,
    height: 1060,
    theme: {
      floorA: '#231f42',
      floorB: '#2f2957',
      grid: 'rgba(250, 204, 21, 0.08)',
      accent: '#3b82f6',
      accent2: '#f43f5e',
      rain: false,
      clubPulse: true,
      neonSigns: [
        { x: 290, y: 24, text: 'COBALT VIP', color: '#38bdf8' },
        { x: 730, y: 24, text: 'CLUB MANILA', color: '#facc15' },
        { x: 1170, y: 24, text: 'DJ INDAUN LIVE', color: '#a3e635' }
      ]
    },
    obstacles: [
      { x: 430, y: 290, w: 185, h: 24, type: 'glass', hp: 45 },
      { x: 845, y: 290, w: 185, h: 24, type: 'glass', hp: 45 },
      { x: 430, y: 730, w: 185, h: 24, type: 'glass', hp: 45 },
      { x: 845, y: 730, w: 185, h: 24, type: 'glass', hp: 45 },
      { x: 195, y: 440, w: 70, h: 185, type: 'bar', label: 'BAR' },
      { x: 1195, y: 440, w: 70, h: 185, type: 'bar', label: 'VIP' },
      { x: 675, y: 475, w: 110, h: 110, type: 'pillar', label: 'DJ' }
    ],
    waves: [
      { enemies: [{ type: 'thug', count: 4 }, { type: 'smg', count: 3 }, { type: 'rusher', count: 3 }], drop: 'smg' },
      { enemies: [{ type: 'smg', count: 4 }, { type: 'shotgunner', count: 3 }, { type: 'sniper', count: 2 }, { type: 'rusher', count: 3 }], drop: 'dart' }
    ]
  },
  {
    id: 3,
    twist: 'wind',
    short: 'S3 · BGC ROOF',
    name: 'ROOFTOP HELIPAD',
    subtitle: 'BGC SKYLINE TOWER · 2:40 AM',
    quote: '"Basta may dart sa noo, walang sablay \'to."',
    width: 1460,
    height: 1040,
    theme: {
      floorA: '#2a333f',
      floorB: '#35404f',
      grid: 'rgba(247, 242, 231, 0.08)',
      accent: '#a3e635',
      accent2: '#facc15',
      rain: true,
      helipad: true,
      neonSigns: [
        { x: 300, y: 24, text: 'HELIPAD 01', color: '#facc15' },
        { x: 730, y: 24, text: 'BGC SKYLINE', color: '#f7f2e7' },
        { x: 1160, y: 24, text: 'CAUTION WIND', color: '#ff5a1f' }
      ]
    },
    obstacles: [
      { x: 240, y: 230, w: 150, h: 92, type: 'crate', label: 'HVAC-01' },
      { x: 1070, y: 230, w: 150, h: 92, type: 'crate', label: 'HVAC-02' },
      { x: 240, y: 700, w: 150, h: 92, type: 'crate', label: 'POWER' },
      { x: 1070, y: 700, w: 150, h: 92, type: 'crate', label: 'COMMS' },
      { x: 520, y: 390, w: 28, h: 250, type: 'glass', hp: 55 },
      { x: 912, y: 390, w: 28, h: 250, type: 'glass', hp: 55 }
    ],
    waves: [
      { enemies: [{ type: 'smg', count: 4 }, { type: 'sniper', count: 3 }, { type: 'rusher', count: 4 }], drop: 'pencil' },
      { enemies: [{ type: 'heavy', count: 2 }, { type: 'shotgunner', count: 3 }, { type: 'sniper', count: 2 }, { type: 'smg', count: 3 }], drop: 'dart' }
    ]
  },
  {
    id: 4,
    short: 'S4 · CONTINENTAL',
    name: 'CONTINENTAL MAYNILA',
    subtitle: 'GRAND MARBLE LOBBY · FINAL SHOWDOWN',
    quote: '"Walang personalan, bossing. PEW PEW!"',
    width: 1520,
    height: 1080,
    theme: {
      floorA: '#2e2a28',
      floorB: '#3a3430',
      grid: 'rgba(250, 204, 21, 0.1)',
      accent: '#facc15',
      accent2: '#f43f5e',
      rain: false,
      marble: true,
      neonSigns: [
        { x: 330, y: 24, text: 'CONTINENTAL', color: '#facc15' },
        { x: 760, y: 24, text: 'THE HIGH TABLE MNL', color: '#f7f2e7' },
        { x: 1190, y: 24, text: 'NO BUSINESS HERE', color: '#ff5a1f' }
      ]
    },
    obstacles: [
      { x: 340, y: 290, w: 84, h: 84, type: 'pillar', label: '' },
      { x: 1096, y: 290, w: 84, h: 84, type: 'pillar', label: '' },
      { x: 340, y: 700, w: 84, h: 84, type: 'pillar', label: '' },
      { x: 1096, y: 700, w: 84, h: 84, type: 'pillar', label: '' },
      { x: 660, y: 260, w: 200, h: 26, type: 'glass', hp: 65 },
      { x: 660, y: 790, w: 200, h: 26, type: 'glass', hp: 65 }
    ],
    waves: [
      { enemies: [{ type: 'heavy', count: 2 }, { type: 'smg', count: 4 }, { type: 'sniper', count: 2 }, { type: 'rusher', count: 3 }], drop: 'shotgun' },
      { enemies: [{ type: 'boss', count: 1 }, { type: 'thug', count: 3 }, { type: 'rusher', count: 2 }], drop: 'pencil', isBossWave: true }
    ]
  }
];
