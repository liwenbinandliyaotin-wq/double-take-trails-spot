// Double Take Trails — main controller.
// Wires the scene painters and pure rules (engine.js) to the page:
// two canvases, click-to-ring on either panel, timer, hearts, hints,
// score, star ratings and scene progression. ?shot=start|play|end
// freezes a representative state for screenshots.
import { SCENES } from './scenes.js';
import {
  MAX_MISTAKES, findDifferenceAt, isAlreadyFound, remainingCount,
  isSceneComplete, sceneScore, starRating, formatClock, nextHint,
} from './engine.js';
import { drawCabin } from './art-cabin.js';
import { drawReef } from './art-reef.js';
import { drawOrbit } from './art-orbit.js';
import * as sfx from './audio.js';

const PAINTERS = { cabin: drawCabin, reef: drawReef, orbit: drawOrbit };
const $ = (id) => document.getElementById(id);
const canvases = [$('leftCanvas'), $('rightCanvas')];

const state = {
  sceneIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsUsed: 0,
  secondsLeft: 0,
  score: 0,
  combo: 0,
  playing: false,
  hintPulse: null, // {diff, until}
  missMark: null, // {x, y, panel, until}
  rings: [], // {diff, bornAt} for the pop animation
  stars: {}, // sceneId -> best stars
  timerId: null,
  shotMode: false,
};

const scene = () => SCENES[state.sceneIndex];

// ---------- rendering ----------

function drawPanel(panel) {
  const canvas = canvases[panel];
  const ctx = canvas.getContext('2d');
  PAINTERS[scene().id](ctx, canvas.width, canvas.height, panel);
  const now = performance.now();
  const sx = canvas.width / 100;
  const sy = canvas.height / 74;

  // Found rings on both panels, with a little pop when first found.
  for (const diff of scene().differences) {
    if (!state.found.has(diff.id)) continue;
    const ring = state.rings.find((r) => r.diff.id === diff.id);
    const age = ring ? (now - ring.bornAt) / 1000 : 9;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
    ctx.beginPath();
    ctx.ellipse(diff.x * sx, diff.y * sy, diff.r * 0.92 * pop * sx, diff.r * 0.92 * pop * sy, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(63,217,126,0.95)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(diff.x * sx, diff.y * sy, diff.r * 0.92 * pop * sx, diff.r * 0.92 * pop * sy, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Check badge at the ring's top-right.
    const bx = (diff.x + diff.r * 0.68) * sx;
    const by = (diff.y - diff.r * 0.68) * sy;
    ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#3fd97e'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 7, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
    ctx.strokeStyle = '#08331a'; ctx.lineWidth = 4; ctx.stroke();
  }

  // Hint pulse: expanding dashed ring around one unfound difference.
  if (state.hintPulse && now < state.hintPulse.until) {
    const { diff } = state.hintPulse;
    const r = diff.r * (0.95 + 0.22 * Math.sin(now / 170));
    ctx.beginPath();
    ctx.ellipse(diff.x * sx, diff.y * sy, r * sx, r * sy, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.95)';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Mistake X where the player clicked.
  if (state.missMark && state.missMark.panel === panel && now < state.missMark.until) {
    const { x, y } = state.missMark;
    ctx.strokeStyle = 'rgba(255,93,108,0.95)';
    ctx.lineWidth = 7;
    for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(x * sx, y * sy);
      ctx.lineTo((x + dx * 2.6) * sx, (y + dy * 2.6) * sy);
      ctx.stroke();
    }
  }
}

function drawAll() {
  drawPanel(0);
  drawPanel(1);
}

function animate() {
  drawAll();
  const now = performance.now();
  const busy =
    (state.hintPulse && now < state.hintPulse.until) ||
    (state.missMark && now < state.missMark.until) ||
    state.rings.some((r) => now - r.bornAt < 400);
  if (busy) requestAnimationFrame(animate);
}

// ---------- HUD ----------

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
  $('status').textContent = text;
}

function refreshHud() {
  const s = scene();
  $('sceneSubtitle').textContent = `${s.title} — ${s.subtitle} · ${s.difficulty}`;
  $('remainCount').textContent = remainingCount(s, state.found);
  $('foundCount').textContent = state.found.size;
  $('totalCount').textContent = s.differences.length;
  $('timerValue').textContent = formatClock(state.secondsLeft);
  $('timerStat').classList.toggle('low', state.secondsLeft <= 30 && state.playing);
  const hearts = $('heartsValue');
  hearts.innerHTML = '';
  for (let i = 0; i < MAX_MISTAKES; i++) {
    const span = document.createElement('span');
    span.textContent = '♥';
    if (i >= MAX_MISTAKES - state.mistakes) span.className = 'lost';
    hearts.append(span);
  }
  $('scoreValue').textContent = state.score.toLocaleString('en-US');
  $('hintBtn').disabled = !state.playing || remainingCount(s, state.found) === 0;
  document.querySelectorAll('#sceneTabs button').forEach((btn, i) => {
    btn.classList.toggle('active', i === state.sceneIndex);
    const stars = state.stars[SCENES[i].id] ?? 0;
    btn.querySelector('.stars').textContent = stars ? '★'.repeat(stars) : '';
  });
}

// ---------- game flow ----------

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.combo = 0;
  state.secondsLeft = scene().timeLimit;
  state.playing = true;
  state.hintPulse = null;
  state.missMark = null;
  state.rings = [];
  if (!keepScore) state.score = 0;
  $('overlay').classList.remove('show');
  clearInterval(state.timerId);
  if (!state.shotMode) {
    state.timerId = setInterval(tick, 250);
  }
  setMessage(`Find ${scene().differences.length} differences in ${scene().title}!`);
  refreshHud();
  drawAll();
}

