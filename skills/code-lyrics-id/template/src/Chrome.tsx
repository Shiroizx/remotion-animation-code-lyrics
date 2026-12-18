// Bingkai editor: jendela, judul, tab, breadcrumb, penjelajah berkas, minimap, terminal, status bar.
import {Letters, Rise, ROW} from './CodeLine';
import {COMMAND_UNITS, commandShown, contentRight, HEAD, LAST, lines, PROMPT_Y, ramp, STATUS_TOP, TERM, TERM_TOP, WIN} from './camera';
import data from './data.json';
import {tokenize} from './syntax';
import {cover, errorCount, isError, isWarn, levelWord, T, warningCount} from './ui';

const RIGHT = contentRight(lines.length - 1) + 190;
const GOLD = '#e8a80c';

const Badge: React.FC = () => (
  <span style={{fontSize: 24, fontWeight: 800, color: '#05221d', background: '#4fe0c4', borderRadius: 7, padding: '0 9px', lineHeight: '40px'}}>{data.badge}</span>
);

export const Frame: React.FC = () => (
  <div style={{position: 'absolute', left: WIN.left, top: WIN.top, width: RIGHT - WIN.left, height: WIN.bottom - WIN.top, borderRadius: 30, background: cover ? 'rgba(10,10,36,.42)' : 'rgba(10,7,20,.72)', border: '2px solid rgba(180,168,230,.2)', boxShadow: '0 60px 140px #000'}}>
    <div style={{height: 76, borderRadius: '30px 30px 0 0', background: 'rgba(130,120,170,.16)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
        <span key={c} style={{width: 24, height: 24, borderRadius: 12, background: c}} />
      ))}
      <span style={{flex: 1, textAlign: 'center', fontSize: 30, fontWeight: 400, color: '#a9a3c4', lineHeight: '76px'}}>{data.title}</span>
    </div>
  </div>
);

