import type {AgentSpec} from '../../data/crowd';

/**
 * VISUAL-02 等距街区的静态布局。
 *
 * 全部为世界米制坐标，由等距正交摄影机统一投影；没有“屏幕贴片”或预渲染图。
 * 布局遵循一条硬约束（测试会验证）：
 *   等距视线沿 (+X, +Y, +Z) 方向抬升 1:1（俯角 35.264°），
 *   所以只有在主角/目标女性对角线走廊上、且离他们很近的体块才可能挡住他们。
 *   近侧（+X）临街建筑因此压低到 2 层，远侧（-X）可以做高楼当城市背景。
 *
 * 行人/车辆仍只读 CROWD / PROTAGONIST / worldFrame，不在这里另写一套表演数据。
 */

export const STREET = {
  avenueHalf: 7,
  leftWalkOuter: -13,
  rightWalkOuter: 16.5,
  crossFrom: 16,
  crossTo: 28,
  crossWalkSouth: 12,
  crossWalkNorth: 32,
  avenueFrom: -120,
  avenueTo: 60,
  crossSpan: 62,
} as const;

export type IsoBuilding = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly variant: number;
  readonly side: 'left' | 'right';
  readonly row: 'front' | 'back' | 'far';
  /** 是否投射阴影：只有中景建筑进阴影相机范围。 */
  readonly shadow: boolean;
  readonly awning?: string;
};

/** 远侧（-X）临街楼：城市背景，可以做高。 */
export const BUILDINGS_LEFT: readonly IsoBuilding[] = [
  {id: 'L-01', x: -17.5, z: 8, width: 9, depth: 10, height: 22, variant: 1, side: 'left', row: 'front', shadow: true, awning: '#7c4a3c'},
  {id: 'L-02', x: -17.5, z: -3, width: 9, depth: 10, height: 19, variant: 3, side: 'left', row: 'front', shadow: true, awning: '#3c5c56'},
  {id: 'L-03', x: -17.5, z: -14, width: 9, depth: 10, height: 26, variant: 0, side: 'left', row: 'front', shadow: true, awning: '#5a5f74'},
  {id: 'L-04', x: -17.5, z: -25, width: 9, depth: 10, height: 17, variant: 4, side: 'left', row: 'front', shadow: true, awning: '#7c4a3c'},
  {id: 'L-05', x: -17.5, z: -36, width: 9, depth: 10, height: 24, variant: 2, side: 'left', row: 'front', shadow: false, awning: '#3c5c56'},
  {id: 'L-06', x: -17.5, z: -48, width: 9, depth: 10, height: 30, variant: 5, side: 'left', row: 'front', shadow: false},
  {id: 'L-07', x: -17.5, z: -60, width: 9, depth: 10, height: 21, variant: 1, side: 'left', row: 'front', shadow: false},
  {id: 'L-08', x: -30, z: 2, width: 12, depth: 12, height: 30, variant: 2, side: 'left', row: 'back', shadow: false},
  {id: 'L-09', x: -30, z: -14, width: 12, depth: 12, height: 34, variant: 5, side: 'left', row: 'back', shadow: false},
  {id: 'L-10', x: -30, z: -30, width: 12, depth: 12, height: 27, variant: 0, side: 'left', row: 'back', shadow: false},
  {id: 'L-11', x: -30, z: -46, width: 12, depth: 12, height: 38, variant: 3, side: 'left', row: 'back', shadow: false},
  {id: 'L-12', x: -18, z: 38, width: 10, depth: 10, height: 18, variant: 4, side: 'left', row: 'front', shadow: false, awning: '#5a5f74'},
  {id: 'L-13', x: -18, z: 50, width: 10, depth: 10, height: 24, variant: 2, side: 'left', row: 'front', shadow: false},
  {id: 'L-14', x: -18, z: 62, width: 10, depth: 10, height: 15, variant: 0, side: 'left', row: 'front', shadow: false},
  {id: 'L-15', x: -31, z: 40, width: 12, depth: 12, height: 21, variant: 3, side: 'left', row: 'back', shadow: false},
  {id: 'L-16', x: -31, z: 56, width: 12, depth: 12, height: 27, variant: 5, side: 'left', row: 'back', shadow: false},
];

/**
 * 近侧（+X）临街楼：2 层低层商铺。
 * 高度必须低于“对角走廊在建筑前脸处的视线高度”，否则站在广场上的群演会被自己身后的楼吃掉。
 */