function tick() {
  if (!state.playing) return;
  state.secondsLeft = Math.max(0, state.secondsLeft - 0.25);
  if (state.secondsLeft <= 0) endScene(false, 'Time ran out!');
  refreshHud();
}

function endScene(won, headline) {
  state.playing = false;
  clearInterval(state.timerId);
  const s = scene();
  const gained = won
    ? sceneScore({ found: state.found.size, secondsLeft: state.secondsLeft, mistakes: state.mistakes, hintsUsed: state.hintsUsed })
    : state.found.size * 500;
  state.score += gained;
  let stars = 0;
  if (won) {
    stars = starRating({ mistakes: state.mistakes, hintsUsed: state.hintsUsed, secondsLeft: state.secondsLeft, timeLimit: s.timeLimit });
    state.stars[s.id] = Math.max(state.stars[s.id] ?? 0, stars);
    sfx.playWin();
  } else {
    sfx.playLose();
  }
  $('overlayTitle').textContent = headline;
  $('overlayStars').innerHTML = won
    ? '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`
    : '<span class="dim">★★★</span>';
  $('overlayText').textContent = won
    ? `All ${s.differences.length} differences found with ${formatClock(state.secondsLeft)} to spare · +${gained.toLocaleString('en-US')} points`
    : `You found ${state.found.size} of ${s.differences.length}. The rings show what you caught — try again!`;
  setMessage(won ? `Scene complete — ${stars} of 3 stars!` : headline, won ? 'good' : 'bad');
  $('nextBtn').textContent = state.sceneIndex < SCENES.length - 1 ? 'Next scene ▶' : '↻ Back to scene 1';
  $('overlay').classList.add('show');
  refreshHud();
  drawAll();
}

