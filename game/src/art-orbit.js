// Scene 3 painter: Orbital Greenhouse. variant 0 = left, 1 = right panel.
import { makePainter, seeded } from './art-helpers.js';

export function drawOrbit(ctx, width, height, variant) {
  const p = makePainter(ctx, width, height);
  const B = variant === 1;

  // Deep space outside the dome
  p.rect(0, 0, 100, 74, p.gradient(0, 0, 0, 74, [[0, '#141033'], [0.6, '#241a52'], [1, '#33256e']]));
  const rnd = seeded(1234);
  for (let i = 0; i < 80; i++) p.circle(rnd() * 100, rnd() * 46, 0.16 + rnd() * 0.3, 'rgba(255,255,255,0.9)');

  // Constellation (difference: one extra star joins it)
  const stars = [[50, 8], [55, 12], [60, 9], [64, 14], [58, 17]];
  p.curve(stars, 'rgba(180,200,255,0.55)', 0.4);
  for (const [x, y] of stars) p.star(x, y, 1.15, '#cfe0ff');
  if (B) {
    p.line(64, 14, 69, 10, 'rgba(180,200,255,0.55)', 0.4);
    p.star(69, 10, 1.5, '#ffe9a3');
  }

  // Ringed planet (difference: ring tilt)
  p.circle(84, 15, 6.4, '#e8a2c8');
  p.ellipse(84, 13.2, 6.2, 1.7, '#f2c4dc');
  p.ellipse(84, 17.4, 5.6, 1.5, '#d17fb2');
  p.ctx.save();
  p.ctx.translate(84, 15);
  p.ctx.rotate(B ? 0.42 : -0.42);
  p.ctx.beginPath(); p.ctx.ellipse(0, 0, 11.5, 3, 0, 0, Math.PI * 2);
  p.ctx.strokeStyle = '#ffd98a'; p.ctx.lineWidth = 1.5; p.ctx.stroke();
  p.ctx.beginPath(); p.ctx.ellipse(0, 0, 13.4, 3.9, 0, 0, Math.PI * 2);
  p.ctx.strokeStyle = 'rgba(255,217,138,0.5)'; p.ctx.lineWidth = 0.9; p.ctx.stroke();
  p.ctx.restore();

  // Greenhouse dome frame
  p.ctx.beginPath(); p.ctx.arc(50, 62, 47, Math.PI, 0);
  p.ctx.strokeStyle = 'rgba(170,220,255,0.75)'; p.ctx.lineWidth = 1.1; p.ctx.stroke();
  for (const a of [0.35, 0.7, 1.05, 1.57, 2.09, 2.44, 2.79]) {
    p.line(50, 62, 50 + Math.cos(Math.PI - a) * -47, 62 - Math.sin(a) * 47, 'rgba(170,220,255,0.30)', 0.55);
  }
  p.ctx.beginPath(); p.ctx.arc(50, 62, 34, Math.PI, 0);
  p.ctx.strokeStyle = 'rgba(170,220,255,0.35)'; p.ctx.lineWidth = 0.7; p.ctx.stroke();

  // Floor deck
  p.path([[0, 62], [100, 62], [100, 74], [0, 74]], '#3d3468');
  p.line(0, 62, 100, 62, '#6ee7c8', 0.9);
  for (let i = 0; i < 9; i++) p.line(6 + i * 11, 74, 12 + i * 11, 62.4, 'rgba(255,255,255,0.14)', 0.7);

  // Porthole with cat (difference: cat only on right)
  p.circle(14, 18, 7.6, '#8fa3c8');
  p.circle(14, 18, 6.3, '#1b1440');
  p.circle(11.4, 15.4, 0.5, '#fff');
  p.circle(17, 20.6, 0.4, '#fff');
  if (B) cat(p, 14, 19.4);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    p.circle(14 + Math.cos(a) * 6.95, 18 + Math.sin(a) * 6.95, 0.55, '#5d6f94');
  }

  // Pressure gauge (difference: needle position)
  p.circle(42, 20, 4.6, '#e8ecf6');
  p.ctx.beginPath(); p.ctx.arc(42, 20, 4.6, 0, Math.PI * 2);
  p.ctx.strokeStyle = '#8fa3c8'; p.ctx.lineWidth = 0.9; p.ctx.stroke();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI * 0.85 + i * Math.PI * 0.325;
    p.line(42 + Math.cos(a) * 3.4, 20 + Math.sin(a) * 3.4, 42 + Math.cos(a) * 4.1, 20 + Math.sin(a) * 4.1, '#5d6f94', 0.45);
  }
  const na = B ? -0.5 : 2.6;
  p.line(42, 20, 42 + Math.cos(na) * 3.5, 20 + Math.sin(na) * 3.5, '#e63946', 0.75);
  p.circle(42, 20, 0.7, '#33415c');

  // Tomato plant in a grow pod (difference: one tomato ripens)
  growPod(p, 26, 62);
  p.curve([[26, 56], [25, 47], [26.5, 39]], '#2e9d5b', 1.3);
  for (const [x, y, r, rot] of [[21, 44, 3.6, -0.7], [31, 42, 3.6, 0.7], [22.5, 51, 3, -0.5], [30, 50, 3, 0.5]])
    p.ellipse(x, y, r, r * 0.42, '#35b06a', rot);
  tomato(p, 21.5, 48.5, '#e63946');
  tomato(p, 30.5, 46.5, B ? '#e63946' : '#8fd14f');
  tomato(p, 26, 53.5, '#ffb454');

  // Robot gardener (difference: eye colour)
  robot(p, 58, 48, B ? '#ff8fc0' : '#6ee7ff');

  // Sunflower (difference: petal count)
  growPod(p, 76, 62);
  p.curve([[76, 56], [77, 50], [76, 44]], '#2e9d5b', 1.3);
  p.ellipse(72.6, 52, 3.2, 1.4, '#35b06a', -0.6);
  p.ellipse(79.6, 54, 3.2, 1.4, '#35b06a', 0.6);
  const petals = B ? 8 : 13;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    p.ellipse(76 + Math.cos(a) * 4.6, 41 + Math.sin(a) * 4.6, 2.5, 1.25, '#ffc93c', a);
  }
  p.circle(76, 41, 3.5, '#7a4a1e');
  for (const [dx, dy] of [[-1.4, -1], [0.6, -1.6], [1.6, 0.4], [-0.8, 1.2], [0.9, 1.4]])
    p.circle(76 + dx, 41 + dy, 0.5, '#5d3714');

  // Sprout tray (difference: extra leaf)
  p.rect(32, 66, 12, 3.4, '#8a5a34', 0.6);
  p.rect(32, 66, 12, 1.2, '#5d3a20');
  p.curve([[38, 66], [38, 61.5]], '#2e9d5b', 0.95);
  p.ellipse(35.8, 61.4, 2.5, 1.15, '#35b06a', -0.55);
  p.ellipse(40.2, 61.4, 2.5, 1.15, '#35b06a', 0.55);
  if (B) p.ellipse(38, 59.2, 1.25, 2.4, '#57cc7f');

  // Watering can (difference: colour)
  const can = B ? '#ff8c42' : '#3a86ff';
  p.path([[62, 67], [62, 62.5], [70, 62.5], [70, 67]], can);
  p.curve([[62, 64], [58.6, 62.4], [57.6, 60.6]], can, 1.7);
  p.circle(57.4, 60.2, 1.25, can);
  p.curve([[70, 63.4], [73, 64.4], [70.2, 66.6]], can, 1.1);
  p.rect(64.4, 60.9, 3.2, 1.7, can, 0.6);
  for (const [x, y] of [[55.8, 63.4], [54.6, 65.8], [56.4, 67]]) p.circle(x, y, 0.55, '#8be0ff');

  // Hanging grow lights
  for (const x of [34, 66]) {
    p.line(x, 17, x, 26, 'rgba(200,220,255,0.7)', 0.5);
    p.path([[x - 3.4, 29], [x - 1.6, 25.8], [x + 1.6, 25.8], [x + 3.4, 29]], '#ffd98a');
    p.ellipse(x, 31.4, 5.4, 2.2, 'rgba(255,220,140,0.30)');
  }
  // Floating water droplets (zero-g charm)
  for (const [x, y] of [[46, 38], [88, 34], [10, 40], [50, 52]]) {
    p.circle(x, y, 1.05, 'rgba(150,225,255,0.8)');
    p.circle(x - 0.35, y - 0.35, 0.32, '#ffffff');
  }
  p.done();
}

