import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const stillDir = path.join(root, 'reports', 'stills');

const frames = [
  [20, 'visual06-020-city.png'],
  [100, 'visual06-100-anomaly.png'],
  [132, 'visual06-132-subtitle.png'],
  [174, 'visual06-174-subject-preview.png'],
  [180, 'visual06-180-count-05.png'],
  [300, 'visual06-300-count-01.png'],
  [329, 'visual06-329-count-01-before.png'],
  [330, 'visual06-330-expired.png'],
  [366, 'visual06-366-paused.png'],
  [390, 'visual06-390-turn.png'],
  [426, 'visual06-426-your-turn.png'],
  [449, 'visual06-449-ending.png'],
];

const inputProps = {debug: false, subtitleLang: 'zh', audioMix: 'master'};
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts')});
const composition = await selectComposition({
  serveUrl,
  id: 'Countdown15LowPoly',
  inputProps,
});

for (const [frame, name] of frames) {
  const output = path.join(stillDir, name);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame,
    inputProps,
    chromiumOptions: {gl: 'angle'},
    overwrite: true,
  });
  console.log(`rendered ${frame} -> ${name}`);
}
