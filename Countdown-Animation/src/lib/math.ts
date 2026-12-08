/** 纯数学与缓动工具：无副作用，可被 Node 测试直接导入。 */

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeLinear = (t: number): number => t;

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export type EasingName = 'linear' | 'easeOutCubic' | 'easeInOutCubic';

export const EASINGS: Record<EasingName, (t: number) => number> = {
  linear: easeLinear,
  easeOutCubic,
  easeInOutCubic,
};

export const easingByName = (name: string): ((t: number) => number) =>
  EASINGS[name as EasingName] ?? easeInOutCubic;

/** 确定性伪随机：同一 seed 永远给出同一序列，用于群演姿态与环境分布。 */
export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
