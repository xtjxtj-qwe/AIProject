import { Easing, interpolate } from "remotion";

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * 统一的插值入口：默认两端夹紧，避免 Remotion 在首尾帧外推。
 */
export const p = (
  frame: number,
  input: number[],
  output: number[],
  easing: (input: number) => number = Easing.linear,
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** 0 → 1 的淡入 */
export const fade = (frame: number, start: number, duration = 14) =>
  p(frame, [start, start + duration], [0, 1], Easing.bezier(0.16, 1, 0.3, 1));

/** 1 → 0 的淡出 */
export const fadeOut = (frame: number, start: number, duration = 14) =>
  p(frame, [start, start + duration], [1, 0], Easing.bezier(0.4, 0, 1, 1));

/** 绘制进度 0 → 1 */
export const draw = (frame: number, start: number, duration = 20) =>
  p(frame, [start, start + duration], [0, 1], Easing.bezier(0.16, 1, 0.3, 1));

/** 单次脉冲：0 → 1 → 0 */
export const pulse = (frame: number, start: number, duration = 24) =>
  p(frame, [start, start + duration * 0.35, start + duration], [0, 1, 0], Easing.bezier(0.65, 0, 0.35, 1));

/** 确定性伪随机，用于尘雾/颗粒，保证多次渲染一致 */
export const noise = (i: number, salt = 0) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** 数字补零 */
export const pad2 = (n: number) => String(n).padStart(2, "0");

/** 中文/拉丁混排的粗略字宽估算，用于标签底板 */
export const estimateTextWidth = (text: string, fontSize: number) => {
  let units = 0;
  for (const ch of text) {
    if (/[\u4e00-\u9fff]/.test(ch)) units += 1;
    else if (/[A-Z0-9]/.test(ch)) units += 0.62;
    else if (/[a-z]/.test(ch)) units += 0.54;
    else units += 0.42;
  }
  return Math.max(fontSize * 2.2, units * fontSize + 8);
};
