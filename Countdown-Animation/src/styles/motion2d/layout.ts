import {CROWD, PROTAGONIST} from '../../data/crowd';
import hudData from '../../data/hud.json';
import {countdownSeconds, formatCountdown} from '../../lib/countdown';
import {FREEZE_FRAME, worldFrame} from '../../lib/freeze';
import type {CharacterId} from '../../characters/types';

export type Motion2DRole = 'protagonist' | 'target' | 'extra';

export type Motion2DFigureSpec = {
  readonly id: string;
  readonly assetId: CharacterId;
  readonly role: Motion2DRole;
  readonly x: number;
  readonly groundY: number;
  readonly height: number;
  readonly facing: 1 | -1;
  readonly palette?: 'warm' | 'cool' | 'dark' | 'light';
  readonly numberFrom?: number;
  readonly numberValue?: string;
  readonly opacity?: number;
  readonly gait?: {readonly cadence: number; readonly stepPhase: number};
};

export type Motion2DNumberTag = {
  readonly id: string;
  readonly value: string;
  readonly from: number;
  readonly to: number;
  readonly label: string;
};

const crowdById = new Map(CROWD.map((spec) => [spec.id, spec]));
const hudById = new Map(hudData.anchors.map((anchor) => [anchor.id, anchor]));

const crowdFigure = (
  id: string,
  x: number,
  groundY: number,
  height: number,
  facing: 1 | -1 = 1,
): Motion2DFigureSpec => {
  const spec = crowdById.get(id);
  if (!spec) throw new Error(`Unknown crowd id: ${id}`);
  return {
    id,
    assetId: spec.archetype,
    role: 'extra',
    x,
    groundY,
    height,
    facing,
    palette: spec.palette,
    opacity: 0.82,
    gait: {cadence: spec.cadence, stepPhase: spec.stepPhase},
  };
};

const crowdNumber = (id: string): Motion2DNumberTag => {
  const spec = crowdById.get(id);
  const anchorId = id === 'c01' ? 'HUD-S02-A' : id === 'c02' ? 'HUD-S02-B' : id === 'c03' ? 'HUD-S02-C' : null;
  const anchor = anchorId ? hudById.get(anchorId) : undefined;
  if (!spec || !anchor) throw new Error(`Missing S02 number data for ${id}`);
  return {
    id,
    value: anchor.value,
    from: anchor.from,
    to: anchor.to,
    label: `SCAN ${anchorId?.slice(-1) ?? ''}`,
  };
};

/** S01：高位城市中的普通一天；主角只是人群中较深的一块颜色。 */
export const M2_S01_CAST: readonly Motion2DFigureSpec[] = [
  crowdFigure('c07', 110, 790, 132, 1),
  crowdFigure('c01', 300, 808, 148, 1),
  crowdFigure('c04', 470, 775, 156, 1),
  crowdFigure('c09', 590, 820, 140, -1),
  crowdFigure('c05', 790, 800, 146, -1),
  crowdFigure('c03', 1040, 810, 150, 1),
  crowdFigure('c06', 1370, 790, 160, 1),
  crowdFigure('c02', 1540, 820, 152, -1),
  crowdFigure('c08', 1760, 775, 138, 1),
  {
    id: 'target',
    assetId: 'target',
    role: 'target',
    x: 900,
    groundY: 806,
    height: 152,
    facing: -1,
    palette: 'warm',
    gait: {cadence: 0.55, stepPhase: 0.3},
  },
  {
    id: 'protagonist',
    assetId: 'protagonist',
    role: 'protagonist',
    x: 1220,
    groundY: 812,
    height: 158,
    facing: -1,
  },
];

/** S02：街面高度横移；目标女性始终在主角左侧。 */
export const M2_S02_CAST: readonly Motion2DFigureSpec[] = [
  crowdFigure('c05', 150, 825, 285, 1),
  {
    ...crowdFigure('c01', 360, 820, 340, 1),
    numberFrom: 102,
    numberValue: '00:47',
  },
  {
    ...crowdFigure('c02', 700, 832, 370, -1),
    numberFrom: 120,
    numberValue: '01:12',
  },
  {
    ...crowdFigure('c03', 1010, 815, 345, 1),
    numberFrom: 140,
    numberValue: '00:23',
  },
  {
    id: 'target',
    assetId: 'target',
    role: 'target',
    x: 1360,
    groundY: 830,
    height: 408,
    facing: -1,
    palette: 'warm',
    numberFrom: 168,
    gait: {cadence: 0.55, stepPhase: 0.3},
  },
  {
    id: 'protagonist',
    assetId: 'protagonist',
    role: 'protagonist',
    x: 1580,
    groundY: 842,
    height: 424,
    facing: -1,
  },
  crowdFigure('c08', 1820, 825, 285, 1),
];

export const M2_S02_NUMBERS: readonly Motion2DNumberTag[] = [
  crowdNumber('c01'),
  crowdNumber('c02'),
  crowdNumber('c03'),
  {
    id: 'target',
    value: '00:05',
    from: 168,
    to: 179,
    label: 'SUBJECT 018',
  },
];

/** S03–S05：同一张平面舞台。目标女性在左，主角在右，不镜像。 */
export const M2_TABLEAU_CAST: readonly Motion2DFigureSpec[] = [
  crowdFigure('c07', 90, 820, 300, 1),
  crowdFigure('c01', 300, 835, 315, 1),
  crowdFigure('c09', 460, 810, 280, -1),
  crowdFigure('c05', 910, 835, 310, 1),
  crowdFigure('c04', 1110, 815, 295, -1),
  crowdFigure('c06', 1580, 830, 300, 1),
  crowdFigure('c08', 1770, 815, 280, -1),
  {
    id: 'target',
    assetId: 'target',
    role: 'target',
    x: 620,
    groundY: 820,
    height: 560,
    facing: -1,
    palette: 'warm',
    gait: {cadence: 0.55, stepPhase: 0.3},
  },
  {
    id: 'protagonist',
    assetId: 'protagonist',
    role: 'protagonist',
    x: 1380,
    groundY: 820,
    height: 560,
    facing: 1,
  },
];

export const M2_TARGET = M2_TABLEAU_CAST.find((figure) => figure.role === 'target')!;
export const M2_PROTAGONIST = M2_TABLEAU_CAST.find((figure) => figure.role === 'protagonist')!;

/** 目标数字：S02 末尾只露 00:05，S03 起由统一 countdown 函数驱动。 */
export const targetCountdownText = (frame: number): string | null => {
  if (frame < 168) return null;
  if (frame < 180) return '00:05';
  return formatCountdown(countdownSeconds(frame));
};

/** 主角自己的数字只在 420 帧之后出现；值来自 hud.json，不在组件里另写一份。 */
export const protagonistCountdownText = (frame: number): string | null => {
  const anchor = hudById.get('HUD-PROTAGONIST');
  if (!anchor || frame < anchor.from) return null;
  return anchor.value;
};

/**
 * 2D 版冻结采样：330 帧取“归零前最后一帧”的 329 姿态，
 * 保证 330 与 329 的非主角姿态逐值一致，且 330 后恒定。
 * 相机与主角仍读真实 frame。
 */
export const motionWorldFrame = (frame: number): number =>
  frame >= FREEZE_FRAME ? FREEZE_FRAME - 1 : worldFrame(frame);

export const protagonistStage = {
  x: PROTAGONIST.x,
  z: PROTAGONIST.z,
  height: PROTAGONIST.height,
} as const;

export const M2_S02_NUMBER_FOR = (id: string) => M2_S02_NUMBERS.find((tag) => tag.id === id);