function handleClick(panel, event) {
  if (!state.playing) return;
  const rect = canvases[panel].getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 74;
  const s = scene();
  if (isAlreadyFound(s, state.found, x, y)) {
    setMessage('Already ringed — keep hunting!');
    return;
  }
  const diff = findDifferenceAt(s, state.found, x, y);
  if (diff) {
    state.found.add(diff.id);
    state.combo += 1;
    state.rings.push({ diff, bornAt: performance.now() });
    if (state.hintPulse?.diff.id === diff.id) state.hintPulse = null;
    sfx.playFound(state.combo);
    const left = remainingCount(s, state.found);
    setMessage(
      left === 0 ? 'That was the last one!' : `Found it! ${diff.label}. ${left} still hiding…`,
      'good',
    );
    refreshHud();
    animate();
    if (isSceneComplete(s, state.found)) {
      setTimeout(() => endScene(true, `${s.title} complete!`), 650);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.missMark = { x, y, panel, until: performance.now() + 900 };
    sfx.playMistake();
    const heartsLeft = MAX_MISTAKES - state.mistakes;
    setMessage(
      heartsLeft > 0 ? `No difference there — ${heartsLeft} ${heartsLeft === 1 ? 'heart' : 'hearts'} left.` : 'Out of hearts!',
      'bad',
    );
    refreshHud();
    animate();
    if (heartsLeft <= 0) setTimeout(() => endScene(false, 'Out of hearts!'), 700);
  }
}

function useHint() {
  if (!state.playing) return;
  const diff = nextHint(scene(), state.found);
  if (!diff) return;
  state.hintsUsed += 1;
  state.hintPulse = { diff, until: performance.now() + 1600 };
  sfx.playHint();
  setMessage('Hint: watch the golden ring… (−150 points)');
  refreshHud();
  animate();
}

// ---------- wiring ----------

function buildTabs() {
  const nav = $('sceneTabs');
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `${i + 1}. ${s.title} <small>(${s.differences.length})</small><span class="stars"></span>`;
    btn.addEventListener('click', () => { sfx.playClick(); startScene(i); });
    nav.append(btn);
  });
}

canvases.forEach((canvas, panel) => {
  canvas.addEventListener('click', (event) => handleClick(panel, event));
});
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startScene(state.sceneIndex));
$('againBtn').addEventListener('click', () => startScene(state.sceneIndex));
$('nextBtn').addEventListener('click', () => startScene((state.sceneIndex + 1) % SCENES.length));
$('soundBtn').addEventListener('click', () => {
  sfx.setMuted(!sfx.isMuted());
  $('soundBtn').textContent = sfx.isMuted() ? '🔇 Sound off' : '🔊 Sound on';
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '3') startScene(Number(key) - 1);
  else if (key === 'h') useHint();
  else if (key === 'r') startScene(state.sceneIndex);
  else if (key === 'm') $('soundBtn').click();
});

// ---------- screenshot states ----------
// ?shot=start  scene 1 mid-hunt (3 ringed, 5 hiding) — the cover
// ?shot=play   scene 2 mid-hunt (4 ringed, hint ring showing)
// ?shot=end    scene 3 complete, star card over the twin panels
function applyShot(shot) {
  state.shotMode = true;
  if (shot === 'start') {
    startScene(0);
    for (const id of ['moon', 'snowman-scarf', 'wreath']) {
      const diff = scene().differences.find((d) => d.id === id);
      state.found.add(id);
      state.rings.push({ diff, bornAt: performance.now() - 5000 });
    }
    state.secondsLeft = 187;
    state.score = 1500;
    setMessage('Found it! The door wreath bow changes colour. 5 still hiding…', 'good');
  } else if (shot === 'play') {
    startScene(1);
    for (const id of ['turtle-spots', 'clownfish', 'starfish', 'clam-pearl']) {
      const diff = scene().differences.find((d) => d.id === id);
      state.found.add(id);
      state.rings.push({ diff, bornAt: performance.now() - 5000 });
    }
    state.mistakes = 1;
    state.secondsLeft = 124;
    state.score = 3350;
    const diff = scene().differences.find((d) => d.id === 'chest');
    state.hintPulse = { diff, until: performance.now() + 60000 };
    setMessage('Hint: watch the golden ring… (−150 points)');
  } else if (shot === 'end') {
    startScene(2);
    for (const diff of scene().differences) {
      state.found.add(diff.id);
      state.rings.push({ diff, bornAt: performance.now() - 5000 });
    }
    state.secondsLeft = 96;
    state.score = 5200;
    endScene(true, 'Orbital Greenhouse complete!');
    return;
  }
  refreshHud();
  drawAll();
}

buildTabs();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
else startScene(0);
