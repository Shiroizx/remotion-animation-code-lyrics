---
name: code-lyrics-en
description: Use when the user wants to make a code-style lyric video in a 3D editor (TikTok/Reels/Shorts, 9:16) from a song excerpt and its lyrics, with Remotion. Typing follows the singing word by word, with deep glow, a cinematic camera, Tab autocomplete, keyboard sounds, a terminal outro, and an optional album-art background and song title card.
license: MIT
compatibility: Requires Node.js 20+ and network access for npm packages, Google Fonts and the Remotion headless browser. Optional Python with faster-whisper for per-word timing, and FFmpeg on PATH for the best album-art blur (Remotion's bundled FFmpeg is the fallback).
---

# Code Lyric Video

The template in `<skill-dir>/template/` already contains the complete final style. For a new video, change only `src/data.json` and `public/`. Do not rewrite components or "add effects" on your own initiative; change code only when the user asks for something the data cannot express.

Talk to the user in the language they write in.

## Default style (settled through user revisions, do not break it)

- Text enters **letter by letter**, each rising from below. Never a whole word or line at once.
- **Typing follows the singing word by word** (`words`). Typing must not finish long before the lyric does. A long held word is typed with repeated letters (`iiiiii.`).
- **Tab on only 1-2 words** per video (the most emotional ones), always preceded by an option list. Typing stays dominant.
- **Keyboard sounds**, one per letter, continuous and **quiet**: they never cover the song.
- A **long fade out** that ends with the video. The last word must not be cut off.
- All editor text in **one language** (`ui`), no mixing.
- **No emoji or decorative icons.** No camera shake.
- **The camera never stops**, angles alternate (not only from below), line changes are eased.
- Deep glow, past lines blur, reflection on the active line.
- **Do not render until asked.** The user checks in Remotion Studio first.

With album art: a blurred, rotating background made from the cover, then an end card (cover, title, artist, album). Without it: a dark background with bokeh. Details: `references/visual-style.md`.

## Workflow

1. **Ask for materials:** the song file, the excerpt to use (e.g. 2:11 to 3:04), timed lyrics (`.lrc`/`.srt`), code language, editor UI language (`en` or `id` for Indonesian), and if available: album cover image with title, artist and album name. You cannot hear audio: never invent lyrics or timings. Without an `.lrc`, see "Without timed lyrics". Make sure the excerpt ends after its last line has been sung; if it cuts a sentence, suggest a new boundary. **STOP & WAIT.**
2. **Set up the project:** copy all of `template/` into the working folder (without `node_modules` and `out`), `npm install`, copy the song to `public/song.mp3`, set `"audio": "song.mp3"`. Copy the cover to `public/cover.jpg` (or `.png`). Then:
   `node <skill-dir>/scripts/lrc-to-json.mjs lyrics.lrc src/data.json --from 2:11 --to 3:04`
3. **Turn lyrics into code:** follow `references/lyrics-to-code.md`. Show a table of time, lyric, code and effects per line (Tab, error, warning, mark). **STOP & WAIT** for approval.
4. **Per-word timing:** check `python -c "import faster_whisper"`. If it is missing, ask before installing it (a model is downloaded too). Run:
   `python <skill-dir>/scripts/word-timing.py public/song.mp3 src/data.json --lrc lyrics.lrc --language en`
   Set `--language` to the song's language. Write the result as `words` on each line, checked against the real lyrics: Whisper often mishears sung words. If the user declines Whisper, skip this and say that typing only follows per-line timing.
5. **Fill `src/data.json`** following `references/data-format.md`: project name, file, header, terminal, `ui`, and with a cover: `cover`, `song`, `outro`. Every example value must be replaced.
6. **Validate and prepare:** `node <skill-dir>/scripts/validate.mjs src/data.json` (fix every ERROR, explain any WARN you leave), `npm run typecheck`, `npm run assets` (typing sounds and cover blur).
7. **Check still frames:** `npx remotion still Lyrics out/check.png --frame=N` at the opening, during a long vocal, with the Tab list open, with the camera pulled back, on a long line, at the terminal and on the end card. Look at the images: cursor on screen, popups and labels not clipped, one language, text readable over the background.
8. **Preview:** run `npm run dev` in the background, give the address, and say what needs judging by eye and ear (per-word sync, typing volume, final fade, motion). **STOP & WAIT.** For revisions follow `references/revisions.md`.
9. **Render** only after the user says so. `npm run render` or, with a GPU, `npm run render:gpu`; the result is `out/video.mp4`. If the user wants to watch the progress, do not run it yourself: give them `cd <folder>` then `npm run render:gpu` to run in their terminal.

## Without timed lyrics

Prefer asking for an `.lrc`. If there is none, offer a draft with `faster-whisper` (ask before installing). Drafts from singing often get words and timings wrong: have the user check it before using it.

## Limits

- You cannot hear: only numbers (timing, levels) can be checked. Sync and volume balance are the user's judgement.
- Take only technique from reference videos. Do not use the creator's handle, watermark or code.
- Remind the user once that they need the right to use the song and the album art.
- Remotion is free for individuals and teams of up to 3; larger teams need a company license.
