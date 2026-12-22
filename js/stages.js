// Handcrafted Neon-Noir Manila Stages for PEW PEW!

export const STAGES = [
  {
    id: 1,
    short: 'S1 · BINONDO',
    name: 'ESKINITANG NEON',
    subtitle: 'BINONDO RAIN ALLEY · 11:45 PM',
    quote: '"Kape muna sana ako eh. Sige na nga, PEW PEW!"',
    width: 1500,
    height: 1100,
    theme: {
      floorA: '#0c101a',
      floorB: '#0f1422',
      grid: 'rgba(0, 229, 255, 0.055)',
      accent: '#ff6a00',
      accent2: '#00e5ff',
      rain: true,
      clubPulse: false,
      neonSigns: [
        { x: 260, y: 24, text: 'KWEK-KWEK 24/7', color: '#ff6a00' },
        { x: 750, y: 24, text: 'PEW PEW ARCADE', color: '#00e5ff' },
        { x: 1220, y: 24, text: 'KARAOKE BAR', color: '#ff2a85' }
      ]
    },
    obstacles: [
      // Parked neon jeepney in upper left
      { x: 250, y: 260, w: 190, h: 86, type: 'jeepney', label: 'MANILA EXPRESS' },
      // Sari-sari kiosk counter
      { x: 1050, y: 240, w: 170, h: 82, type: 'crate', label: 'SARI-SARI' },
      // Center street bollards & destructible glass bus-stop
      { x: 670, y: 470, w: 160, h: 32, type: 'glass', hp: 55 },
      { x: 670, y: 610, w: 160, h: 32, type: 'glass', hp: 55 },
      // Lower cover crates / tricycle
      { x: 290, y: 740, w: 150, h: 80, type: 'crate', label: 'CARGO' },
      { x: 1040, y: 730, w: 175, h: 84, type: 'jeepney', label: 'QUIAPO - DIVISORIA' }
    ],
    waves: [
      { enemies: [{ type: 'thug', count: 5 }, { type: 'rusher', count: 2 }] },
      { enemies: [{ type: 'thug', count: 4 }, { type: 'shotgunner', count: 2 }, { type: 'rusher', count: 3 }], drop: 'shotgun' }
    ]
  },
  {
    id: 2,
    short: 'S2 · CLUB MNL',
    name: 'CLUB MANILA',
    subtitle: 'RED CIRCLE VIP LOUNGE · 1:15 AM',
    quote: '"Huwag niyo galawin ang headphones ko!"',
    width: 1560,
    height: 1120,
    theme: {
      floorA: '#13091a',
      floorB: '#1b0b24',
      grid: 'rgba(255, 42, 133, 0.09)',
      accent: '#ff2a85',
      accent2: '#00e5ff',
      rain: false,
      clubPulse: true,
      neonSigns: [
        { x: 300, y: 24, text: 'VIP LOUNGE', color: '#ff2a85' },
        { x: 780, y: 24, text: 'CLUB MANILA', color: '#ff6a00' },
        { x: 1260, y: 24, text: 'DJ INDAUN LIVE', color: '#00e5ff' }
      ]
    },
    obstacles: [
      // Shatterable VIP glass walls around dancefloor!
      { x: 470, y: 310, w: 190, h: 24, type: 'glass', hp: 45 },
      { x: 900, y: 310, w: 190, h: 24, type: 'glass', hp: 45 },
      { x: 470, y: 770, w: 190, h: 24, type: 'glass', hp: 45 },
      { x: 900, y: 770, w: 190, h: 24, type: 'glass', hp: 45 },
      // Neon club bar & pillars
      { x: 210, y: 470, w: 72, h: 190, type: 'bar', label: 'BAR' },
      { x: 1270, y: 470, w: 72, h: 190, type: 'bar', label: 'VIP' },
      { x: 725, y: 505, w: 110, h: 110, type: 'pillar', label: 'DJ' }
    ],
    waves: [
      { enemies: [{ type: 'thug', count: 4 }, { type: 'smg', count: 3 }, { type: 'rusher', count: 3 }], drop: 'smg' },
      { enemies: [{ type: 'smg', count: 4 }, { type: 'shotgunner', count: 3 }, { type: 'sniper', count: 2 }, { type: 'rusher', count: 3 }], drop: 'dart' }
    ]
  },
  {
    id: 3,
    short: 'S3 · BGC ROOF',
    name: 'ROOFTOP HELIPAD',
    subtitle: 'BGC SKYLINE TOWER · 2:40 AM',
    quote: '"Basta may dart sa noo, walang sablay \'to."',
    width: 1540,
    height: 1100,
    theme: {
      floorA: '#0a111a',
      floorB: '#0f1826',
      grid: 'rgba(255, 209, 102, 0.06)',
      accent: '#00e5ff',
      accent2: '#ffd166',
      rain: true,
      helipad: true,
      neonSigns: [
        { x: 320, y: 24, text: 'HELIPAD 01', color: '#ffd166' },
        { x: 770, y: 24, text: 'BGC SKYLINE', color: '#00e5ff' },
        { x: 1210, y: 24, text: 'CAUTION WIND', color: '#ff6a00' }
      ]
    },
    obstacles: [
      // HVAC industrial units + glass windbreaks
      { x: 260, y: 250, w: 150, h: 95, type: 'crate', label: 'HVAC-01' },
      { x: 1130, y: 250, w: 150, h: 95, type: 'crate', label: 'HVAC-02' },
      { x: 260, y: 745, w: 150, h: 95, type: 'crate', label: 'POWER' },
      { x: 1130, y: 745, w: 150, h: 95, type: 'crate', label: 'COMMS' },
      { x: 560, y: 420, w: 28, h: 260, type: 'glass', hp: 55 },
      { x: 952, y: 420, w: 28, h: 260, type: 'glass', hp: 55 }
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
    width: 1600,
    height: 1140,
    theme: {
      floorA: '#140e12',
      floorB: '#1d1419',
      grid: 'rgba(255, 209, 102, 0.08)',
      accent: '#ffd166',
      accent2: '#ff3355',
      rain: false,
      marble: true,
      neonSigns: [
        { x: 350, y: 24, text: 'CONTINENTAL', color: '#ffd166' },
        { x: 800, y: 24, text: 'THE HIGH TABLE MNL', color: '#ff6a00' },
        { x: 1250, y: 24, text: 'NO BUSINESS HERE', color: '#ff3355' }
      ]
    },
    obstacles: [
      // Grand gold marble pillars
      { x: 360, y: 310, w: 86, h: 86, type: 'pillar', label: '' },
      { x: 1154, y: 310, w: 86, h: 86, type: 'pillar', label: '' },
      { x: 360, y: 740, w: 86, h: 86, type: 'pillar', label: '' },
      { x: 1154, y: 740, w: 86, h: 86, type: 'pillar', label: '' },
      // Glass display cases
      { x: 700, y: 280, w: 200, h: 26, type: 'glass', hp: 65 },
      { x: 700, y: 830, w: 200, h: 26, type: 'glass', hp: 65 }
    ],
    waves: [
      { enemies: [{ type: 'heavy', count: 2 }, { type: 'smg', count: 4 }, { type: 'sniper', count: 2 }, { type: 'rusher', count: 3 }], drop: 'shotgun' },
      { enemies: [{ type: 'boss', count: 1 }, { type: 'thug', count: 3 }, { type: 'rusher', count: 2 }], drop: 'pencil', isBossWave: true }
    ]
  }
];
