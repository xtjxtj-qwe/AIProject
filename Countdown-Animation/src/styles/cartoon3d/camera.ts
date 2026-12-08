import {clamp, easingByName} from '../../lib/math';
import {HEIGHT, WIDTH} from '../../lib/timeline';

export type Vec3 = readonly [number, number, number];

export type CartoonCameraPose = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};

export type CartoonCameraKey = CartoonCameraPose & {
  readonly frame: number;
  readonly note: string;
};

export type CartoonShotSegment = {
  readonly shot: 'S01' | 'S02' | 'S03' | 'S04' | 'S05';
  readonly from: number;
  readonly to: number;
  readonly easing: 'linear' | 'easeOutCubic' | 'easeInOutCubic';
  readonly keys: readonly CartoonCameraKey[];
};

const key = (
  frame: number,
  position: Vec3,
  target: Vec3,
  fov: number,
  note: string,
): CartoonCameraKey => ({frame, position, target, fov, note});

/**
 * 五段透视机位：
 * - 90/180/330/390 仍为切点，330 与 390 两侧逐值连续；
 * - 330 之后摄影机继续运动；
 * - S05 收窄 FOV、低机位推近主角。
 */
export const CARTOON_SHOT_SEGMENTS: readonly CartoonShotSegment[] = [
  {
    shot: 'S01',
    from: 0,
    to: 90,
    easing: 'easeInOutCubic',
    keys: [
      key(0, [0, 19, 38], [0, 4.5, -10], 56, '高位建立：街道中线，保留透视纵深'),
      key(30, [-1, 14, 32], [0, 3.4, -7], 54, '下降并前推'),
      key(60, [0, 8.5, 26], [0, 2.8, -2], 51, '接近街面'),
      key(90, [2.2, 5.5, 19], [0, 2.3, 0], 46, 'S01 末帧：准备硬切'),
    ],
  },
  {
    shot: 'S02',
    from: 90,
    to: 180,
    easing: 'easeOutCubic',
    keys: [
      key(90, [-8.5, 3.2, 17], [0, 1.9, 0], 44, '硬切：横向滑轨'),
      key(120, [-4, 3.1, 16], [1, 1.9, -0.5], 43, '掠过路人，前后景视差'),
      key(150, [2.5, 3, 15.5], [2.5, 1.9, -1], 42, '滑轨中段，数字进入画面'),
      key(180, [5.8, 2.9, 15], [4, 1.9, -2], 42, 'S02 末帧：目标在画面左侧'),
    ],
  },
  {
    shot: 'S03',
    from: 180,
    to: 330,
    easing: 'easeInOutCubic',
    keys: [
      key(180, [-4.8, 2.8, 7.8], [-1.76, 1.55, 0], 42, '锁定目标女性'),
      key(210, [-4.4, 2.7, 6.9], [-1.76, 1.55, 0], 40, '缓慢推近（00:04）'),
      key(240, [-4, 2.6, 6.2], [-1.76, 1.54, 0], 38.5, '继续推近（00:03）'),
      key(270, [-3.7, 2.5, 5.7], [-1.76, 1.54, 0], 37, '数字与面部可读（00:02）'),
      key(300, [-3.4, 2.45, 5.3], [-1.76, 1.53, 0], 35.5, '最紧构图（00:01）'),
      key(330, [-3, 2.4, 5.1], [-1.76, 1.53, 0], 35, '边界：与 S04 首帧完全一致'),
    ],
  },
  {
    shot: 'S04',
    from: 330,
    to: 390,
    easing: 'easeInOutCubic',
    keys: [
      key(330, [-3, 2.4, 5.1], [-1.76, 1.53, 0], 35, '冻结点：不跳切'),
      key(348, [-2.2, 2.5, 5.2], [-1.2, 1.56, 1.2], 39, '起幅后向右滑，仍盯着冻结的目标'),
      key(366, [-2, 2.25, 3.1], [0.8, 1.2, 4.2], 41, '从主角左前方绕出，冻结人群留在身后'),
      key(390, [0.15, 1.68, 2.55], [0.8, 1.62, 4.2], 44, '边界：与 S05 首帧完全一致'),
    ],
  },
  {
    shot: 'S05',
    from: 390,
    to: 450,
    easing: 'easeInOutCubic',
    keys: [
      key(390, [0.15, 1.68, 2.55], [0.8, 1.62, 4.2], 44, '承接 S04，主角正面'),
      key(408, [0.28, 1.75, 2.34], [0.8, 1.58, 4.2], 42, '推进到面部近景'),
      key(426, [0.4, 1.82, 2.2], [0.8, 1.56, 4.2], 41, '面部可读'),
      key(450, [0.55, 1.86, 2.0], [0.8, 1.55, 4.2], 40, '末帧：近景停在主角与数字'),
    ],
  },
] as const;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const lerpVec = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export const sampleCartoonCamera = (frame: number): CartoonCameraPose => {
  const clamped = clamp(frame, 0, 449);
  const fallback = CARTOON_SHOT_SEGMENTS[CARTOON_SHOT_SEGMENTS.length - 1]!;
  const segment =
    CARTOON_SHOT_SEGMENTS.find((candidate) => clamped >= candidate.from && clamped < candidate.to) ?? fallback;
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

/** 与 Three.js PerspectiveCamera 同几何的 CPU 投影，用于 HUD 锚定。 */
export const projectCartoonPoint = (
  world: Vec3,
  pose: CartoonCameraPose,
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
