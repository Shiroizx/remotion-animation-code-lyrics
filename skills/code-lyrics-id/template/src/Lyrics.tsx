import {loadFont} from '@remotion/google-fonts/JetBrainsMono';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './Background';
import {activeAt, clamp, HEAD, indentOf, LAST, lerp, Line, lines, ramp, UNITS, view} from './camera';
import {LEAD, moveTimes, shownAt, Unit} from './reveal';
import {Explorer, Frame, Header, Minimap, Terminal} from './Chrome';
import {CHAR, CodeLine, ROW, SIZE} from './CodeLine';
import data from './data.json';
import {CARD_AT, EndCard, hasCard} from './EndCard';
import {tokenize} from './syntax';
import {cover, hintText, isWarn, T} from './ui';

const {fontFamily} = loadFont('normal', {weights: ['400', '700', '800'], subsets: ['latin']});
loadFont('italic', {weights: ['400', '800'], subsets: ['latin']});

const GLOW = 1; // kekuatan pendar teks dan kursor

const BLOOM = [
  {blur: 6, opacity: 0.6},
  {blur: 20, opacity: 0.55},
  {blur: 48, opacity: 0.45},
];

// Warna huruf terakhir yang diketik: cahaya kursor mengikutinya.
const inkAt = (l: Line, shown: number) => {
  let at = 0;
  for (const token of tokenize(l.code)) {
    at += token.text.length;
    if (at >= shown && token.text.trim()) return token.color === '#b9b2de' ? '#ffc46b' : token.color;
  }
  return '#ffc46b';
};

// Kurung yang baru diketik beserta pasangannya.
const bracketPair = (code: string, shown: number) => {
  const stack: number[] = [];
  let found: number[] = [];
  for (let i = 0; i < shown; i++) {
    if (code[i] === '(') {
      stack.push(i);
      if (shown - i <= 3) found = [i];
    }
    if (code[i] === ')') {
      const open = stack.pop();
      if (open !== undefined && shown - i <= 3) found = [open, i];
    }
  }
  return found;
};

type RowProps = {
  num: number;
  code: string;
  indent: number;
  units?: Unit[];
  t?: number;
  behind: number; // jarak ke belakang dari titik fokus, dalam baris
  here: number; // 1 bila baris aktif
  wide: number;
  git: string;
  error?: string;
  warn?: boolean;
  band?: number; // 0..1, pita peringatan/galat
  mark?: string;
  boxes?: number[];
  children?: React.ReactNode;
};

