# `src/data.json` format

All times are in seconds, counted from the start of the excerpt (not the start of the song).

## Identity, sound, outro

| Key | Value |
|---|---|
| `ui` | Editor UI language: `"en"` (default) or `"id"` (Indonesian). Covers the explorer, panels, status bar, Tab popup and error/warning labels |
| `project` | Folder name in the file explorer (e.g. artist or theme) |
| `file`, `tab2`, `manifest`, `badge`, `language` | See the language table below |
| `title`, `crumb` | Window title and breadcrumb (`["project", "file", "ƒ function"]`) |
| `audio`, `audioStart` | File name in `public/` (or `""`) and the second in the song where the excerpt starts |
| `musicVolume` | Default `0.6`, so typing sounds stay audible and the mix does not clip |
| `outro` | Outro length. Without a card: default `3.8`, minimum 3.5. With a card: default `6`, minimum 6. Music fades out just before the video ends |
| `cover` | Optional: `{"file": "cover.jpg", "base": "#14236e", "glow": "#3967fb8c"}`. `base` = dark version of the dominant color, `glow` = the cover's glow color on the card. `npm run cover` suggests colors |
| `song` | `{"title", "artist", "album"}`. The end card appears when both `cover` and `song` exist. Leave `album` empty if it is already printed on the cover |

| Code language | `file` | `badge` | `manifest` | `command` |
|---|---|---|---|---|
| JavaScript | `x.js` | `JS` | `package.json` | `node x.js` |
| TypeScript | `x.ts` | `TS` | `package.json` | `npx tsx x.ts` |
| Rust | `x.rs` | `RS` | `Cargo.toml` | `cargo run` |
| Python | `x.py` | `PY` | `requirements.txt` | `python x.py` |

## Editor content

- `header`: 2-3 lines already written when the video starts (`import`/`use`, a status comment, a function declaration). They fill the opening.
- `terminal`: `log` (`[[level, "line N: message"]]`, max 3; level `error`/`warning`), `prompt`, `command`, `done`. `N` = number of `header` lines + position of the lyric line. The closing `}` and the status bar are added automatically.
- Write `log`, `done`, comments and `hint` in the same language as `ui`.

## `lines[]`

Required: `code`, `start`, `end`.

| Optional | Effect |
|---|---|
| `words` | `[["chunk", start, end], ...]`: each chunk is typed while it is sung. The chunks joined must equal `code` exactly (without leading spaces) |
| `indent` | Number of spaces (2 or 4), draws indent guides |
| `tab` | `{"word", "options": [["word","type"], ...], "pick"}`: the option list opens, the highlight moves down, Tab is pressed. `options[pick]` = `word`. With `words`, `word` must be one whole chunk |
| `error` | Piece of text with a wavy underline |
| `hint` | `"error: ..."` (red band + label) or `"warning: ..."` (yellow band) at the end of the line |
| `mark` | Piece of text highlighted with a green box |
| `tip` | Function signature tooltip above the cursor |
| `wide` | The camera pulls back to show the whole file at the end of this line. Needs at least 0.6 s before the next line |

Without `words`, letters are typed at a steady speed and finish before `end`.

Amounts for a 30-60 s excerpt: `tab` 1-2, `wide` 2 (where a pause is felt), `hint` 3-5, `mark` 1-3, `tip` 0-1.
