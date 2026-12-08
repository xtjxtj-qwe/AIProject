import cuesData from '../data/cues.json';

export type AudioCue = (typeof cuesData.cues)[number];

export const HARD_CUT_TRACKS = new Set(['BGM', 'AMBIENCE']);

/**
 * 本工程的音频文件是“15 秒绝对时间线”素材：内容已经放在 cue 对应的秒数上，
 * 所以 Remotion 侧统一从 0 帧开始播放，只限制播放长度，不再叠加 cue.from。
 *
 * 这样 DAW 里的 15 秒分轨与 Remotion 的 15 秒时间线是同一份时间基准；
 * BGM/AMBIENCE 仍然硬性封顶在 cutPolicy.zeroFrame（不含），不改变 BASE-02 规则。
 */
export const placementFor = (cue: AudioCue): {from: number; durationInFrames: number} => {
  const endExclusive = HARD_CUT_TRACKS.has(cue.track)
    ? Math.min(cue.to + 1, cuesData.cutPolicy.zeroFrame)
    : cue.to + 1;
  return {from: 0, durationInFrames: endExclusive};
};
