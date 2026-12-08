/**
 * VISUAL-05 2D Motion Graphics 的视觉 token。
 *
 * 这一版不继承 Three.js 场景的调色与材质，只保留统一叙事数据。
 * 颜色刻意控制在 6 个主色内，靠版式、色块、线条与遮罩建立层次。
 */
export const M2 = {
  width: 1920,
  height: 1080,
  paper: '#F2E9D8',
  paperDeep: '#E6DAC4',
  ink: '#111921',
  inkSoft: '#2D3942',
  navy: '#1B2C3A',
  coral: '#F05A47',
  red: '#C9352C',
  yellow: '#F3C44E',
  sage: '#9DAE9D',
  blue: '#6D98A3',
  cream: '#FBF4E6',
  white: '#FFFFFF',
  hair: '#20242A',
  skinProtagonist: '#D3AE92',
  skinTarget: '#C99D83',
  targetCoat: '#B45D48',
  targetTrouser: '#3A3434',
  protagonistCoat: '#1C2A35',
  protagonistTrouser: '#17212A',
  fontDisplay: '"Arial Black", "Helvetica Neue", Arial, "Microsoft YaHei", sans-serif',
  fontSans: '"Helvetica Neue", Arial, "Microsoft YaHei", sans-serif',
  fontMono: '"Courier New", "Microsoft YaHei", monospace',
} as const;

export const M2_LAYOUT = {
  margin: 70,
  safeTop: 58,
  safeBottom: 92,
  subtitleBottom: 44,
} as const;

export const SHOT_LABEL = {
  S01: '01 / CITY',
  S02: '02 / ANOMALY',
  S03: '03 / COUNTDOWN',
  S04: '04 / STILL',
  S05: '05 / YOUR TURN',
} as const;
