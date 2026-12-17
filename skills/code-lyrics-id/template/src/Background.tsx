import {AbsoluteFill} from 'remotion';

// Acak semu yang tetap sama di setiap render.
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Hitam keunguan dengan beberapa titik bokeh hangat yang melayang pelan.
export const Background: React.FC<{t: number; accent: string}> = ({t, accent}) => (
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
