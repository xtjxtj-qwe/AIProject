import { Easing } from "remotion";

/** 画面尺寸（1920×1080 母版，30 fps） */
export const W = 1920;
export const H = 1080;
export const PAD = 96;

/**
 * WP-A 专用色板。
 * 沿用 Phase 3 的深色调查视觉，但把强调色提亮一级，
 * 用于 1080p 预览中 22px 以上辅助文字、范围括号和断口标记。
 */
export const C = {
  bg: "#0B0E13",
  bgDeep: "#05070A",
  panel: "#11161D",
  panel2: "#151C24",
  rule: "#242C36",
  ruleHi: "#3A4653",
  text: "#F2F4F7",
  sub: "#A7B0BC",
  dim: "#5A6675",
  amber: "#E0A33C",
  amberSoft: "#8C6422",
  blue: "#4C8FC4",
  blueSoft: "#264A66",
  red: "#D05A4E",
  white: "#FFFFFF",
} as const;

export const F = {
  sans: '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif',
  mono: 'Consolas,"SF Mono","Courier New",monospace',
} as const;

/**
 * 字号令牌：1080p 辅助文字原则上不低于 22px。
 * giant / mega 只用于日期与核心数字，不用于解释性文字。
 */
export const S = {
  micro: 22,
  small: 22,
  label: 24,
  body: 26,
  subtitle: 28,
  title: 46,
  kicker: 22,
  big: 64,
  giant: 132,
  mega: 150,
} as const;

/** 全片统一缓动：进入快、收尾慢 */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0, 0, 0.2, 1);
