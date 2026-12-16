// Scene 1 painter: Snowbound Cabin. variant 0 = left, 1 = right panel.
// Every difference in scenes.js is drawn here as a variant switch.
import { makePainter, seeded } from './art-helpers.js';

export function drawCabin(ctx, width, height, variant) {
  const p = makePainter(ctx, width, height);
  const B = variant === 1;

  // Night sky
  p.rect(0, 0, 100, 74, p.gradient(0, 0, 0, 74, [[0, '#16264d'], [0.55, '#2c4a7c'], [1, '#7fa6c9']]));
  const rnd = seeded(42);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 100, y = rnd() * 34, r = 0.18 + rnd() * 0.3;
    p.circle(x, y, r, 'rgba(255,255,255,0.85)');
  }
  // Moon (difference: full vs crescent)
  p.circle(86, 13, 5.6, '#f7e8b0');
  p.circle(84.6, 11.8, 1.1, '#e8d48e');
  p.circle(87.8, 15.2, 0.8, '#e8d48e');
  if (B) p.circle(83.4, 11.4, 4.9, '#1d3260');

  // Far mountains
  p.path([[0, 40], [14, 22], [26, 36], [38, 20], [52, 38], [64, 24], [78, 38], [90, 26], [100, 36], [100, 74], [0, 74]], '#49688f');
  p.path([[11, 26.5], [14, 22], [17.5, 27], [15.5, 26], [14, 28], [12.5, 26]], '#eaf3fb');
  p.path([[35, 24.5], [38, 20], [41.5, 25], [39.5, 24], [38, 26], [36.5, 24]], '#eaf3fb');
  p.path([[61, 28], [64, 24], [67.5, 28.5], [65.5, 27.5], [64, 29.5], [62.5, 27.5]], '#eaf3fb');

  // Snow ground
  p.path([[0, 52], [25, 47], [55, 50], [80, 47], [100, 51], [100, 74], [0, 74]], '#eef5fc');
  p.ellipse(22, 68, 20, 4.5, '#dbe9f7');
  p.ellipse(82, 70, 22, 4, '#dbe9f7');

  // Background pines
  for (const [x, s] of [[6, 1], [12, 0.7], [93, 0.9], [97, 0.65]]) pine(p, x, 52, s, '#1e4d3f');

  // Cabin body
  p.rect(36, 40, 30, 20, '#8a5a34', 0.6);
  for (let i = 0; i < 5; i++) p.line(36, 44 + i * 3.6, 66, 44 + i * 3.6, '#744a28', 0.45);
  // Roof with snow
  p.path([[33, 41], [51, 29], [69, 41], [65, 41], [51, 32.5], [37, 41]], '#5d3a20');
  p.path([[33.5, 40.6], [51, 28.8], [68.5, 40.6], [64, 40.6], [51, 31.8], [38, 40.6]], '#f4f9ff');
  // Chimney + smoke (difference: three puffs vs one)
  p.rect(60, 27, 4.6, 8, '#9a4a3a');
  p.rect(59.4, 26.2, 5.8, 1.6, '#7c382b');
  const puffs = B ? [[63, 21.5, 2.2]] : [[62.6, 22.5, 1.8], [64.4, 18.6, 2.4], [62.8, 14.2, 3]];
  for (const [x, y, r] of puffs) p.circle(x, y, r, 'rgba(240,246,252,0.92)');

  // Windows (difference: left window lit vs dark on right panel)
  window_(p, 40, 44, !B);
  window_(p, 58.5, 44, true);
  // Door + wreath (difference: bow colour)
  p.rect(52.4, 47, 7, 13, '#5d3a20', 0.5);
  p.circle(58.2, 54, 0.55, '#ffd166');
  p.circle(56, 51.5, 2.5, '#2e7d4f');
  p.circle(56, 51.5, 1.55, '#5d3a20');
  for (const [x, y] of [[54.2, 50], [57.8, 50.2], [54.6, 53.2], [57.6, 53]]) p.circle(x, y, 0.42, '#e63946');
  const bow = B ? '#3a86ff' : '#e63946';
  p.tri(56, 54.2, 54.2, 55.6, 54.6, 53.4, bow);
  p.tri(56, 54.2, 57.8, 55.6, 57.4, 53.4, bow);
  // Porch lantern + steps
  p.line(48, 43, 48, 45.4, '#3a2a18', 0.5);
  p.rect(46.9, 45.4, 2.2, 2.8, '#ffd166', 0.4);
  p.rect(50, 60, 11, 1.6, '#c9d9ea');
  p.rect(48.6, 61.6, 13.8, 1.6, '#b7cde4');

  // Decorated pine (difference: star on top)
  pine(p, 31, 56, 1.55, '#17573e');
  for (const [x, y, c] of [[29, 42, '#e63946'], [33, 45, '#ffd166'], [28.4, 48, '#3a86ff'], [33.6, 51, '#e63946'], [30, 53, '#ffd166']])
    p.circle(x, y, 0.85, c);
  if (!B) p.star(31, 27, 2.1, '#ffd166');

  // Snowman (difference: scarf colour)
  p.circle(18, 63, 4.6, '#ffffff');
  p.circle(18, 55.6, 3.1, '#ffffff');
  p.circle(16.9, 54.8, 0.38, '#223');
  p.circle(19.1, 54.8, 0.38, '#223');
  p.tri(18, 55.7, 21.4, 56.4, 18, 56.7, '#f4841f');
  p.circle(18, 61.5, 0.45, '#223');
  p.circle(18, 64, 0.45, '#223');
  p.line(14.2, 60, 10.4, 55.6, '#7a4a22', 0.7);
  p.line(21.8, 60, 25.4, 56.4, '#7a4a22', 0.7);
  const scarf = B ? '#12a5a0' : '#e63946';
  p.rect(15.1, 57.9, 5.8, 1.7, scarf, 0.7);
  p.rect(19.6, 59.2, 1.8, 4.4, scarf, 0.6);
  p.rect(15.4, 51.2, 5.2, 1.1, '#33415c', 0.4);
  p.rect(16.2, 48.2, 3.6, 3.2, '#33415c', 0.4);

  // Fence
  for (let i = 0; i < 4; i++) {
    p.rect(81 + i * 5, 54, 1.1, 7, '#8a6a45');
  }
  p.line(80.6, 56.4, 97.4, 56.4, '#8a6a45', 0.8);
  p.line(80.6, 59.6, 97.4, 59.6, '#8a6a45', 0.8);

  // Fox (difference: only on right panel)
  if (B) fox(p, 88, 57);

  // Sled (difference: colour)
  const sled = B ? '#12a5a0' : '#d64550';
  p.curve([[70, 68.5], [76, 69.4], [83, 68.6], [85.5, 66.4]], sled, 1.1);
  for (let i = 0; i < 4; i++) p.line(72 + i * 3.4, 65.8, 72 + i * 3.4, 68.4, '#8a5a34', 0.9);
  p.line(71, 66, 83, 66, sled, 1.3);
  p.line(71, 67.6, 83, 67.6, sled, 0.9);
  p.rect(74.5, 62.6, 5, 3.4, '#ffd166', 0.5);
  p.line(77, 62.6, 77, 66, '#e63946', 0.8);

  // Falling snow
  const snow = seeded(7);
  for (let i = 0; i < 55; i++) p.circle(snow() * 100, snow() * 74, 0.28 + snow() * 0.35, 'rgba(255,255,255,0.9)');
  p.done();
}

