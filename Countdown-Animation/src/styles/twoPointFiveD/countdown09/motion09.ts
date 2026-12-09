import type {CharacterMotion} from '../../../characters/types';
import type {CrowdAgent09} from './crowd09';
import {actorAt09} from './blocking09';

const rad = (degrees: number): number => (degrees * Math.PI) / 180;
const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value));
const mix = (a: number, b: number, t: number): number => a + (b - a) * clamp(t, 0, 1);

const blinkAt = (frame: number, cycle = 4.1, offset = 0): number => {
  const seconds = frame / 30;
  const phase = ((seconds + offset) % cycle) / cycle;
  if (phase > 0.055) return 0;
  return Math.sin((phase / 0.055) * Math.PI);
};

/** 陈默：步态 + 上半身表演；冻结后仍读真实 frame，所以只有他能继续动。 */
export const protagonistMotion09 = (frame: number): CharacterMotion => {
  const pose = actorAt09('protagonist', frame);
  const gait = clamp(pose.gait, 0, 1.4);
  const phase = (frame / 30) * (gait > 1 ? 2.7 : 1.85) * Math.PI * 2;
  const swing = Math.sin(phase);

  let rootY = Math.abs(swing) * 0.018 * gait;
  let chestPitch = -0.05 * gait + Math.sin(frame * 0.045) * 0.004;
  let headYaw = 0;
  let headPitch = 0;
  let eyeShift = 0;
  let armL = swing * 0.42 * gait;
  let armR = -swing * 0.42 * gait;
  let legL = -swing * 0.55 * gait;
  let legR = swing * 0.55 * gait;

  // 喊话：双手做喇叭状，身体前压。
  if (frame >= 2620 && frame < 2780) {
    const t = clamp((frame - 2620) / 40, 0, 1) * clamp((2780 - frame) / 40, 0, 1);
    chestPitch = mix(chestPitch, -0.16, t);
    armL = mix(armL, -1.28, t);
    armR = mix(armR, -1.28, t);
    headPitch = mix(headPitch, -0.1, t);
  }

  // 指头顶：右臂抬起，视线向上。
  if (frame >= 2860 && frame < 3010) {
    const t = clamp((frame - 2860) / 30, 0, 1) * clamp((3010 - frame) / 40, 0, 1);
    armR = mix(armR, -1.38, t);
    armL = mix(armL, 0.08, t);
    headPitch = mix(headPitch, -0.2, t);
    headYaw = mix(headYaw, 0.08, t);
  }

  // 冻结后跪地。
  if (frame >= 3240 && frame < 3430) {
    const t = clamp((frame - 3240) / 30, 0, 1);
    rootY = mix(rootY, -0.36, t);
    legL = mix(legL, 0.95, t);
    legR = mix(legR, 0.25, t);
    chestPitch = mix(chestPitch, 0.16, t);
    headPitch = mix(headPitch, 0.24, t);
    armL = mix(armL, 0.18, t);
    armR = mix(armR, 0.12, t);
  }

  // 站起。
  if (frame >= 3430 && frame < 3660) {
    const t = clamp((frame - 3430) / 60, 0, 1);
    rootY = mix(rootY, 0, t);
    legL = mix(legL, 0, t);
    legR = mix(legR, 0, t);
    chestPitch = mix(chestPitch, 0, t);
    headPitch = mix(headPitch, 0, t);
  }

  // 听到「轮到你了」：转身、找声源。
  if (frame >= 4200 && frame < 4380) {
    const t = clamp((frame - 4200) / 40, 0, 1);
    headYaw = Math.sin((frame - 4200) / 22) * 0.5 * t;
    headPitch = mix(headPitch, -0.12, t);
    eyeShift = 0.8 * t;
  }

  // 抬头确认自己的 00:09。
  if (frame >= 4380 && frame < 4560) {
    const t = clamp((frame - 4380) / 45, 0, 1);
    headPitch = mix(headPitch, -0.48, t);
    headYaw = mix(headYaw, 0, t);
    chestPitch = mix(chestPitch, 0.05, t);
  }

  // 跑向苏晚、抓腕、拖拽。
  if (frame >= 4560 && frame < 5100) {
    const t = clamp((frame - 4560) / 60, 0, 1) * clamp((5100 - frame) / 60, 0, 1);
    chestPitch = mix(chestPitch, -0.26, t);
    armL = mix(armL, -0.72, t);
    armR = mix(armR, -0.92, t);
    headPitch = mix(headPitch, 0.1, t);
  }

  // 放平她之后跪着，手停在脸旁。
  if (frame >= 5100) {
    const t = clamp((frame - 5100) / 30, 0, 1);
    rootY = mix(rootY, -0.68, t);
    legL = mix(legL, 1.0, t);
    legR = mix(legR, 0.28, t);
    chestPitch = mix(chestPitch, 0.18, t);
    headPitch = mix(headPitch, -0.18, t);
    armL = mix(armL, 0.18, t);
    armR = mix(armR, -0.22, t);
  }

  // 结尾：抬头看全城。
  if (frame >= 5370) {
    const t = clamp((frame - 5370) / 20, 0, 1);
    headPitch = mix(headPitch, -0.5, t);
    headYaw = Math.sin((frame - 5370) / 8) * 0.6 * t;
    chestPitch = mix(chestPitch, 0.02, t);
  }

  return {
    rootY,
    chestPitch,
    headYaw,
    headPitch,
    eyeShift,
    blink: blinkAt(frame, 4.6, 0.4),
    armL,
    armR,
    legL,
    legR,
  };
};

