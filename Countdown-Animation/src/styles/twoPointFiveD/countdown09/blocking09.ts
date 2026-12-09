import type {ActorPose09} from './types';

type ActorKey = {
  readonly frame: number;
  readonly x: number;
  readonly z: number;
  readonly face: readonly [number, number];
  readonly gait: number;
};

const shortestArc = (from: number, to: number): number => {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
};

const lerpAngle = (a: number, b: number, t: number): number => a + shortestArc(a, b) * t;

const sampleTrack = (keys: readonly ActorKey[], frame: number): ActorPose09 => {
  if (keys.length === 0) return {x: 0, z: 0, yaw: 0, gait: 0};
  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  if (frame <= first.frame) {
    return {
      x: first.x,
      z: first.z,
      yaw: Math.atan2(first.face[0] - first.x, first.face[1] - first.z),
      gait: first.gait,
    };
  }
  if (frame >= last.frame) {
    return {
      x: last.x,
      z: last.z,
      yaw: Math.atan2(last.face[0] - last.x, last.face[1] - last.z),
      gait: last.gait,
    };
  }

  let prev = first;
  let next = last;
  for (let index = 0; index < keys.length - 1; index += 1) {
    const a = keys[index]!;
    const b = keys[index + 1]!;
    if (frame >= a.frame && frame <= b.frame) {
      prev = a;
      next = b;
      break;
    }
  }

  const span = Math.max(1, next.frame - prev.frame);
  const t = (frame - prev.frame) / span;
  const yawA = Math.atan2(prev.face[0] - prev.x, prev.face[1] - prev.z);
  const yawB = Math.atan2(next.face[0] - next.x, next.face[1] - next.z);
  return {
    x: prev.x + (next.x - prev.x) * t,
    z: prev.z + (next.z - prev.z) * t,
    yaw: lerpAngle(yawA, yawB, t),
    gait: prev.gait + (next.gait - prev.gait) * t,
  };
};

/** 陈默走位：店门口 → 店内 → 出店 → 东侧路缘 → 斑马线 → 冻结后绕行 → 拖拽。 */
const PROTAGONIST_KEYS: readonly ActorKey[] = [
  {frame: 0, x: 9.9, z: -13.0, face: [9.6, -9.0], gait: 0.2},
  {frame: 240, x: 9.6, z: -8.0, face: [9.7, -4.0], gait: 0.9},
  {frame: 420, x: 9.6, z: 0.0, face: [10.6, 1.0], gait: 0.8},
  {frame: 600, x: 9.8, z: 1.2, face: [12.0, 1.0], gait: 0.35},
  {frame: 660, x: 11.8, z: 0.6, face: [13.8, 0.2], gait: 0.45},
  {frame: 900, x: 12.2, z: 0.2, face: [13.8, -0.4], gait: 0.15},
  {frame: 1000, x: 11.6, z: 0.4, face: [9.6, 2.2], gait: 0.4},
  {frame: 1080, x: 9.4, z: 2.6, face: [4.0, 5.0], gait: 0.7},
  {frame: 1200, x: 5.0, z: 5.0, face: [2.0, 5.2], gait: 0.85},
  {frame: 1290, x: 2.2, z: 5.2, face: [0.0, 5.1], gait: 0.2},
  {frame: 1500, x: 2.1, z: 5.1, face: [-4.2, 4.6], gait: 0.0},
  {frame: 1800, x: 2.1, z: 5.1, face: [-4.2, 4.6], gait: 0.0},
  {frame: 1920, x: 2.4, z: 5.1, face: [-4.2, 4.6], gait: 0.0},
  {frame: 2160, x: 2.8, z: 5.2, face: [-4.2, 4.6], gait: 0.15},
  {frame: 2400, x: 2.0, z: 5.0, face: [-4.2, 4.6], gait: 1.2},
  {frame: 2520, x: 0.8, z: 5.0, face: [-4.2, 4.6], gait: 1.4},
  {frame: 2640, x: 0.8, z: 4.9, face: [-4.2, 4.6], gait: 0.0},
  {frame: 2760, x: 0.8, z: 4.9, face: [-4.2, 4.6], gait: 0.0},
  {frame: 2880, x: 0.5, z: 5.0, face: [-4.2, 4.6], gait: 0.5},
  {frame: 3000, x: 0.2, z: 5.0, face: [-4.2, 4.7], gait: 0.0},
  {frame: 3240, x: -0.4, z: 5.2, face: [-4.2, 4.8], gait: 0.0},
  {frame: 3420, x: -0.4, z: 5.2, face: [-4.2, 4.8], gait: 0.0},
  {frame: 3660, x: 1.0, z: 5.2, face: [3.0, 5.8], gait: 0.4},
  {frame: 3720, x: 4.6, z: 4.0, face: [7.0, 2.6], gait: 0.9},
  {frame: 3780, x: 8.6, z: 1.4, face: [13.4, 0.8], gait: 0.5},
  {frame: 3900, x: 9.0, z: 1.2, face: [13.4, 0.8], gait: 0.2},
  {frame: 4020, x: 9.1, z: 1.0, face: [13.4, 0.6], gait: 0.2},
  {frame: 4140, x: 3.0, z: 5.8, face: [-4.2, 4.7], gait: 0.6},
  {frame: 4200, x: 1.0, z: 3.2, face: [1.0, 2.0], gait: 0.0},
  {frame: 4380, x: 1.0, z: 3.2, face: [1.0, 4.9], gait: 0.0},
  {frame: 4470, x: 0.9, z: 3.5, face: [-4.2, 4.8], gait: 0.4},
  {frame: 4560, x: 0.8, z: 4.0, face: [-4.2, 4.8], gait: 0.8},
  {frame: 4680, x: -1.0, z: 5.1, face: [-4.2, 4.8], gait: 1.2},
  {frame: 4800, x: -3.0, z: 5.0, face: [-4.2, 4.8], gait: 1.4},
  {frame: 4920, x: -3.4, z: 5.2, face: [-2.0, 5.4], gait: 0.4},
  {frame: 5040, x: -2.8, z: 5.3, face: [-2.0, 5.4], gait: 0.6},
  {frame: 5100, x: -2.8, z: 5.6, face: [-2.0, 5.4], gait: 0.2},
  {frame: 5220, x: -3.0, z: 4.1, face: [-2.0, 4.0], gait: 0.0},
  {frame: 5370, x: -3.0, z: 4.05, face: [0.5, 4.0], gait: 0.0},
  {frame: 5399, x: -3.0, z: 4.05, face: [0.5, 4.0], gait: 0.0},
];

