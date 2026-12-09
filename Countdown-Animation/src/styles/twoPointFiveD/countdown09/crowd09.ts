import type {AgentSpec} from '../../../data/crowd';

export type CrowdPose09 = 'look-up' | 'phone' | 'walk' | 'stand' | 'sit';

export type CrowdAgent09 = {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly height: number;
  readonly build: number;
  readonly palette: AgentSpec['palette'];
  readonly archetype: AgentSpec['archetype'];
  readonly freezePose: CrowdPose09;
  readonly hud: number;
};

/**
 * 22 个冻结者。前 9 个用完整角色资产，后 13 个用低成本剪影。
 * 位置覆盖人行道、斑马线与路缘，保证俯拍和结尾大远景有“数字河”。
 */
export const CROWD09: readonly CrowdAgent09[] = [
  {id: 'c01', x: -6.2, z: 1.2, yaw: 1.21, height: 1.7, build: 0.94, palette: 'cool', archetype: 'extra-a', freezePose: 'look-up', hud: 41},
  {id: 'c02', x: 3.4, z: -1.6, yaw: -0.62, height: 1.82, build: 1.04, palette: 'dark', archetype: 'extra-b', freezePose: 'phone', hud: 39},
  {id: 'c03', x: 8.1, z: 0.6, yaw: 0.41, height: 1.66, build: 0.9, palette: 'warm', archetype: 'extra-c', freezePose: 'look-up', hud: 36},
  {id: 'c04', x: -2.6, z: -2.0, yaw: 2.37, height: 1.75, build: 0.99, palette: 'light', archetype: 'extra-b', freezePose: 'walk', hud: 33},
  {id: 'c05', x: 1.6, z: 1.6, yaw: -1.92, height: 1.68, build: 0.92, palette: 'cool', archetype: 'extra-a', freezePose: 'stand', hud: 29},
  {id: 'c06', x: 5.2, z: -3.2, yaw: 0.91, height: 1.79, build: 1.02, palette: 'dark', archetype: 'extra-c', freezePose: 'look-up', hud: 27},
  {id: 'c07', x: -8.8, z: -0.6, yaw: 0.18, height: 1.72, build: 0.96, palette: 'warm', archetype: 'extra-a', freezePose: 'walk', hud: 24},
  {id: 'c08', x: 10.4, z: -1.2, yaw: 2.79, height: 1.63, build: 0.88, palette: 'light', archetype: 'extra-b', freezePose: 'phone', hud: 21},
  {id: 'c09', x: -6.4, z: 2.2, yaw: -2.21, height: 1.77, build: 1.0, palette: 'cool', archetype: 'extra-c', freezePose: 'look-up', hud: 19},
  {id: 'c10', x: -7.2, z: 6.0, yaw: 0.4, height: 1.7, build: 0.95, palette: 'warm', archetype: 'extra-a', freezePose: 'look-up', hud: 16},
  {id: 'c11', x: -6.8, z: 8.0, yaw: -0.3, height: 1.74, build: 1.0, palette: 'dark', archetype: 'extra-b', freezePose: 'stand', hud: 14},
  {id: 'c12', x: -5.6, z: 9.4, yaw: 1.2, height: 1.66, build: 0.9, palette: 'cool', archetype: 'extra-c', freezePose: 'walk', hud: 12},
  {id: 'c13', x: 4.2, z: 8.4, yaw: -1.1, height: 1.8, build: 1.03, palette: 'light', archetype: 'extra-a', freezePose: 'look-up', hud: 11},
  {id: 'c14', x: 6.4, z: 7.2, yaw: 1.6, height: 1.68, build: 0.92, palette: 'warm', archetype: 'extra-b', freezePose: 'phone', hud: 10},
  {id: 'c15', x: 7.6, z: 9.0, yaw: -2.2, height: 1.76, build: 0.98, palette: 'dark', archetype: 'extra-c', freezePose: 'stand', hud: 9},
  {id: 'c16', x: -1.8, z: 5.0, yaw: 0.2, height: 1.7, build: 0.94, palette: 'cool', archetype: 'extra-a', freezePose: 'look-up', hud: 8},
  {id: 'c17', x: 1.2, z: 5.6, yaw: -0.7, height: 1.64, build: 0.88, palette: 'warm', archetype: 'extra-b', freezePose: 'walk', hud: 7},
  {id: 'c18', x: 3.8, z: 4.4, yaw: 2.8, height: 1.78, build: 1.01, palette: 'light', archetype: 'extra-c', freezePose: 'phone', hud: 6},
  {id: 'c19', x: -3.0, z: 5.8, yaw: -2.6, height: 1.72, build: 0.96, palette: 'dark', archetype: 'extra-a', freezePose: 'look-up', hud: 5},
  {id: 'c20', x: 5.0, z: 5.2, yaw: 1.9, height: 1.69, build: 0.93, palette: 'cool', archetype: 'extra-b', freezePose: 'stand', hud: 4},
  {id: 'c21', x: -7.8, z: 3.2, yaw: 0.9, height: 1.75, build: 1.0, palette: 'warm', archetype: 'extra-c', freezePose: 'walk', hud: 3},
  {id: 'c22', x: 8.8, z: 5.2, yaw: -1.8, height: 1.67, build: 0.91, palette: 'light', archetype: 'extra-a', freezePose: 'look-up', hud: 2},
];

export const CROWD_COUNT = CROWD09.length;
