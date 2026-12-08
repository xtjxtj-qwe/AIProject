import type {AgentSpec} from '../../data/crowd';

/**
 * 2.5D 场景的静态布局数据。
 * 所有坐标仍是世界米制；前景/中景/远景只是深度带，不是屏幕贴片。
 * 车辆、行人和环境粒子仍由 worldFrame 驱动，330 帧后整组停住。
 */

export type BuildingBlock = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly side: 'left' | 'right';
  readonly variant: number;
  readonly shop: string;
  readonly awning: string;
  readonly distant?: boolean;
};

export const BUILDING_BLOCKS: readonly BuildingBlock[] = [
  {id: 'L-01', x: -13.5, z: 13, width: 8.4, depth: 12, height: 26, side: 'left', variant: 1, shop: 'NIGHT MARKET', awning: '#7d4437'},
  {id: 'L-02', x: -13.8, z: 0, width: 8.0, depth: 12, height: 20, side: 'left', variant: 2, shop: 'CITY BOOKS', awning: '#355d58'},
  {id: 'L-03', x: -14.2, z: -14, width: 8.8, depth: 12, height: 29, side: 'left', variant: 3, shop: 'CAFE 24', awning: '#8b5a37'},
  {id: 'L-04', x: -13.5, z: -28, width: 8.2, depth: 12, height: 18, side: 'left', variant: 4, shop: 'LAUNDRY', awning: '#3d5870'},
  {id: 'L-05', x: -14.5, z: -43, width: 9.0, depth: 14, height: 33, side: 'left', variant: 5, shop: 'NOODLE', awning: '#86463f'},
  {id: 'L-06', x: -14.0, z: -59, width: 8.4, depth: 13, height: 23, side: 'left', variant: 6, shop: 'STUDIO', awning: '#58634f'},
  {id: 'L-07', x: -13.6, z: 28, width: 8.4, depth: 12, height: 23, side: 'left', variant: 4, shop: 'CAFE 24', awning: '#7a4d35'},
  {id: 'L-08', x: -13.9, z: 42, width: 8.0, depth: 12, height: 18, side: 'left', variant: 6, shop: 'LAUNDRY', awning: '#445d70'},
  {id: 'L-09', x: -14.2, z: 56, width: 8.6, depth: 12, height: 27, side: 'left', variant: 1, shop: 'NOODLE', awning: '#8a4e42'},
  {id: 'L-10', x: -13.7, z: 71, width: 8.2, depth: 13, height: 21, side: 'left', variant: 3, shop: 'STUDIO', awning: '#53614e'},
  {id: 'R-01', x: 13.4, z: 14, width: 8.2, depth: 12, height: 19, side: 'right', variant: 2, shop: 'FLOWERS', awning: '#7b5d6a'},
  {id: 'R-02', x: 13.8, z: 1, width: 8.6, depth: 12, height: 27, side: 'right', variant: 5, shop: 'PHARMACY', awning: '#3c685c'},
  {id: 'R-03', x: 14.0, z: -13, width: 8.2, depth: 12, height: 22, side: 'right', variant: 1, shop: 'RECORDS', awning: '#a0714b'},
  {id: 'R-04', x: 13.6, z: -27, width: 8.8, depth: 13, height: 31, side: 'right', variant: 3, shop: 'HOTEL', awning: '#4f5a6b'},
  {id: 'R-05', x: 14.4, z: -42, width: 9.0, depth: 14, height: 18, side: 'right', variant: 6, shop: 'BAKERY', awning: '#8b633a'},
  {id: 'R-06', x: 13.8, z: -58, width: 8.4, depth: 13, height: 35, side: 'right', variant: 4, shop: 'THEATER', awning: '#663d4e'},
  {id: 'R-07', x: 13.7, z: 29, width: 8.2, depth: 12, height: 25, side: 'right', variant: 5, shop: 'BAKERY', awning: '#8b633a'},
  {id: 'R-08', x: 14.0, z: 43, width: 8.4, depth: 12, height: 19, side: 'right', variant: 2, shop: 'BOOKS', awning: '#3f5e58'},
  {id: 'R-09', x: 13.6, z: 57, width: 8.0, depth: 12, height: 29, side: 'right', variant: 3, shop: 'HOTEL', awning: '#4f5a6b'},
  {id: 'R-10', x: 14.1, z: 72, width: 8.6, depth: 13, height: 22, side: 'right', variant: 1, shop: 'FLOWERS', awning: '#7b5d6a'},
  {id: 'D-01', x: -24, z: -78, width: 14, depth: 10, height: 38, side: 'left', variant: 7, shop: '', awning: '', distant: true},
  {id: 'D-02', x: -40, z: -82, width: 12, depth: 10, height: 48, side: 'left', variant: 7, shop: '', awning: '', distant: true},
  {id: 'D-03', x: 24, z: -80, width: 14, depth: 10, height: 32, side: 'right', variant: 7, shop: '', awning: '', distant: true},
  {id: 'D-04', x: 42, z: -84, width: 14, depth: 10, height: 42, side: 'right', variant: 7, shop: '', awning: '', distant: true},
] as const;

