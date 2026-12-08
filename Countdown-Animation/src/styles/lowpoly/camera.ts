import {clamp, easingByName} from '../../lib/math';
import {HEIGHT, WIDTH} from '../../lib/timeline';

export type Vec3 = readonly [number, number, number];

export type LowPolyCameraPose = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};

export type LowPolyCameraKey = LowPolyCameraPose & {
  readonly frame: number;
  readonly note: string;
};

export type LowPolyShotSegment = {
  readonly shot: 'S01' | 'S02' | 'S03' | 'S04' | 'S05';
  readonly from: number;
  readonly to: number;
  readonly easing: 'linear' | 'easeOutCubic' | 'easeInOutCubic';
  readonly keys: readonly LowPolyCameraKey[];
};

const key = (
  frame: number,
  position: Vec3,
  target: Vec3,
  fov: number,
  note: string,
): LowPolyCameraKey => ({frame, position, target, fov, note});

/**
 * 独立的 Low Poly 透视机位。
 *
 * 与 VISUAL-02 的正交沙盘不同：这里用真实透视、长短焦变化和贴近街面的低机位，
 * 让建筑切面、人物体块和前后景遮挡在运动中被看见。
 *
 * 叙事约束：
 * - 90 / 180 是硬切；330 / 390 两侧逐值连续；
 * - S04 330 之后仍持续移动，不靠静止冒充时间暂停；
 * - S03 / S05 都保持推近，焦点依次是目标女性 → 主角。
 */
const K = (frame: number, position: Vec3, target: Vec3, fov: number, note: string) =>
  key(frame, position, target, fov, note);

export const LOWPOLY_SHOT_SEGMENTS: readonly LowPolyShotSegment[] = [
  {
    shot: 'S01',
    from: 0,
    to: 90,
    easing: 'easeInOutCubic',
    keys: [
      K(0, [10, 22, 42], [0, 4.2, -8], 50, '高位建立：透视街道、切面塔楼与人群层次'),
      K(28, [4.4, 14, 33], [0, 3.2, -5], 48, '下降并前推，穿越屋顶轮廓'),
      K(60, [1.8, 7.2, 25], [0, 2.5, -1], 45, '接近街面，人物逐渐可辨'),
      K(90, [1.2, 4.3, 20], [0, 2.0, 0], 44, 'S01 末帧：准备硬切'),
    ],
  },
  {
    shot: 'S02',
    from: 90,
    to: 180,
    easing: 'easeOutCubic',
    keys: [
      K(90, [-8.5, 3.6, 17], [0, 1.9, 0], 46, '硬切：街面横向滑轨'),
      K(118, [-4.2, 3.5, 16.5], [0.2, 1.9, -0.4], 45, '掠过近景人物，切面视差'),
      K(146, [1.8, 3.4, 16], [2.4, 1.9, -0.8], 44, '中段：数字与人物头部同框'),
      K(180, [5.8, 3.2, 15], [4.0, 1.9, -2.0], 43, 'S02 末帧：焦点预读目标女性'),
    ],
  },
  {
    shot: 'S03',
    from: 180,
    to: 330,
    easing: 'easeInOutCubic',
    keys: [
      K(180, [-4.8, 2.65, 8.4], [-1.76, 1.52, 0], 38, '锁定目标女性，数字 00:05'),
      K(210, [-4.35, 2.6, 7.6], [-1.76, 1.52, 0], 36.5, '推近，数字 00:04'),
      K(240, [-3.95, 2.55, 6.9], [-1.76, 1.51, 0], 35, '数字 00:03'),
      K(270, [-3.6, 2.5, 6.35], [-1.76, 1.51, 0], 33.5, '数字 00:02'),
      K(300, [-3.3, 2.45, 5.95], [-1.76, 1.50, 0], 32, '数字 00:01，镜头最紧'),
      K(330, [-3.05, 2.4, 5.7], [-1.76, 1.50, 0], 31, '归零点：与 S04 首帧完全一致'),
    ],
  },
  {
    shot: 'S04',
    from: 330,
    to: 390,
    easing: 'easeInOutCubic',
    keys: [
      K(330, [-3.05, 2.4, 5.7], [-1.76, 1.50, 0], 31, '冻结首帧：不跳切'),
      K(348, [-2.6, 2.55, 5.8], [-1.35, 1.5, 0.8], 34, '镜头起幅，冻结人群留在前景'),
      K(366, [-1.5, 2.2, 4.6], [0.2, 1.35, 2.0], 37, '绕过静止人群，转向主角'),
      K(390, [0.2, 1.78, 2.25], [0.8, 1.55, 4.2], 40, 'S04 末帧：接 S05，无跳切'),
    ],
  },
  {
    shot: 'S05',
    from: 390,
    to: 450,
    easing: 'easeInOutCubic',
    keys: [
      K(390, [0.2, 1.78, 2.25], [0.8, 1.55, 4.2], 40, '承接 S04：主角正面中近景'),
      K(408, [0.35, 1.8, 2.35], [0.8, 1.7, 4.2], 38, '沿视线轴推进，视线抬向头顶'),
      K(426, [0.55, 1.82, 2.45], [0.8, 1.82, 4.2], 35, '面部与头顶数字同框'),
      K(450, [0.68, 1.84, 2.55], [0.8, 1.8, 4.2], 34, '末帧：数字成为视觉重心'),
    ],
  },
] as const;

export const lowPolyShotAt = (frame: number): LowPolyShotSegment => {
  const clamped = clamp(frame, 0, 449);
  return (
    LOWPOLY_SHOT_SEGMENTS.find((segment) => clamped >= segment.from && clamped < segment.to) ??
    LOWPOLY_SHOT_SEGMENTS[LOWPOLY_SHOT_SEGMENTS.length - 1]!
  );
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpVec = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export const sampleLowPolyCamera = (frame: number): LowPolyCameraPose => {
  const clamped = clamp(frame, 0, 449);
  const segment = lowPolyShotAt(clamped);
  const last = segment.keys[segment.keys.length - 1]!;

  if (clamped >= last.frame) {
    return {position: last.position, target: last.target, fov: last.fov};
  }

  let left = segment.keys[0]!;
  let right = last;
  for (let index = 1; index < segment.keys.length; index += 1) {
    const candidate = segment.keys[index]!;
    if (clamped <= candidate.frame) {
      left = segment.keys[index - 1]!;
      right = candidate;
      break;
    }
  }

  const span = Math.max(1, right.frame - left.frame);
  const local = clamp((clamped - left.frame) / span, 0, 1);
  const eased = easingByName(segment.easing)(local);
  return {
    position: lerpVec(left.position, right.position, eased),
    target: lerpVec(left.target, right.target, eased),
    fov: lerp(left.fov, right.fov, eased),
  };
};

export type ProjectedPoint = {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly visible: boolean;
};

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

/** 与 Three.js PerspectiveCamera 同几何的 CPU 投影，用来把数字钉在头顶。 */
export const projectLowPolyPoint = (
  world: Vec3,
  pose: LowPolyCameraPose,
  width = WIDTH,
  height = HEIGHT,
): ProjectedPoint => {
  const forward = normalize(sub(pose.target, pose.position));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const relative = sub(world, pose.position);
  const depth = dot(relative, forward);
  if (depth <= 0.08) {
    return {x: width / 2, y: height / 2, scale: 0, visible: false};
  }
  const focal = height / 2 / Math.tan((pose.fov * Math.PI) / 360);
  return {
    x: width / 2 + (dot(relative, right) / depth) * focal,
    y: height / 2 - (dot(relative, up) / depth) * focal,
    scale: focal / depth,
    visible: true,
  };
};