export const BUILDINGS_RIGHT: readonly IsoBuilding[] = [
  {id: 'R-01', x: 20.5, z: 8, width: 8, depth: 9, height: 6.5, variant: 0, side: 'right', row: 'front', shadow: true, awning: '#7c4a3c'},
  {id: 'R-02', x: 20.5, z: -3, width: 8, depth: 9, height: 7.2, variant: 2, side: 'right', row: 'front', shadow: true, awning: '#3c5c56'},
  {id: 'R-03', x: 20.5, z: -14, width: 8, depth: 9, height: 6.2, variant: 4, side: 'right', row: 'front', shadow: true, awning: '#5a5f74'},
  {id: 'R-04', x: 20.5, z: -25, width: 8, depth: 9, height: 8.4, variant: 1, side: 'right', row: 'front', shadow: true, awning: '#7c4a3c'},
  {id: 'R-05', x: 20.5, z: -38, width: 8, depth: 9, height: 7.0, variant: 3, side: 'right', row: 'front', shadow: false, awning: '#3c5c56'},
  {id: 'R-06', x: 20.5, z: -50, width: 8, depth: 9, height: 6.6, variant: 5, side: 'right', row: 'front', shadow: false},
  {id: 'R-07', x: 20.5, z: -62, width: 8, depth: 9, height: 8.8, variant: 0, side: 'right', row: 'front', shadow: false},
  {id: 'R-08', x: 32, z: 0, width: 12, depth: 12, height: 22, variant: 5, side: 'right', row: 'back', shadow: false},
  {id: 'R-09', x: 32, z: -16, width: 12, depth: 12, height: 26, variant: 1, side: 'right', row: 'back', shadow: false},
  {id: 'R-10', x: 32, z: -32, width: 12, depth: 12, height: 19, variant: 3, side: 'right', row: 'back', shadow: false},
  {id: 'R-11', x: 21, z: 36, width: 9, depth: 9, height: 14, variant: 2, side: 'right', row: 'front', shadow: false},
  {id: 'R-12', x: 21, z: 48, width: 9, depth: 9, height: 18, variant: 0, side: 'right', row: 'front', shadow: false},
  {id: 'R-13', x: 21, z: 60, width: 9, depth: 9, height: 12, variant: 4, side: 'right', row: 'front', shadow: false},
];

/** 街尾天际线：把 -Z 方向的街道尽头封住，避免远景断在空白底板上；必须避开 x∈[-7,7] 的车行道。 */
export const BUILDINGS_FAR: readonly IsoBuilding[] = [
  {id: 'F-01', x: -40, z: -66, width: 16, depth: 10, height: 30, variant: 1, side: 'left', row: 'far', shadow: false},
  {id: 'F-02', x: -22, z: -70, width: 14, depth: 10, height: 40, variant: 5, side: 'left', row: 'far', shadow: false},
  {id: 'F-03', x: -15, z: -74, width: 12, depth: 10, height: 20, variant: 0, side: 'left', row: 'far', shadow: false},
  {id: 'F-04', x: 16, z: -70, width: 14, depth: 10, height: 34, variant: 3, side: 'right', row: 'far', shadow: false},
  {id: 'F-05', x: 30, z: -66, width: 16, depth: 10, height: 26, variant: 2, side: 'right', row: 'far', shadow: false},
  {id: 'F-06', x: 46, z: -72, width: 14, depth: 10, height: 38, variant: 4, side: 'right', row: 'far', shadow: false},
];

export const ALL_BUILDINGS: readonly IsoBuilding[] = [
  ...BUILDINGS_LEFT,
  ...BUILDINGS_RIGHT,
  ...BUILDINGS_FAR,
];

export type IsoProp = {
  readonly id: string;
  readonly kind: 'lamp' | 'tree' | 'bench' | 'planter' | 'bollard' | 'hydrant' | 'bin' | 'kiosk';
  readonly x: number;
  readonly z: number;
  readonly height: number;
  readonly yaw?: number;
};

