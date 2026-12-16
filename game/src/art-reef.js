// Scene 2 painter: Coral Reef Dive. variant 0 = left, 1 = right panel.
import { makePainter, seeded } from './art-helpers.js';

export function drawReef(ctx, width, height, variant) {
  const p = makePainter(ctx, width, height);
  const B = variant === 1;

  // Water with light rays
  p.rect(0, 0, 100, 74, p.gradient(0, 0, 0, 74, [[0, '#1b7fa8'], [0.5, '#126b96'], [1, '#0a4a72']]));
  for (const x of [8, 30, 55, 80]) {
    p.path([[x, 0], [x + 7, 0], [x + 16, 74], [x + 2, 74]], 'rgba(190,240,255,0.10)');
  }
  const rnd = seeded(99);
  for (let i = 0; i < 40; i++) p.circle(rnd() * 100, rnd() * 60, 0.22 + rnd() * 0.4, 'rgba(220,248,255,0.5)');

  // Distant rock arch + sand
  p.path([[0, 58], [10, 44], [22, 52], [30, 74], [0, 74]], '#0d5a7d');
  p.path([[100, 52], [90, 40], [80, 54], [84, 74], [100, 74]], '#0d5a7d');
  p.path([[0, 64], [28, 60], [58, 63], [100, 60], [100, 74], [0, 74]], '#ecd9a0');
  p.ellipse(40, 70, 26, 3.4, '#e2cb8c');
  p.ellipse(84, 71, 18, 3, '#e2cb8c');

  // Seaweed
  for (const [x, h, c] of [[5, 20, '#1f9d74'], [9, 14, '#27b583'], [94, 18, '#1f9d74'], [90, 12, '#27b583'], [62, 10, '#1f9d74']]) {
    p.curve([[x, 66], [x - 2, 66 - h * 0.4], [x + 2, 66 - h * 0.7], [x - 1, 66 - h]], c, 1.5);
  }

  // Turtle (difference: shell spot pattern)
  turtle(p, 30, 24, B);

  // Small fish school
  for (const [x, y, c] of [[12, 14, '#ffd166'], [18, 18, '#ff9f6e'], [8, 20, '#ffd166'], [44, 10, '#8be0ff'], [50, 14, '#ffd166']])
    fish(p, x, y, 2.6, c, 1);

  // Clownfish (difference: stripe count)
  clownfish(p, 68, 30, B);
  fish(p, 80, 18, 3.4, '#ff7b9c', -1);
  fish(p, 20, 38, 3, '#8be0ff', 1);

  // Bubbles (difference: extra bubbles on right)
  const bubbles = B
    ? [[52, 20, 1.1], [55, 15, 1.5], [58, 10, 1], [54, 6, 1.8], [60, 16, 0.8]]
    : [[53, 18, 1.1], [56, 12, 1.4]];
  for (const [x, y, r] of bubbles) {
    p.circle(x, y, r, 'rgba(210,245,255,0.35)');
    p.circle(x - r * 0.35, y - r * 0.35, r * 0.32, 'rgba(255,255,255,0.9)');
  }

  // Seahorse (difference: colour)
  seahorse(p, 88, 44, B ? '#b79cff' : '#ffb454');

  // Corals
  coral(p, 12, 62, '#ff7b9c');
  coral(p, 58, 63, '#ff9f6e');
  // Anemone (difference: extra bloom of tentacles)
  anemone(p, 36, 54, B);

  // Starfish (difference: colour)
  p.star(16, 65, 4.4, B ? '#3a86ff' : '#ff8c42');
  p.circle(16, 65, 0.7, 'rgba(255,255,255,0.75)');
  p.star(70, 68, 2.6, '#e5638c');

  // Clam (difference: pearl)
  p.path([[41, 66], [44, 60.5], [52, 60.5], [55, 66], [48, 68.4]], '#9b7ede');
  p.path([[41, 66], [48, 68.4], [55, 66], [52, 69.6], [44, 69.6]], '#7d5fc4');
  for (const dx of [-4.4, -2.2, 0, 2.2, 4.4]) p.line(48 + dx * 0.4, 66.4, 48 + dx, 61.4, 'rgba(255,255,255,0.35)', 0.45);
  p.ellipse(48, 66.2, 6.8, 1.5, '#e9b8d8');
  if (B) {
    p.circle(48, 64.6, 2.1, '#fdf6ec');
    p.circle(47.3, 63.9, 0.65, '#ffffff');
  }

  // Treasure chest (difference: lid open with gold)
  chest(p, 78, 62, B);

  // Shells and pebbles
  for (const [x, y, c] of [[28, 69, '#f4a9c0'], [64, 66, '#cdb4f0'], [90, 68, '#f4a9c0'], [6, 70, '#cdb4f0']]) {
    p.ellipse(x, y, 2, 1.4, c);
    p.line(x - 1.4, y, x + 1.4, y, 'rgba(0,0,0,0.18)', 0.4);
  }
  p.done();
}

function turtle(p, x, y, B) {
  // Flippers + head
  p.ellipse(x - 9, y + 4.6, 4.6, 2, '#3d9970', 0.6);
  p.ellipse(x + 8, y + 5, 4.6, 2, '#3d9970', -0.5);
  p.ellipse(x + 11.5, y - 1, 3.4, 2.7, '#57b98a');
  p.circle(x + 12.6, y - 1.8, 0.5, '#123');
  p.curve([[x + 12.8, y + 0.4], [x + 13.8, y + 0.8], [x + 14.4, y + 0.2]], '#1d5c40', 0.45);
  // Shell
  p.ellipse(x, y, 11, 7.6, '#2e7d5b');
  p.ellipse(x, y - 0.8, 9.2, 6, '#46a173');
  const spots = B
    ? [[-5, -2.6, 2.2], [1.5, -3.4, 2.6], [5.6, 0.6, 2], [-2.4, 1.8, 2.4], [-7, 1.6, 1.6]]
    : [[-5.6, -1, 2.4], [0, -3.8, 2.2], [5.8, -1.6, 2.5], [-1.6, 2.4, 2], [6.4, 2.6, 1.5]];
  for (const [dx, dy, r] of spots) p.ellipse(x + dx, y + dy, r, r * 0.78, '#2e7d5b');
  p.ellipse(x - 3, y - 4.4, 4.4, 1.7, 'rgba(255,255,255,0.35)', -0.35);
}

