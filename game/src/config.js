// Gull Rock Light — shared constants: the stage size, the palette, the items and
// every hotspot's place in each scene. Hotspot rects are in stage coordinates
// (1280 x 720); the renderer scales the stage to the window.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const STEP = 1 / 60;

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

// The palette is a stormy dusk: warm lamplight against cold blue-grey rain.
export const PALETTE = {
  wallWarm: '#6b4a2f',
  wallDark: '#4a3220',
  floorWood: '#5d3f27',
  floorDark: '#412b1a',
  stone: '#7a7468',
  stoneDark: '#57524a',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  parchment: '#f2e3c0',
  parchmentDark: '#d9c193',
  ink: '#2e2118',
  dialogueBg: 'rgba(24, 16, 10, 0.88)',
  dialogueEdge: '#c9a35c',
  seaStorm: '#1d2f45',
  seaDark: '#122031',
  skyStorm: '#2c3e55',
  rain: 'rgba(190, 210, 235, 0.55)',
  lampGlow: '#ffcf6e',
  fireGlow: '#ff9a3c',
  beam: 'rgba(255, 225, 150, 0.55)',
  uiWood: '#3d2716',
  uiWoodEdge: '#8a6a42',
  slotBg: '#241608',
  slotEdge: '#a5824f',
  selected: '#ffd97a',
  objectiveDone: '#9fd68a',
  objectiveTodo: '#e8dcc0',
};

// What the player can carry. Each item knows its short label for the strip.
export const ITEMS = {
  key: { id: 'key', label: 'Brass Key', hint: 'An old brass key, warm from the drawer.' },
  oil: { id: 'oil', label: 'Oil Can', hint: 'Lamp oil, sloshing gently.' },
  matches: { id: 'matches', label: 'Matches', hint: 'A box of matches, dry as bone.' },
};

// Hotspots per scene: id, rect, label shown on hover, and a sparkle point where
// the golden glint floats so the player can see what is usable.
export const HOTSPOTS = {
  cottage: [
    { id: 'window', x: 88, y: 80, w: 168, h: 150, label: 'Storm Window', sx: 172, sy: 72 },
    { id: 'portrait', x: 330, y: 96, w: 104, h: 128, label: 'Old Portrait', sx: 382, sy: 88 },
    { id: 'logbook', x: 690, y: 348, w: 130, h: 56, label: "Keeper's Logbook", sx: 755, sy: 340 },
    { id: 'drawer', x: 560, y: 330, w: 118, h: 72, label: 'Desk Drawer', sx: 619, sy: 322 },
    { id: 'chest', x: 830, y: 380, w: 190, h: 92, label: 'Iron-Bound Chest', sx: 925, sy: 372 },
    { id: 'door', x: 1128, y: 140, w: 118, h: 330, label: 'Lamp Room Door', sx: 1187, sy: 132 },
    { id: 'cat', x: 1040, y: 458, w: 130, h: 64, label: 'Barnacle the Cat', sx: 1105, sy: 450 },
    { id: 'fireplace', x: 96, y: 256, w: 190, h: 214, label: 'Fireplace', sx: 191, sy: 248 },
  ],
  lamp: [
    { id: 'lamp', x: 520, y: 100, w: 240, h: 350, label: 'The Great Lamp', sx: 640, sy: 92 },
    { id: 'matches', x: 148, y: 312, w: 150, h: 76, label: 'Shelf of Matches', sx: 223, sy: 304 },
    { id: 'telescope', x: 950, y: 180, w: 150, h: 180, label: 'Brass Telescope', sx: 1025, sy: 172 },
    { id: 'seawindow', x: 92, y: 100, w: 170, h: 180, label: 'Sea Window', sx: 177, sy: 92 },
    { id: 'stairs', x: 1080, y: 414, w: 160, h: 126, label: 'Stairs Down', sx: 1160, sy: 406 },
  ],
};

// The three goals shown in the corner tracker, in story order.
export const OBJECTIVES = [
  { id: 'key', text: 'Find the brass key' },
  { id: 'oil', text: 'Oil the great lamp' },
  { id: 'light', text: 'Light the lamp' },
];

// Mara's lines and the narrator's, keyed by moment.
export const LINES = {
  intro: [
    { who: 'Mara', text: 'The storm is coming in fast, and the great lamp is dark.' },
    { who: 'Mara', text: 'A ship is out there, beyond the rocks. I have to light the lamp — tonight.' },
    { who: '', text: 'Click around the cottage. Something here will help. The golden glints mark what you can touch.' },
  ],
  keyFound: [
    { who: 'Mara', text: 'The brass key! Still here, after all these years.' },
    { who: 'Mara', text: 'It opens the old chest — and the door to the lamp room.' },
  ],
  chestLocked: [{ who: 'Mara', text: 'Locked tight. The iron bands have not moved in years. I need the key.' }],
  chestOpen: [
    { who: 'Mara', text: 'Lamp oil — a full can. The lamp upstairs has been thirsty for days.' },
  ],
  doorLocked: [{ who: 'Mara', text: 'The lamp room door is locked. The key must be somewhere in this room.' }],
  doorOpen: [{ who: 'Mara', text: 'Up the winding stair. The lamp is waiting.' }],
  lampEmpty: [{ who: 'Mara', text: 'The great lamp is dry as a bone. It needs oil before it can burn.' }],
  lampOiled: [{ who: 'Mara', text: 'Oil in the reservoir. Now — a flame. The matches are on the shelf.' }],
  matchesFound: [{ who: 'Mara', text: 'Matches, dry as bone. One strike and the dark goes away.' }],
  lampLit: [
    { who: 'Mara', text: 'There she burns! Gull Rock Light, shining again!' },
    { who: '', text: 'Far below, the ship turns toward the beam — safe passage home.' },
  ],
  wrongItem: [{ who: 'Mara', text: 'That will not work here. Think, Mara — what does this need?' }],
  cat: [
    { who: 'Barnacle', text: 'Mrrrp. (Barnacle kneads the rug and pretends not to care about the storm.)' },
    { who: 'Mara', text: 'Good cat. Keep the fire warm while I am upstairs.' },
  ],
  window: [{ who: 'Mara', text: 'Rain like nails on the glass. Somewhere out there, a ship is looking for my light.' }],
  portrait: [{ who: 'Mara', text: 'Old Keeper Bram, who taught me the lamp. "A light kept is a life kept," he used to say.' }],
  logbook: [{ who: 'Mara', text: 'The logbook: "Storm, third night. Lamp dark. Oil low. If the ship comes, God help her." Not tonight. Not on my watch.' }],
  fireplace: [{ who: 'Mara', text: 'The fire is holding. Warm hands, clear head — that is the keeper’s way.' }],
  telescope: [{ who: 'Mara', text: 'Through the glass: a shape on the water, fighting the waves. Hurry, Mara. Hurry.' }],
  seawindow: [{ who: 'Mara', text: 'The sea is all teeth tonight. The ship needs the light — and the light needs me.' }],
  stairs: [{ who: 'Mara', text: 'Back down to the cottage. The lamp can wait a moment — but only a moment.' }],
  already: [{ who: 'Mara', text: 'Done that. Onward — the ship will not wait.' }],
};
