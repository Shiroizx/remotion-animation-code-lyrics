// Kapan tiap huruf muncul. Dipakai oleh tampilan, kamera, dan pembuat SFX.
import {Easing, interpolate} from 'remotion';

// `step` = jeda antar huruf (0 untuk spasi indent yang langsung ada).
export type Unit = {from: number; to: number; at: number; step: number; tab?: boolean};
// Satu kata yang dipilih dari daftar saran lalu dimasukkan dengan Tab.
export type Tab = {word: string; options: string[][]; pick: number};

// Kecepatan ketik cepat: sekitar 12-17 huruf per detik.
const FASTEST = 0.06;
const SLOWEST = 0.082;
export const LEAD = 0.85; // lama daftar pilihan tampil sebelum Tab ditekan

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.35, 0, 0.35, 1);

// Irama sedikit tidak rata, seperti jari sungguhan.
export const letterAt = (u: Unit, k: number) => u.at + k * u.step + (u.step && !u.tab ? (((u.from + k) * 7) % 5) * 0.006 : 0);

// [potongan kode, detik mulai dinyanyikan, detik selesai]
export type Sung = [string, number, number];

export const unitsOf = (code: string, start: number, end: number, word?: string, words?: Sung[]): Unit[] => {
  const lead = code.length - code.trimStart().length;
  if (words) {
    // tiap potongan diketik selama katanya dinyanyikan
    const sung: Unit[] = lead ? [{from: 0, to: lead, at: words[0][1], step: 0}] : [];
    let from = lead;
    for (const [text, at, until] of words) {
      const tab = text === word;
      sung.push({from, to: from + text.length, at, step: tab ? 0.025 : Math.max(0.03, (until - at) / text.length), tab});
      from += text.length;
    }
    return sung;
  }
  const units: Unit[] = lead ? [{from: 0, to: lead, at: start, step: 0}] : [];
  const step = Math.min(SLOWEST, Math.max(FASTEST, ((end - start) * 0.8) / (code.length - lead)));
  const run = (from: number, to: number, at: number) => {
    if (to > from) units.push({from, to, at, step});
  };

  const w = word ? code.indexOf(word) : -1;
  if (w < 0) {
    run(lead, code.length, start);
    return units;
  }
  const wEnd = w + word!.length;
  const natural = start + (w / code.length) * (end - start) * 0.9;
  const tabAt = Math.min(end - 0.6, Math.max(natural, start + (w - lead) * step + LEAD * 0.9));
  run(lead, w, start);
  units.push({from: w, to: wEnd, at: tabAt, step: 0.025, tab: true});
  run(wEnd, code.length, tabAt + 0.35);
  return units;
};

// Jumlah huruf yang sudah muncul.
export const shownAt = (units: Unit[], t: number) =>
  units.reduce((n, u) => {
    let k = 0;
    while (k < u.to - u.from && t >= letterAt(u, k)) k++;
    return k ? u.from + k : n;
  }, 0);

// Versi mulus untuk kamera.
export const smoothAt = (units: Unit[], t: number, slide: number) =>
  units.reduce((n, u) => n + (u.to - u.from) * ease(interpolate(t, [u.at - 0.06, u.at + (u.to - u.from) * u.step + slide], [0, 1], clamp)), 0);

// Saat sorotan berpindah turun di daftar pilihan; yang terakhir jatuh di kata yang benar.
export const moveTimes = (tabAt: number, pick: number) => Array.from({length: pick}, (_, k) => tabAt - 0.22 - (pick - 1 - k) * 0.23);
