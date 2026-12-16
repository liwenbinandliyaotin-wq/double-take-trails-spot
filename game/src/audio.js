// Tiny WebAudio sound effects, synthesised live: no audio files needed.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is a garnish, never a blocker */ }
}

export function playFound(combo = 0) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, 'triangle', 0.16);
  tone(base * 1.5, 0.09, 0.22, 'triangle', 0.14);
}

export function playMistake() {
  tone(180, 0, 0.22, 'sawtooth', 0.07);
  tone(140, 0.08, 0.26, 'sawtooth', 0.06);
}

export function playHint() {
  tone(980, 0, 0.14, 'sine', 0.1);
  tone(1320, 0.12, 0.2, 'sine', 0.09);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.15));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.32, 'triangle', 0.12));
}

export function playClick() { tone(520, 0, 0.07, 'triangle', 0.08); }