function growPod(p, x, baseY) {
  p.path([[x - 5.4, baseY - 6], [x + 5.4, baseY - 6], [x + 4.2, baseY], [x - 4.2, baseY]], '#c65d3a');
  p.rect(x - 6, baseY - 7.4, 12, 1.9, '#e07a4e', 0.6);
  p.ellipse(x, baseY - 6.6, 4.9, 1, '#4a2c18');
}

function tomato(p, x, y, color) {
  p.circle(x, y, 2.7, color);
  p.circle(x - 0.9, y - 0.9, 0.75, 'rgba(255,255,255,0.65)');
  p.star(x, y - 2.7, 1.15, '#2e9d5b');
}

function robot(p, x, y, eyeColor) {
  // Hover base + body
  p.ellipse(x, y + 13.4, 5.6, 1.7, 'rgba(110,231,255,0.45)');
  p.rect(x - 4.6, y + 3.4, 9.2, 8.6, '#dfe6f2', 2.2);
  p.circle(x, y + 7.6, 1.9, '#6ee7c8');
  p.star(x, y + 7.6, 1.05, '#0f7a5c');
  // Arms: one waving, one holding a trowel
  p.curve([[x - 4.4, y + 5], [x - 8, y + 2], [x - 8.6, y - 2.4]], '#aebad2', 2);
  p.circle(x - 8.6, y - 3.2, 1.7, '#dfe6f2');
  p.curve([[x + 4.4, y + 5.4], [x + 8.2, y + 7.4], [x + 9.6, y + 10.6]], '#aebad2', 2);
  p.tri(x + 9.6, y + 10.6, x + 12.6, y + 12.6, x + 9, y + 13.4, '#8fa3c8');
  // Head
  p.rect(x - 5.6, y - 7.6, 11.2, 9.6, '#eef2fa', 3);
  p.rect(x - 4.4, y - 6.2, 8.8, 6.6, '#1d2a4a', 2.4);
  p.circle(x - 2, y - 3.4, 1.25, eyeColor);
  p.circle(x + 2, y - 3.4, 1.25, eyeColor);
  p.curve([[x - 1.8, y - 0.6], [x, y + 0.5], [x + 1.8, y - 0.6]], eyeColor, 0.65);
  p.line(x, y - 7.6, x, y - 10.8, '#aebad2', 0.8);
  p.circle(x, y - 11.6, 1.15, '#ffd166');
  p.circle(x - 5.9, y - 3, 1.35, '#ffb454');
  p.circle(x + 5.9, y - 3, 1.35, '#ffb454');
}

function cat(p, x, y) {
  p.ellipse(x, y + 2.6, 3.9, 2.3, '#f2a65a');
  p.circle(x - 2.8, y, 2.15, '#f2a65a');
  p.tri(x - 4.6, y - 1.4, x - 4.4, y - 3.8, x - 2.9, y - 2, '#f2a65a');
  p.tri(x - 2.2, y - 2, x - 1.2, y - 3.9, x - 0.9, y - 1.4, '#f2a65a');
  p.curve([[x - 3.9, y - 0.2], [x - 3.2, y + 0.3], [x - 2.5, y - 0.2]], '#7a4a1e', 0.45);
  p.curve([[x - 2, y - 0.2], [x - 1.3, y + 0.3], [x - 0.6, y - 0.2]], '#7a4a1e', 0.45);
  p.circle(x - 2.3, y + 0.9, 0.34, '#e5638c');
  p.curve([[x + 3.6, y + 2.2], [x + 5.6, y + 0.6], [x + 5.2, y - 1.8]], '#f2a65a', 1.5);
  for (const dx of [-0.6, 1.4]) p.line(x + dx, y + 0.9, x + dx, y + 3.6, '#d9833a', 0.8);
}