// Satu baris editor: pita, nomor, garis git, garis indent, teks, pendar, pantulan.
const Row: React.FC<RowProps> = ({num, code, indent, units, t, behind, here, wide, git, error, warn, band = 0, mark, boxes, children}) => {
  const near = 1 - wide;
  const blur = Math.min(behind * 1.6, 11) * near;
  const opacity = lerp(Math.max(0.4, 1 - behind * 0.09), 1, wide);
  const glow = lerp(here, 0.45, wide) * GLOW;
  const text = <CodeLine code={code} units={units} t={t} error={error} warn={warn} mark={mark} boxes={boxes} />;
  const x = indent * CHAR;
  return (
    <div style={{position: 'absolute', top: (num - 1) * ROW, left: 0, height: ROW}}>
      {here > 0 && (
        <div style={{position: 'absolute', left: -900, width: 3600, top: 2, height: ROW - 4, opacity: here * near, background: 'rgba(116,96,170,.27)', borderTop: '2px solid rgba(205,192,255,.34)', borderBottom: '2px solid rgba(205,192,255,.34)'}} />
      )}
      <div style={{position: 'relative', height: ROW, filter: `blur(${blur}px)`, opacity}}>
        {band > 0 && (
          <div style={{position: 'absolute', left: -20, top: 4, width: (indent + code.length) * CHAR + 50, height: ROW - 8, opacity: band * (1 - here * 0.7), background: warn ? 'linear-gradient(90deg, rgba(176,118,0,.62), rgba(176,118,0,.34))' : 'linear-gradient(90deg, rgba(170,16,40,.66), rgba(170,16,40,.34))'}} />
        )}
        <span style={{position: 'absolute', left: -150, fontSize: 40, color: here > 0.5 ? '#fff3dd' : '#675f8c'}}>{String(num).padStart(2, '0')}</span>
        <span style={{position: 'absolute', left: -66, top: 3, width: 8, height: ROW - 6, background: git, boxShadow: `0 0 14px ${git}`}} />
        {Array.from({length: Math.floor(indent / 2)}, (_, g) => (
          <span key={g} style={{position: 'absolute', left: g * 2 * CHAR + 4, top: 0, width: 2, height: ROW, background: 'rgba(190,178,240,.16)'}} />
        ))}
        {glow > 0.02 &&
          BLOOM.map((b) => (
            <div key={b.blur} style={{position: 'absolute', top: 0, left: x, filter: `blur(${b.blur}px) brightness(1.45) saturate(1.5)`, opacity: b.opacity * glow, mixBlendMode: 'screen'}}>
              {text}
            </div>
          ))}
        <div style={{position: 'relative', left: x, filter: `brightness(${1 + 0.15 * glow})`}}>{text}</div>
        {here > 0 && (
          <div style={{position: 'absolute', top: ROW * 0.8, left: x, transform: 'scaleY(-1)', opacity: 0.42 * here * near, filter: 'blur(2px)', maskImage: 'linear-gradient(transparent 40%, black 90%)'}}>{text}</div>
        )}
        {children}
      </div>
    </div>
  );
};

const Cursor: React.FC<{left: number; color: string; opacity: number}> = ({left, color, opacity}) => (
  <>
    {/* pendar lebar di sekitar kursor */}
    <span style={{position: 'absolute', left: left - 260, top: ROW / 2 - 130, width: 520, height: 260, background: `radial-gradient(closest-side, ${color}99, ${color}33 45%, transparent)`, mixBlendMode: 'screen', opacity: opacity * GLOW, pointerEvents: 'none'}} />
    <span style={{position: 'absolute', left, top: 9, width: 12, height: ROW - 18, borderRadius: 3, background: '#fff8ea', boxShadow: `0 0 12px #fff, 0 0 30px ${color}, 0 0 70px ${color}, 0 0 130px ${color}`, opacity}} />
  </>
);

