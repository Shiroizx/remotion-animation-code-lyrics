import {Easing, interpolate} from 'remotion';
import {letterAt, Unit} from './reveal';
import {tokenize} from './syntax';

export const SIZE = 66;
export const CHAR = SIZE * 0.6; // JetBrains Mono character width
export const ROW = 84;

const DUR = 0.24; // duration of each letter's entry animation

// Text rising from below starting at second `at`. `pop` = Tab result: bigger, then shrinking.
export const Rise: React.FC<{at: number; t: number; pop?: boolean; children: React.ReactNode}> = ({at, t, pop, children}) => {
  const p = interpolate(t, [at, at + DUR], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const e = Easing.out(Easing.back(1.7))(p);
  return (
    <span style={{display: 'inline-block', transform: `translateY(${(1 - e) * (pop ? 70 : 40)}px) scale(${pop ? 1 + (1 - e) * 0.7 : 1})`, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined}}>
      {children}
    </span>
  );
};

// One at a time, letter by letter.
export const Letters: React.FC<{text: string; at: number; step: number; t: number}> = ({text, at, step, t}) => (
  <>
    {text.split('').map((letter, k) => (
      <Rise key={k} at={at + k * step} t={t}>
        {letter}
      </Rise>
    ))}
  </>
);

type Props = {
  code: string;
  units?: Unit[]; // without this the whole line shows at once
  t?: number;
  error?: string; // gets a wavy underline
  warn?: boolean; // yellow line instead of red
  mark?: string; // highlight box
  boxes?: number[]; // indices of the bracket pair at the cursor
};

export const CodeLine: React.FC<Props> = ({code, units, t = 0, error, warn, mark, boxes = []}) => {
  const range = (word?: string) => {
    const from = word ? code.indexOf(word) : -1;
    return (start: number, end: number) => from >= 0 && start < from + word!.length && end > from;
  };
  const isBad = range(error);
  const isMarked = range(mark);
  let at = 0;
  const tokens = tokenize(code).map((token) => {
    const start = at;
    at += token.text.length;
    return {...token, start, end: at};
  });
  const slice = (from: number, to: number) =>
    tokens
      .filter((k) => k.start < to && k.end > from)
      .map((k) => {
        const bad = isBad(k.start, k.end);
        const marked = isMarked(k.start, k.end);
        const color = marked ? '#ffffff' : k.color;
        return (
          <span
            key={k.start}
            style={{
              color,
              fontStyle: k.italic ? 'italic' : 'normal',
              textShadow: `0 0 6px ${color}88, 0 0 18px ${color}55`,
              textDecoration: bad ? `underline wavy ${warn ? '#ffd21f' : '#ff5a36'}` : 'none',
              textDecorationThickness: 4,
              textUnderlineOffset: 12,
              background: marked ? '#0e9d85' : 'none',
              boxShadow: boxes.includes(k.start) ? 'inset 0 0 0 3px rgba(225,220,255,.75)' : marked ? '0 0 22px #0e9d85' : 'none',
              borderRadius: 8,
            }}
          >
            {k.text.slice(Math.max(0, from - k.start), to - k.start)}
          </span>
        );
      });
  if (!units) return <>{slice(0, code.length)}</>;
  return (
    <>
      {units
        .filter((u) => t >= u.at)
        .map((u) => {
          // once the animation is done, render it whole so font ligatures return
          if (t >= letterAt(u, u.to - u.from - 1) + DUR) return <span key={u.from}>{slice(u.from, u.to)}</span>;
          return (
            <span key={u.from}>
              {Array.from({length: u.to - u.from}, (_, k) => (
                <Rise key={k} at={letterAt(u, k)} t={t} pop={u.tab}>
                  {slice(u.from + k, u.from + k + 1)}
                </Rise>
              ))}
            </span>
          );
        })}
    </>
  );
};
