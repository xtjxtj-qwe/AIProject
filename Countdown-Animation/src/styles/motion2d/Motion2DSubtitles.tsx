import {interpolate, useCurrentFrame} from 'remotion';
import subtitles from '../../data/subtitles.json';
import {M2} from './theme';

type SubtitleLine = {
  readonly id: string;
  readonly cueId: string;
  readonly speaker: string;
  readonly from: number;
  readonly to: number;
  readonly zh: string;
  readonly en: string;
};

const LINES = subtitles.lines as readonly SubtitleLine[];

/**
 * 只读统一字幕表；中文为主，时间戳与 VO cue 同帧。
 * 2D 版把字幕做成左下角的编辑标注，不改文本、不改时间。
 */
export const Motion2DSubtitles = ({lang = 'zh'}: {readonly lang?: 'zh' | 'en'}) => {
  const frame = useCurrentFrame();
  const line = LINES.find((candidate) => frame >= candidate.from && frame <= candidate.to);
  if (!line) return null;

  const fadeIn = interpolate(frame, [line.from - 2, line.from + 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [line.to - 5, line.to], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = fadeIn * fadeOut;
  const text = lang === 'zh' ? line.zh : line.en;

  return (
    <div
      style={{
        position: 'absolute',
        left: 94,
        bottom: 48,
        display: 'flex',
        alignItems: 'stretch',
        gap: 18,
        opacity,
        transform: `translateY(${(1 - fadeIn) * 16}px)`,
        pointerEvents: 'none',
      }}
    >
      <div style={{width: 7, background: M2.coral}} />
      <div
        style={{
          background: M2.ink,
          color: M2.cream,
          padding: '14px 24px 16px 20px',
          minWidth: 280,
          boxShadow: '9px 9px 0 rgba(17, 25, 33, 0.12)',
        }}
      >
        <div
          style={{
            fontFamily: M2.fontMono,
            fontSize: 11,
            letterSpacing: '0.22em',
            color: M2.coral,
            marginBottom: 5,
          }}
        >
          {line.id} / {line.cueId} / {line.speaker}
        </div>
        <div
          style={{
            fontFamily: M2.fontSans,
            fontSize: lang === 'zh' ? 36 : 31,
            lineHeight: 1.18,
            fontWeight: 700,
            letterSpacing: lang === 'zh' ? '0.08em' : '0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
