import type {AgentSpec} from '../../data/crowd';

/**
 * Low Poly 城市布局。
 *
 * 这不是等距版的换色：空间仍旧围绕同一条街道与同一组人物坐标，
 * 但建筑改由多边棱柱、收分塔、楔形屋顶和错落的前中后景重新构成；
 * 透视摄影机沿街扫过时，能看到体块之间的真实遮挡与视差。
 */

export const LP_STREET = {
  avenueHalf: 7,
  sidewalkOuter: 16,
  avenueFrom: -120,
  avenueTo: 58,
  plazaZ: 3,
} as const;

export type LPBuildingForm = 'taper' | 'wedge' | 'spire';

export type LPBuilding = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly sides: number;
  readonly form: LPBuildingForm;
  readonly topScale: number;
  readonly roofHeight: number;
  readonly color: string;
  readonly roof: string;
  readonly band: string;
  readonly facing: 'left' | 'right' | 'far' | 'back';
  readonly windows: boolean;
};

const b = (
  id: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  sides: number,
  form: LPBuildingForm,
  topScale: number,
  roofHeight: number,
  color: string,
  roof: string,
  band: string,
  facing: LPBuilding['facing'],
  windows = false,
): LPBuilding => ({
  id,
  x,
  z,
  width,
  depth,
  height,
  sides,
  form,
  topScale,
  roofHeight,
  color,
  roof,
  band,
  facing,
  windows,
});

/** 左右两侧临街体块：高度 deliberately 错落，避免“同一栋楼复制一排”。 */
export const LP_BUILDINGS: readonly LPBuilding[] = [
  b('L-01', -18.2, 12, 8.8, 10, 11.5, 5, 'taper', 0.78, 3.2, '#596e70', '#3b4e52', '#8ca19a', 'left', true),
  b('L-02', -18.4, 0, 9.2, 10, 15.5, 4, 'wedge', 0.84, 4.4, '#6f7a6b', '#465450', '#aab49b', 'left', true),
  b('L-03', -18.1, -13, 8.6, 10, 9.2, 5, 'taper', 0.7, 2.8, '#7a7063', '#51493f', '#b7a58c', 'left', true),
  b('L-04', -18.5, -27, 9.4, 10, 17.8, 4, 'spire', 0.62, 6.2, '#4e6269', '#35474d', '#819b9b', 'left', true),
  b('L-05', -18.2, -41, 8.8, 10, 12.6, 5, 'taper', 0.72, 3.4, '#86735f', '#5a4b3e', '#c0a47e', 'left', false),
  b('L-06', -18.6, -55, 9.6, 11, 20.5, 4, 'wedge', 0.68, 4.8, '#51656a', '#38494e', '#91aaa4', 'left', false),
  b('L-07', -29.5, 4, 11, 12, 26, 5, 'taper', 0.6, 5.2, '#455d64', '#30434a', '#799591', 'left', false),
  b('L-08', -30.0, -14, 11.5, 12, 33, 4, 'spire', 0.52, 8.5, '#3d555a', '#2c3e42', '#6e8b87', 'left', false),
  b('L-09', -29.2, -33, 11, 12, 27, 5, 'wedge', 0.64, 5.0, '#6b7567', '#48534b', '#9eaa92', 'left', false),
  b('L-10', -30.4, -52, 12, 12, 39, 4, 'taper', 0.48, 7.0, '#3d515a', '#2d3e44', '#718c8d', 'left', false),

  b('R-01', 19.8, 9, 8.8, 10, 8.4, 5, 'taper', 0.82, 2.6, '#9b8065', '#6a5747', '#d0af87', 'right', true),
  b('R-02', 20.1, -3, 8.6, 10, 11.7, 4, 'wedge', 0.78, 3.1, '#6f7967', '#4a5549', '#adb494', 'right', true),
  b('R-03', 19.7, -17, 8.8, 10, 13.4, 5, 'spire', 0.68, 4.1, '#536a6c', '#3a4e51', '#86a09b', 'right', true),
  b('R-04', 20.2, -31, 9, 10, 9.8, 4, 'taper', 0.74, 3.0, '#8e7662', '#5f4e40', '#c4a17e', 'right', false),
  b('R-05', 19.8, -46, 8.8, 10, 16.2, 5, 'wedge', 0.66, 4.5, '#4c646b', '#35484e', '#819b9b', 'right', false),
  b('R-06', 20.4, -59, 9.2, 10, 12.1, 4, 'taper', 0.72, 3.6, '#6f7468', '#4d5249', '#a6aa93', 'right', false),
  b('R-07', 31.0, 0, 11, 12, 24, 5, 'taper', 0.58, 5.0, '#4b6269', '#34474d', '#7c9795', 'right', false),
  b('R-08', 31.5, -18, 11, 12, 31, 4, 'spire', 0.52, 7.4, '#3d555b', '#2c3e43', '#6d8987', 'right', false),
  b('R-09', 30.8, -36, 11, 12, 23, 5, 'wedge', 0.62, 4.6, '#766f62', '#534c41', '#ada286', 'right', false),
  b('R-10', 31.6, -54, 12, 12, 36, 4, 'taper', 0.5, 6.8, '#405960', '#2f4349', '#738f8e', 'right', false),

  // 街尾：低矮多边形街区，负责 S01/S02 的远景封口；不抢两侧高楼的轮廓。
  b('F-01', -38, -66, 15, 12, 9, 5, 'wedge', 0.58, 2.2, '#6e8580', '#516a67', '#9aaba2', 'far', false),
  b('F-02', -18, -72, 13, 12, 12, 4, 'taper', 0.62, 2.4, '#627d7a', '#486260', '#91a59e', 'far', false),
  b('F-03', 2, -78, 15, 13, 10, 5, 'wedge', 0.6, 2.0, '#6a817d', '#4d6663', '#98aaa1', 'far', false),
  b('F-04', 23, -71, 13, 12, 13, 4, 'wedge', 0.56, 2.6, '#5f7a78', '#455f5e', '#8fa39d', 'far', false),
  b('F-05', 42, -64, 15, 12, 8, 5, 'taper', 0.62, 2.2, '#728784', '#536b68', '#a0afa6', 'far', false),

  // 主角身后（S05 的 +Z 方向）：封住近景背景，防止推近后只剩天空。
  // 必须退到 S01 起幅相机之后，否则会变成贴脸的大黑块。
  b('B-01', -24, 54, 12, 12, 20, 4, 'taper', 0.7, 4.0, '#6a7567', '#48534b', '#a2ab93', 'back', false),
  b('B-02', -6, 62, 14, 12, 26, 5, 'spire', 0.58, 6.0, '#455e65', '#30444a', '#789390', 'back', false),
  b('B-03', 16, 56, 12, 12, 17, 4, 'wedge', 0.68, 4.4, '#8b7561', '#5e4e41', '#c2a17f', 'back', false),
  b('B-04', 34, 66, 13, 12, 32, 5, 'taper', 0.52, 7.0, '#405960', '#2f4248', '#748f8e', 'back', false),
  b('B-05', 49, 60, 12, 12, 14, 4, 'wedge', 0.62, 3.2, '#6e7c70', '#4c5a50', '#a4af95', 'back', false),
];

