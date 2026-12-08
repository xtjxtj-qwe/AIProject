import type {CameraPose, Vec3} from './camera';

export type ProjectedPoint = {
  readonly x: number;
  readonly y: number;
  /** 像素/米 的比例，用于把 HUD 做得“近大远小”，但有上下限。 */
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
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
};

/**
 * 极简针孔投影（无镜头畸变、无 roll）。用途：让 SVG/HTML 层的数字锚点
 * 与 Three.js 里的头部位姿共用同一套机位数据 —— 这是“数字稳定锚定头部”的最小实现。
 */
export const projectPoint = (
  world: Vec3,
  pose: CameraPose,
  width: number,
  height: number,
): ProjectedPoint => {
  const forward = normalize(sub(pose.target, pose.position));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(world, pose.position);

  const z = dot(rel, forward);
  if (z <= 0.05) {
    return {x: -1, y: -1, scale: 0, visible: false};
  }

  const focal = height / 2 / Math.tan((pose.fov * Math.PI) / 360);
  return {
    x: width / 2 + (dot(rel, right) / z) * focal,
    y: height / 2 - (dot(rel, up) / z) * focal,
    scale: focal / z,
    visible: true,
  };
};