export const Header: React.FC = () => (
  <div style={{position: 'absolute', top: -250, left: -170, width: RIGHT + 170, whiteSpace: 'nowrap', color: '#a39dc2'}}>
    <div style={{display: 'flex', fontSize: 38, lineHeight: '100px', height: 100}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 40px', background: 'rgba(120,108,160,.2)', borderTop: `7px solid ${GOLD}`, color: '#fff3dd', boxShadow: `0 -10px 34px -10px ${GOLD}`}}>
        <Badge />
        <span>{data.file}</span>
        <span style={{width: 22, height: 22, borderRadius: 11, background: '#ffc41f', boxShadow: '0 0 20px #ffc41f'}} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 40px', background: 'rgba(120,108,160,.09)', opacity: 0.65}}>
        <Badge />
        <span>{data.tab2}</span>
      </div>
    </div>
    <div style={{fontSize: 34, lineHeight: '76px', padding: '0 16px'}}>
      {data.crumb.map((c, i) => (
        <span key={c}>
          {i > 0 && <span style={{opacity: 0.45, padding: '0 20px'}}>›</span>}
          <span style={{color: i === data.crumb.length - 1 ? '#ffc41f' : undefined}}>{c}</span>
        </span>
      ))}
    </div>
  </div>
);

const FILES = [`▾ ${data.project}`, '  ▾ src', `    ${data.file}`, `    ${data.tab2}`, `  ${data.manifest}`];

export const Explorer: React.FC = () => (
  <div style={{position: 'absolute', left: WIN.left + 20, top: -140, width: 290, fontSize: 27, fontWeight: 400, lineHeight: '54px', color: '#8b85a8', borderRight: '2px solid rgba(180,168,230,.14)', height: STATUS_TOP + 140}}>
    <div style={{fontSize: 22, opacity: 0.6}}>{T.explorer}</div>
    {FILES.map((f) => (
      <div key={f} style={f.trim() === data.file ? {background: 'rgba(232,168,12,.22)', color: '#ffe3a0'} : undefined}>
        {f}
      </div>
    ))}
  </div>
);

// Potongan warna kecil tiap baris yang sudah muncul.
export const Minimap: React.FC<{upTo: number}> = ({upTo}) => (
  <div style={{position: 'absolute', left: RIGHT - 170, top: 0}}>
    {[...data.header, ...lines.slice(0, upTo + 1).map((l) => ' '.repeat(l.indent ?? 0) + l.code)].map((code, row) => (
      <div key={row} style={{display: 'flex', height: 14}}>
        {tokenize(code).map((t, i) => (
          <span key={i} style={{width: t.text.length * 3.6, height: 7, background: t.text.trim() ? t.color : 'transparent', opacity: 0.75}} />
        ))}
      </div>
    ))}
  </div>
);

export const Terminal: React.FC<{t: number; dive: number}> = ({t, dive}) => {
  const {log, prompt, command, done} = data.terminal;
  const shown = commandShown(t);
  const appear = ramp(t, LAST + 0.1, LAST + 0.5);
  return (
    <div style={{opacity: appear, fontSize: TERM.size, lineHeight: `${TERM.line}px`, fontWeight: 700}}>
      <div style={{position: 'absolute', top: TERM_TOP, left: TERM.left, width: RIGHT - TERM.left - 30, borderTop: '2px solid rgba(180,168,230,.28)', display: 'flex', gap: 60, fontSize: 32, lineHeight: '74px', color: '#837da2'}}>
        {T.panels.map((tab) => (
          <span key={tab} style={tab === 'TERMINAL' ? {color: '#fff3dd', borderBottom: `5px solid ${GOLD}`} : undefined}>
            {tab}
          </span>
        ))}
      </div>
      {log.map(([level, text], i) => (
        <div key={i} style={{position: 'absolute', top: TERM_TOP + TERM.tabs + i * TERM.line, left: TERM.left, color: '#efe9ff'}}>
          <Rise at={LAST + 0.2 + i * 0.14} t={t}>
            <span style={{color: isWarn(level) ? '#ffc41f' : '#ff5a36', textShadow: '0 0 16px currentColor'}}>{levelWord(level).padEnd(T.levelWidth)}</span>
            {text}
          </Rise>
        </div>
      ))}
      <div style={{position: 'absolute', top: PROMPT_Y, left: TERM.left, color: '#fff1dc', textShadow: '0 0 14px #fff1dc66'}}>
        <span style={{color: '#2fe3c0'}}>{prompt}</span>
        {COMMAND_UNITS.map((u) => (
          <Letters key={u.from} text={command.slice(u.from, u.to)} at={u.at} step={u.step} t={t} />
        ))}
      </div>
      {dive > 0.5 && t < LAST + 1.7 && (
        <span style={{position: 'absolute', top: PROMPT_Y + 8, left: TERM.left + (prompt.length + shown) * TERM.char + 5, width: 11, height: 54, borderRadius: 3, background: '#ffd9a0', boxShadow: '0 0 14px #ffb347, 0 0 44px #ffb347, 0 0 100px #ffb347'}} />
      )}
      <div style={{position: 'absolute', top: PROMPT_Y + TERM.line, left: TERM.left, color: '#3fe3a0', textShadow: '0 0 18px #3fe3a0'}}>
        <Rise at={LAST + 1.65} t={t}>
          {done}
        </Rise>
      </div>
      <div style={{position: 'absolute', top: STATUS_TOP, left: WIN.left, width: RIGHT - WIN.left, height: 64, borderRadius: '0 0 30px 30px', background: GOLD, color: '#2a1c00', fontSize: 30, lineHeight: '64px', display: 'flex', gap: 60, padding: '0 36px', boxSizing: 'border-box'}}>
        <span>⎇ {T.branch}</span>
        <span>{errorCount(lines.filter((l) => l.hint && isError(l.hint)).length)}</span>
        <span>{warningCount(lines.filter((l) => l.hint && isWarn(l.hint)).length)}</span>
        <span style={{flex: 1, textAlign: 'right'}}>
          {T.position(HEAD + lines.length, lines[lines.length - 1].code.length + 1)} · UTF-8 · {data.language}
        </span>
      </div>
    </div>
  );
};
