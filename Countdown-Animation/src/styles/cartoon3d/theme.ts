/**
 * VISUAL-03 3D 卡通风格 token。
 * 只在本风格目录内使用，不改变基准版、2.5D、等距版的配色。
 */
export const CARTOON = {
  skyTop: '#65b8d8',
  skyBottom: '#f7d9b4',
  haze: '#cfe8e4',
  fog: '#f3dcc2',
  fogNear: 55,
  fogFar: 230,
  ground: '#e9ddc3',
  road: '#52687a',
  roadLine: '#f7edd0',
  sidewalk: '#f3e5c9',
  curb: '#d8c39d',
  outline: '#20252b',
  buildingRoof: '#c76d4c',
  window: '#b9e2e2',
  windowFrame: '#fdf4dd',
  awning: '#e8795a',
  tree: '#5eae7a',
  treeDeep: '#2f7b5a',
  treeLight: '#a9d987',
  lamp: '#ffe7ae',
  metal: '#2d3b45',
  protagonistCoat: '#283844',
  protagonistBottom: '#303741',
  protagonistHair: '#151b20',
  targetCoat: '#e96f4e',
  targetBottom: '#5d3b34',
  targetHair: '#241b1c',
  hudCream: '#fff7df',
  hudInk: '#252a30',
  hudOrange: '#f07a4f',
  hudBlue: '#4ca6c8',
  hudPurple: '#9a78c8',
} as const;

export const CROWD_PALETTE = {
  warm: {top: '#d99062', bottom: '#5d4a45'},
  cool: {top: '#74aebd', bottom: '#3b4d58'},
  dark: {top: '#4e5b68', bottom: '#2f343b'},
  light: {top: '#e8dbc4', bottom: '#6b5b4d'},
} as const;
