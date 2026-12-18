import {Easing, interpolate} from 'remotion';
import {CHAR, ROW} from './CodeLine';
import data from './data.json';
import {shownAt, smoothAt, Sung, Tab, unitsOf} from './reveal';

export type Line = {
  code: string;
  start: number;
  end: number;
  indent?: number;
  error?: string;
  mark?: string;
  hint?: string; // diawali "galat" atau "awas"
  tip?: string; // tooltip tanda tangan fungsi di atas kursor
  tab?: Tab; // satu kata yang dipilih dari daftar saran lalu di-Tab
  wide?: boolean; // kamera mundur melihat seluruh file di akhir baris ini
  words?: Sung[]; // waktu per kata, agar ketikan mengikuti nyanyian
};
export const lines = data.lines as Line[];
export const HEAD = data.header.length; // baris pembuka yang sudah tertulis
export const LAST = lines[lines.length - 1].end;

// Ukuran jendela editor (satuan dunia sebelum di-zoom)
export const TERM = {size: 46, char: 46 * 0.6, line: 70, left: -150, tabs: 90};
export const TERM_TOP = (HEAD + lines.length + 1) * ROW + 50;
export const PROMPT_Y = TERM_TOP + TERM.tabs + data.terminal.log.length * TERM.line;
export const STATUS_TOP = PROMPT_Y + TERM.line * 2 + 30;
export const WIN = {left: -500, top: -326, bottom: STATUS_TOP + 64};

export const UNITS = lines.map((l) => unitsOf(l.code, l.start, l.end, l.tab?.word, l.words));
export const COMMAND_UNITS = [
  // perintah panjang diketik lebih cepat agar selesai sebelum Enter
  {from: 0, to: data.terminal.command.length, at: LAST + 0.6, step: Math.min(0.07, 0.95 / data.terminal.command.length)},
];

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = Easing.bezier(0.65, 0, 0.2, 1);
export const ramp = (t: number, from: number, to: number) => ease(interpolate(t, [from, to], [0, 1], clamp));

export const indentOf = (l: Line) => l.indent ?? 0;
const progress = (l: Line, t: number) => interpolate(t, [l.start, l.end], [0, 1], clamp);
export const activeAt = (t: number) => Math.max(0, lines.reduce((a, l, i) => (t >= l.start - 0.2 ? i : a), 0));
export const hintWidth = (l: Line) => (l.hint ? l.hint.length * 20 + 150 : 0);
export const lineWidth = (l: Line) => (indentOf(l) + l.code.length) * CHAR + hintWidth(l);
export const contentRight = (upTo: number) => Math.max(...data.header.map((h) => h.length * CHAR), ...lines.slice(0, upTo + 1).map(lineWidth));

// Perintah di terminal diketik setelah lirik selesai.
export const commandShown = (t: number) => shownAt(COMMAND_UNITS, t);

const MOVE = 0.55; // lama gerak naik dan putar saat pindah baris
const SLIDE = 0.48; // geser mendatar

// Sudut bergantian [rotateX, rotateY, rotateZ], dari dua arah.
const ANGLES = [
  [5, -9, -3],
  [-6, 9, 3],
  [4, -12, 2],
  [-7, -6, 4],
  [5, 11, -4],
  [-4, -5, -3],
  [7, 7, 2],
  [-5, -11, -2],
];

const pose = (i: number, t: number) => {
  const l = lines[i];
  const [rx, ry, rz] = ANGLES[i % ANGLES.length];
  const p = progress(l, t);
  return {
    focus: i,
    // setelah selesai diketik, geser sedikit supaya label galat/awas ikut terlihat
    x: (indentOf(l) + smoothAt(UNITS[i], t, 0.25)) * CHAR + hintWidth(l) * 0.5 * ramp(t, l.end, l.end + 0.5),
    y: (HEAD + i) * ROW,
    rx,
    ry: ry + p * 3,
    rz,
    // dorong maju pelan selama mengetik, lalu terus merayap selama jeda
    zoom: 1.38 + p * 0.12 + 0.022 * Math.min(4, Math.max(0, t - l.end)),
  };
};