export type SkylineSpec = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly height: number;
};

/**
 * S05 摄影机朝 +Z 看主角时，街道尽头需要真正的城市天际线，
 * 否则近景背景会变成一整片空天空。这里全部是远景体块，不参与中景调度。
 */
export const BACKDROP_SKYLINE: readonly SkylineSpec[] = [
  {id: 'sky-01', x: -48, z: 148, width: 12, height: 13},
  {id: 'sky-02', x: -31, z: 138, width: 11, height: 10},
  {id: 'sky-03', x: -14, z: 152, width: 13, height: 16},
  {id: 'sky-04', x: 3, z: 142, width: 11, height: 12},
  {id: 'sky-05', x: 19, z: 150, width: 13, height: 15},
  {id: 'sky-06', x: 37, z: 139, width: 11, height: 11},
  {id: 'sky-07', x: 53, z: 146, width: 12, height: 17},
] as const;

/** 朝 -Z 看时，街尾需要一层低矮天际线，避免 S01/S02/S03 的远景断在黑雾里。 */
export const FAR_SKYLINE: readonly SkylineSpec[] = [
  {id: 'far-01', x: -32, z: -104, width: 10, height: 12},
  {id: 'far-02', x: -16, z: -108, width: 11, height: 10},
  {id: 'far-03', x: 1, z: -105, width: 10, height: 13},
  {id: 'far-04', x: 16, z: -109, width: 11, height: 9},
  {id: 'far-05', x: 31, z: -106, width: 10, height: 11},
] as const;

export type TrafficSpec = {
  readonly id: string;
  readonly laneX: number;
  readonly startZ: number;
  readonly speed: number; // m/s，正数向 +Z，负数向 -Z
  readonly color: string;
  readonly roof: string;
};

/** 沿街纵深行驶的车辆；世界时钟停住时停在各自 z 位置，不淡出。 */
export const TRAFFIC_25D: readonly TrafficSpec[] = [
  {id: 't-01', laneX: -4.2, startZ: 8, speed: 7.8, color: '#b6bec5', roof: '#d9dedf'},
  {id: 't-02', laneX: -4.2, startZ: -30, speed: 9.4, color: '#6d7f8d', roof: '#8ea0ab'},
  {id: 't-03', laneX: 4.2, startZ: -6, speed: -8.6, color: '#b39678', roof: '#d0b18e'},
  {id: 't-04', laneX: 4.2, startZ: -46, speed: -6.9, color: '#515b61', roof: '#717c82'},
] as const;

export type ParkedCar = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly color: string;
  readonly roof: string;
};

export const PARKED_CARS: readonly ParkedCar[] = [
  {id: 'p-01', x: -7.7, z: 5, yaw: 0, color: '#4e5c67', roof: '#73808a'},
  {id: 'p-02', x: -7.7, z: -11, yaw: 0, color: '#766b5d', roof: '#948779'},
  {id: 'p-03', x: -7.7, z: -25, yaw: 0, color: '#4f5a51', roof: '#6d7a6f'},
  {id: 'p-04', x: 7.7, z: -2, yaw: Math.PI, color: '#5a6167', roof: '#7c858c'},
  {id: 'p-05', x: 7.7, z: -19, yaw: Math.PI, color: '#6f5d57', roof: '#8d7770'},
] as const;

