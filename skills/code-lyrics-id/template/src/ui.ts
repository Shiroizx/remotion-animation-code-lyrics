// Pilihan opsional dari data.json dan teks antarmuka editor.
import data from './data.json';

type Extra = {
  ui?: string; // "id" (bawaan) atau "en"
  cover?: {file: string; base?: string; glow?: string}; // sampul album di public/
  song?: {title: string; artist: string; album?: string};
};
export const {ui, cover, song} = data as Extra;

const EN = ui === 'en';
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const T = {
  explorer: EN ? 'EXPLORER' : 'PENJELAJAH',
  panels: EN ? ['PROBLEMS', 'OUTPUT', 'TERMINAL', 'CONSOLE'] : ['MASALAH', 'KELUARAN', 'TERMINAL', 'KONSOL'],
  branch: EN ? 'main' : 'utama',
  select: EN ? '↑↓ select' : '↑↓ pilih',
  levelWidth: EN ? 9 : 6,
  position: (row: number, col: number) => (EN ? `Line ${row}, Column ${col}` : `Brs ${row}, Kol ${col}`),
};
export const errorCount = (n: number) => (EN ? count(n, 'error') : `${n} galat`);
export const warningCount = (n: number) => (EN ? count(n, 'warning') : `${n} peringatan`);

// Data boleh menulis "galat"/"awas" atau "error"/"warning"; yang tampil mengikuti bahasa.
export const isWarn = (text: string) => /^(awas|warning)/.test(text);
export const isError = (text: string) => /^(galat|error)/.test(text);
export const levelWord = (level: string) => (isWarn(level) ? (EN ? 'warning' : 'awas') : EN ? 'error' : 'galat');
export const hintText = (hint: string) => hint.replace(/^(galat|awas|error|warning)/, levelWord);
