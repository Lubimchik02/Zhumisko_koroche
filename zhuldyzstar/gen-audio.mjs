// Generates an original music bed + sound effects synced to the video events.
// Output: out/audio.wav (27 s, 44.1 kHz, stereo, 16-bit)
import fs from 'fs';

const SR = 44100;
const DUR = 27;
const N = SR * DUR;
const L = new Float32Array(N);
const R = new Float32Array(N);
const FPS = 30;

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const synth = (dur, fn) => {
  const n = Math.floor(dur * SR);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = fn(i / SR, i);
  return b;
};
const add = (t0, buf, gain = 1, pan = 0) => {
  const s = Math.floor(t0 * SR);
  const gl = gain * Math.min(1, 1 - pan);
  const gr = gain * Math.min(1, 1 + pan);
  for (let i = 0; i < buf.length; i++) {
    const j = s + i;
    if (j < 0 || j >= N) continue;
    L[j] += buf[i] * gl;
    R[j] += buf[i] * gr;
  }
};
const atk = (t, a = 0.004) => Math.min(1, t / a);
const TAU = Math.PI * 2;

// ---------- instruments ----------
const bell = (m, dur = 0.7, decay = 6) => {
  const f = mtof(m);
  return synth(dur, (t) => atk(t) * Math.exp(-t * decay) * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.01 * t) * Math.exp(-t * 8) + 0.15 * Math.sin(TAU * f * 3.98 * t) * Math.exp(-t * 14)));
};
const pluck = (m, dur = 0.35) => {
  const f = mtof(m);
  return synth(dur, (t) => {
    const ph = (f * t) % 1;
    const tri = 4 * Math.abs(ph - 0.5) - 1;
    return atk(t, 0.003) * Math.exp(-t * 10) * tri;
  });
};
const bass = (m, dur = 0.42) => {
  const f = mtof(m);
  return synth(dur, (t) => atk(t, 0.01) * Math.exp(-t * 3.5) * Math.min(1, (dur - t) / 0.03) * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t)));
};
const kick = () =>
  synth(0.3, (t) => {
    const k = 30;
    const ph = TAU * (50 * t + (100 / k) * (1 - Math.exp(-k * t)));
    return Math.exp(-t * 11) * Math.sin(ph);
  });
const hat = () => {
  let prev = 0;
  return synth(0.05, (t) => {
    const x = rnd();
    const y = x - prev;
    prev = x;
    return Math.exp(-t * 70) * y * 0.5;
  });
};
const clap = () => {
  let lp = 0;
  return synth(0.18, (t) => {
    const x = rnd();
    lp += 0.35 * (x - lp);
    return Math.exp(-t * 22) * (x - lp) * 0.9;
  });
};

// ---------- sound effects ----------
const pop = (p = 1) =>
  synth(0.13, (t) => atk(t, 0.002) * Math.exp(-t * 28) * Math.sin(TAU * (300 * p * t + 3000 * p * t * t)));
const boing = (p = 1) => {
  let ph = 0;
  return synth(0.38, (t) => {
    const f = 190 * p * (1 + 0.35 * Math.exp(-t * 7) * Math.sin(TAU * 13 * t));
    ph += (TAU * f) / SR;
    return atk(t) * Math.exp(-t * 7) * Math.sin(ph);
  });
};
const whoosh = (dur = 0.45, up = true) => {
  let y = 0;
  return synth(dur, (t) => {
    const u = t / dur;
    const a = 0.03 + 0.35 * (up ? u : 1 - u) * Math.sin(Math.PI * u);
    y += a * (rnd() - y);
    return Math.sin(Math.PI * u) * y * 1.6;
  });
};
const click = () => synth(0.05, (t) => Math.exp(-t * 90) * (Math.sin(TAU * 1300 * t) * 0.6 + rnd() * 0.4));
const tok = () => synth(0.12, (t) => Math.exp(-t * 45) * Math.sin(TAU * (520 - 1500 * t) * t));
const scribble = (dur) => {
  let a = 0;
  let b = 0;
  return synth(dur, (t) => {
    const x = rnd();
    a += 0.5 * (x - a);
    b += 0.08 * (a - b);
    const mod = 0.4 + 0.6 * Math.abs(Math.sin(TAU * 4.5 * t));
    const fade = Math.min(1, t / 0.05, (dur - t) / 0.08);
    return (a - b) * mod * fade * 0.9;
  });
};
const swish = () => {
  let y = 0;
  return synth(0.25, (t) => {
    y += 0.25 * (rnd() - y);
    return Math.sin((Math.PI * t) / 0.25) * y;
  });
};

