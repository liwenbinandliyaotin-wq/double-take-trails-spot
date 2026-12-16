// Tiny canvas drawing helpers shared by the three scene painters.
// All coordinates are in the normalised 100 x 74 panel space; the painter
// scales the context so x and y units cover the canvas exactly.

export function makePainter(ctx, width, height) {
  const sx = width / 100;
  const sy = height / 74;
  ctx.save();
  ctx.scale(sx, sy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return {
    ctx,
    done() { ctx.restore(); },
    fill(color) { ctx.fillStyle = color; },
    stroke(color, w = 0.7) { ctx.strokeStyle = color; ctx.lineWidth = w; },
    circle(x, y, r, color) {
      ctx.beginPath(); ctx.arc(x, y, r * (74 / 100) * (100 / 74), 0, Math.PI * 2);
      // Radius is in x-units; compensate so circles stay round.
      ctx.fillStyle = color; ctx.fill();
    },
    ellipse(x, y, rx, ry, color, rot = 0) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
    },
    rect(x, y, w, h, color, r = 0) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = color; ctx.fill();
    },
    tri(x1, y1, x2, y2, x3, y3, color) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    },
    line(x1, y1, x2, y2, color, w = 0.8) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
    },
    path(points, color, close = true) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      if (close) ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
    },
    curve(points, color, w = 0.8) {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const [x, y] = points[i];
        const [nx, ny] = points[i + 1];
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      ctx.lineTo(points.at(-1)[0], points.at(-1)[1]);
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
    },
    gradient(x0, y0, x1, y1, stops) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      for (const [at, color] of stops) g.addColorStop(at, color);
      return g;
    },
    star(x, y, r, color) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad * 1.35;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    },
  };
}

/** Deterministic pseudo-random from a seed, so both panels match exactly. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
