// Usage: node validate.mjs src/data.json
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

const path = process.argv[2] ?? 'src/data.json';
const raw = readFileSync(path, 'utf8');
const d = JSON.parse(raw);
const errors = [];
const warnings = [];

for (const key of ['project', 'file', 'tab2', 'manifest', 'badge', 'language', 'title']) if (!d[key]) errors.push(`${key} is empty`);
if (!d.crumb?.length) errors.push('crumb is empty');
if (!d.header?.length) errors.push('header is empty');
if (!Array.isArray(d.terminal?.log) || !d.terminal?.prompt || !d.terminal?.command || !d.terminal?.done) errors.push('terminal needs log, prompt, command, done');
if (d.ui && !['id', 'en'].includes(d.ui)) errors.push('ui must be "en" or "id"');
const card = Boolean(d.cover && d.song);
const minOutro = card ? 6 : 3.5;
if (!(d.outro >= minOutro)) errors.push(`outro must be at least ${minOutro} s (the ${card ? 'end card' : 'terminal outro'} gets cut off)`);
if (!(d.musicVolume > 0 && d.musicVolume <= 1)) errors.push('musicVolume must be between 0 and 1');
if (!(d.audioStart >= 0)) errors.push('audioStart is invalid');
if (!d.lines?.length) errors.push('lines is empty');

const lines = d.lines ?? [];
lines.forEach((l, i) => {
  const n = `line ${i + 1}`;
  const next = lines[i + 1];
  if (!l.code?.trim()) return errors.push(`${n}: code is empty`);
  if (l.code.length > 34) errors.push(`${n}: ${l.code.length} characters (max 34)`);
  if (!(l.start >= 0 && l.end > l.start)) errors.push(`${n}: invalid start/end`);
  if (i && l.start < lines[i - 1].end) errors.push(`${n}: overlaps the previous line`);
  for (const key of ['error', 'mark']) if (l[key] && !l.code.includes(l[key])) errors.push(`${n}: ${key} "${l[key]}" is not in code`);
  if (l.hint && !/^(galat|awas|error|warning):/.test(l.hint)) errors.push(`${n}: hint must start with "error:" or "warning:" ("galat:"/"awas:" also work)`);
  if (!l.words && next && l.start + l.code.trim().length * 0.06 > next.start + 0.2) warnings.push(`${n}: typing is not finished when the next line starts`);
  if (l.words !== undefined) {
    const shaped = Array.isArray(l.words) && l.words.length && l.words.every((w) => Array.isArray(w) && typeof w[0] === 'string' && w[0] && w[2] > w[1]);
    if (!shaped) errors.push(`${n}: words must be [["chunk", start, end], ...] with end > start`);
    else {
      const joined = l.words.map((w) => w[0]).join('');
      if (joined !== l.code.trimStart()) errors.push(`${n}: joined words "${joined}" must equal code exactly`);
      l.words.forEach((w, k) => {
        if (k && w[1] < l.words[k - 1][2] - 0.05) errors.push(`${n}: words "${w[0]}" starts before the previous chunk ends`);
      });
      if (l.words[0][1] < l.start - 0.1 || l.words.at(-1)[2] > l.end + 0.1) errors.push(`${n}: word timings must lie between start and end`);
    }
  }
  if (l.tab) {
    const {word, options, pick} = l.tab;
    if (!l.code.includes(word)) errors.push(`${n}: Tab word "${word}" is not in code`);
    if (!(options?.length >= 2)) errors.push(`${n}: Tab needs at least 2 options`);
    else if (options[pick]?.[0] !== word) errors.push(`${n}: options[pick] must equal the Tab word "${word}"`);
    if (l.end - l.start < 1.7) warnings.push(`${n}: too short for Tab, the option list only flashes by`);
    if (Array.isArray(l.words)) {
      const sung = l.words.find((w) => w?.[0] === word);
      if (!sung) errors.push(`${n}: with words, the Tab word "${word}" must be one whole chunk`);
      else if (sung[1] - l.start < 0.6) warnings.push(`${n}: Tab is too close to the line start, the option list only flashes by`);
    }
  }
});

const tabs = lines.filter((l) => l.tab).length;
if (tabs > 2) warnings.push(`${tabs} lines use Tab; the default is at most 2 so typing stays dominant`);
if (lines[0] && lines[0].start < 2) warnings.push('the first line starts before second 2: the tab bar opening is barely visible');
const isWarn = (s) => /^(awas|warning)/.test(s);
for (const [level, text] of d.terminal?.log ?? []) {
  if (!/^(galat|awas|error|warning)$/.test(level)) errors.push(`log "${text}": level must be error or warning (galat/awas also work)`);
  const row = Number(/(?:brs|line) (\d+)/.exec(text)?.[1]);
  const hint = lines[row - (d.header?.length ?? 0) - 1]?.hint;
  if (row && !(hint && isWarn(hint) === isWarn(level))) warnings.push(`log "${text}": line ${row} has no ${level} hint`);
}
if (/\p{Extended_Pictographic}/u.test(raw)) warnings.push('emoji found in data; the default style has none');

const pub = join(dirname(path), '..', 'public');
if (d.audio && !existsSync(join(pub, d.audio))) errors.push(`public/${d.audio} not found`);
if (d.cover) {
  if (!d.cover.file || !existsSync(join(pub, d.cover.file))) errors.push(`public/${d.cover.file} (cover.file) not found`);
  if (!d.song?.title || !d.song?.artist) warnings.push('cover without song.title and song.artist: no end card');
} else if (d.song) warnings.push('song without cover: no end card');
const untimed = lines.filter((l) => !l.words).length;
if (d.audio && untimed) warnings.push(`${untimed} lines without words: their typing does not follow the singing word by word`);
if (!existsSync(join(pub, 'sfx', 'key_1.wav'))) errors.push('public/sfx/ is incomplete');

warnings.forEach((w) => console.log('WARN  ' + w));
errors.forEach((e) => console.log('ERROR ' + e));
console.log(errors.length ? `${errors.length} error` : 'OK');
process.exit(errors.length ? 1 : 0);
