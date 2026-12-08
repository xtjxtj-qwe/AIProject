import {ZERO_FRAME} from './timeline';

/**
 * 时间暂停规则的技术实现：
 * - worldFrame：环境（人物/车辆/雨滴/鸟）使用的“世界时钟”，到 330 后不再前进 → 全环境冻结。
 * - 摄影机与主角不读 worldFrame，读真实 frame → 摄影机可动、主角可动。
 * 这是“归零后时间暂停、只有主角能动”在代码里唯一允许的实现路径。
 */

export const FREEZE_FRAME: number = ZERO_FRAME;

export const worldFrame = (frame: number): number => Math.min(Math.max(frame, 0), FREEZE_FRAME);

export const isFrozen = (frame: number): boolean => frame >= FREEZE_FRAME;

/** 冻结瞬间的“冲击”进度（0→1，12 帧），只用于极短的视觉余震，不改变冻结事实。 */
export const freezeImpact = (frame: number): number => {
  if (frame < FREEZE_FRAME) return 0;
  return Math.min(1, (frame - FREEZE_FRAME) / 12);
};
