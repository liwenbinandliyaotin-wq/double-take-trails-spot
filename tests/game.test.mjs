// Invariant tests for Double Take Trails. Run: node --test "tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, PANEL, totalDifferences } from '../game/src/scenes.js';
import {
  MAX_MISTAKES, findDifferenceAt, isAlreadyFound, remainingCount,
  isSceneComplete, sceneScore, starRating, formatClock, nextHint,
} from '../game/src/engine.js';

test('three scenes, each with 7-9 differences, 25 in total', () => {
  assert.equal(SCENES.length, 3);
  for (const scene of SCENES) {
    assert.ok(scene.differences.length >= 7 && scene.differences.length <= 9,
      `${scene.id} has ${scene.differences.length}`);
  }
  assert.equal(totalDifferences(), 25);
});

test('difference ids are unique and inside the panel with sane radii', () => {
  const ids = new Set();
  for (const scene of SCENES) {
    for (const diff of scene.differences) {
      assert.ok(!ids.has(`${scene.id}:${diff.id}`), `duplicate ${diff.id}`);
      ids.add(`${scene.id}:${diff.id}`);
      assert.ok(diff.x > 0 && diff.x < PANEL.width, `${diff.id} x`);
      assert.ok(diff.y > 0 && diff.y < PANEL.height, `${diff.id} y`);
      assert.ok(diff.r >= 5 && diff.r <= 10, `${diff.id} radius ${diff.r}`);
      assert.ok(diff.label.length > 8, `${diff.id} needs a player-facing label`);
    }
  }
});

test('differences in a scene do not overlap each other', () => {
  for (const scene of SCENES) {
    const diffs = scene.differences;
    for (let i = 0; i < diffs.length; i++) {
      for (let j = i + 1; j < diffs.length; j++) {
        const dist = Math.hypot(diffs[i].x - diffs[j].x, diffs[i].y - diffs[j].y);
        assert.ok(dist > (diffs[i].r + diffs[j].r) * 0.55,
          `${scene.id}: ${diffs[i].id} too close to ${diffs[j].id} (${dist.toFixed(1)})`);
      }
    }
  }
});

test('clicking a difference centre finds exactly that difference', () => {
  for (const scene of SCENES) {
    for (const diff of scene.differences) {
      const hit = findDifferenceAt(scene, new Set(), diff.x, diff.y);
      assert.equal(hit?.id, diff.id, `${scene.id}/${diff.id}`);
    }
  }
});

test('clicking empty corners finds nothing', () => {
  for (const scene of SCENES) {
    assert.equal(findDifferenceAt(scene, new Set(), 1, 72), null, scene.id);
  }
});

test('found differences stop matching and count as already-found', () => {
  const scene = SCENES[0];
  const first = scene.differences[0];
  const found = new Set([first.id]);
  assert.equal(findDifferenceAt(scene, found, first.x, first.y), null);
  assert.ok(isAlreadyFound(scene, found, first.x, first.y));
  assert.equal(remainingCount(scene, found), scene.differences.length - 1);
});

test('win condition needs every difference', () => {
  for (const scene of SCENES) {
    const found = new Set(scene.differences.map((d) => d.id));
    assert.ok(isSceneComplete(scene, found));
    found.delete(scene.differences[0].id);
    assert.ok(!isSceneComplete(scene, found));
    assert.equal(remainingCount(scene, found), 1);
  }
});

test('hint always points at an unfound difference, then none', () => {
  const scene = SCENES[2];
  const found = new Set();
  for (let i = 0; i < scene.differences.length; i++) {
    const hint = nextHint(scene, found);
    assert.ok(hint && !found.has(hint.id));
    found.add(hint.id);
  }
  assert.equal(nextHint(scene, found), null);
});

test('score rewards finds and speed, punishes mistakes and hints, floors at 0', () => {
  const clean = sceneScore({ found: 8, secondsLeft: 120, mistakes: 0, hintsUsed: 0 });
  const sloppy = sceneScore({ found: 8, secondsLeft: 120, mistakes: 3, hintsUsed: 2 });
  assert.ok(clean > sloppy);
  assert.equal(clean, 8 * 500 + 600);
  assert.equal(sceneScore({ found: 0, secondsLeft: 0, mistakes: 99, hintsUsed: 99 }), 0);
});

test('star rating: flawless fast is 3, sloppy is 1', () => {
  assert.equal(starRating({ mistakes: 0, hintsUsed: 0, secondsLeft: 100, timeLimit: 240 }), 3);
  assert.equal(starRating({ mistakes: 1, hintsUsed: 1, secondsLeft: 10, timeLimit: 240 }), 2);
  assert.equal(starRating({ mistakes: MAX_MISTAKES - 1, hintsUsed: 3, secondsLeft: 5, timeLimit: 240 }), 1);
});

test('clock formatting', () => {
  assert.equal(formatClock(240), '4:00');
  assert.equal(formatClock(187), '3:07');
  assert.equal(formatClock(9.2), '0:10');
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(-5), '0:00');
});

test('time limits shrink as scenes get harder', () => {
  assert.ok(SCENES[0].timeLimit > SCENES[1].timeLimit);
  assert.ok(SCENES[1].timeLimit > SCENES[2].timeLimit);
});
