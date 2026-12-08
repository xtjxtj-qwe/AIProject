import {worldFrame} from '../lib/freeze';
import {breathValue, partValue} from '../lib/performance';
import {FPS} from '../lib/timeline';
import type {CharacterAsset, CharacterMotion, GaitSpec} from './types';

/**
 * 可复用表演采样接口。
 *
 * - 主角：只读 performance.ts 的登记动作；330–333 全部为零，334 起才有眨眼。
 * - 目标女性/群演：只读 worldFrame；330 之后 worldFrame 恒定，因此姿态完全冻结。
 * - 所有值都是关节驱动量，渲染层（3D / 2D 切片 / 风格化）只消费，不重新解释时间。
 */
export const sampleCharacterMotion = (
  asset: CharacterAsset,
  frame: number,
  gait?: GaitSpec,
): CharacterMotion => {
  if (asset.performanceProfile === 'protagonist') {
    return {
      rootY: 0,
      chestPitch: partValue(frame, 'chest') * -0.07 + breathValue(frame) * 0.006,
      headYaw: partValue(frame, 'headYaw') * 0.44,
      headPitch: partValue(frame, 'headPitch') * -0.32,
      eyeShift: partValue(frame, 'eyes'),
      blink: partValue(frame, 'blink'),
      armL: 0,
      armR: 0,
      legL: 0,
      legR: 0,
    };
  }

  const t = worldFrame(frame);
  const seconds = t / FPS;
  const cadence = gait?.cadence ?? 1.8;
  const stepPhase = gait?.stepPhase ?? 0;
  const phase = seconds * cadence * Math.PI * 2 + stepPhase * Math.PI * 2;
  const swing = Math.sin(phase);

  let blink = 0;
  if (asset.blinkCycle && asset.blinkCycle > 0) {
    const cyclePhase = ((seconds + asset.blinkOffset) % asset.blinkCycle) / asset.blinkCycle;
    if (cyclePhase < 0.06) {
      blink = Math.sin((cyclePhase / 0.06) * Math.PI);
    }
  }

  return {
    rootY: Math.abs(swing) * 0.015,
    chestPitch: Math.sin(seconds * ((Math.PI * 2) / 4.2) + stepPhase * Math.PI) * 0.004,
    headYaw: 0,
    headPitch: 0,
    eyeShift: 0,
    blink,
    armL: -swing * 0.45,
    armR: swing * 0.45,
    legL: -swing * 0.5,
    legR: swing * 0.5,
  };
};

/** 给角色检查表 / 调试层用的“是否在冻结段”的语义值。 */
export const motionIsFrozen = (asset: CharacterAsset, frame: number): boolean =>
  asset.performanceProfile === 'protagonist' ? frame >= 330 && frame <= 333 : worldFrame(frame) === 330;
