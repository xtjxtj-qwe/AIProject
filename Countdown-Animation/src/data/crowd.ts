/**
 * 群演/环境数据：刻意写成显式列表而不是随机生成，
 * 目的是让“每个人身高、朝向、步频、冻结瞬间姿态都不同”这件事可被审阅、可被替换。
 */

export type AgentSpec = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly height: number;
  readonly build: number;
  readonly stepPhase: number;
  readonly cadence: number;
  readonly palette: 'warm' | 'cool' | 'dark' | 'light';
  readonly archetype: 'target' | 'extra-a' | 'extra-b' | 'extra-c';
  readonly isTarget?: boolean;
  readonly role: string;
};

export const CROWD: readonly AgentSpec[] = [
  {id: 'c01', x: -6.2, z: 1.2, yaw: 1.21, height: 1.7, build: 0.94, stepPhase: 0.12, cadence: 1.9, palette: 'cool', archetype: 'extra-a', role: '路人 A（S02 HUD 锚点）'},
  {id: 'c02', x: 3.4, z: -1.6, yaw: -0.62, height: 1.82, build: 1.04, stepPhase: 0.48, cadence: 1.72, palette: 'dark', archetype: 'extra-b', role: '路人 B（S02 HUD 锚点）'},
  {id: 'c03', x: 8.1, z: 0.6, yaw: 0.41, height: 1.66, build: 0.9, stepPhase: 0.83, cadence: 2.05, palette: 'warm', archetype: 'extra-c', role: '路人 C（S02 HUD 锚点）'},
  {id: 'c04', x: -2.6, z: -2.0, yaw: 2.37, height: 1.75, build: 0.99, stepPhase: 0.27, cadence: 1.81, palette: 'light', archetype: 'extra-b', role: '背景群演'},
  {id: 'c05', x: 1.6, z: 1.6, yaw: -1.92, height: 1.68, build: 0.92, stepPhase: 0.64, cadence: 2.11, palette: 'cool', archetype: 'extra-a', role: '背景群演'},
  {id: 'c06', x: 5.2, z: -3.2, yaw: 0.91, height: 1.79, build: 1.02, stepPhase: 0.05, cadence: 1.76, palette: 'dark', archetype: 'extra-c', role: '背景群演'},
  {id: 'c07', x: -8.8, z: -0.6, yaw: 0.18, height: 1.72, build: 0.96, stepPhase: 0.71, cadence: 1.94, palette: 'warm', archetype: 'extra-a', role: '背景群演'},
  {id: 'c08', x: 10.4, z: -1.2, yaw: 2.79, height: 1.63, build: 0.88, stepPhase: 0.36, cadence: 2.18, palette: 'light', archetype: 'extra-b', role: '背景群演'},
  {id: 'c09', x: -4.4, z: 2.4, yaw: -2.21, height: 1.77, build: 1.0, stepPhase: 0.55, cadence: 1.68, palette: 'cool', archetype: 'extra-c', role: '背景群演'},
  {id: 'target', x: -1.76, z: 0.0, yaw: 0.35, height: 1.68, build: 0.9, stepPhase: 0.3, cadence: 1.4, palette: 'warm', archetype: 'target', isTarget: true, role: '目标女性（S03 主对象）'},
];

export const PROTAGONIST = {
  id: 'protagonist',
  x: 0.8,
  z: 4.2,
  yaw: -2.72,
  height: 1.78,
  build: 1.03,
  role: '主角：成年男性、短发、深色日常外套',
} as const;

export type CarSpec = {
  readonly id: string;
  readonly z: number;
  readonly y: number;
  readonly speed: number;
  readonly offset: number;
  readonly color: string;
};

export const CARS: readonly CarSpec[] = [
  {id: 'car-01', z: -4.4, y: 0.55, speed: 9.2, offset: 0.1, color: '#c9d3de'},
  {id: 'car-02', z: -5.2, y: 0.5, speed: 6.4, offset: 0.55, color: '#8d9aa8'},
  {id: 'car-03', z: 5.4, y: 0.52, speed: -7.1, offset: 0.3, color: '#b7a79a'},
];

export type BirdSpec = {
  readonly id: string;
  readonly radius: number;
  readonly height: number;
  readonly speed: number;
  readonly phase: number;
};

export const BIRDS: readonly BirdSpec[] = [
  {id: 'bird-01', radius: 9, height: 13.5, speed: 0.012, phase: 0.0},
  {id: 'bird-02', radius: 11, height: 15.2, speed: 0.009, phase: 1.7},
  {id: 'bird-03', radius: 7.5, height: 12.4, speed: 0.014, phase: 3.1},
  {id: 'bird-04', radius: 13, height: 16.8, speed: 0.007, phase: 4.6},
];

export type BuildingSpec = {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly tone: number;
};

/**
 * 建筑只做体块，且全部退到街道两侧与远端：
 * 中央 z ∈ [-8, +12] 必须留空，否则 S02 的滑轨机位会被楼体挡住。
 */
export const BUILDINGS: readonly BuildingSpec[] = [
  // 左侧沿街
  {x: -24, z: 12, width: 9, depth: 10, height: 24, tone: 0.22},
  {x: -26, z: -2, width: 10, depth: 12, height: 30, tone: 0.18},
  {x: -24, z: -20, width: 9, depth: 10, height: 21, tone: 0.26},
  {x: -33, z: -36, width: 12, depth: 12, height: 36, tone: 0.16},
  // 右侧沿街
  {x: 24, z: 12, width: 9, depth: 10, height: 20, tone: 0.25},
  {x: 26, z: -3, width: 10, depth: 12, height: 27, tone: 0.2},
  {x: 25, z: -21, width: 9, depth: 10, height: 18, tone: 0.28},
  {x: 34, z: -37, width: 12, depth: 12, height: 32, tone: 0.17},
  // 街道尽头天际线（只做剪影）
  {x: -16, z: -48, width: 14, depth: 10, height: 34, tone: 0.14},
  {x: 0, z: -50, width: 12, depth: 10, height: 42, tone: 0.12},
  {x: 16, z: -48, width: 14, depth: 10, height: 30, tone: 0.15},
  {x: 30, z: -52, width: 12, depth: 10, height: 38, tone: 0.13},
];

/** 雨滴：140 个确定性种子；y 由 worldFrame 驱动 → 冻结时悬在半空。 */
export const RAIN_SEEDS: readonly number[] = Array.from({length: 140}, (_, index) => index);
