import {Composition, registerRoot} from 'remotion';
import data from './data.json';
import {Lyrics} from './Lyrics';

const FPS = 30;
const seconds = data.lines[data.lines.length - 1].end + data.outro;

registerRoot(() => (
  <Composition id="Lyrics" component={Lyrics} width={1080} height={1920} fps={FPS} durationInFrames={Math.ceil(seconds * FPS)} />
));
