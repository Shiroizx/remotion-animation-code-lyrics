// Pakai: node lrc-to-json.mjs <lirik.lrc|.srt> <src/data.json> [--dari 2:11] [--sampai 3:04] [--pengantar 3.5]
// --dari/--sampai = potongan lagu yang dipakai (waktu di lagu penuh).
import {existsSync, readFileSync, writeFileSync} from 'node:fs';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const sec = (s) => s.replace(',', '.').split(':').reduce((a, v) => a * 60 + Number(v), 0);
const from = option('--dari');
const to = option('--sampai');
const lead = Number(option('--pengantar') ?? 3.5);
const [src, out] = args;
if (!src || !out) throw new Error('Pakai: node lrc-to-json.mjs <lirik.lrc|.srt> <data.json> [--dari m:ss] [--sampai m:ss]');

const text = readFileSync(src, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '');
const round = (v) => +v.toFixed(2);
let lines = [];

if (text.includes('-->')) {
  for (const block of text.split(/\n\n+/)) {
    const rows = block.split('\n');
    const i = rows.findIndex((r) => r.includes('-->'));
    if (i < 0) continue;
    const [start, end] = rows[i].split('-->').map((s) => sec(s.trim()));
    lines.push({start, end, words: rows.slice(i + 1).join(' ').trim()});
  }
} else {
  const marks = [...text.matchAll(/^\[(\d+:\d+(?:\.\d+)?)\](.*)$/gm)].map((m) => ({t: sec(m[1]), words: m[2].trim()}));
  // Berhenti di penanda pertama yang melewati --sampai: sebagian .lrc menaruh baris tumpang tindih sesudahnya.
  const cut = to ? marks.findIndex((m) => m.t >= sec(to)) : -1;
  (cut < 0 ? marks : marks.slice(0, cut + 1)).forEach((m, i) => {
    if (!m.words) return; // baris kosong = penanda akhir baris sebelumnya
    const next = marks[i + 1]?.t ?? m.t + 4;
    lines.push({start: m.t, end: Math.min(next - 0.05, m.t + 6), words: m.words});
  });
}

lines = lines.filter((l) => (!from || l.start >= sec(from)) && (!to || l.start < sec(to)));
if (!lines.length) throw new Error('Tidak ada baris berwaktu di rentang itu');
const audioStart = from ? sec(from) : Math.max(0, lines[0].start - lead);

const base = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
base.audioStart = round(audioStart);
base.terminal = {...base.terminal, log: []}; // log lama menunjuk baris yang sudah tidak ada
base.lines = lines.map((l) => ({
  code: '// ' + l.words,
  start: round(l.start - audioStart),
  end: round(Math.min(l.end, to ? sec(to) : Infinity) - audioStart),
  indent: 2,
}));
writeFileSync(out, JSON.stringify(base, null, 2) + '\n');
console.log(`${base.lines.length} baris ditulis ke ${out}, potongan mulai detik ${base.audioStart} dari lagu.`);
console.log('Ubah komentar lirik menjadi kode (baris panjang dipecah dua).');
if (lines.some((l, i) => i && l.start < lines[i - 1].start)) console.log('AWAS: waktu di lirik tidak berurutan, periksa baris yang tumpang tindih.');
if (base.lines[0].start < 2) console.log('AWAS: baris pertama mulai sebelum detik 2, pengantar jadi sangat singkat. Majukan --dari.');
