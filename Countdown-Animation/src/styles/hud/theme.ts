/** VISUAL-04 HUD 风格 token：冷青为主，琥珀只用于目标/临界。 */
export const HUD = {
  void: '#02070b',
  deep: '#04121b',
  panel: 'rgba(2, 15, 23, 0.82)',
  panelSolid: '#04141e',
  cyan: '#61f4ff',
  cyanSoft: '#2bb9d6',
  blue: '#2b7fff',
  white: '#e8fdff',
  muted: '#6f97a8',
  dim: '#315463',
  amber: '#ffb45c',
  amberSoft: '#c97735',
  red: '#ff5c61',
  line: 'rgba(97, 244, 255, 0.38)',
  lineDim: 'rgba(97, 244, 255, 0.14)',
  fontMono: 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Consolas, monospace',
  fontCn: '"Microsoft YaHei", "Noto Sans SC", sans-serif',
} as const;

export const HUD_LAYOUT = {
  width: 1920,
  height: 1080,
  headerY: 42,
  footerY: 1034,
  leftPanelX: 44,
  rightPanelX: 1654,
  panelW: 222,
} as const;

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const smooth = (from: number, to: number, value: number): number => {
  if (to === from) return value >= to ? 1 : 0;
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export const pulseAt = (frame: number, center: number, width = 8): number =>
  Math.max(0, 1 - Math.abs(frame - center) / width);
