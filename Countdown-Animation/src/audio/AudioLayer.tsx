import {Audio} from '@remotion/media';
import {interpolate, staticFile} from 'remotion';
import cuesData from '../data/cues.json';
import manifestData from '../data/audio-manifest.json';

const FILES: Record<string, string> = manifestData.files;

/**
 * 声音轨道接口（VO / BGM / AMBIENCE / SFX 四条独立轨）。
 * 本轮 public/audio 为空 → 组件返回 null，不产生任何声音，也不引入付费 API。
 * 补齐音频时只需：把文件放进 public/audio/，在 audio-manifest.json 里按 cue id 登记，
 * 时间点、淡入淡出与轨道划分不用改任何组件代码。
 */
export const AudioLayer = ({frame}: {frame: number}) => {
  const available = cuesData.cues.filter((cue) => Boolean(FILES[cue.id]));
  if (available.length === 0) return null;

  return (
    <>
      {available.map((cue) => {
        const src = FILES[cue.id];
        if (!src) return null;
        const gainStart = 10 ** (cue.gainStartDb / 20);
        const gainEnd = 10 ** (cue.gainEndDb / 20);
        const volume = interpolate(frame, [cue.from, cue.to], [gainStart, gainEnd], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <Audio
            key={cue.id}
            name={`${cue.track}-${cue.id}`}
            src={staticFile(src)}
            from={cue.from}
            durationInFrames={cue.to - cue.from + 1}
            volume={volume}
          />
        );
      })}
    </>
  );
};
