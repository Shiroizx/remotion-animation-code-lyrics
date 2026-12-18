import {AbsoluteFill, Img, staticFile} from 'remotion';
import {LAST, ramp} from './camera';
import {cover, song} from './ui';

export const CARD_AT = LAST + 3.3; // sesudah seluruh jendela terminal sempat terlihat
export const hasCard = Boolean(cover && song);

// huruf dikecilkan bila teksnya terlalu panjang; judul tidak di bawah 76 px, ia turun ke baris kedua
const fit = (text: string, size: number) => Math.min(size, Math.floor(960 / (text.length * 0.6)));

// Sampul album dan info lagu di penutup.
export const EndCard: React.FC<{t: number}> = ({t}) => {
  if (!cover || !song || t < CARD_AT) return null;
  const enter = (delay: number) => ramp(t, CARD_AT + delay, CARD_AT + delay + 0.9);
  const rise = (delay: number) => ({opacity: enter(delay), transform: `translateY(${(1 - enter(delay)) * 46}px)`, filter: `blur(${(1 - enter(delay)) * 10}px)`});
  const image = enter(0);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: '#fff', textAlign: 'center'}}>
      <Img
        src={staticFile(cover.file)}
        style={{
          width: 640,
          height: 640,
          objectFit: 'cover',
          borderRadius: 34,
          boxShadow: `0 50px 120px rgba(0,0,0,.6), 0 0 90px ${cover.glow ?? 'rgba(255,255,255,.3)'}`,
          opacity: image,
          // setelah masuk, sampul tetap membesar pelan supaya tidak diam
          transform: `translateY(${(1 - image) * 90}px) scale(${0.86 + 0.14 * image + 0.012 * (t - CARD_AT)})`,
          filter: `blur(${(1 - image) * 16}px)`,
        }}
      />
      <div style={{...rise(0.3), marginTop: 76, maxWidth: 960, fontSize: Math.max(76, fit(song.title, 116)), lineHeight: 1.1, textShadow: '0 0 40px rgba(255,255,255,.45)'}}>{song.title}</div>
      <div style={{...rise(0.45), marginTop: 12, fontSize: fit(song.artist, 52), fontWeight: 700}}>{song.artist}</div>
      {song.album ? <div style={{...rise(0.6), marginTop: 10, fontSize: fit(song.album, 36), fontWeight: 400, opacity: enter(0.6) * 0.7}}>{song.album}</div> : null}
    </AbsoluteFill>
  );
};
