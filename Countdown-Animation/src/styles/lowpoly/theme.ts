/**
 * VISUAL-06 Low Poly：有限色彩、硬边、明确明暗面。
 *
 * 色彩策略：
 * - 城市主体是冷灰绿与石板蓝，暖色只给路面、窗光、目标女性与 HUD；
 * - 不用彩虹式随机配色，保持“一座城市”的统一感；
 * - HUD 仍是极简的实体石块/金属牌，避免滑向 VISUAL-04 的科幻界面。
 */
export const LOWPOLY = {
  skyTop: '#14262d',
  skyBottom: '#71918a',
  fog: '#5a7772',
  fogNear: 34,
  fogFar: 120,

  ground: '#77846f',
  groundDark: '#5f6d5d',
  road: '#3d4b4d',
  roadDark: '#303c3f',
  sidewalk: '#9a9b84',
  sidewalkEdge: '#b1ad91',
  plaza: '#8b947c',
  lane: '#d8cba8',
  curb: '#b6b098',

  slate: '#465b61',
  slateDeep: '#33474d',
  teal: '#5d8b85',
  tealLight: '#8eb5aa',
  steel: '#74888b',
  rust: '#b45f47',
  rustDark: '#864334',
  ochre: '#d2a15e',
  ochreLight: '#edc47d',
  cream: '#f1e5c9',
  ink: '#1c272a',
  inkSoft: '#2a383b',

  protagonistCoat: '#26343d',
  protagonistCoatDark: '#1d2931',
  protagonistTrouser: '#202a2f',
  protagonistHair: '#171b1d',
  protagonistSkin: '#c49a7a',

  targetCoat: '#b65b45',
  targetCoatLight: '#cf7860',
  targetTrouser: '#3b3331',
  targetHair: '#211b1a',
  targetSkin: '#d0a287',

  skinA: '#c39a7c',
  skinB: '#a9826d',
  skinC: '#d3ac8d',
  hairA: '#201d1c',
  hairB: '#372a22',
  hairC: '#4a3a2f',

  hudTarget: '#efb36a',
  hudProtagonist: '#8fd3c7',
  hudOther: '#d7d1bd',
  hudPanel: '#1f2d30',
  hudPanelEdge: '#0f1719',
  hudText: '#f9edcf',
} as const;

export const LOWPOLY_PALETTES = {
  warm: {coat: '#a7654c', trouser: '#3b3531', skin: '#c7a086', hair: '#29201d', accent: '#e0ae74'},
  cool: {coat: '#58767a', trouser: '#28363b', skin: '#c4a088', hair: '#202020', accent: '#a7c1b8'},
  dark: {coat: '#35454b', trouser: '#1f292d', skin: '#b38b73', hair: '#1b1a19', accent: '#9eada4'},
  light: {coat: '#b1a58e', trouser: '#4b4740', skin: '#d1ac91', hair: '#342924', accent: '#ead8b8'},
} as const;

export type LowPolyPalette = keyof typeof LOWPOLY_PALETTES;
