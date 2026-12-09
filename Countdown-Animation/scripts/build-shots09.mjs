// One-off builder for the COUNTDOWN-10 production data.
// Reads the approved COUNTDOWN-09 camera table + shot table and emits a
// single deterministic JSON file consumed by the Countdown09 composition.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {SHOTS, SEQS, FPS, TOTAL, ZERO} from '../../../cd09-build/shots09.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const doc = fs.readFileSync(path.join(root, 'COUNTDOWN-09-Production-Plan.md'), 'utf8');

const num = (value) => {
  const cleaned = value.replace(/[−–—]/g, '-').replace(/[^\d.,\-]/g, '');
  const parts = cleaned.split(',').map((item) => Number.parseFloat(item)).filter((item) => Number.isFinite(item));
  return parts;
};

const cameraLines = doc
  .split(/\r?\n/)
  .filter((line) => /^\|\s*C-[A-Z]{1,2}\s*\|/.test(line));

if (cameraLines.length !== 49) {
  throw new Error(`expected 49 camera rows, got ${cameraLines.length}`);
}

const parsedCameras = cameraLines.map((line) => {
  const cells = line.split('|').map((cell) => cell.trim());
  const cameraId = cells[1];
  const shotId = cells[2];
  const posCell = cells[3];
  const targetCell = cells[4];
  const fovCell = cells[5];
  const posParts = posCell.split('→').map((part) => num(part));
  const targetParts = targetCell.split('→').map((part) => num(part));
  const fovParts = fovCell.split('→').map((part) => Number.parseFloat(part.replace(/[^\d.\-]/g, '')));
  const posStart = posParts[0];
  const posEnd = posParts[1] ?? posStart;
  const targetStart = targetParts[0];
  const targetEnd = targetParts[1] ?? targetStart;
  return {
    cameraId,
    shotId,
    posStart,
    posEnd,
    targetStart,
    targetEnd,
    fovStart: fovParts[0],
    fovEnd: fovParts[1] ?? fovParts[0],
  };
});

const byShot = new Map();
for (const camera of parsedCameras) {
  if (!byShot.has(camera.shotId)) byShot.set(camera.shotId, []);
  byShot.get(camera.shotId).push(camera);
}

const sceneMode = (id) => {
  const n = Number(id.slice(4));
  if (n >= 5 && n <= 8) return 'store';
  if (n === 33) return 'store';
  if (n === 34 || n === 35) return 'cctv';
  return 'street';
};

const merged = SHOTS.map((shot) => {
  const list = byShot.get(shot.id);
  if (!list || list.length === 0) throw new Error(`missing camera for ${shot.id}`);
  const camera = list.shift();
  return {
    ...shot,
    sceneMode: sceneMode(shot.id),
    camera: {
      posStart: camera.posStart,
      posEnd: camera.posEnd,
      targetStart: camera.targetStart,
      targetEnd: camera.targetEnd,
      fovStart: camera.fovStart,
      fovEnd: camera.fovEnd,
    },
  };
});

const leftover = [...byShot.values()].flat();
if (leftover.length > 0) throw new Error(`unmatched cameras: ${leftover.map((item) => item.shotId).join(',')}`);

const out = {
  fps: FPS,
  width: 1920,
  height: 1080,
  durationInFrames: TOTAL,
  zeroFrame: ZERO,
  sequences: SEQS,
  shots: merged,
};

const outPath = path.join(root, 'src/data/countdown09/shots09.json');
fs.writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
console.log(`wrote ${outPath}: ${merged.length} shots`);
