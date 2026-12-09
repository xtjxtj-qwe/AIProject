/**
 * COUNTDOWN-VISUAL-02 摄影机。
 *
 * 六种完全不同的镜头行为：
 *  S01 高空下降 + 前推（建立）
 *  S02 贴地后撤跟拍（低角度）
 *  S03 150° 环绕（绕人物）
 *  S04 过肩跟移 + 归零冲击推进（含震击）
 *  S05 长焦特写微漂移（焦段最紧）
 *  S06 拉远 + 升起（收束）
 *
 * 所有机位由关键帧样条采样，逐帧确定；没有随机数，同一帧永远得到同一结果。
 */

import {FREEZE_FRAME, clamp, easeInOut, hash01, lerp, noise1, smoothstep} from './spec';

export type Vec3 = readonly [number, number, number];

export type CameraPose = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
  readonly roll: number;
  /** 对焦距离（米）。 */
  readonly focus: number;
  /** 光圈强度 0–1，越大景深越浅。 */
  readonly aperture: number;
  /** 归一化屏幕空间运动模糊向量（UV 单位）。 */
  readonly blur: readonly [number, number];
  /** 震击强度 0–1。 */
  readonly shake: number;
  /** 归零冲击的视觉能量 0–1，用于色散、闪白与径向拉伸。 */
  readonly energy: number;
};

type Key = {
  readonly f: number;
  readonly p: Vec3;
  readonly t: Vec3;
  readonly fov: number;
  readonly roll?: number;
  readonly focus: number;
  readonly aperture?: number;
};

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number): number => {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
};

const findSpan = (keys: readonly Key[], frame: number): number => {
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (a && b && frame >= a.f && frame <= b.f) return i;
  }
  return keys.length - 2;
};

const sampleTrack = (keys: readonly Key[], frame: number): {p: Vec3; t: Vec3; fov: number; roll: number; focus: number; aperture: number} => {
  const index = Math.max(0, findSpan(keys, frame));
  const k1 = keys[index] ?? keys[0]!;
  const k2 = keys[index + 1] ?? k1;
  const k0 = keys[index - 1] ?? k1;
  const k3 = keys[index + 2] ?? k2;
  const span = Math.max(1, k2.f - k1.f);
  const raw = clamp((frame - k1.f) / span, 0, 1);
  // 缓入缓出只作用在数值上，位置本身用 Catmull-Rom 保证速度连续。
  const t = raw;

  const px = catmull(k0.p[0], k1.p[0], k2.p[0], k3.p[0], t);
  const py = catmull(k0.p[1], k1.p[1], k2.p[1], k3.p[1], t);
  const pz = catmull(k0.p[2], k1.p[2], k2.p[2], k3.p[2], t);
  const tx = catmull(k0.t[0], k1.t[0], k2.t[0], k3.t[0], t);
  const ty = catmull(k0.t[1], k1.t[1], k2.t[1], k3.t[1], t);
  const tz = catmull(k0.t[2], k1.t[2], k2.t[2], k3.t[2], t);
  const ease = easeInOut(raw);

  return {
    p: [px, py, pz],
    t: [tx, ty, tz],
    fov: lerp(k1.fov, k2.fov, ease),
    roll: lerp(k1.roll ?? 0, k2.roll ?? 0, ease),
    focus: lerp(k1.focus, k2.focus, ease),
    aperture: lerp(k1.aperture ?? 0.55, k2.aperture ?? 0.55, ease),
  };
};

// ---------------------------------------------------------------- S01 高空建立

const S01: readonly Key[] = [
  {f: 0, p: [1.6, 27.5, 41], t: [0.8, 6.0, -14], fov: 40, focus: 24, aperture: 0.14},
  {f: 34, p: [1.35, 20.0, 34], t: [0.9, 4.2, -12], fov: 42, focus: 20, aperture: 0.14},
  {f: 62, p: [1.0, 12.4, 26.5], t: [1.6, 2.4, -6], fov: 46, focus: 16, aperture: 0.16},
  {f: 89, p: [0.85, 7.4, 20.6], t: [2.6, 1.55, 1.2], fov: 50, roll: -0.055, focus: 12, aperture: 0.22},
];

// ---------------------------------------------------------------- S02 贴地跟拍