export type LPProp = {
  readonly id: string;
  readonly kind: 'tree' | 'lamp' | 'bollard' | 'planter' | 'kiosk';
  readonly x: number;
  readonly z: number;
  readonly height?: number;
};

export const LP_PROPS: readonly LPProp[] = [
  {id: 'tree-l1', kind: 'tree', x: -11.6, z: 9, height: 4.6},
  {id: 'tree-l2', kind: 'tree', x: -11.8, z: -7, height: 4.1},
  {id: 'tree-l3', kind: 'tree', x: -11.5, z: -24, height: 5.1},
  {id: 'tree-l4', kind: 'tree', x: -11.7, z: -40, height: 4.3},
  {id: 'tree-r1', kind: 'tree', x: 13.9, z: 8, height: 4.4},
  {id: 'tree-r2', kind: 'tree', x: 14.2, z: -8, height: 4.8},
  {id: 'tree-r3', kind: 'tree', x: 14.0, z: -24, height: 4.0},
  {id: 'tree-r4', kind: 'tree', x: 14.3, z: -41, height: 4.6},
  {id: 'lamp-l1', kind: 'lamp', x: -7.8, z: 9},
  {id: 'lamp-l2', kind: 'lamp', x: -7.8, z: -7},
  {id: 'lamp-l3', kind: 'lamp', x: -7.8, z: -23},
  {id: 'lamp-l4', kind: 'lamp', x: -7.8, z: -39},
  {id: 'lamp-r1', kind: 'lamp', x: 7.8, z: 5},
  {id: 'lamp-r2', kind: 'lamp', x: 7.8, z: -11},
  {id: 'lamp-r3', kind: 'lamp', x: 7.8, z: -27},
  {id: 'lamp-r4', kind: 'lamp', x: 7.8, z: -43},
  {id: 'planter-1', kind: 'planter', x: 9.8, z: 9},
  {id: 'planter-2', kind: 'planter', x: 12.6, z: 5},
  {id: 'planter-3', kind: 'planter', x: -9.4, z: 4},
  {id: 'kiosk-1', kind: 'kiosk', x: 12.6, z: 12},
  {id: 'bollard-1', kind: 'bollard', x: -7.2, z: 1.2},
  {id: 'bollard-2', kind: 'bollard', x: -7.2, z: -3.2},
  {id: 'bollard-3', kind: 'bollard', x: -7.2, z: -7.6},
  {id: 'bollard-4', kind: 'bollard', x: 7.2, z: 2.6},
  {id: 'bollard-5', kind: 'bollard', x: 7.2, z: -1.8},
  {id: 'bollard-6', kind: 'bollard', x: 7.2, z: -6.2},
];

