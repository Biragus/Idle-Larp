// Synthesizes the music loop and sound effects. `npm run sound` rewrites assets/sound.
// Levels are baked in, because browsers on iPhone ignore volume changes.
import fs from 'node:fs';

const SR = 22050;
const dir = new URL('../assets/sound/', import.meta.url).pathname;
fs.mkdirSync(dir, { recursive: true });

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const osc = {
  sine: (p) => Math.sin(p * 2 * Math.PI),
  tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  pulse: (p) => (p % 1 < 0.25 ? 1 : -1),
};

/** Adds one note. With wrap, tails that run past the end land at the start, so loops are seamless. */
function note(buf, t, len, f, { wave = 'square', vol = 0.2, attack = 0.004, decay = 3, slide = 0, vib = 0, wrap = false } = {}) {
  const n = Math.floor(len * SR), at = Math.round(t * SR);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const s = i / SR, k = i / n;
    p += (f * 2 ** ((slide * k) / 12) * (1 + vib * Math.sin(s * 34) * Math.min(1, s * 5))) / SR;
    const env = Math.min(1, s / attack) * Math.exp(-decay * k) * Math.min(1, (n - i) / (0.006 * SR));
    const j = wrap ? (at + i) % buf.length : at + i;
    if (j < buf.length) buf[j] += osc[wave](p) * env * vol;
  }
}
function noise(buf, t, len, { vol = 0.2, decay = 6, high = false, wrap = false } = {}) {
  const n = Math.floor(len * SR), at = Math.round(t * SR);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const r = rnd(), v = high ? r - last : r;
    last = r;
    const j = wrap ? (at + i) % buf.length : at + i;
    if (j < buf.length) buf[j] += v * Math.exp((-decay * i) / n) * vol;
  }
}
/** One-pole low-pass, run twice around a loop so its state matches at the seam. */
function soften(buf, cutoff, loop) {
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  let y = 0;
  if (loop) for (const x of buf) y += a * (x - y);
  for (let i = 0; i < buf.length; i++) { y += a * (buf[i] - y); buf[i] = y; }
}
function write(name, buf, peak) {
  const max = buf.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
  const b = Buffer.alloc(44 + buf.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + buf.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(buf.length * 2, 40);
  buf.forEach((v, i) => b.writeInt16LE(Math.round((v / max) * peak * 32767), 44 + i * 2));
  fs.writeFileSync(`${dir}${name}.wav`, b);
  console.log(name, (buf.length / SR).toFixed(2) + 's', Math.round(b.length / 1024) + 'KB');
}
const secs = (s) => new Float64Array(Math.round(s * SR));

// ---------------------------------------------------------------- music: 16 lazy, slightly smug bars
{
  const beat = 60 / 96, bar = beat * 4, bars = 16;
  const buf = secs(bar * bars), w = { wrap: true };
  /** Sixteenth-note position with a little swing. */
  const at = (b, step) => b * bar + (step / 4) * beat + (step % 2 ? beat * 0.06 : 0);
  const CH = { // root (bass), voicing
    Am: [45, [60, 64, 67, 71]], D: [38, [60, 64, 66, 69]], G: [43, [59, 62, 66, 69]], C: [36, [59, 64, 67, 71]],
    Fs: [42, [57, 60, 64, 69]], B: [47, [57, 63, 66, 69]], Em: [40, [59, 62, 67, 71]],
  };
  const prog = ['Am', 'D', 'G', 'C', 'Fs', 'B', 'Em', 'Em', 'Am', 'D', 'G', 'C', 'Fs', 'B', 'Em', 'B'];
  // [bar, step, midi, length in steps]
  const tune = [
    [0, 0, 76, 3], [0, 3, 74, 1], [0, 4, 72, 2], [0, 7, 71, 2], [0, 10, 72, 4], [1, 2, 69, 2], [1, 4, 72, 2], [1, 6, 74, 4], [1, 12, 78, 3],
    [2, 0, 74, 3], [2, 3, 71, 1], [2, 4, 69, 2], [2, 7, 67, 5], [3, 4, 71, 2], [3, 6, 72, 2], [3, 8, 76, 6],
    [4, 0, 76, 2], [4, 3, 72, 2], [4, 6, 69, 4], [4, 12, 72, 2], [4, 14, 74, 2], [5, 0, 75, 4], [5, 6, 78, 2], [5, 8, 75, 2], [5, 10, 71, 4],
    [6, 0, 76, 10], [7, 8, 71, 1], [7, 10, 74, 1], [7, 12, 76, 3],
    [8, 0, 79, 3], [8, 3, 76, 1], [8, 4, 72, 2], [8, 7, 71, 2], [8, 10, 72, 4], [9, 2, 74, 2], [9, 4, 78, 2], [9, 6, 81, 6],
    [10, 0, 78, 3], [10, 3, 74, 1], [10, 4, 71, 2], [10, 7, 74, 5], [11, 2, 76, 2], [11, 4, 79, 2], [11, 6, 83, 6],
    [12, 0, 81, 2], [12, 3, 76, 2], [12, 6, 72, 4], [12, 12, 69, 3], [13, 0, 71, 2], [13, 3, 75, 2], [13, 6, 78, 5],
    [14, 0, 79, 3], [14, 4, 76, 8], [15, 6, 71, 2], [15, 9, 75, 2], [15, 12, 78, 3],
  ];
  prog.forEach((name, b) => {
    const [root, voicing] = CH[name];
    for (const [s, len, up] of [[0, 3, 0], [3, 1, 0], [6, 2, 12], [8, 2, 0], [11, 1, 7], [14, 2, 12]])
      note(buf, at(b, s), (len / 4) * beat, hz(root + up), { ...w, wave: 'tri', vol: 0.5, decay: 1.6 });
    for (const [s, len] of [[2, 1.6], [6, 1.2], [10, 3]])
      voicing.forEach((m, i) => note(buf, at(b, s) + i * 0.006, (len / 4) * beat * 1.6, hz(m), { ...w, wave: 'square', vol: 0.05, decay: 3.2 }));
    for (const s of b % 4 === 3 ? [0, 7, 10, 13] : [0, 7, 10]) note(buf, at(b, s), 0.16, 120, { ...w, wave: 'sine', vol: 0.75, decay: 4, slide: -24 });
    for (const s of [4, 12]) { noise(buf, at(b, s), 0.16, { ...w, vol: 0.2, decay: 6 }); note(buf, at(b, s), 0.08, 190, { ...w, wave: 'tri', vol: 0.25, slide: -7 }); }
    for (let s = 0; s < 16; s += 2) noise(buf, at(b, s), s % 8 === 6 ? 0.09 : 0.035, { ...w, vol: 0.09, decay: 5, high: true });
  });
  for (const [b, s, m, len] of tune) {
    note(buf, at(b, s), (len / 4) * beat * 1.15, hz(m), { ...w, wave: 'pulse', vol: 0.14, decay: 1.4, vib: 0.005 });
    note(buf, at(b, s) + beat * 0.75, (len / 4) * beat, hz(m), { ...w, wave: 'pulse', vol: 0.035, decay: 2 }); // echo
  }
  soften(buf, 3800, true);
  write('music', buf, 0.42);
}

// ---------------------------------------------------------------- effects
{ // laptop key
  const b = secs(0.06); noise(b, 0, 0.02, { vol: 0.5, decay: 7 }); note(b, 0, 0.05, 620, { wave: 'tri', vol: 0.5, decay: 6, slide: -5 }); soften(b, 5000); write('tap', b, 0.3);
}
{ // coin
  const b = secs(0.34); note(b, 0, 0.07, hz(83), { decay: 1, vol: 0.3 }); note(b, 0.07, 0.26, hz(88), { decay: 4, vol: 0.3 }); soften(b, 6000); write('buy', b, 0.38);
}
{ // moving house, claiming a reward
  const b = secs(1.3); [67, 71, 74, 79].forEach((m, i) => note(b, i * 0.1, 0.16, hz(m), { decay: 2, vol: 0.25 }));
  [67, 71, 74, 79, 83].forEach((m) => note(b, 0.42, 0.85, hz(m), { wave: 'pulse', decay: 3.5, vol: 0.12, vib: 0.006 })); note(b, 0.42, 0.8, hz(43), { wave: 'tri', vol: 0.4 }); soften(b, 5000); write('big', b, 0.55);
}
{ // phone notification
  const b = secs(0.6); note(b, 0, 0.16, hz(79), { wave: 'tri', decay: 2 }); note(b, 0.12, 0.45, hz(86), { wave: 'tri', decay: 4 }); write('offer', b, 0.45);
}
{ // sad trombone
  const b = secs(1.7); [62, 61, 60].forEach((m, i) => note(b, i * 0.3, 0.28, hz(m), { wave: 'pulse', decay: 0.8, vol: 0.3 })); note(b, 0.9, 0.78, hz(59), { wave: 'pulse', decay: 1.2, vol: 0.3, vib: 0.03, slide: -1 }); soften(b, 2200); write('exposed', b, 0.5);
}

// ---------------------------------------------------------------- tapping his things
{ // car pulling away
  const b = secs(0.9); note(b, 0, 0.3, 62, { wave: 'pulse', vol: 0.35, decay: 0.5, slide: 9 }); note(b, 0.28, 0.6, 78, { wave: 'pulse', vol: 0.35, decay: 2.2, slide: 14 }); noise(b, 0.25, 0.5, { vol: 0.12, decay: 5 }); soften(b, 1600); write('vroom', b, 0.45);
}
{ // something flying past
  const b = secs(0.8), n = b.length; let y = 0; for (let i = 0; i < n; i++) { const k = i / n, a = 0.03 + 0.25 * Math.sin(Math.PI * k) ** 2; y += a * (rnd() - y); b[i] = y * Math.sin(Math.PI * k) ** 1.5; } write('whoosh', b, 0.42);
}
{ // explosion
  const b = secs(1.1); noise(b, 0, 1.05, { vol: 0.9, decay: 5 }); soften(b, 700); note(b, 0, 0.7, 95, { wave: 'tri', vol: 0.35, decay: 4, slide: -18 }); write('boom', b, 0.55);
}
{ // sparkle
  const b = secs(0.8); [84, 88, 91, 96, 100].forEach((m, i) => note(b, i * 0.07, 0.4, hz(m), { wave: 'tri', vol: 0.25, decay: 5 })); write('twinkle', b, 0.36);
}
{ // lion, roughly
  const b = secs(0.9); note(b, 0, 0.85, 105, { wave: 'pulse', vol: 0.4, decay: 1.6, slide: -9, vib: 0.18, attack: 0.08 }); noise(b, 0.04, 0.75, { vol: 0.25, decay: 3 }); soften(b, 1300); write('roar', b, 0.5);
}
{ // spring
  const b = secs(0.5); note(b, 0, 0.45, 210, { wave: 'tri', vol: 0.5, decay: 3, slide: 12, vib: 0.09 }); write('boing', b, 0.42);
}
{ // camera
  const b = secs(0.2); noise(b, 0, 0.03, { vol: 0.6, decay: 5, high: true }); noise(b, 0.09, 0.05, { vol: 0.5, decay: 5, high: true }); write('snap', b, 0.36);
}
