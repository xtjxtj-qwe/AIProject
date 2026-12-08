import cameraData from '../data/camera.json';
import {clamp, easingByName, lerp} from './math';

export type Vec3 = readonly [number, number, number];

export type CameraPose = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};

type CameraKey = {
  readonly frame: number;
  readonly pos: number[];
  readonly target: number[];
  readonly fov: number;
  readonly note?: string;
};

export type CameraSegment = {
  readonly shot: string;
  readonly from: number;
  readonly to: number;
  readonly easing: string;
  readonly keys: readonly CameraKey[];
};

export const CAMERA_SEGMENTS: readonly CameraSegment[] = cameraData.segments;

const asVec3 = (values: readonly number[]): Vec3 => [
  values[0] ?? 0,
  values[1] ?? 0,
  values[2] ?? 0,
];

/**
 * 在单个 segment 内采样。segment.to 为边界帧（不含），
 * 未到 boundary 的镜头在末帧仍按最后一段插值，保证 329/449 不出界。
 */
export const sampleSegment = (segment: CameraSegment, frame: number): CameraPose => {
  const keys = segment.keys;
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) {
    throw new Error(`camera segment ${segment.shot} has no keys`);
  }

  const f = clamp(frame, first.frame, last.frame);

  let prev = first;
  let next = last;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (a && b && f >= a.frame && f <= b.frame) {
      prev = a;
      next = b;
      break;
    }
  }

  const span = next.frame - prev.frame;
  const raw = span === 0 ? 0 : (f - prev.frame) / span;
  const t = easingByName(segment.easing)(clamp(raw, 0, 1));

  return {
    position: [
      lerp(prev.pos[0] ?? 0, next.pos[0] ?? 0, t),
      lerp(prev.pos[1] ?? 0, next.pos[1] ?? 0, t),
      lerp(prev.pos[2] ?? 0, next.pos[2] ?? 0, t),
    ],
    target: [
      lerp(prev.target[0] ?? 0, next.target[0] ?? 0, t),
      lerp(prev.target[1] ?? 0, next.target[1] ?? 0, t),
      lerp(prev.target[2] ?? 0, next.target[2] ?? 0, t),
    ],
    fov: lerp(prev.fov, next.fov, t),
  };
};

export const segmentForFrame = (frame: number): CameraSegment => {
  const found = CAMERA_SEGMENTS.find((segment) => frame >= segment.from && frame < segment.to);
  const fallback = CAMERA_SEGMENTS[CAMERA_SEGMENTS.length - 1];
  if (!fallback) {
    throw new Error('camera.json has no segments');
  }
  return found ?? fallback;
};

/** 唯一摄像机采样入口：整个工程只允许通过它取机位。 */
export const sampleCamera = (frame: number): CameraPose =>
  sampleSegment(segmentForFrame(frame), frame);

export const distance = (a: Vec3, b: Vec3): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const poseToVecs = (pose: CameraPose): {position: Vec3; target: Vec3} => ({
  position: asVec3(pose.position),
  target: asVec3(pose.target),
});