export const Lyrics: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const active = activeAt(t);
  const cam = view(t);
  const {w, out, dive} = cam;
  const before = view(t - 1 / fps);

  // blur gerak saat kamera berpindah cepat
  const speed = Math.hypot(cam.focusX - before.focusX, cam.focusY - before.focusY) * cam.zoom;
  const smear = Math.min(6, Math.max(0, speed - 16) * 0.11);

  const focusRow = HEAD + cam.focus;
  const terminalView = dive * (1 - out);
  const accent = inkAt(lines[active], shownAt(UNITS[active], t));
  const card = hasCard ? ramp(t, CARD_AT - 0.2, CARD_AT + 0.7) : 0; // editor meredup di balik kartu penutup
  const music = data.musicVolume; // di bawah 1 agar bunyi ketik terdengar dan campuran tidak pecah

  return (
    <AbsoluteFill style={{fontFamily, fontWeight: 800, fontSize: SIZE, overflow: 'hidden'}}>
      {data.audio ? <Audio src={staticFile(data.audio)} trimBefore={Math.round(data.audioStart * fps)} volume={(f) => interpolate(f / fps, [LAST + 0.3, LAST + data.outro - 0.2], [music, 0], {...clamp, easing: Easing.inOut(Easing.sin)})} /> : null}
      <Audio src={staticFile('typing.wav')} />
      <Background t={t} accent={accent} />
      <AbsoluteFill style={{filter: smear > 0.3 || card > 0 ? `blur(${smear + card * 18}px)` : undefined, opacity: 1 - card * 0.88}}>
        <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 49%'}}>
          <div
            style={{
              position: 'absolute',
              left: cam.anchorX,
              top: cam.anchorY,
              transformOrigin: '0 0',
              transform: `rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) scale(${cam.zoom}) translate(${-cam.focusX}px, ${-cam.focusY}px)`,
              whiteSpace: 'pre',
              lineHeight: `${ROW}px`,
            }}
          >
            <Frame />
            <div style={{filter: `blur(${Math.max(Math.min(focusRow * 0.8, 8) * (1 - w) * (1 - cam.intro), terminalView * 6)}px)`}}>
              <Explorer />
              <Header />
              <Minimap upTo={active} />
            </div>

            <div style={{filter: `blur(${terminalView * 3}px)`}}>
              {data.header.map((code, k) => (
                <Row key={k} num={k + 1} code={code} indent={0} behind={Math.max(0, focusRow - k) * (1 - cam.intro)} here={0} wide={w} git="#3fd6b0" />
              ))}

              {lines.map((l, i) => {
                if (i > 0 && t < l.start - 0.2) return null;
                const isActive = i === active;
                const units = UNITS[i];
                const shown = shownAt(units, t);
                const here = Math.max(0, 1 - Math.abs(cam.focus - i)) * (1 - dive);
                const indent = indentOf(l);
                const warn = !!l.hint && isWarn(l.hint);
                const cursorX = (indent + shown) * CHAR + 5;
                const blink = (t >= l.start && t < l.end) || Math.floor(t * 2) % 2 === 0;
                // Tab: daftar pilihan terbuka, sorotan turun ke kata yang benar, lalu Tab ditekan
                const tabUnit = units.find((u) => u.tab);
                const tabAt = tabUnit?.at ?? 0;
                const pressed = t >= tabAt;
                const choice = l.tab ? moveTimes(tabAt, l.tab.pick).filter((at) => t >= at).length : 0;
                const picking = isActive && l.tab && t >= tabAt - LEAD && t < tabAt + 0.4;
                const open = ramp(t, tabAt - LEAD, tabAt - LEAD + 0.2);
                const wordX = tabUnit ? (indent + tabUnit.from) * CHAR : 0;
                return (
                  <Row
                    key={i}
                    num={HEAD + i + 1}
                    code={l.code}
                    indent={indent}
                    units={units}
                    t={t}
                    behind={Math.max(0, cam.focus - i)}
                    here={here}
                    wide={w}
                    git={l.hint ? (warn ? '#ffc41f' : '#ff4d3d') : '#3fd6b0'}
                    error={l.error}
                    warn={warn}
                    band={l.hint ? ramp(t, l.end - 0.3, l.end + 0.1) : 0}
                    mark={t >= l.end - 0.2 ? l.mark : undefined}
                    boxes={isActive && t < l.end + 0.3 ? bracketPair(l.code, shown) : undefined}
                  >
                    {/* pratinjau samar kata yang sedang disorot */}
                    {picking && !pressed && <span style={{position: 'absolute', left: wordX, top: 0, opacity: 0.36 * open, color: '#cfc8ee'}}>{l.tab!.options[choice][0]}</span>}
                    {tabUnit && pressed && t < tabAt + 0.6 && (
                      <span style={{position: 'absolute', left: wordX - 8, top: 6, width: (tabUnit.to - tabUnit.from) * CHAR + 16, height: ROW - 12, borderRadius: 12, background: 'rgba(47,227,192,.32)', boxShadow: '0 0 50px rgba(47,227,192,.85)', opacity: 1 - ramp(t, tabAt, tabAt + 0.6), mixBlendMode: 'screen'}} />
                    )}
                    {isActive && blink && <Cursor left={cursorX} color={inkAt(l, shown)} opacity={(1 - dive) * (1 - w)} />}
                    {l.tip && isActive && shown > l.code.length * 0.45 && t < l.end + 0.2 && (
                      <div style={{position: 'absolute', zIndex: 2, left: cursorX - Math.max(330, Math.round(l.tip.length * 20.4) - 110), top: -ROW + 4, padding: '0 22px', fontSize: 34, lineHeight: '66px', borderRadius: 10, border: '2px solid #b9b2de', background: 'rgba(16,11,32,.97)', color: '#fff1dc', boxShadow: '0 20px 40px #000c'}}>
                        {l.tip}
                      </div>
                    )}
                    {l.hint && (
                      <span style={{position: 'absolute', left: (indent + l.code.length) * CHAR + 62, top: 9, display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', fontSize: 34, lineHeight: '64px', borderRadius: 12, color: warn ? '#2a1c00' : '#fff', background: warn ? '#e8a80c' : '#e0331f', boxShadow: `0 0 34px ${warn ? '#e8a80c' : '#e0331f'}`, opacity: ramp(t, l.end, l.end + 0.3)}}>
                        <span style={{width: 32, height: 32, borderRadius: 16, border: '4px solid currentColor', boxSizing: 'border-box', fontSize: 24, lineHeight: '22px', textAlign: 'center'}}>{warn ? '!' : '×'}</span>
                        {hintText(l.hint)}
                      </span>
                    )}
                    {picking && (
                      <div style={{position: 'absolute', zIndex: 2, top: ROW + 16, left: wordX - 400, width: 560, padding: 10, background: 'rgba(18,13,36,.98)', border: '2px solid #6a5ab0', borderRadius: 14, fontSize: 36, fontWeight: 700, lineHeight: '62px', boxShadow: '0 30px 60px #000d', transformOrigin: '30% 0', transform: `translateY(${(1 - open) * -24}px) scale(${0.9 + 0.1 * open})`, opacity: open * (1 - ramp(t, tabAt + 0.15, tabAt + 0.4))}}>
                        {l.tab!.options.map(([name, type], k) => (
                          <div key={name} style={{display: 'flex', justifyContent: 'space-between', padding: '0 20px', borderRadius: 8, background: k === choice ? (pressed ? '#0e9d85' : '#4b3a86') : 'none', color: k === choice ? '#fff' : '#8b83ad'}}>
                            <span>{k === choice ? '▸' : ' '} {name}</span>
                            <span style={{color: k === choice ? '#ffc41f' : '#625a86'}}>{type}</span>
                          </div>
                        ))}
                        <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, padding: '8px 10px 4px', borderTop: '2px solid #2d2550', marginTop: 8, fontSize: 28, fontWeight: 400, color: '#8b83ad'}}>
                          <span>{T.select}</span>
                          <span style={{padding: '0 22px', lineHeight: '46px', borderRadius: 8, border: `3px solid ${pressed ? '#ffc41f' : '#b9b2de'}`, borderBottomWidth: pressed ? 3 : 8, background: pressed ? '#ffc41f' : '#161128', color: pressed ? '#2a1c00' : '#fff3dd', fontWeight: 800, boxShadow: pressed ? '0 0 36px #ffc41f' : 'none', transform: `translateY(${pressed ? 5 : 0}px)`}}>Tab ⇥</span>
                        </div>
                      </div>
                    )}
                  </Row>
                );
              })}

              {t > LAST + 0.1 && <Row num={HEAD + lines.length + 1} code="}" indent={0} behind={0} here={0} wide={w} git="#3fd6b0" />}
            </div>

            <Terminal t={t} dive={dive} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 95% 60% at 50% 52%, transparent 45%, ${cover ? 'rgba(4,6,28,.6)' : 'rgba(0,0,0,.82)'} 100%)`, opacity: lerp(1, 0.4, w)}} />
      <EndCard t={t} />
    </AbsoluteFill>
  );
};
