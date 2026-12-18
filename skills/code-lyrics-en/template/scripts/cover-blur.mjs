// Creates public/cover-blur.jpg from the cover in data.json (used by the rotating background).
// Does nothing without "cover" in data.json. Run automatically by `npm run dev` and `npm run render`.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const {cover} = JSON.parse(readFileSync('src/data.json', 'utf8'));

if (cover) {
  const source = `public/${cover.file}`;
  if (!existsSync(source)) throw new Error(`${source} not found`);
  const square = 'crop=min(iw\\,ih):min(iw\\,ih)';
  const run = (command, args, filter, output) =>
    execFileSync(command, [...args, '-v', 'error', '-y', '-i', source, '-vf', `${square},${filter}`, ...output], {stdio: ['ignore', 'pipe', 'pipe']});
  const jpg = ['-q:v', '2', 'public/cover-blur.jpg'];
  try {
    run('ffmpeg', [], 'scale=160:160,gblur=sigma=13:steps=3', jpg);
  } catch {
    // No FFmpeg installed: use Remotion's. It has no blur filter, so scale down and back up smoothly.
    run(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', 'ffmpeg'], 'scale=8:8:flags=area,scale=160:160:flags=gauss', jpg);
  }
  console.log('public/cover-blur.jpg created');

  if (!cover.base || !cover.glow) {
    try {
      const rgb = [...run('ffmpeg', [], 'scale=1:1:flags=area', ['-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])];
      const hex = (scale) => '#' + rgb.map((v) => Math.round(v * scale).toString(16).padStart(2, '0')).join('');
      // base: dark version of the average color; glow: the same color at full brightness
      console.log(`Suggested from the cover's average color: "base": "${hex(0.55)}", "glow": "${hex(255 / Math.max(1, ...rgb))}8c"`);
    } catch {
      console.log('Set cover.base (dark base color) and cover.glow from the dominant cover color.');
    }
  }
}
