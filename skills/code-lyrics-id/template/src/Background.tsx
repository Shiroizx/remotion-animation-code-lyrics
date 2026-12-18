import {AbsoluteFill, Img, staticFile} from 'remotion';
import {cover} from './ui';

// Acak semu yang tetap sama di setiap render.
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Hitam keunguan dengan beberapa titik bokeh hangat yang melayang pelan.
const Dark: React.FC<{t: number; accent: string}> = ({t, accent}) => (
  <AbsoluteFill style={{background: '#06040d'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 34% at 55% 53%, ${accent}22, transparent 75%)`}} />
    {Array.from({length: 16}, (_, i) => {
      const depth = rand(i + 3);
      const size = 6 + depth * 20;
      const y = 1980 - ((rand(i + 9) * 2040 + t * (10 + depth * 26)) % 2040);
      const x = rand(i) * 1080 + Math.sin(t * 0.6 + i) * 30;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size, background: '#ff9e4a', opacity: 0.08 + 0.2 * rand(i + 21), filter: `blur(${2 + depth * 5}px)`}} />;
    })}
  </AbsoluteFill>
);

// [ukuran, pusat x, pusat y, derajat per detik, sudut awal, opasitas]
const LAYERS = [
  [2500, 540, 960, 7, 0, 1],
  [1700, 120, 420, -12, 140, 0.85],
  [1500, 980, 1500, 15, 250, 0.8],
  [1100, 800, 620, -19, 60, 0.6],
];

// Sampul album yang sudah diburamkan (public/cover-blur.jpg), ditumpuk dan diputar.
const Cover: React.FC<{t: number; base: string}> = ({t, base}) => (
  <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
    {LAYERS.map(([size, x, y, speed, start, opacity], i) => (
      <Img
        key={i}
        src={staticFile('cover-blur.jpg')}
        style={{
          position: 'absolute',
          width: size,
          height: size,
          // pusat lapisan ikut mengembara pelan agar polanya tidak berulang
          left: x - size / 2 + Math.sin(t * 0.35 + i * 2) * 140,
          top: y - size / 2 + Math.cos(t * 0.28 + i * 3) * 180,
          transform: `rotate(${start + t * speed}deg)`,
          opacity,
          // tepi lapisan atas dibuat lembut supaya sudut persegi tidak terlihat
          maskImage: i ? 'radial-gradient(closest-side, black 35%, transparent)' : undefined,
        }}
      />
    ))}
    {/* peredup agar teks yang menyala tetap terbaca */}
    <AbsoluteFill style={{background: 'rgba(6,6,26,.34)'}} />
  </AbsoluteFill>
);

export const Background: React.FC<{t: number; accent: string}> = ({t, accent}) =>
  cover ? <Cover t={t} base={cover.base ?? '#0b0b18'} /> : <Dark t={t} accent={accent} />;