// ---------- music: 120 BPM, C – G – Am – F ----------
const BEAT = 0.5;
const BAR = BEAT * 4;
const prog = [
  {root: 48, tri: [60, 64, 67], mel: [72, 76, 79, 84]},
  {root: 43, tri: [59, 62, 67], mel: [71, 74, 79, 83]},
  {root: 45, tri: [60, 64, 69], mel: [72, 76, 81, 84]},
  {root: 41, tri: [60, 65, 69], mel: [72, 77, 81, 84]},
];
const melPattern = [0, 2, 1, 3, 2, 1, 0, 2];
const M = 0.42; // music bus gain
const BARS = 13;
for (let b = 0; b < BARS; b++) {
  const ch = prog[b % 4];
  const t0 = b * BAR;
  for (let q = 0; q < 4; q++) {
    const tq = t0 + q * BEAT;
    if (q === 0 || q === 2) add(tq, kick(), 0.55 * M);
    if (q === 1 || q === 3) add(tq, clap(), 0.22 * M, 0.1);
    add(tq + BEAT / 2, hat(), 0.35 * M, 0.3);
    add(tq + BEAT / 2, hat(), 0.18 * M, -0.3);
    if (q === 0 || q === 2) add(tq, bass(ch.root), 0.6 * M);
    if (q === 3) add(tq + BEAT / 2, bass(ch.root + 7, 0.22), 0.4 * M);
    ch.tri.forEach((n, k) => add(tq + BEAT / 2, pluck(n), 0.13 * M, (k - 1) * 0.4));
  }
  // light melody (8ths in first half of the bar, quarters in second) — leaves room for SFX
  for (let e = 0; e < 8; e++) {
    if (e >= 4 && e % 2 === 1) continue;
    const n = ch.mel[melPattern[(e + b) % 8]];
    add(t0 + e * (BEAT / 2), bell(n, 0.5, 7), 0.16 * M, 0.15);
  }
}
// ending chord
const endT = BARS * BAR; // 26 s
add(endT, kick(), 0.55 * M);
add(endT, bass(48, 1.0), 0.6 * M);
[72, 76, 79, 84].forEach((n, k) => add(endT + k * 0.03, bell(n, 1.0, 3.5), 0.18 * M, (k - 1.5) * 0.3));

// ---------- SFX timeline (frames) ----------
const S = 0.7; // sfx bus gain
const at = (frame, buf, gain = 1, pan = 0) => add(frame / FPS, buf, gain * S, pan);

// Hook
at(0, whoosh(0.35, true), 0.7);
at(3, pop(0.8), 0.8);
[3, 6, 9, 12, 15].forEach((f, i) => at(f + 4, pop(1 + i * 0.12), 0.55, (i % 2 ? 0.4 : -0.4)));
at(4, pop(1.4), 0.5);
at(10, pop(1.6), 0.6);
// star jumps between scenes
[68, 160, 250, 340, 415, 505, 598, 688].forEach((f) => at(f, whoosh(0.5, true), 0.55));
// headers
[75, 165, 255, 345, 420, 510].forEach((f) => at(f + 3, pop(1.25), 0.55));
// Оқу
[91, 98, 105].forEach((f, i) => at(f, boing(1 + i * 0.15), 0.6, (i - 1) * 0.5));
at(113, swish(), 0.5);
[121, 126, 131].forEach((f, i) => at(f, bell(84 + i * 3, 0.3, 12), 0.25));
// Жазу
at(168, pop(0.9), 0.45);
at(173, scribble((209 - 173) / FPS), 0.5, -0.1);
at(211, scribble((245 - 211) / FPS), 0.5, 0.1);
// Математика
[270, 286, 291].forEach((f, i) => at(f, boing(1.1 + i * 0.1), 0.55, [-0.5, 0, 0.3][i]));
at(272, pop(1.3), 0.4);
at(292, pop(1.3), 0.4);
at(304, bell(88, 0.9, 4), 0.45, 0.5);
at(306, bell(95, 0.7, 5), 0.25, 0.5);
// Логика
[363, 369, 375, 381].forEach((f, i) => at(f, click(), 0.7, [-0.5, 0.5, -0.5, 0.5][i]));
at(388, bell(84, 0.9, 4), 0.4);
at(390, bell(91, 0.8, 4), 0.3);
// Тіл
[428, 442, 456].forEach((f, i) => at(f, pop(1.5 + i * 0.2), 0.6, [-0.4, 0.4, -0.4][i]));
// Үйірмелер
at(516, pop(1.1), 0.5, -0.4);
at(522, pop(1.3), 0.5, 0.4);
[552, 580].forEach((f) => at(f, tok(), 0.7, -0.4));
// Мектепке дайынбыз!
at(616, pop(0.7), 0.6);
[72, 76, 79, 84, 88].forEach((n, i) => at(620 + i * 2.2, bell(n, 0.9, 4), 0.32, (i - 2) * 0.3));
for (let i = 0; i < 10; i++) at(622 + i * 2.5, bell(96 + ((i * 5) % 7), 0.25, 14), 0.12, ((i % 3) - 1) * 0.6);
// CTA
at(694, pop(0.9), 0.6);
[704, 710].forEach((f) => at(f, pop(1.4), 0.4));
at(718, bell(91, 0.9, 4), 0.35);
at(720, bell(96, 0.9, 4), 0.3);
at(728, pop(1.7), 0.35);

// ---------- master: fade, soft clip, write ----------
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fade = Math.min(1, (DUR - t) / 0.8, t / 0.01);
  L[i] = Math.tanh(L[i] * fade * 1.1);
  R[i] = Math.tanh(R[i] * fade * 1.1);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4);
}
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/audio.wav', buf);
console.log('ok, peak', peak.toFixed(3));
