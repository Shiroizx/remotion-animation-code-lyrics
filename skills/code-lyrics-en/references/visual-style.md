# Final visual style

These values are already in the template. Use them as the reference when adjustments are requested.

| Part | Value | File |
|---|---|---|
| Font | JetBrains Mono 800, 66 px, line height 84 | `CodeLine.tsx`, `Lyrics.tsx` |
| Background without cover | `#06040d`, tint following the word color, drifting orange bokeh | `Background.tsx` |
| Background with cover | blurred cover, 4 rotating copies (7, -12, 15, -19 degrees per second), 34% dimmer | `Background.tsx`, `scripts/cover-blur.mjs` |
| Window and vignette | more translucent and bluish when there is a cover | `Chrome.tsx`, `Lyrics.tsx` |
| Text colors | cream `#fff1dc`, gold `#ffc41f`, orange `#ff5a26`, pink `#ff7aa8`, teal `#2fe3c0` | `syntax.ts` |
| Deep glow | three blur layers 6/20/48, `GLOW` | `Lyrics.tsx` |
| Active line | striped purple band, reflection, cream cursor glowing in the word color | `Lyrics.tsx` |
| Depth of field | past lines blur 1.6 px per line, max 11 | `Lyrics.tsx` |
| Frame | 3-button window, gold-lined tab, breadcrumb, file explorer, minimap, gold status bar | `Chrome.tsx` |
| Line numbers | large, green/yellow/red status bar, indent guides | `Lyrics.tsx` |
| Letter entry | rises 40 px, `back` easing, 0.24 s; Tab result 70 px while scaling | `CodeLine.tsx` |
| Typing speed | with `words`: while the word is sung; without: 0.06-0.082 s per letter | `reveal.ts` |
| Camera | zoom 1.38 + push in, line change 0.55 s, 8 alternating angles, `DRIFT` orbit, motion blur | `camera.ts`, `Lyrics.tsx` |
| Opening | from the tab bar down to the first line | `camera.ts` |
| Outro | down to the terminal, type the command, Enter, pull back to the whole window | `camera.ts`, `Chrome.tsx` |
| End card | 3.3 s after the last line; editor dims; 640 px cover, title, artist, album appear in turn | `EndCard.tsx` |
| Sound | music 0.6; typing peak 0.2; Tab 0.7 | `data.json`, `scripts/typing-sfx.mjs` |
| Fade | starts 0.3 s after the last line, tapers, ends 0.2 s before the video does | `Lyrics.tsx` |

Common requests: calmer/stronger motion -> `DRIFT` (0.7 / 1.5). Glow -> `GLOW`. Music volume -> `musicVolume`. Typing sounds -> the `gain` values in `scripts/typing-sfx.mjs`. Background rotation -> `LAYERS` in `Background.tsx`.