const S02: readonly Key[] = [
  {f: 90, p: [1.05, 0.5, 10.4], t: [0.75, 1.18, 15.6], fov: 54, roll: -0.05, focus: 5.6, aperture: 0.3},
  {f: 120, p: [1.01, 0.53, 9.1], t: [0.62, 1.2, 14.3], fov: 54, roll: -0.04, focus: 5.5, aperture: 0.3},
  {f: 150, p: [1.18, 0.58, 7.4], t: [0.74, 1.24, 12.4], fov: 52, roll: -0.022, focus: 5.2, aperture: 0.28},
  {f: 179, p: [1.5, 0.64, 5.15], t: [0.92, 1.26, 10.3], fov: 48, roll: -0.01, focus: 5.1, aperture: 0.28},
];

// ---------------------------------------------------------------- S05 特写

const S05: readonly Key[] = [
  {f: 420, p: [2.22, 1.60, 1.82], t: [3.10, 1.525, 3.49], fov: 23.0, roll: 0.05, focus: 1.95, aperture: 0.8},
  {f: 452, p: [2.245, 1.605, 1.875], t: [3.10, 1.530, 3.48], fov: 22.6, roll: 0.038, focus: 1.92, aperture: 0.82},
  {f: 486, p: [2.30, 1.61, 1.95], t: [3.11, 1.540, 3.48], fov: 22.2, roll: 0.02, focus: 2.30, aperture: 0.78},
  {f: 509, p: [2.33, 1.615, 2.00], t: [3.12, 1.548, 3.49], fov: 23.0, roll: 0.008, focus: 2.80, aperture: 0.68},
];

// ---------------------------------------------------------------- S06 拉升收束

const S06: readonly Key[] = [
  {f: 510, p: [2.33, 1.615, 2.00], t: [3.12, 1.548, 3.49], fov: 23.0, roll: 0.008, focus: 2.80, aperture: 0.68},
  {f: 536, p: [1.75, 2.35, 2.60], t: [3.2, 1.95, 3.2], fov: 28, roll: 0.0, focus: 4.4, aperture: 0.5},
  {f: 566, p: [1.60, 7.40, 11.0], t: [3.5, 3.2, -0.5], fov: 34, roll: 0.0, focus: 12, aperture: 0.22},
  {f: 599, p: [2.40, 14.2, 24.5], t: [3.6, 4.8, -5.5], fov: 42, roll: 0.0, focus: 26, aperture: 0.2},
];

/** S03 / S04 由参数曲线生成，保证运动方向真正“绕”着人物。 */
const orbitAt = (frame: number): {p: Vec3; t: Vec3; fov: number; focus: number; aperture: number; roll: number} => {
  const u = easeInOut(clamp((frame - 180) / 119, 0, 1));
  const wx = 5.35;
  const wz = 0.9;
  const angle = lerp(2.0, 0.42, u); // rad：约 114° → 24°，合计 90° 强环绕
  const radius = lerp(3.6, 2.42, u);
  const height = lerp(1.92, 1.44, u);
  const cx = wx + Math.cos(angle) * radius;
  const cz = wz + Math.sin(angle) * radius;
  return {
    p: [cx, height, cz],
    t: [wx - 0.05, 1.52, wz],
    fov: lerp(46, 40, u),
    focus: Math.hypot(radius, height - 1.52) - 0.05,
    aperture: 0.34,
    roll: lerp(-0.07, 0.045, u),
  };
};

/** S04：低角度迎面跟移 → 推进 → 归零震击 → 上仰看悬停的雨。 */
const overShoulderAt = (frame: number): {p: Vec3; t: Vec3; fov: number; focus: number; aperture: number; roll: number} => {
  const u = clamp((frame - 300) / 119, 0, 1);
  const push = easeInOut(clamp((frame - 300) / 90, 0, 1));
  const after = smoothstep(FREEZE_FRAME, FREEZE_FRAME + 26, frame);
  const px = lerp(1.50, 1.62, push) + after * 0.05;
  const pz = lerp(9.40, 7.00, push) - after * 0.30;
  const py = lerp(1.22, 1.34, push) + after * 0.16;
  const tx = lerp(2.95, 3.10, push) + after * 0.04;
  const ty = lerp(1.30, 1.36, push) + after * 0.52;
  const tz = lerp(4.60, 3.80, push) + after * 0.26;
  return {
    p: [px, py, pz],
    t: [tx, ty, tz],
    fov: lerp(42, 34, easeInOut(clamp((frame - 330) / 70, 0, 1))) - after * 1.5,
    focus: lerp(4.6, 3.45, push) + after * 0.5,
    aperture: lerp(0.26, 0.46, u),
    roll: after * 0.16,
  };
};

