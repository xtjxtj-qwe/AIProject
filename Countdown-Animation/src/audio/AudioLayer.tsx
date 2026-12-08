import {Audio} from '@remotion/media';
import {interpolate, staticFile} from 'remotion';
import cuesData from '../data/cues.json';
import manifestData from '../data/audio-manifest.json';

const FILES: Record<string, string> = manifestData.files;

/**
 * 声音轨道接口（VO / BGM / AMBIENCE / SFX 四条独立轨）。
 * 本轮 public/audio 为空 → 组件返回 null，不产生任何声音，也不引入付费 API。
 *
 * 330 切断规则（BASE-02）：
 * - BGM/AMBIENCE 的 cue.to 就是最后一个有声帧（329），播放长度在 330 前结束；
 * - 时间线上不添加任何淡出，volume 只表达段落内的增益变化，到最后一帧仍是 gainEndDb；
 * - 素材末端 ≤5ms 的防爆音由音频文件自身保证，本组件不得用更长的淡出代替；
 * - 330 起 BGM/AMBIENCE 不再渲染，只有独立 SFX 轨（SFX-02 末拍 / SFX-03）可闻。
 * 补齐音频时只需：把文件放进 public/audio/，在 audio-manifest.json 里按 cue id 登记。
 */
const HARD_CUT_TRACKS = new Set(['BGM', 'AMBIENCE']);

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
        // 段落内增益曲线，不是切点淡出：BGM/AMB 在最后一帧仍保持 gainEndDb。
        const volume = interpolate(frame, [cue.from, cue.to], [gainStart, gainEnd], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        // 硬切轨最多播放到 cutPolicy.zeroFrame（不含），即使数据误写成 330 也不会越界。
        const endExclusive = HARD_CUT_TRACKS.has(cue.track)
          ? Math.min(cue.to + 1, cuesData.cutPolicy.zeroFrame)
          : cue.to + 1;
        const durationInFrames = endExclusive - cue.from;
        if (durationInFrames <= 0) return null;
        return (
          <Audio
            key={cue.id}
            name={`${cue.track}-${cue.id}`}
            src={staticFile(src)}
            from={cue.from}
            durationInFrames={durationInFrames}
            volume={volume}
          />
        );
      })}
    </>
  );
};
