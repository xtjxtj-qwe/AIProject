import {lerp} from '../../../lib/math';
import {shotForFrame09, smoothstep} from './shots09';
import type {CameraPose09, Shot09, ShotCamera09} from './types';

/** 少量镜头在实拍预演时回退机位：C-G 原表推进过近，改成中景，保留货架与冷柜。 */
const CAMERA_OVERRIDES: Record<string, Partial<ShotCamera09>> = {
  'S09-37': {
    posStart: [1.65, 1.95, 4.55],
    posEnd: [1.5, 1.92, 4.4],
    targetStart: [0.85, 1.55, 2.1],
    targetEnd: [0.8, 1.55, 2.1],
    fovStart: 40,
    fovEnd: 40,
  },
  'S09-47': {
    posStart: [-0.7, 1.15, 6.2],
    posEnd: [-0.75, 1.1, 6.05],
    targetStart: [-2.35, 0.85, 4.6],
    targetEnd: [-2.35, 0.82, 4.6],
    fovStart: 36,
    fovEnd: 36,
  },
  'S09-48': {
    posStart: [-2.75, 2.55, 7.6],
    posEnd: [-2.75, 2.5, 7.4],
    targetStart: [-2.0, 0.58, 5.4],
    targetEnd: [-2.0, 0.55, 5.4],
    fovStart: 32,
    fovEnd: 32,
  },
  'S09-07': {
    posStart: [11.55, 1.55, 0.95],
    posEnd: [11.75, 1.52, 0.85],
    targetStart: [13.35, 1.42, -0.35],
    targetEnd: [13.45, 1.4, -0.45],
    fovStart: 34,
    fovEnd: 34,
  },
};

const cameraDataFor = (shot: Shot09): ShotCamera09 => ({
  ...shot.cameraData,
  ...(CAMERA_OVERRIDES[shot.id] ?? {}),
});

const mix3 = (
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const sampleShotCamera09 = (shot: Shot09, frame: number): CameraPose09 => {
  const span = Math.max(1, shot.to - shot.from);
  const t = smoothstep((frame - shot.from) / span);
  const camera = cameraDataFor(shot);
  return {
    position: mix3(camera.posStart, camera.posEnd, t),
    target: mix3(camera.targetStart, camera.targetEnd, t),
    fov: lerp(camera.fovStart, camera.fovEnd, t),
  };
};

export const sampleCamera09 = (frame: number): CameraPose09 =>
  sampleShotCamera09(shotForFrame09(frame), frame);
