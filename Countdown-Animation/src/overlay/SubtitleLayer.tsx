import {AbsoluteFill, useVideoConfig} from 'remotion';
import subtitlesData from '../data/subtitles.json';
import {clamp} from '../lib/math';
import {PLACEHOLDER} from '../theme/tokens';

export type SubtitleLanguage = 'zh' | 'en';

/**
 * 字幕层：默认只显示一种语言（基准允许单语）。
 * 文本与时间戳来自 subtitles.json，和 VO cue 同帧，不允许在组件里另写一份中文。
 */
export const SubtitleLayer = ({
  frame,
  lang = 'zh',
}: {
  frame: number;
  lang?: SubtitleLanguage;
}) => {
  const {height} = useVideoConfig();
  const line = subtitlesData.lines.find((item) => frame >= item.from && frame <= item.to);
  if (!line) return null;

  const text = lang === 'en' ? line.en : line.zh;
  const fadeIn = clamp((frame - line.from) / 4, 0, 1);
  const fadeOut = clamp((line.to - frame) / 4, 0, 1);
  const opacity = Math.min(fadeIn, fadeOut);
  const fontSize = Math.round(height * 0.036);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '7%',
          display: 'flex',
          justifyContent: 'center',
          opacity,
        }}
      >
        <span
          style={{
            fontFamily:
              '"Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", system-ui, sans-serif',
            fontSize,
            fontWeight: 500,
            letterSpacing: '0.02em',
            color: PLACEHOLDER.subtitleColor,
            textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            padding: '0.2em 0.6em',
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