export const PROPS: readonly IsoProp[] = [
  {id: 'lamp-l1', kind: 'lamp', x: -7.7, z: 8, height: 4.6},
  {id: 'lamp-l2', kind: 'lamp', x: -7.7, z: -8, height: 4.6},
  {id: 'lamp-l3', kind: 'lamp', x: -7.7, z: -24, height: 4.6},
  {id: 'lamp-l4', kind: 'lamp', x: -7.7, z: -40, height: 4.6},
  {id: 'lamp-r1', kind: 'lamp', x: 7.7, z: 4, height: 4.6},
  {id: 'lamp-r2', kind: 'lamp', x: 7.7, z: -12, height: 4.6},
  {id: 'lamp-r3', kind: 'lamp', x: 7.7, z: -28, height: 4.6},
  {id: 'lamp-r4', kind: 'lamp', x: 7.7, z: -44, height: 4.6},

  {id: 'tree-l1', kind: 'tree', x: -11.6, z: 10, height: 4.4},
  {id: 'tree-l2', kind: 'tree', x: -11.8, z: -6, height: 4.0},
  {id: 'tree-l3', kind: 'tree', x: -11.5, z: -22, height: 4.8},
  {id: 'tree-l4', kind: 'tree', x: -11.7, z: -38, height: 4.2},
  {id: 'tree-r1', kind: 'tree', x: 14.2, z: 9, height: 4.2},
  {id: 'tree-r2', kind: 'tree', x: 14.4, z: -5, height: 4.6},
  {id: 'tree-r3', kind: 'tree', x: 14.1, z: -21, height: 4.0},
  {id: 'tree-r4', kind: 'tree', x: 14.3, z: -37, height: 4.5},

  {id: 'bench-1', kind: 'bench', x: 12.6, z: 2, height: 0.9, yaw: Math.PI / 2},
  {id: 'bench-2', kind: 'bench', x: 12.6, z: -8, height: 0.9, yaw: Math.PI / 2},
  {id: 'bench-3', kind: 'bench', x: -10.4, z: 4, height: 0.9, yaw: Math.PI / 2},
  {id: 'planter-1', kind: 'planter', x: 9.4, z: 9.4, height: 1.0},
  {id: 'planter-2', kind: 'planter', x: 12.8, z: 6.4, height: 1.0},
  {id: 'planter-3', kind: 'planter', x: 9.2, z: -14, height: 1.0},
  {id: 'hydrant-1', kind: 'hydrant', x: 8.4, z: 4.6, height: 0.75},
  {id: 'bin-1', kind: 'bin', x: 8.6, z: -2.4, height: 0.9},
  {id: 'bin-2', kind: 'bin', x: -10.2, z: -1.4, height: 0.9},
  {id: 'kiosk-1', kind: 'kiosk', x: 13.4, z: 12.6, height: 2.6},
];

/** 广场护栏柱：只在人行道内缘，不挡视线（高度 0.6m，远低于等距视线）。 */
export const BOLLARDS: readonly number[] = [10, 7, 4, 1, -2, -5, -8, -11, -14, -17];

export type IsoCar = {
  readonly id: string;
  readonly axis: 'z' | 'x';
  readonly lane: number;
  readonly start: number;
  readonly speed: number;
  readonly color: string;
  readonly roof: string;
};

/** 行驶车辆：位置只读 worldFrame，330 后停在原地。 */
export const ISO_TRAFFIC: readonly IsoCar[] = [
  {id: 'car-01', axis: 'z', lane: -4.4, start: -18, speed: -8.4, color: '#b9c2c9', roof: '#d7dcde'},
  {id: 'car-02', axis: 'z', lane: -1.7, start: 8, speed: -6.2, color: '#6f7f8c', roof: '#8fa1ac'},
  {id: 'car-03', axis: 'z', lane: 1.7, start: -44, speed: 7.6, color: '#b59a7c', roof: '#d2b492'},
  {id: 'car-04', axis: 'z', lane: 4.4, start: -6, speed: 9.2, color: '#59636a', roof: '#78838a'},
  {id: 'car-05', axis: 'x', lane: 19.2, start: -34, speed: 7.4, color: '#8e9298', roof: '#a9adb2'},
];

export const ISO_PARKED: readonly {id: string; x: number; z: number; yaw: number; color: string; roof: string}[] = [
  {id: 'p-01', x: -6.1, z: -12, yaw: 0, color: '#4f5c66', roof: '#72808a'},
  {id: 'p-02', x: -6.1, z: -26, yaw: 0, color: '#77695a', roof: '#95887a'},
  {id: 'p-03', x: 6.1, z: -34, yaw: Math.PI, color: '#525a60', roof: '#767f86'},
];

