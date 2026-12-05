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

/**
 * 字号语义令牌（T02 收口）
 * - minFact = 15：事实信息、关键说明、免责说明、重要数据解释的最低字号
 * - note    = 13：注记、脚注、图形元素标签的最低字号
 * 低于 13 只允许纯装饰性字符（步骤序号、试验标记层），且必须在报告里写明理由。
 */
export const T = {
  minFact: 15,
  note: 13,
} as const;

/** 全片统一缓动 */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
