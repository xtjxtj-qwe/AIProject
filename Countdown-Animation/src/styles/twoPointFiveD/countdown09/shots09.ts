import data from '../../../data/countdown09/shots09.json';
import type {Shot09, Timeline09} from './types';

type RawShot = Omit<Shot09, 'cameraData'> & {
  readonly camera: Shot09['cameraData'];
};

export const TIMELINE09 = {
  fps: data.fps,
  width: data.width,
  height: data.height,
  durationInFrames: data.durationInFrames,
  zeroFrame: data.zeroFrame,
  sequences: data.sequences,
} as unknown as Timeline09;

export const SHOTS09: readonly Shot09[] = (data.shots as unknown as readonly RawShot[]).map((shot) => ({
  ...shot,
  cameraData: shot.camera,
}));

export const FPS09 = TIMELINE09.fps;
export const DURATION09 = TIMELINE09.durationInFrames;
export const ZERO09 = TIMELINE09.zeroFrame;

export const shotForFrame09 = (frame: number): Shot09 => {
  const found = SHOTS09.find((shot) => frame >= shot.from && frame < shot.to);
  const fallback = SHOTS09[SHOTS09.length - 1];
  if (!fallback) throw new Error('shots09.json has no shots');
  return found ?? fallback;
};

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

export const smoothstep = (value: number): number => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