/** 苏晚冻结姿态：3240 帧之后不再读当前 frame，保证全身关节锁死。 */
export const targetFrozenMotion09 = (): CharacterMotion => ({
  rootY: 0,
  chestPitch: 0.05,
  headYaw: 0.1,
  headPitch: -0.24,
  eyeShift: 0,
  blink: 0,
  armL: -0.24,
  armR: -0.36,
  legL: 0.08,
  legR: -0.08,
});

export const targetMotion09 = (frame: number): CharacterMotion => {
  if (frame >= 3240) return targetFrozenMotion09();
  const lookUp = clamp((frame - 2860) / 60, 0, 1);
  const fear = clamp((frame - 3000) / 120, 0, 1);
  return {
    rootY: 0,
    chestPitch: 0.02,
    headYaw: mix(-0.25, 0.18, lookUp),
    headPitch: mix(0.3, -0.16, lookUp) - fear * 0.12,
    eyeShift: mix(0, 0.6, lookUp),
    blink: blinkAt(frame, 3.8, 1.1),
    armL: 0.08,
    armR: mix(-0.42, -0.2, lookUp),
    legL: 0,
    legR: 0,
  };
};

/** 群演：3240 后统一锁死；5370 只改 HUD，不改姿态。 */
export const crowdMotion09 = (agent: CrowdAgent09, frame: number): CharacterMotion => {
  const frozen = frame >= 3240;
  const t = frozen ? 3240 : frame;
  const phase = (t / 30) * 1.5 * Math.PI * 2 + agent.x * 0.7;
  const swing = Math.sin(phase);
  const pose = agent.freezePose;

  let headPitch = 0;
  let headYaw = 0;
  let armL = 0;
  let armR = 0;
  let legL = 0;
  let legR = 0;
  let rootY = 0;

  if (pose === 'look-up') {
    headPitch = -0.46;
    armL = 0.04;
    armR = 0.04;
  } else if (pose === 'phone') {
    headPitch = 0.3;
    armL = 0.12;
    armR = -0.68;
  } else if (pose === 'walk') {
    armL = swing * 0.28;
    armR = -swing * 0.28;
    legL = -swing * 0.32;
    legR = swing * 0.32;
    rootY = Math.abs(swing) * 0.01;
  } else if (pose === 'sit') {
    rootY = -0.34;
    legL = 1.0;
    legR = 0.9;
  }

  return {
    rootY,
    chestPitch: pose === 'phone' ? 0.06 : 0.01,
    headYaw,
    headPitch,
    eyeShift: pose === 'phone' ? -0.4 : 0,
    blink: frozen ? 0 : blinkAt(t, 4.3, agent.x * 0.13),
    armL,
    armR,
    legL,
    legR,
  };
};

/** 店员：只有上半身小动作，冻结段同样锁死。 */
export const clerkMotion09 = (frame: number): CharacterMotion => {
  const t = frame >= 3240 ? 3240 : frame;
  return {
    rootY: 0,
    chestPitch: 0.02,
    headYaw: Math.sin(t / 55) * 0.1,
    headPitch: -0.06,
    eyeShift: 0.15,
    blink: frame >= 3240 ? 0 : blinkAt(t, 4.0, 2.2),
    armL: -0.18,
    armR: -0.42,
    legL: 0,
    legR: 0,
  };
};

export {rad};
