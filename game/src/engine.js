// Pure game rules for Double Take Trails: hit-testing, scoring, stars.
// No DOM here, so the same module runs in the browser and in Node tests.

export const MAX_MISTAKES = 5;
export const HINT_COST = 150;
export const MISTAKE_COST = 100;
export const FIND_POINTS = 500;

/** Nearest unfound difference within its radius of (x, y), or null. */
export function findDifferenceAt(scene, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.differences) {
    if (foundIds.has(diff.id)) continue;
    // Panel aspect matches the canvas, so units are square on screen.
    const dx = x - diff.x;
    const dy = y - diff.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/** True when (x, y) lands on an already-found difference (a free click). */
export function isAlreadyFound(scene, foundIds, x, y) {
  return scene.differences.some((diff) => {
    if (!foundIds.has(diff.id)) return false;
    const dy = y - diff.y;
    return Math.hypot(x - diff.x, dy) <= diff.r;
  });
}

export function remainingCount(scene, foundIds) {
  return scene.differences.length - foundIds.size;
}

export function isSceneComplete(scene, foundIds) {
  return remainingCount(scene, foundIds) === 0;
}

/**
 * Score for one scene: finds pay out, speed adds a bonus, mistakes and
 * hints cost. Never negative.
 */
export function sceneScore({ found, secondsLeft, mistakes, hintsUsed }) {
  const raw =
    found * FIND_POINTS +
    Math.max(0, secondsLeft) * 5 -
    mistakes * MISTAKE_COST -
    hintsUsed * HINT_COST;
  return Math.max(0, Math.round(raw));
}

/** 1-3 stars: flawless and fast earns three. */
export function starRating({ mistakes, hintsUsed, secondsLeft, timeLimit }) {
  if (mistakes === 0 && hintsUsed === 0 && secondsLeft > timeLimit * 0.25) return 3;
  if (mistakes <= 2 && hintsUsed <= 1) return 2;
  return 1;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Pick the next hint target: the first unfound difference, deterministically. */
export function nextHint(scene, foundIds) {
  return scene.differences.find((diff) => !foundIds.has(diff.id)) ?? null;
}