/** 苏晚走位：斑马线西侧等待 → 回头 → 后退滑倒 → 被拖出车道 → 放平。 */
const TARGET_KEYS: readonly ActorKey[] = [
  {frame: 1500, x: -4.2, z: 4.6, face: [-2.0, 4.6], gait: 0.0},
  {frame: 2400, x: -4.2, z: 4.6, face: [-2.0, 4.6], gait: 0.0},
  {frame: 2760, x: -4.2, z: 4.6, face: [0.0, 4.9], gait: 0.0},
  {frame: 2880, x: -4.2, z: 4.6, face: [0.0, 5.0], gait: 0.0},
  {frame: 3000, x: -4.2, z: 4.7, face: [0.0, 5.0], gait: 0.0},
  {frame: 3120, x: -4.2, z: 4.8, face: [0.0, 5.1], gait: 0.0},
  {frame: 3240, x: -4.2, z: 4.9, face: [0.0, 5.2], gait: 0.0},
  {frame: 4560, x: -4.2, z: 4.9, face: [0.0, 5.2], gait: 0.0},
  {frame: 4680, x: -3.9, z: 5.0, face: [0.0, 5.2], gait: 0.0},
  {frame: 4800, x: -3.3, z: 5.1, face: [0.0, 5.3], gait: 0.0},
  {frame: 4920, x: -2.7, z: 5.2, face: [0.0, 5.4], gait: 0.0},
  {frame: 5040, x: -2.2, z: 5.3, face: [0.0, 5.4], gait: 0.0},
  {frame: 5100, x: -2.0, z: 5.4, face: [0.0, 5.5], gait: 0.0},
  {frame: 5399, x: -2.0, z: 5.4, face: [0.0, 5.5], gait: 0.0},
];

/** 店员小唐只在店内出现，位置固定。 */
const CLERK_KEYS: readonly ActorKey[] = [
  {frame: 600, x: 13.5, z: -0.4, face: [11.0, 0.0], gait: 0.0},
  {frame: 5399, x: 13.5, z: -0.4, face: [11.0, 0.0], gait: 0.0},
];

export const ACTOR_TRACKS = {
  protagonist: PROTAGONIST_KEYS,
  target: TARGET_KEYS,
  clerk: CLERK_KEYS,
} as const;

export type ActorId09 = keyof typeof ACTOR_TRACKS;

export const actorAt09 = (id: ActorId09, frame: number): ActorPose09 =>
  sampleTrack(ACTOR_TRACKS[id], frame);

/** 苏晚的后仰角：只改外层 rig 的内层 rotation.x，不改任何关节。 */
export const targetLean09 = (frame: number): number => {
  if (frame < 3120) return 0;
  if (frame < 3240) return (-28 * Math.PI) / 180 * ((frame - 3120) / 120);
  if (frame < 5100) return (-28 * Math.PI) / 180;
  if (frame < 5160) return ((-28 + (-82 + 28) * ((frame - 5100) / 60)) * Math.PI) / 180;
  return (-82 * Math.PI) / 180;
};
