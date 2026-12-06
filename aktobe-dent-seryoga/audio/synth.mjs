// Синтез звука для ролика про Серёгу: спокойная фоновая музыка + эффекты на события.
// Запуск: node audio/synth.mjs out/sound.wav
import fs from "node:fs";

const SR = 44100;
const FPS = 30;
const TOTAL_FRAMES = 1410;
const DUR = TOTAL_FRAMES / FPS;
const N = Math.ceil(DUR * SR);
const music = new Float32Array(N);
const sfx = new Float32Array(N);

// детерминированный шум
let seed = 12345;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff * 2 - 1;
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const TAU = Math.PI * 2;

const add = (buf, t0, len, fn) => {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(len * SR);
  for (let i = 0; i < n; i++) {
    const j = s0 + i;
    if (j < 0 || j >= N) continue;
    buf[j] += fn(i / SR);
  }
};

// ---------- инструменты ----------
const pluck = (buf, t0, freq, amp, decay = 0.35) =>
  add(buf, t0, decay * 5, (t) => {
    const e = Math.min(1, t / 0.004) * Math.exp(-t / decay);
    return amp * e * (Math.sin(TAU * freq * t) + 0.35 * Math.sin(TAU * 2 * freq * t) + 0.12 * Math.sin(TAU * 3 * freq * t));
  });

const bass = (buf, t0, freq, amp) =>
  add(buf, t0, 1.2, (t) => amp * Math.min(1, t / 0.01) * Math.exp(-t / 0.35) * Math.sin(TAU * freq * t));

const shaker = (buf, t0, amp) => {
  let prev = 0;
  add(buf, t0, 0.06, (t) => {
    const x = rnd();
    const hp = x - prev; // грубый фильтр высоких частот
    prev = x;
    return amp * hp * Math.exp(-t / 0.018);
  });
};

// ---------- эффекты ----------
const pop = (t0, amp = 0.35) =>
  add(sfx, t0, 0.12, (t) => {
    const f = 300 + 600 * Math.exp(-t / 0.02);
    return amp * Math.exp(-t / 0.035) * Math.sin(TAU * f * t);
  });

const whoosh = (t0, len = 0.35, amp = 0.35) => {
  let lp = 0;
  add(sfx, t0, len, (t) => {
    const p = t / len;
    const cutoff = 0.02 + 0.25 * Math.sin(Math.PI * p); // «открывается» и «закрывается»
    lp += cutoff * (rnd() - lp);
    return amp * Math.sin(Math.PI * p) ** 2 * lp * 2.2;
  });
};

const riser = (t0, len, amp = 0.25) => {
  let lp = 0;
  add(sfx, t0, len, (t) => {
    const p = t / len;
    lp += (0.01 + 0.3 * p * p) * (rnd() - lp);
    return amp * p * p * lp * 2.5;
  });
};

// один чистый «вжух»: нарастает по ходу наезда и быстро гаснет в конце (без хвоста)
const swoop = (t0, len, amp = 0.3) => {
  let lp = 0;
  let lp2 = 0;
  add(sfx, t0, len + 0.06, (t) => {
    const p = Math.min(1, t / len);
    lp += (0.015 + 0.2 * p * p) * (rnd() - lp);
    lp2 += 0.5 * (lp - lp2); // второй фильтр — мягче, без шипения
    const env = t < len ? p * p : Math.max(0, 1 - (t - len) / 0.06);
    return amp * env * lp2 * 2.4;
  });
};

const ding = (t0, freq = 1318.5, amp = 0.22) =>
  add(sfx, t0, 1.0, (t) => {
    const e = Math.min(1, t / 0.002) * Math.exp(-t / 0.28);
    return amp * e * (Math.sin(TAU * freq * t) + 0.3 * Math.sin(TAU * freq * 2.76 * t));
  });

const nope = (t0, amp = 0.16) => {
  for (const d of [0, 0.13]) {
    let lp = 0;
    add(sfx, t0 + d, 0.1, (t) => {
      const sq = Math.sign(Math.sin(TAU * 150 * t));
      lp += 0.08 * (sq - lp);
      return amp * Math.exp(-t / 0.06) * lp;
    });
  }
};

const thud = (t0, amp = 0.45) =>
  add(sfx, t0, 0.25, (t) => {
    const f = 60 + 80 * Math.exp(-t / 0.03);
    return amp * Math.exp(-t / 0.08) * Math.sin(TAU * f * t);
  });

