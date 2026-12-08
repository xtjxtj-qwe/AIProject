import {FPS} from './timeline';

/** 目标女性头顶的倒计时：180 帧（00:05）→ 330 帧（00:00），每秒一次跳变。 */
export const COUNTDOWN_START_FRAME = 180;
export const COUNTDOWN_START_SECONDS = 5;

export const countdownSeconds = (frame: number): number | null => {
  if (frame < COUNTDOWN_START_FRAME) return null;
  const elapsedWholeSeconds = Math.floor((frame - COUNTDOWN_START_FRAME) / FPS);
  return Math.max(0, COUNTDOWN_START_SECONDS - elapsedWholeSeconds);
};

export const formatCountdown = (seconds: number | null): string =>
  seconds === null ? '--:--' : `00:0${seconds}`;

/** 主拍：数字每变一次就一声；末秒加一个副拍，用于“加速”的心理效果。 */
export const MAIN_TICK_FRAMES: readonly number[] = [180, 210, 240, 270, 300, 330];
export const SUB_TICK_FRAMES: readonly number[] = [315];

export const ALL_TICK_FRAMES: readonly number[] = [...MAIN_TICK_FRAMES, ...SUB_TICK_FRAMES].sort(
  (a, b) => a - b,
);

/** 某一帧是否恰好落在滴答上（供 SFX 层与视觉脉冲共用，保证音画同源）。 */
export const isTickFrame = (frame: number): boolean => ALL_TICK_FRAMES.includes(frame);

/** 距离上/下一次滴答有多近（0–1），用于数字的轻微脉冲。 */
export const tickPulse = (frame: number, decayFrames = 6): number => {
  let last = -Infinity;
  for (const tick of ALL_TICK_FRAMES) {
    if (tick <= frame) last = tick;
  }
  if (last === -Infinity) return 0;
  const delta = frame - last;
  if (delta >= decayFrames) return 0;
  return 1 - delta / decayFrames;
};
