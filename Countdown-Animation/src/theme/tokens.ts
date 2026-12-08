/**
 * 视觉 token：本阶段只定义“固定项”和“骨架占位项”。
 * FIXED_* 属于统一基准，六种风格版本不得改；PLACEHOLDER_* 在风格测试时必须被替换。
 */

export const FIXED = {
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 450,
  zeroFrame: 330,
  /** 字幕与 HUD 的安全边距（相对画面短边）。 */
  safeMargin: 0.05,
  /** 数字字号基准（米，按投影比例换算成像素），保证远景也能读。 */
  hudDigitHeightMeters: 0.16,
  hudDigitMinPx: 20,
  hudDigitMaxPx: 84,
} as const;

export const PLACEHOLDER = {
  note: '以下仅为骨架可视化占位，不代表任何已确认风格；风格测试阶段整组替换。',
  sky: '#101823',
  fogNear: 45,
  fogFar: 150,
  ground: '#20272f',
  street: '#262e37',
  keyLight: '#dbe8ff',
  fillLight: '#7d90ab',
  protagonistCoat: '#2b3138',
  protagonistSkin: '#c8a58b',
  hudColor: '#e8f3ff',
  hudShadow: 'rgba(120, 200, 255, 0.55)',
  subtitleColor: '#f2f6fa',
} as const;
