// Pakai: node validate.mjs src/data.json
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

const path = process.argv[2] ?? 'src/data.json';
const raw = readFileSync(path, 'utf8');
const d = JSON.parse(raw);
const errors = [];
const warnings = [];

for (const key of ['project', 'file', 'tab2', 'manifest', 'badge', 'language', 'title']) if (!d[key]) errors.push(`${key} kosong`);
if (!d.crumb?.length) errors.push('crumb kosong');
if (!d.header?.length) errors.push('header kosong');
if (!Array.isArray(d.terminal?.log) || !d.terminal?.prompt || !d.terminal?.command || !d.terminal?.done) errors.push('terminal harus punya log, prompt, command, done');
if (!(d.outro >= 3.5)) errors.push('outro minimal 3.5 detik (penutup terminal terpotong)');
if (!(d.musicVolume > 0 && d.musicVolume <= 1)) errors.push('musicVolume harus di antara 0 dan 1');
if (!(d.audioStart >= 0)) errors.push('audioStart tidak valid');
if (!d.lines?.length) errors.push('lines kosong');

const lines = d.lines ?? [];
lines.forEach((l, i) => {
  const n = `baris ${i + 1}`;
  const next = lines[i + 1];
  if (!l.code?.trim()) return errors.push(`${n}: code kosong`);
  if (l.code.length > 34) errors.push(`${n}: ${l.code.length} karakter (maks 34)`);
  if (!(l.start >= 0 && l.end > l.start)) errors.push(`${n}: start/end tidak valid`);
  if (i && l.start < lines[i - 1].end) errors.push(`${n}: tumpang tindih dengan baris sebelumnya`);
  for (const key of ['error', 'mark']) if (l[key] && !l.code.includes(l[key])) errors.push(`${n}: ${key} "${l[key]}" tidak ada di code`);
  if (l.hint && !/^(galat|awas):/.test(l.hint)) errors.push(`${n}: hint harus diawali "galat:" atau "awas:"`);
  if (next && l.start + l.code.trim().length * 0.06 > next.start + 0.2) warnings.push(`${n}: huruf belum selesai diketik saat baris berikutnya mulai`);
  if (l.tab) {
    const {word, options, pick} = l.tab;
    if (!l.code.includes(word)) errors.push(`${n}: kata Tab "${word}" tidak ada di code`);
    if (!(options?.length >= 2)) errors.push(`${n}: Tab wajib punya minimal 2 pilihan`);
    else if (options[pick]?.[0] !== word) errors.push(`${n}: options[pick] harus sama dengan kata Tab "${word}"`);
    if (l.end - l.start < 1.7) warnings.push(`${n}: terlalu pendek untuk Tab, daftar pilihan hanya terlihat sekilas`);
  }
});

const tabs = lines.filter((l) => l.tab).length;
if (tabs > 2) warnings.push(`${tabs} baris memakai Tab; bawaannya maksimal 2 agar ketikan tetap dominan`);
if (lines[0] && lines[0].start < 2) warnings.push('baris pertama mulai sebelum detik 2: pembuka tab bar hampir tidak terlihat');
for (const [level, text] of d.terminal?.log ?? []) {
  const row = Number(/brs (\d+)/.exec(text)?.[1]);
  if (row && !lines[row - (d.header?.length ?? 0) - 1]?.hint?.startsWith(level)) warnings.push(`log "${text}": baris ${row} tidak punya hint ${level}`);
}
if (/\p{Extended_Pictographic}/u.test(raw)) warnings.push('ada emoji di data; gaya bawaan tanpa emoji');

const pub = join(dirname(path), '..', 'public');
if (d.audio && !existsSync(join(pub, d.audio))) errors.push(`public/${d.audio} tidak ditemukan`);
if (!existsSync(join(pub, 'sfx', 'key_1.wav'))) errors.push('public/sfx/ tidak lengkap');

warnings.forEach((w) => console.log('AWAS  ' + w));
errors.forEach((e) => console.log('ERROR ' + e));
console.log(errors.length ? `${errors.length} error` : 'OK');
process.exit(errors.length ? 1 : 0);
