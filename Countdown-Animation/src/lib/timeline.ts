import timelineData from '../data/timeline.json';

/** 时间轴唯一来源：任何镜头边界、总帧数都必须从这里取，代码与文档不得手写第二份。 */
export const FPS: number = timelineData.fps;
export const WIDTH: number = timelineData.width;
export const HEIGHT: number = timelineData.height;
export const DURATION_IN_FRAMES: number = timelineData.durationInFrames;
export const LAST_FRAME: number = timelineData.lastFrame;
export const ZERO_FRAME: number = timelineData.zeroFrame;

export type Shot = (typeof timelineData.shots)[number];

export const SHOTS: Shot[] = timelineData.shots;

export type Beat = (typeof timelineData.beats)[number];

export const BEATS: Beat[] = timelineData.beats;

export const frameToSeconds = (frame: number): number => frame / FPS;

export const shotAt = (frame: number): Shot | undefined =>
  SHOTS.find((shot) => frame >= shot.from && frame <= shot.to);

export const shotIdAt = (frame: number): string => shotAt(frame)?.id ?? 'OUT';

/** 秒级时间码，用于调试叠层与报告。 */
export const timecode = (frame: number): string => {
  const totalMs = Math.round((frame / FPS) * 1000);
  const seconds = Math.floor(totalMs / 1000);
  const ms = totalMs % 1000;
  return `00:${String(seconds).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
};
