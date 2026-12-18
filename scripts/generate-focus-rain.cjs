// Original synthesized ambient texture. Generated audio and this script are CC0.
const fs = require('node:fs');
const rate = 16000, frames = rate * 8;
const buffer = Buffer.alloc(44 + frames * 2);
buffer.write('RIFF'); buffer.writeUInt32LE(buffer.length - 8, 4); buffer.write('WAVEfmt ', 8);
buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
buffer.writeUInt32LE(rate, 24); buffer.writeUInt32LE(rate * 2, 28); buffer.writeUInt16LE(2, 32);
buffer.writeUInt16LE(16, 34); buffer.write('data', 36); buffer.writeUInt32LE(frames * 2, 40);
let seed = 83, low = 0;
for (let i = 0; i < frames; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  low = .88 * low + .12 * (seed / 2147483648 - 1);
  const fade = Math.min(1, i / 2000, (frames - i) / 2000);
  buffer.writeInt16LE(Math.round(low * 18000 * fade), 44 + i * 2);
}
fs.mkdirSync('apps/mobile/assets/audio', { recursive: true });
fs.writeFileSync('apps/mobile/assets/audio/focus-rain.wav', buffer);