/** 近景遮挡人群：站位来自 CROWD 之外的补充，但表演仍走 sampleCharacterMotion。 */
export const ISO_EXTRAS: readonly AgentSpec[] = [
  {id: 'fg-01', x: -5.4, z: 8.6, yaw: 2.86, height: 1.73, build: 1.02, stepPhase: 0.22, cadence: 1.64, palette: 'dark', archetype: 'extra-b', role: '近景行人 A：长大衣/围巾，横穿前景'},
  {id: 'fg-02', x: 4.4, z: 9.8, yaw: -2.48, height: 1.64, build: 0.9, stepPhase: 0.67, cadence: 1.95, palette: 'cool', archetype: 'extra-c', role: '近景行人 B：连帽卫衣/双肩包'},
  {id: 'fg-03', x: -8.9, z: 6.2, yaw: 1.92, height: 1.81, build: 1.04, stepPhase: 0.41, cadence: 1.77, palette: 'warm', archetype: 'extra-a', role: '近景行人 C：短夹克/单肩包'},
  {id: 'fg-04', x: 11.4, z: 3.4, yaw: -0.42, height: 1.7, build: 0.96, stepPhase: 0.13, cadence: 1.88, palette: 'light', archetype: 'extra-c', role: '广场行人：等距近侧层次'},
  {id: 'fg-05', x: 12.2, z: -6.6, yaw: 2.2, height: 1.75, build: 1.0, stepPhase: 0.58, cadence: 1.72, palette: 'cool', archetype: 'extra-a', role: '广场行人：等距近侧层次'},
  {id: 'fg-06', x: -4.2, z: 0.8, yaw: -1.1, height: 1.72, build: 0.98, stepPhase: 0.35, cadence: 1.84, palette: 'light', archetype: 'extra-b', role: 'S03 中景层次：目标女性左侧'},
  {id: 'fg-07', x: 0.6, z: -1.2, yaw: 2.62, height: 1.69, build: 0.93, stepPhase: 0.74, cadence: 2.02, palette: 'warm', archetype: 'extra-c', role: 'S03 中景层次：目标女性右前'},
  {id: 'fg-08', x: 2.9, z: 0.3, yaw: 0.66, height: 1.78, build: 1.01, stepPhase: 0.09, cadence: 1.7, palette: 'dark', archetype: 'extra-a', role: 'S03 中景层次：街道右侧'},
];

export const SCENE_STATS = {
  buildings: ALL_BUILDINGS.length,
  props: PROPS.length,
  bollards: BOLLARDS.length,
  traffic: ISO_TRAFFIC.length + ISO_PARKED.length,
  extras: ISO_EXTRAS.length,
} as const;

export const SIDEWALK_HEIGHT = 0.18;
/** 车行道顶面高度（薄板厚 4cm）；角色/道具据此落地，不悬空也不陷进路面。 */
export const ROAD_HEIGHT = 0.04;

export type GroundRect = {
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
};

/** 人行道 / 广场的平面范围；角色与道具据此抬到 18cm 高的人行道面，不陷进地面。 */
export const SIDEWALKS: readonly GroundRect[] = [
  {x0: STREET.leftWalkOuter, x1: -STREET.avenueHalf, z0: STREET.avenueFrom, z1: STREET.crossWalkSouth},
  {x0: STREET.leftWalkOuter, x1: -STREET.avenueHalf, z0: STREET.crossWalkNorth, z1: STREET.avenueTo},
  {x0: STREET.avenueHalf, x1: STREET.rightWalkOuter, z0: STREET.avenueFrom, z1: STREET.crossWalkSouth},
  {x0: STREET.avenueHalf, x1: STREET.rightWalkOuter, z0: STREET.crossWalkNorth, z1: STREET.avenueTo},
  {x0: -STREET.crossSpan, x1: -STREET.avenueHalf, z0: STREET.crossWalkSouth, z1: STREET.crossFrom},
  {x0: STREET.avenueHalf, x1: STREET.crossSpan, z0: STREET.crossWalkSouth, z1: STREET.crossFrom},
  {x0: -STREET.crossSpan, x1: -STREET.avenueHalf, z0: STREET.crossTo, z1: STREET.crossWalkNorth},
  {x0: STREET.avenueHalf, x1: STREET.crossSpan, z0: STREET.crossTo, z1: STREET.crossWalkNorth},
];

export const isoGroundHeight = (x: number, z: number): number => {
  for (const rect of SIDEWALKS) {
    if (x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1) return SIDEWALK_HEIGHT;
  }
  return ROAD_HEIGHT;
};

