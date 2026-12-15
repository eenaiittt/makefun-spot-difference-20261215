// Synthesized sound effects: no audio files, just WebAudio oscillators.
// A rising two-note chime climbs with the combo, a low buzz marks a miss,
// and a small arpeggio celebrates a finished scene.

let ctx = null;
let muted = false;

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const t = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function playFound(combo) {
  const base = 523 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
}

export function playMiss() {
  tone(160, 0, 0.2, 'square', 0.07);
  tone(120, 0.05, 0.22, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.12, 'triangle', 0.12);
  tone(1174, 0.09, 0.18, 'triangle', 0.12);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.3, 'triangle', 0.16));
}

export function playTick() {
  tone(1046, 0, 0.05, 'sine', 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