export const STREET_LIGHTS = [
  {id: 'sl-l1', x: -7.1, z: 9, side: -1},
  {id: 'sl-l2', x: -7.1, z: -6, side: -1},
  {id: 'sl-l3', x: -7.1, z: -21, side: -1},
  {id: 'sl-l4', x: -7.1, z: -37, side: -1},
  {id: 'sl-r1', x: 7.1, z: 14, side: 1},
  {id: 'sl-r2', x: 7.1, z: -1, side: 1},
  {id: 'sl-r3', x: 7.1, z: -16, side: 1},
  {id: 'sl-r4', x: 7.1, z: -32, side: 1},
] as const;

export const TREES = [
  {id: 'tree-l1', x: -8.1, z: 11, height: 4.4},
  {id: 'tree-l2', x: -8.0, z: -3, height: 4.0},
  {id: 'tree-l3', x: -8.2, z: -18, height: 4.8},
  {id: 'tree-r1', x: 8.1, z: 7, height: 4.2},
  {id: 'tree-r2', x: 8.0, z: -9, height: 4.6},
  {id: 'tree-r3', x: 8.2, z: -25, height: 4.1},
] as const;

export const SIGN_BOARDS = [
  {id: 'sign-market', x: -6.9, z: 12.2, y: 3.2, width: 3.0, height: 0.8, label: 'NIGHT MARKET', bg: '#1f292d', fg: '#ffd28a'},
  {id: 'sign-cafe', x: 8.1, z: 8.4, y: 3.0, width: 2.4, height: 0.7, label: 'CAFE 24', bg: '#312320', fg: '#ffd2a0'},
] as const;

/** 只在 S01/S02 起遮挡与近景视差作用；S03 起摄影机已越过它们。 */
export const FOREGROUND_PEDESTRIANS: readonly AgentSpec[] = [
  {id: 'fg-01', x: -5.6, z: 9.4, yaw: 2.86, height: 1.73, build: 1.02, stepPhase: 0.22, cadence: 1.64, palette: 'dark', archetype: 'extra-b', role: '近景行人 A：长大衣/围巾，横穿前景'},
  {id: 'fg-02', x: 4.9, z: 10.8, yaw: -2.48, height: 1.64, build: 0.9, stepPhase: 0.67, cadence: 1.95, palette: 'cool', archetype: 'extra-c', role: '近景行人 B：连帽卫衣/双肩包，背向镜头'},
  {id: 'fg-03', x: 6.5, z: 8.6, yaw: 1.92, height: 1.81, build: 1.04, stepPhase: 0.41, cadence: 1.77, palette: 'warm', archetype: 'extra-a', role: '近景行人 C：短夹克/单肩包，右侧入画'},
] as const;

export const SCENE_LAYERS = {
  foreground: {
    depth: 'z 8.6–12.2m，靠近摄影机',
    elements: ['近景行人 3 人', '路牌 2 块', '路灯/树冠边缘', '店面雨棚'],
    count: FOREGROUND_PEDESTRIANS.length + SIGN_BOARDS.length,
  },
  midground: {
    depth: 'z -3.2–4.2m，主角/目标/九人群演',
    elements: ['主角', '目标女性', '9 名群演', '斑马线与近侧车道'],
    count: 11,
  },
  background: {
    depth: 'z -109–152m，街道纵深、两侧建筑与远天际线',
    elements: ['两侧建筑 24 栋', '远天际线 12 栋', '行驶车辆 4 辆', '停放车辆 5 辆', '飞鸟/雨滴/尘埃'],
    count:
      BUILDING_BLOCKS.length +
      BACKDROP_SKYLINE.length +
      FAR_SKYLINE.length +
      TRAFFIC_25D.length +
      PARKED_CARS.length,
  },
} as const;
