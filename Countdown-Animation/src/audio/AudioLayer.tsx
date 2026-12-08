import {Audio} from '@remotion/media';
import {interpolate, staticFile} from 'remotion';
import cuesData from '../data/cues.json';
import manifestData from '../data/audio-manifest.json';
import {DURATION_IN_FRAMES} from '../lib/timeline';
import {placementFor} from './placement';

const FILES: Record<string, string> = manifestData.files;
export type AudioMixMode = 'master' | 'stems';

/**
 * 声音轨道接口（VO / BGM / AMBIENCE / SFX 四条独立轨）。
 *
 * 330 切断规则（BASE-02，不得改动）：
 * - BGM/AMBIENCE 的 cue.to 就是最后一个有声帧（329），播放长度在 330 前结束；
 * - 时间线上不添加任何淡出，volume 只表达段落内的增益变化，到最后一帧仍是 gainEndDb；
 * - 素材末端 ≤5ms 的防爆音由音频文件自身保证，本组件不得用更长的淡出代替；
 * - 330 起 BGM/AMBIENCE 不再渲染，只有独立 SFX 轨（SFX-02 末拍 / SFX-03）可闻。
 *
 * ASSET-01 起音频文件是 15 秒绝对时间线素材（内容已在正确秒数），
 * 因此统一 from=0，只按 placementFor 限制播放长度；不改变 cue 的帧区间。
 *
 * 交付渲染默认使用 `master`：`countdown-15s-master.wav` 已包含四轨求和、VO 避让、
 * 330 硬切与母带软限幅，能保证 MP4 与 reports/audio 的测量一致。
 * `stems` 模式保留给 Studio 分轨试听/调试，不用于最终 MP4。
 */
export const AudioLayer = ({frame, mix = 'master'}: {frame: number; mix?: AudioMixMode}) => {
  if (mix === 'master') {
    return (
      <Audio
        name="MASTER-countdown-15s"
        src={staticFile(manifestData.master)}
        from={0}
        durationInFrames={DURATION_IN_FRAMES}
        volume={1}
      />
    );
  }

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
        const placement = placementFor(cue);
        if (placement.durationInFrames <= 0) return null;
        return (
          <Audio
            key={cue.id}
            name={`${cue.track}-${cue.id}`}
            src={staticFile(src)}
            from={placement.from}
            durationInFrames={placement.durationInFrames}
            volume={volume}
          />
        );
      })}
    </>
  );
};
