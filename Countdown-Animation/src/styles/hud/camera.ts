import {clamp, easingByName, lerp} from '../../lib/math';

export type Vec3 = readonly [number, number, number];

export type HudCameraPose = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};

type Key = {
  readonly frame: number;
  readonly pos: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};

export type HudCameraSegment = {
  readonly shot: 'S01' | 'S02' | 'S03' | 'S04' | 'S05';
  readonly from: number;
  readonly to: number;
  readonly easing: string;
  readonly keys: readonly Key[];
};

const p = (x: number, y: number, z: number): Vec3 => [x, y, z];

/**
 * VISUAL-04 专用摄影机。五段与统一时间线同切点：90 / 180 / 330 / 390。
 * 330 两侧逐值连续，390 两侧逐值连续；归零后摄影机仍继续运动。
 */
export const HUD_SHOT_SEGMENTS: readonly HudCameraSegment[] = [
  {
    shot: 'S01',
    from: 0,
    to: 90,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 0, pos: p(0, 20, 34), target: p(0, 5.0, -18), fov: 52},
      {frame: 45, pos: p(-1, 13, 30), target: p(0, 3.6, -8), fov: 50},
      {frame: 90, pos: p(3, 6.5, 20), target: p(0, 2.2, 0), fov: 47},
    ],
  },
  {
    shot: 'S02',
    from: 90,
    to: 180,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 90, pos: p(-9, 3.4, 17), target: p(0, 1.9, 0), fov: 48},
      {frame: 120, pos: p(-4.5, 3.2, 16), target: p(0.5, 1.9, -1), fov: 46},
      {frame: 150, pos: p(1.5, 3.1, 15.5), target: p(1.8, 1.9, -1), fov: 45},
      {frame: 180, pos: p(4.5, 3.0, 15), target: p(2.5, 1.9, -2), fov: 44},
    ],
  },
  {
    shot: 'S03',
    from: 180,
    to: 330,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 180, pos: p(-5.4, 2.8, 7.8), target: p(-1.76, 1.55, 0), fov: 43},
      {frame: 240, pos: p(-4.5, 2.5, 6.6), target: p(-1.76, 1.52, 0), fov: 38},
      {frame: 300, pos: p(-3.6, 2.3, 5.5), target: p(-1.76, 1.5, 0), fov: 34},
      {frame: 330, pos: p(-3.0, 2.2, 5.1), target: p(-1.76, 1.5, 0), fov: 32},
    ],
  },
  {
    shot: 'S04',
    from: 330,
    to: 390,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 330, pos: p(-3.0, 2.2, 5.1), target: p(-1.76, 1.5, 0), fov: 32},
      {frame: 348, pos: p(-2.6, 2.5, 5.0), target: p(-1.76, 1.5, 0), fov: 34},
      {frame: 366, pos: p(-4.0, 2.6, 3.6), target: p(0.8, 1.25, 4.2), fov: 38},
      {frame: 390, pos: p(-3.6, 2.4, 2.2), target: p(0.8, 1.6, 4.2), fov: 38},
    ],
  },
  {
    shot: 'S05',
    from: 390,
    to: 450,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 390, pos: p(-3.6, 2.4, 2.2), target: p(0.8, 1.6, 4.2), fov: 38},
      {frame: 408, pos: p(-3.3, 2.3, 2.55), target: p(0.8, 1.62, 4.2), fov: 38},
      {frame: 426, pos: p(-2.8, 2.15, 2.9), target: p(0.8, 1.68, 4.2), fov: 37},
      {frame: 450, pos: p(-2.2, 1.95, 3.3), target: p(0.8, 1.72, 4.2), fov: 37},
    ],
  },
];

const dist = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const hudCameraSegmentForFrame = (frame: number): HudCameraSegment => {
  const found = HUD_SHOT_SEGMENTS.find((segment) => frame >= segment.from && frame < segment.to);
  return found ?? HUD_SHOT_SEGMENTS[HUD_SHOT_SEGMENTS.length - 1]!;
};

export const sampleHudCamera = (frame: number): HudCameraPose => {
  const segment = hudCameraSegmentForFrame(frame);
  const keys = segment.keys;
  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  const f = clamp(frame, first.frame, last.frame);
  let prev = first;
  let next = last;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i]!;
    const b = keys[i + 1]!;
    if (f >= a.frame && f <= b.frame) {
      prev = a;
      next = b;
      break;
    }
  }
  const span = next.frame - prev.frame;
  const raw = span === 0 ? 0 : (f - prev.frame) / span;
  const t = easingByName(segment.easing)(clamp(raw, 0, 1));
  return {
    position: [lerp(prev.pos[0], next.pos[0], t), lerp(prev.pos[1], next.pos[1], t), lerp(prev.pos[2], next.pos[2], t)],
    target: [lerp(prev.target[0], next.target[0], t), lerp(prev.target[1], next.target[1], t), lerp(prev.target[2], next.target[2], t)],
    fov: lerp(prev.fov, next.fov, t),
  };
};

export type HudProjectedPoint = {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly visible: boolean;
};

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a: Vec3): Vec3 => {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
};

/** 与 Three.js 透视相机同参数的针孔投影；HUD 数字与 3D 头部共用同一机位。 */
export const projectHudPoint = (world: Vec3, pose: HudCameraPose, width: number, height: number): HudProjectedPoint => {
  const forward = normalize(sub(pose.target, pose.position));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(world, pose.position);
  const z = dot(rel, forward);
  if (z <= 0.05) return {x: -1, y: -1, scale: 0, visible: false};
  const focal = height / 2 / Math.tan((pose.fov * Math.PI) / 360);
  return {
    x: width / 2 + (dot(rel, right) / z) * focal,
    y: height / 2 - (dot(rel, up) / z) * focal,
    scale: focal / z,
    visible: true,
  };
};

export const hudCameraDistance = dist;
