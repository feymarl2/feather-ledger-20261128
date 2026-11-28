// Tiny WebAudio storybook sounds: gobbles, chimes, knife whooshes, and a win jingle. No audio files.

let ctx = null;
let muted = false;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) ctx = new AC();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type, gainPeak, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function noiseBurst(seconds, gainPeak, filterFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  feather() { tone(880, 0.12, 'sine', 0.12, 1320); },
  corn() { tone(660, 0.1, 'triangle', 0.12, 990); },
  burst() { noiseBurst(0.25, 0.16, 900); tone(520, 0.18, 'triangle', 0.08, 260); },
  gobble() { tone(300, 0.09, 'square', 0.05, 180); setTimeout(() => tone(340, 0.09, 'square', 0.05, 190), 90); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.14, 90); },
  knife() { noiseBurst(0.18, 0.14, 2600); },
  stamp() { tone(140, 0.14, 'sine', 0.2, 70); },
  upgrade() { tone(523, 0.12, 'triangle', 0.12); setTimeout(() => tone(784, 0.16, 'triangle', 0.12), 110); },
  caught() { tone(392, 0.2, 'triangle', 0.14); setTimeout(() => tone(311, 0.2, 'triangle', 0.14), 180); setTimeout(() => tone(233, 0.35, 'triangle', 0.14), 360); },
  escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.13), i * 120)); },
};