// Tiap baris menarik kamera dari posisi sebelumnya; selalu kontinu dan deterministik.
const camera = (t: number) => {
  const cam = pose(0, t);
  for (let i = 1; i < lines.length; i++) {
    const from = Math.max(lines[i - 1].end - 0.12, lines[i].start - 0.38);
    if (t <= from) break;
    const e = ramp(t, from, from + MOVE);
    const ex = ramp(t, from, from + SLIDE);
    const next = pose(i, t);
    (Object.keys(cam) as (keyof typeof cam)[]).forEach((k) => (cam[k] += (next[k] - cam[k]) * (k === 'x' ? ex : e)));
  }
  return cam;
};

// Kamera mundur di tengah lagu (0 = dekat, 1 = lihat semua) dan sampai baris ke berapa.
const overview = (t: number) => {
  let best = {w: 0, i: 0};
  lines.forEach((l, i) => {
    if (!l.wide || i === lines.length - 1) return;
    const from = l.end - 0.6;
    const to = lines[i + 1].start + 0.2;
    const w = Math.min(ramp(t, from, from + 0.7), 1 - ramp(t, to - 0.55, to));
    if (w > best.w) best = {w, i};
  });
  return best;
};

// Gerak melayang yang tidak pernah berhenti: orbit melingkar, jadi kecepatannya tetap.
const DRIFT = 1; // 0 untuk mematikan, perbesar untuk gerak lebih terasa

// Semua angka kamera pada detik t.
export const view = (t: number, drift = DRIFT) => {
  const cam = camera(t);
  let x = cam.x;
  let y = cam.y + ROW / 2;
  let {zoom, rx, ry, rz} = cam;
  let anchorX = 720;
  const toward = (p: number, to: {x: number; y: number; zoom: number; rx: number; ry: number; rz: number; anchorX: number}) => {
    x = lerp(x, to.x, p);
    y = lerp(y, to.y, p);
    zoom = lerp(zoom, to.zoom, p);
    rx = lerp(rx, to.rx, p);
    ry = lerp(ry, to.ry, p);
    rz = lerp(rz, to.rz, p);
    anchorX = lerp(anchorX, to.anchorX, p);
  };

  // pembuka: dari tab bar turun ke baris pertama
  // aman juga bila baris pertama mulai sangat awal
  const introEnd = Math.max(0.2, lines[0].start - 0.1);
  const intro = 1 - ramp(t, Math.min(0.7, introEnd * 0.3), introEnd);
  toward(intro, {x: 140 + t * 90, y: -150 + t * 45, zoom: 1.3 + t * 0.04, rx: -5, ry: 10, rz: 3, anchorX: 560});

  // penutup: menukik ke terminal, lalu mundur melihat seluruh jendela
  const dive = ramp(t, LAST + 0.15, LAST + 0.8);
  const out = ramp(t, LAST + 1.9, LAST + 2.9);
  toward(dive, {x: TERM.left + (data.terminal.prompt.length + smoothAt(COMMAND_UNITS, t, 0.3)) * TERM.char, y: PROMPT_Y - TERM.line / 2, zoom: 1.12, rx: -5, ry: 8, rz: 2, anchorX: 790});

  const mid = overview(t);
  const isEnd = out > mid.w;
  const w = isEnd ? out : mid.w;
  if (w > 0) {
    const upTo = isEnd ? lines.length - 1 : mid.i;
    const left = isEnd ? WIN.left : -170;
    const right = contentRight(upTo) + (isEnd ? 190 : 0);
    const top = isEnd ? WIN.top : -250;
    const bottom = isEnd ? WIN.bottom : (HEAD + upTo + 1) * ROW;
    const fit = Math.min(0.95, 970 / (right - left), 1620 / (bottom - top)) * (1 + 0.025 * Math.max(0, t - LAST - 2.9) * drift);
    toward(w, {x: (left + right) / 2, y: (top + bottom) / 2, zoom: fit, rx: 5, ry: 10, rz: -2, anchorX: 540});
  }

  const a = t * 0.85;
  return {
    intro,
    dive,
    out,
    w,
    focus: cam.focus,
    rx: rx + 2.6 * Math.cos(a) * drift,
    ry: ry + 3.6 * Math.sin(a) * drift,
    rz: rz + 1.2 * Math.sin(a * 0.7 + 2) * drift,
    zoom,
    focusX: x,
    focusY: y,
    anchorX: anchorX + 26 * Math.cos(a) * drift,
    anchorY: lerp(1010, 960, w) + 22 * Math.sin(a) * drift,
  };
};