function pine(p, x, baseY, s, color) {
  p.rect(x - 0.7 * s, baseY - 3 * s, 1.4 * s, 3.4 * s, '#6b4423');
  p.tri(x - 5 * s, baseY - 2 * s, x + 5 * s, baseY - 2 * s, x, baseY - 12 * s, color);
  p.tri(x - 4 * s, baseY - 7 * s, x + 4 * s, baseY - 7 * s, x, baseY - 16 * s, color);
  p.tri(x - 2.8 * s, baseY - 12 * s, x + 2.8 * s, baseY - 12 * s, x, baseY - 20 * s, color);
  p.tri(x - 2.8 * s, baseY - 12 * s, x, baseY - 20 * s, x + 0.6 * s, baseY - 13.4 * s, 'rgba(255,255,255,0.55)');
}

function window_(p, x, y, lit) {
  p.rect(x - 0.5, y - 0.5, 6.4, 7.4, '#5d3a20', 0.4);
  p.rect(x, y, 5.4, 6.4, lit ? '#ffd98a' : '#2c3e57');
  p.line(x + 2.7, y, x + 2.7, y + 6.4, '#5d3a20', 0.55);
  p.line(x, y + 3.2, x + 5.4, y + 3.2, '#5d3a20', 0.55);
  if (lit) p.circle(x + 2.7, y + 3.2, 3.6, 'rgba(255,190,90,0.28)');
}

function fox(p, x, y) {
  p.ellipse(x, y + 2.4, 4.4, 2.5, '#e8762d');
  p.circle(x - 4.2, y, 2.2, '#e8762d');
  p.tri(x - 6, y - 1.6, x - 5.6, y - 4.4, x - 3.8, y - 2.2, '#e8762d');
  p.tri(x - 3.4, y - 2.2, x - 2.4, y - 4.6, x - 1.6, y - 1.8, '#e8762d');
  p.ellipse(x - 5.4, y + 0.9, 1.5, 1.1, '#fff3e4');
  p.circle(x - 6.6, y + 0.6, 0.42, '#223');
  p.circle(x - 4.6, y - 0.5, 0.4, '#223');
  p.path([[x + 3.8, y + 1], [x + 8.6, y - 1.6], [x + 8.2, y + 2.6], [x + 4.2, y + 4]], '#e8762d');
  p.path([[x + 7, y - 0.6], [x + 8.6, y - 1.6], [x + 8.2, y + 2.6], [x + 6.8, y + 1.8]], '#fff3e4');
  for (const dx of [-2.6, 2.4]) p.rect(x + dx, y + 4.2, 1.1, 2.8, '#c75a1e');
}