export const LP_GROUND_HEIGHT = (x: number, z: number): number => {
  if (Math.abs(x) <= LP_STREET.avenueHalf) return 0.07;
  if (Math.abs(x) <= LP_STREET.sidewalkOuter) return 0.2;
  return 0.04;
};

export type LPTraffic = {
  readonly id: string;
  readonly axis: 'z' | 'x';
  readonly lane: number;
  readonly start: number;
  readonly speed: number;
  readonly color: string;
  readonly roof: string;
};

export const LP_TRAFFIC: readonly LPTraffic[] = [
  {id: 'lp-car-01', axis: 'z', lane: -4.45, start: -20, speed: -8.8, color: '#bbc4c1', roof: '#d7ded5'},
  {id: 'lp-car-02', axis: 'z', lane: -1.65, start: 12, speed: -6.4, color: '#6d8184', roof: '#8fa3a1'},
  {id: 'lp-car-03', axis: 'z', lane: 1.8, start: -48, speed: 8.1, color: '#b18a63', roof: '#d0ad7e'},
  {id: 'lp-car-04', axis: 'z', lane: 4.5, start: 2, speed: 9.6, color: '#5d696b', roof: '#7f8e8c'},
  {id: 'lp-car-05', axis: 'x', lane: 22, start: -36, speed: 7.8, color: '#8d9998', roof: '#aeb9b1'},
];

export const LP_PARKED: readonly {id: string; x: number; z: number; yaw: number; color: string; roof: string}[] = [
  {id: 'lp-park-01', x: -6.05, z: -14, yaw: 0, color: '#4b5a5f', roof: '#708184'},
  {id: 'lp-park-02', x: -6.05, z: -30, yaw: 0, color: '#796854', roof: '#9a876e'},
  {id: 'lp-park-03', x: 6.02, z: -36, yaw: Math.PI, color: '#505c60', roof: '#748084'},
];

/** 只补充近景/中景层次；主群演仍来自共享 CROWD，不另造一套叙事角色。 */
export const LP_EXTRAS: readonly AgentSpec[] = [
  {id: 'lp-fg-01', x: -4.2, z: 0.8, yaw: -1.1, height: 1.72, build: 0.98, stepPhase: 0.35, cadence: 1.84, palette: 'light', archetype: 'extra-b', role: 'S03 中景层次：目标左侧'},
  {id: 'lp-fg-02', x: 0.6, z: -1.2, yaw: 2.62, height: 1.69, build: 0.93, stepPhase: 0.74, cadence: 2.02, palette: 'warm', archetype: 'extra-c', role: 'S03 中景层次：目标右前'},
  {id: 'lp-fg-03', x: 2.9, z: 0.3, yaw: 0.66, height: 1.78, build: 1.01, stepPhase: 0.09, cadence: 1.7, palette: 'dark', archetype: 'extra-a', role: 'S03 中景层次：街道右侧'},
  {id: 'lp-fg-04', x: -9.6, z: 5.8, yaw: 2.2, height: 1.75, build: 1.0, stepPhase: 0.58, cadence: 1.72, palette: 'cool', archetype: 'extra-c', role: 'S01/S02 近景横穿'},
  {id: 'lp-fg-05', x: 10.8, z: 6.4, yaw: -2.48, height: 1.64, build: 0.9, stepPhase: 0.67, cadence: 1.95, palette: 'warm', archetype: 'extra-a', role: 'S02 右侧近景'},
  {id: 'lp-fg-06', x: -8.6, z: -9.4, yaw: 0.38, height: 1.81, build: 1.04, stepPhase: 0.41, cadence: 1.77, palette: 'light', archetype: 'extra-b', role: 'S01 人行道纵深'},
  {id: 'lp-fg-07', x: 11.2, z: -14.8, yaw: 1.95, height: 1.7, build: 0.94, stepPhase: 0.13, cadence: 1.88, palette: 'dark', archetype: 'extra-c', role: 'S02 右侧纵深'},
];
