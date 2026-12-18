# Handling revisions

1. Before changing code, copy `src/` to `backup/src-vN/`.
2. If the user sends a reference video: build a contact sheet (`ffmpeg -vf "fps=12/DURATION,scale=360:-1,tile=6x2"`), and for letter animation grab closely spaced frames. Crop phone screen recordings to the video area first.
3. Change, `npm run typecheck`, check still frames, **do not render**. Report what changed and what can only be judged during playback.
4. Before overwriting `out/video.mp4`, copy it to `out/video-vN.mp4`.

## Pitfalls seen before

- "Add emoji/shake effects" was once requested and then reverted. Do not add them unless asked again, and emoji (if asked) stick to the text, not the screen.
- "Tab" does not reveal the whole rest of the line; only one chosen word, after an option list.
- Text appearing word by word feels like "not typing" and the sound stutters. Keep it letter by letter.
- Typing that finishes before the lyric does feels wrong. Fill `words`; long vocals become repeated letters.
- Typing and Tab sounds easily end up too loud.
- A short fade cuts off the last word. Make sure the last line's `end` lasts until that word has been sung.
- The next lyric may be faintly audible during the fade. Tell the user; if it bothers them, shorten `outro`.
- Mixed-language text (labels, popup, terminal, status bar). Check that all of it matches `ui`.
- An end card that appears before the terminal has been fully seen feels rushed.
- The pull-back (`wide`) is invisible if the pause after the line is too short.
- Some `.lrc` files have out-of-order timestamps; check the lines the converter produced.
- The cursor can leave the screen while the camera moves; check the frame right at the start of a line.
- A Tab popup or tooltip on a long line can be clipped at the screen edge.
- Outro terminal text can sink into the vignette.
- The song file may already exceed 0 dBFS; with typing sounds added it clips. Lower `musicVolume`.
- After changing lyric timings or the cover, run `npm run assets` again (automatic through `npm run dev`/`render`, not through `npx remotion`).

## Rendering

The layered glow and blur make rendering slow. Do not pipe output through `tail`, so progress stays visible, and run only one render. `npm run render:gpu` uses the GPU for drawing and (when possible) encoding. For a quick check: `npm run render:preview` (540x960). Default output is already compressed (H.264), not lossless.
