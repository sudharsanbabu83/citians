import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const output = join(process.cwd(), 'apps/mobile/assets/audio');
const rate = 22050;
mkdirSync(output, { recursive: true });

function wav(name, duration, sample) {
  const frames = Math.ceil(duration * rate);
  const data = Buffer.alloc(44 + frames * 2);
  data.write('RIFF', 0); data.writeUInt32LE(data.length - 8, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i++) {
    const value = Math.max(-1, Math.min(1, sample(i / rate)));
    data.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }
  writeFileSync(join(output, name), data);
}

const tone = (frequency, time) => Math.sin(2 * Math.PI * frequency * time);
const fade = (time, duration) => Math.min(1, time / 0.008) * Math.max(0, 1 - time / duration) ** 2;

wav('logic-tap.wav', 0.09, (t) => 0.18 * fade(t, 0.09) * (tone(650 - 950 * t, t) + 0.15 * tone(1300, t)));
wav('logic-correct.wav', 0.28, (t) => {
  const first = t < 0.15 ? 0.20 * fade(t, 0.15) * tone(660, t) : 0;
  const secondTime = t - 0.075;
  const second = secondTime > 0 ? 0.18 * fade(secondTime, 0.205) * tone(880, secondTime) : 0;
  return first + second;
});
wav('logic-try-again.wav', 0.17, (t) => 0.13 * fade(t, 0.17) * tone(350 - 310 * t, t));
wav('logic-finish.wav', 0.55, (t) => {
  const notes = [523, 659, 784, 1047];
  return notes.reduce((sum, frequency, index) => {
    const local = t - index * 0.085;
    return sum + (local >= 0 ? 0.16 * fade(local, 0.24) * tone(frequency, local) : 0);
  }, 0);
});
