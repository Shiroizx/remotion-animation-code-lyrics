// Usage: node lrc-to-json.mjs <lyrics.lrc|.srt> <src/data.json> [--from 2:11] [--to 3:04] [--lead 3.5]
// --from/--to = the song excerpt to use (times in the full song).
import {existsSync, readFileSync, writeFileSync} from 'node:fs';

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const sec = (s) => s.replace(',', '.').split(':').reduce((a, v) => a * 60 + Number(v), 0);
const from = option('--from');
const to = option('--to');
const lead = Number(option('--lead') ?? 3.5);
const [src, out] = args;
if (!src || !out) throw new Error('Usage: node lrc-to-json.mjs <lyrics.lrc|.srt> <data.json> [--from m:ss] [--to m:ss]');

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
  // Stop at the first mark past --to: some .lrc files put overlapping lines after it.
  const cut = to ? marks.findIndex((m) => m.t >= sec(to)) : -1;
  (cut < 0 ? marks : marks.slice(0, cut + 1)).forEach((m, i) => {
    if (!m.words) return; // empty line = end mark of the previous line
    const next = marks[i + 1]?.t ?? m.t + 4;
    lines.push({start: m.t, end: Math.min(next - 0.05, m.t + 6), words: m.words});
  });
}

lines = lines.filter((l) => (!from || l.start >= sec(from)) && (!to || l.start < sec(to)));
if (!lines.length) throw new Error('No timed lines in that range');
const audioStart = from ? sec(from) : Math.max(0, lines[0].start - lead);

const base = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
base.audioStart = round(audioStart);
base.terminal = {...base.terminal, log: []}; // old log entries point to lines that no longer exist
base.lines = lines.map((l) => ({
  code: '// ' + l.words,
  start: round(l.start - audioStart),
  end: round(Math.min(l.end, to ? sec(to) : Infinity) - audioStart),
  indent: 2,
}));
writeFileSync(out, JSON.stringify(base, null, 2) + '\n');
console.log(`${base.lines.length} lines written to ${out}, excerpt starts at second ${base.audioStart} of the song.`);
console.log('Now turn the lyric comments into code (split long lines in two).');
if (lines.some((l, i) => i && l.start < lines[i - 1].start)) console.log('WARN: lyric timestamps are out of order, check for overlapping lines.');
if (base.lines[0].start < 2) console.log('WARN: the first line starts before second 2, so the intro is very short. Use an earlier --from.');
