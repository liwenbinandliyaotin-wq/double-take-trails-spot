// Scene catalogue for Double Take Trails.
// Coordinates are normalised to a 100 x 74 panel so hit-testing is
// resolution independent. Each difference names the visual change the
// matching art module draws when it renders variant B (the right panel).

export const PANEL = { width: 100, height: 74 };

export const SCENES = [
  {
    id: 'cabin',
    title: 'Snowbound Cabin',
    subtitle: 'A lantern-lit lodge under a winter moon',
    difficulty: 'Warm-up',
    timeLimit: 240,
    accent: '#ffb454',
    differences: [
      { id: 'moon', x: 86, y: 13, r: 7.5, label: 'The moon changes shape' },
      { id: 'smoke', x: 63, y: 16, r: 7, label: 'Chimney smoke puffs differ' },
      { id: 'window', x: 43, y: 47, r: 7, label: 'A cabin window goes dark' },
      { id: 'wreath', x: 56, y: 52, r: 6, label: 'The door wreath bow changes colour' },
      { id: 'snowman-scarf', x: 18, y: 58, r: 7, label: 'The snowman scarf changes colour' },
      { id: 'tree-star', x: 31, y: 27, r: 6.5, label: 'The pine-top star is missing' },
      { id: 'sled', x: 76, y: 66, r: 8, label: 'The sled changes colour' },
      { id: 'fox', x: 88, y: 57, r: 7, label: 'A fox appears by the fence' },
    ],
  },
  {
    id: 'reef',
    title: 'Coral Reef Dive',
    subtitle: 'Turtles, treasure and a very curious clownfish',
    difficulty: 'Trickier',
    timeLimit: 210,
    accent: '#3fd9c0',
    differences: [
      { id: 'turtle-spots', x: 30, y: 24, r: 9, label: 'The turtle shell spots change' },
      { id: 'clownfish', x: 68, y: 30, r: 7, label: 'The clownfish loses a stripe' },
      { id: 'chest', x: 78, y: 59, r: 8.5, label: 'The treasure chest lid opens' },
      { id: 'starfish', x: 16, y: 65, r: 7, label: 'The starfish changes colour' },
      { id: 'clam-pearl', x: 48, y: 64, r: 7.5, label: 'A pearl appears in the clam' },
      { id: 'seahorse', x: 88, y: 44, r: 7, label: 'The seahorse changes colour' },
      { id: 'bubbles', x: 55, y: 16, r: 7, label: 'Extra bubbles rise' },
      { id: 'anemone', x: 36, y: 52, r: 7, label: 'The anemone gains a tentacle bloom' },
    ],
  },
  {
    id: 'orbit',
    title: 'Orbital Greenhouse',
    subtitle: 'Tomatoes in zero gravity, one proud robot gardener',
    difficulty: 'Expert eyes',
    timeLimit: 180,
    accent: '#b79cff',
    differences: [
      { id: 'planet-ring', x: 84, y: 15, r: 8.5, label: 'The planet ring tilts the other way' },
      { id: 'tomatoes', x: 27, y: 48, r: 8, label: 'A tomato ripens red' },
      { id: 'robot-eye', x: 58, y: 44.5, r: 7, label: 'The robot eye changes colour' },
      { id: 'sunflower', x: 76, y: 41, r: 8, label: 'The sunflower loses petals' },
      { id: 'gauge', x: 42, y: 20, r: 6.5, label: 'The pressure gauge needle moves' },
      { id: 'cat', x: 14, y: 18, r: 7.5, label: 'A cat naps in the porthole' },
      { id: 'watering-can', x: 66, y: 64, r: 7.5, label: 'The watering can changes colour' },
      { id: 'sprout', x: 38, y: 63, r: 7, label: 'A sprout gains a leaf' },
      { id: 'constellation', x: 58, y: 12, r: 7, label: 'A star joins the constellation' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}

export function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
