// Membuat public/typing.wav, sinkron dengan kemunculan huruf. Dijalankan otomatis oleh `npm run dev` dan `npm run render`.
import {readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

// Waktu diambil dari kode animasi yang sama, jadi bunyi tidak mungkin bergeser dari gambar.
const bundle = join(tmpdir(), `lyrics-timing-${process.pid}.cjs`);
await build({
  stdin: {contents: "export * from './src/camera'; export {letterAt, moveTimes} from './src/reveal';", resolveDir: '.', loader: 'ts'},
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: bundle,
  jsx: 'automatic',
  logLevel: 'error',
});
const {lines, UNITS, LAST, COMMAND_UNITS, letterAt, moveTimes} = createRequire(import.meta.url)(bundle);
rmSync(bundle);
const data = JSON.parse(readFileSync('src/data.json', 'utf8'));

// [detik, bunyi, volume]
const events = [];
let n = 0;
// satu bunyi tombol untuk tiap huruf, dengan variasi bunyi dan kekuatan seperti mengetik sungguhan
const type = (unit, text) => {
  for (let k = 0; k < unit.to - unit.from; k++, n++) {
    const space = text[unit.from + k] === ' ';
    events.push([letterAt(unit, k), `key_${((n * 7) % 12) + 1}`, (space ? 0.6 : 0.42) + ((n * 13) % 7) * 0.025]);
  }
};
lines.forEach((line, i) => {
  for (const u of UNITS[i]) {
    if (u.tab) {
      // bunyi pelan tiap sorotan pindah, lalu bunyi Tab
      for (const at of moveTimes(u.at, line.tab.pick)) events.push([at, 'key_2', 0.4]);
      events.push([u.at, 'tab', 0.7]);
    } else if (u.step) {
      type(u, line.code);
    }
  }
});
for (const u of COMMAND_UNITS) type(u, data.terminal.command);
events.push([LAST + 1.55, 'enter', 0.9]);

const RATE = 48000;

// Pembaca WAV PCM 16/24 bit; hasilnya [kiri, kanan] dalam rentang -1..1.
const readWav = (path) => {
  const b = readFileSync(path);
  let channels, rate, bits, pcm;
  for (let at = 12; at + 8 <= b.length; ) {
    const id = b.toString('ascii', at, at + 4);
    const size = b.readUInt32LE(at + 4);
    if (id === 'fmt ') [channels, rate, bits] = [b.readUInt16LE(at + 10), b.readUInt32LE(at + 12), b.readUInt16LE(at + 22)];
    if (id === 'data') pcm = b.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  if (rate !== RATE || (bits !== 16 && bits !== 24)) throw new Error(`${path}: harus PCM 16/24 bit ${RATE} Hz`);
  const bytes = bits / 8;
  const frames = Math.floor(pcm.length / bytes / channels);
  return [0, 1].map((c) =>
    Float64Array.from({length: frames}, (_, i) => pcm.readIntLE((i * channels + Math.min(c, channels - 1)) * bytes, bytes) / 2 ** (bits - 1)),
  );
};

const length = Math.floor((LAST + data.outro + 0.1) * RATE);
const mix = [new Float64Array(length), new Float64Array(length)];
const cache = {};
for (const [at, name, volume] of events) {
  if (!cache[name]) {
    const sound = readWav(`public/sfx/${name}.wav`);
    let peak = 0;
    let top = 0;
    sound[0].forEach((v, i) => {
      const level = Math.max(Math.abs(v), Math.abs(sound[1][i]));
      if (level > top) [top, peak] = [level, i];
    });
    cache[name] = {sound, peak};
  }
  // puncak bunyi jatuh tepat di waktunya
  const {sound, peak} = cache[name];
  const start = Math.max(0, Math.floor(at * RATE) - peak);
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < sound[c].length && start + i < length; i++) mix[c][start + i] += sound[c][i] * volume;
  }
}

let top = 0;
for (const channel of mix) for (const v of channel) top = Math.max(top, Math.abs(v));
// puncak bunyi ketik dijaga pelan agar tidak menutupi lagu
const gain = top > 0.2 ? 0.2 / top : 1;

const wav = Buffer.alloc(44 + length * 4);
wav.write('RIFF', 0);
wav.writeUInt32LE(36 + length * 4, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(length * 4, 40);
for (let i = 0; i < length; i++) {
  for (let c = 0; c < 2; c++) wav.writeInt16LE(Math.round(mix[c][i] * gain * 32767), 44 + i * 4 + c * 2);
}
writeFileSync('public/typing.wav', wav);
console.log(`public/typing.wav: ${events.length} bunyi, ${(length / RATE).toFixed(2)} dtk`);
