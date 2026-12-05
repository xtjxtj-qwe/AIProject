import { Easing } from "remotion";

/** 画面尺寸（设计稿 1920×1080，最终 4K 由输出端放大） */
export const W = 1920;
export const H = 1080;
export const PAD = 96;

/** 基线色值：只允许这套 */
export const C = {
  bg: "#0E1116",
  panel: "#11151B",
  rule: "#2A313A",
  text: "#EDEFF2",
  sub: "#8C97A6",
  dim: "#454F5C",
  amber: "#D8A23B",
  blue: "#2E6FA8",
} as const;

export const F = {
  sans: '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif',
  mono: 'Consolas,"SF Mono","Courier New",monospace',
} as const;

/** 全片统一缓动 */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