const drip = (t0, amp = 0.18) =>
  add(sfx, t0, 0.08, (t) => {
    const f = 500 + 900 * (t / 0.08);
    return amp * Math.exp(-t / 0.03) * Math.sin(TAU * f * t);
  });

const crunch = (t0, amp = 0.2) =>
  add(sfx, t0, 0.07, (t) => amp * Math.exp(-t / 0.02) * rnd());

const alert = (t0, amp = 0.2) =>
  add(sfx, t0, 0.6, (t) => {
    const e = Math.min(1, t / 0.01) * Math.exp(-t / 0.18);
    return amp * e * (Math.sin(TAU * 440 * t) + 0.5 * Math.sin(TAU * 466.2 * t));
  });

const chime = (t0) => [84, 88, 91, 96].forEach((m, i) => ding(t0 + i * 0.09, mtof(m), 0.16));

// ---------- музыка: 100 BPM, C – Am – F – G ----------
const BEAT = 0.6;
const BAR = BEAT * 4;
const CHORDS = [
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
];
for (let bar = 0; bar * BAR < DUR; bar++) {
  const t = bar * BAR;
  const ch = CHORDS[bar % 4];
  // мягкие аккорды на 1 и 3 доли
  for (const b of [0, 2]) ch.forEach((m, i) => pluck(music, t + b * BEAT + i * 0.025, mtof(m), 0.05, 0.5));
  // арпеджио восьмыми октавой выше
  const arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12];
  for (let k = 0; k < 8; k++) pluck(music, t + k * BEAT / 2, mtof(arp[k % 4]), 0.03, 0.18);
  // бас
  bass(music, t, mtof(ch[0] - 24), 0.16);
  bass(music, t + 2 * BEAT, mtof(ch[0] - 24), 0.12);
  // шейкер на слабые восьмые
  for (let k = 0; k < 8; k++) if (k % 2) shaker(music, t + k * BEAT / 2, 0.05);
}

// ---------- события (кадры ролика, 30 к/с) ----------
const T = (frame) => frame / FPS;
// S1 0–120
pop(T(4), 0.3);
whoosh(T(58), 0.25, 0.25);
// S2 120–270
whoosh(T(116), 0.35);
pop(T(126));
// S3 270–390: залёт в рот
swoop(T(272), T(48), 0.32); // заканчивается ровно на склейке (кадр 320)
// S4 390–510: наезд на зуб, находка
whoosh(T(390), 0.6, 0.3);
alert(T(420));
pop(T(424), 0.25);
// S5 510–810
whoosh(T(506), 0.35);
pop(T(560), 0.25);
thud(T(574));
[575, 581, 587].forEach((f) => pop(T(f), 0.22));
for (let f = 605; f < 655; f += 6) crunch(T(f), 0.12);
for (let f = 635; f < 700; f += 10) drip(T(f));
thud(T(660), 0.35);
whoosh(T(702), 0.3, 0.25);
[709, 731, 753, 775].forEach((f) => pop(T(f), 0.25));
// S6 810–1080: галочки
whoosh(T(806), 0.35);
[859, 899, 939, 979].forEach((f) => ding(T(f + 8)));
// S7 1080–1260: крестики
whoosh(T(1076), 0.35);
[1123, 1150, 1177, 1204].forEach((f) => nope(T(f + 8)));
// S8 1260–1410: финал
whoosh(T(1256), 0.35);
chime(T(1260 + 14)); // превращение Серёги (кадр 20 сцены, звон начинается чуть раньше вспышки)
pop(T(1260 + 45), 0.25); // плашка «Запишись на осмотр»

// ---------- сведение ----------
const out = new Int16Array(N);
const fadeOut = 1.5 * SR;
for (let i = 0; i < N; i++) {
  const m = music[i] * 0.45; // музыка тише эффектов примерно на 6 дБ
  let v = m + sfx[i];
  if (i > N - fadeOut) v *= (N - i) / fadeOut;
  const fadeIn = Math.min(1, i / (0.05 * SR));
  v = Math.tanh(v * fadeIn * 1.2);
  out[i] = Math.round(v * 30000);
}

// WAV
const outPath = process.argv[2] || "sound.wav";
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + N * 2, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(N * 2, 40);
fs.writeFileSync(outPath, Buffer.concat([header, Buffer.from(out.buffer)]));
console.log(`OK ${outPath} ${DUR.toFixed(2)}s`);