function fish(p, x, y, s, color, dir) {
  p.ellipse(x, y, s, s * 0.55, color);
  p.tri(x - dir * s * 0.9, y, x - dir * s * 1.7, y - s * 0.62, x - dir * s * 1.7, y + s * 0.62, color);
  p.circle(x + dir * s * 0.5, y - s * 0.14, s * 0.14, '#123');
  p.curve([[x + dir * s * 0.1, y - s * 0.5], [x + dir * s * 0.3, y], [x + dir * s * 0.1, y + s * 0.5]], 'rgba(0,0,0,0.22)', 0.4);
}

function clownfish(p, x, y, B) {
  p.ellipse(x, y, 5.4, 3.4, '#ff8c2e');
  p.tri(x - 4.8, y, x - 8, y - 2.6, x - 8, y + 2.6, '#ff8c2e');
  p.ellipse(x - 7.4, y, 1.1, 2.4, '#ffffff');
  const stripes = B ? [2.6] : [2.6, -0.8];
  for (const dx of stripes) p.ellipse(x + dx, y, 1.15, 3.25, '#ffffff');
  p.circle(x + 3.9, y - 0.8, 0.55, '#123');
  p.curve([[x + 4.6, y + 0.8], [x + 5.2, y + 1.1], [x + 4.7, y + 1.5]], '#9c4a08', 0.45);
  p.ellipse(x - 0.6, y + 2.2, 1.9, 1.1, '#ffb26e', 0.5);
}

function seahorse(p, x, y, color) {
  p.curve([[x, y - 6], [x + 2.6, y - 3], [x + 2.8, y + 1], [x + 0.6, y + 4.4], [x - 2.2, y + 6.4], [x - 4.4, y + 4.6], [x - 3, y + 2.4]], color, 2.6);
  p.circle(x + 0.6, y - 6.4, 2.2, color);
  p.rect(x + 2.2, y - 7.2, 3.4, 1.3, color, 0.6);
  p.circle(x + 0.9, y - 6.9, 0.45, '#123');
  p.tri(x - 1.4, y - 8.2, x - 0.4, y - 10.2, x + 0.8, y - 8.2, color);
  p.ellipse(x - 2.6, y - 1.4, 2.2, 3.2, 'rgba(255,255,255,0.45)', 0.5);
  for (let i = 0; i < 3; i++) p.line(x - 0.6, y - 2 + i * 2.6, x + 2.2, y - 2 + i * 2.6, 'rgba(0,0,0,0.2)', 0.45);
}

function coral(p, x, y, color) {
  p.curve([[x, y], [x, y - 6], [x - 1, y - 10]], color, 2);
  p.curve([[x, y - 4], [x - 4, y - 7], [x - 5.4, y - 11]], color, 1.6);
  p.curve([[x, y - 5], [x + 3.6, y - 8], [x + 5, y - 12]], color, 1.6);
  for (const [dx, dy] of [[-1, -10.6], [-5.6, -11.6], [5.2, -12.6], [-3.4, -8.6], [3.4, -9.4]])
    p.circle(x + dx, y + dy, 1.15, color);
}

function anemone(p, x, y, B) {
  p.ellipse(x, y + 3.4, 5.4, 2.6, '#c44d8f');
  const tips = B ? 11 : 7;
  for (let i = 0; i < tips; i++) {
    const dx = -4.4 + (8.8 * i) / (tips - 1);
    const h = 4.6 + Math.sin(i * 1.7) * 1.1;
    p.curve([[x + dx, y + 2.6], [x + dx * 1.15, y + 2.6 - h * 0.6], [x + dx * 1.3, y + 2.6 - h]], '#ff8fc0', 1.05);
    p.circle(x + dx * 1.3, y + 2.6 - h, 0.85, '#ffd1e8');
  }
}

function chest(p, x, y, open) {
  if (open) {
    p.path([[x - 7, y - 1], [x - 8.6, y - 8.6], [x + 5.4, y - 10.6], [x + 7, y - 1]], '#7a4a22');
    p.ellipse(x, y - 1.6, 6.6, 2.4, '#ffd166');
    for (const [dx, dy] of [[-4, -2.6], [0, -3.4], [4, -2.4], [-1.8, -1.8], [2.4, -2]]) p.circle(x + dx, y + dy, 1.25, '#ffdf8a');
  } else {
    p.path([[x - 7, y], [x - 6.4, y - 5.6], [x, y - 7.6], [x + 6.4, y - 5.6], [x + 7, y]], '#8a5a2e');
    p.line(x - 6.6, y - 3.4, x + 6.6, y - 3.4, '#6e4420', 0.7);
  }
  p.rect(x - 7, y, 14, 6.4, '#8a5a2e', 0.5);
  for (const dx of [-5.4, 4.6]) p.rect(x + dx, y - (open ? 0 : 5), 1.6, open ? 6.4 : 11.4, '#5d3a1a');
  p.rect(x - 1.5, y - 1.2, 3, 3.6, '#ffd166', 0.5);
  p.circle(x, y + 0.4, 0.62, '#7a4a08');
}
