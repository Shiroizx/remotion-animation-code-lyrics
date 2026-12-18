# Remotion Code Lyrics Animation

AI agent skills for making code-style lyric videos in a 3D editor (9:16, 30 fps).

- Letters typed one by one, following the singing word by word
- Deep glow, an always-moving camera, Tab autocomplete for key words
- Synced keyboard sounds and a terminal outro
- Optional rotating background from the album art, plus a song title card
- JavaScript, TypeScript, Rust or Python code

| Skill | Instructions | Editor UI |
|---|---|---|
| [`code-lyrics-en`](skills/code-lyrics-en/SKILL.md) | English | English (default) or Indonesian |
| [`code-lyrics-id`](skills/code-lyrics-id/SKILL.md) | Bahasa Indonesia | Indonesian (default) or English |

## Install

```bash
npx skills add Shiroizx/remotion-animation-code-lyrics -g -s code-lyrics-en -y
```

Try the template directly:

```bash
cd skills/code-lyrics-en/template && npm install && npm run dev
```

Songs, lyrics and album art are not included. Use only what you have the right to use.

## Bahasa Indonesia

Skill untuk membuat video lirik bergaya kode. Versi bahasa Indonesia:

```bash
npx skills add Shiroizx/remotion-animation-code-lyrics -g -s code-lyrics-id -y
```

Lagu, lirik, dan sampul album tidak disertakan. Pakai hanya yang boleh Anda gunakan.