const poseAtFrame = (frame: number): Omit<CameraPose, 'blur' | 'shake' | 'energy'> => {
  if (frame < 90) {
    const s = sampleTrack(S01, frame);
    return {position: s.p, target: s.t, fov: s.fov, roll: s.roll, focus: s.focus, aperture: s.aperture};
  }
  if (frame < 180) {
    const s = sampleTrack(S02, frame);
    return {position: s.p, target: s.t, fov: s.fov, roll: s.roll, focus: s.focus, aperture: s.aperture};
  }
  if (frame < 300) {
    const o = orbitAt(frame);
    return {position: o.p, target: o.t, fov: o.fov, roll: o.roll, focus: o.focus, aperture: o.aperture};
  }
  if (frame < 420) {
    const o = overShoulderAt(frame);
    return {position: o.p, target: o.t, fov: o.fov, roll: o.roll, focus: o.focus, aperture: o.aperture};
  }
  if (frame < 510) {
    const s = sampleTrack(S05, frame);
    return {position: s.p, target: s.t, fov: s.fov, roll: s.roll, focus: s.focus, aperture: s.aperture};
  }
  const s = sampleTrack(S06, frame);
  return {position: s.p, target: s.t, fov: s.fov, roll: s.roll, focus: s.focus, aperture: s.aperture};
};

const norm = (v: Vec3): Vec3 => {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
};

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** 把世界点投到 NDC，用于估算屏幕运动模糊方向。 */
const projectNdc = (pose: {position: Vec3; target: Vec3; fov: number}, point: Vec3): [number, number] => {
  const forward = norm([pose.target[0] - pose.position[0], pose.target[1] - pose.position[1], pose.target[2] - pose.position[2]]);
  const right = norm(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const v: Vec3 = [point[0] - pose.position[0], point[1] - pose.position[1], point[2] - pose.position[2]];
  const depth = Math.max(0.001, dot(v, forward));
  const tanV = Math.tan((pose.fov * Math.PI) / 360);
  const tanH = tanV * (1920 / 1080);
  return [dot(v, right) / depth / tanH, dot(v, up) / depth / tanV];
};

export const sampleCamera = (frame: number): CameraPose => {
  const base = poseAtFrame(frame);
  const prev = poseAtFrame(Math.max(0, frame - 1));

  // 手持感：低频噪声，幅度随镜头收紧而减小。
  const handheldAmount = frame < 90 ? 0.012 : frame < 180 ? 0.028 : frame < 300 ? 0.016 : frame < 420 ? 0.02 : 0.01;
  const nx = (noise1(frame * 0.21, 3) - 0.5) * handheldAmount;
  const ny = (noise1(frame * 0.17, 7) - 0.5) * handheldAmount * 0.7;

  // 归零震击：帧 390 起 22 帧的衰减抖动。
  const sinceFreeze = frame - FREEZE_FRAME;
  const shake = sinceFreeze >= 0 && sinceFreeze < 26 ? Math.pow(1 - sinceFreeze / 26, 2) : 0;
  const sx = shake * (hash01(frame * 3.1) - 0.5) * 0.16;
  const sy = shake * (hash01(frame * 5.7 + 11) - 0.5) * 0.12;
  const sr = shake * (hash01(frame * 7.3 + 5) - 0.5) * 2.4;

  // 冲击能量：归零瞬间的闪白 + 色散，很快回落。
  const energy =
    sinceFreeze >= 0 && sinceFreeze < 18
      ? Math.pow(1 - sinceFreeze / 18, 2.4)
      : frame > 380 && frame < 390
        ? 0.25 * Math.pow((frame - 380) / 10, 3)
        : 0;

  const position: Vec3 = [base.position[0] + nx + sx, base.position[1] + ny + sy, base.position[2]];
  const target: Vec3 = [base.target[0] + nx * 0.6 + sx * 0.4, base.target[1] + ny * 0.6 + sy * 0.4, base.target[2]];

  const ndc0 = projectNdc({position: prev.position, target: prev.target, fov: prev.fov}, base.target);
  const ndc1 = projectNdc({position, target, fov: base.fov}, base.target);
  const rawBlurX = (ndc1[0] - ndc0[0]) * 0.5;
  const rawBlurY = (ndc1[1] - ndc0[1]) * 0.5;
  const blurLen = Math.hypot(rawBlurX, rawBlurY);
  const maxBlur = 0.014;
  const scale = blurLen > maxBlur ? maxBlur / blurLen : 1;

  return {
    position,
    target,
    fov: base.fov,
    roll: base.roll + sr,
    focus: base.focus,
    aperture: base.aperture,
    blur: [rawBlurX * scale, rawBlurY * scale],
    shake,
    energy,
  };
};

/** 镜头切换帧（用于报告与调试）。 */
export const CUT_FRAMES: readonly number[] = [0, 90, 180, 300, 420, 510];
export const FRAME_COUNT = 600;
