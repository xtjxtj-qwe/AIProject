import {AbsoluteFill, useCurrentFrame} from 'remotion';
import subtitleData from '../../data/subtitles.json';
import {HUD} from './theme';
import {clamp01} from './theme';

type Lang = 'zh' | 'en' | 'both';

export const HudSubtitles = ({lang = 'zh'}: {lang?: Lang}) => {
  const frame = useCurrentFrame();
  const line = subtitleData.lines.find((item) => frame >= item.from && frame <= item.to);
  if (!line) return null;
  const fade = Math.min(clamp01((frame - line.from + 1) / 6), clamp01((line.to - frame + 1) / 6));
  const text = lang === 'both' ? `${line.zh}  /  ${line.en}` : lang === 'en' ? line.en : line.zh;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '14.5%',
          transform: 'translateX(-50%)',
          minWidth: 280,
          maxWidth: 880,
          padding: '10px 26px 12px',
          background: 'linear-gradient(90deg, rgba(2,15,23,0.2), rgba(2,15,23,0.92) 16%, rgba(2,15,23,0.92) 84%, rgba(2,15,23,0.2))',
          borderTop: `1px solid ${HUD.line}`,
          borderBottom: `1px solid ${HUD.line}`,
          opacity: fade,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            color: HUD.cyan,
            fontFamily: HUD.fontMono,
            fontSize: 10,
            letterSpacing: 2,
            marginBottom: 4,
            opacity: 0.8,
          }}
        >
          COMMS // {line.speaker.toUpperCase()}
        </div>
        <div
          style={{
            color: HUD.white,
            fontFamily: HUD.fontCn,
            fontSize: lang === 'both' ? 26 : 32,
            fontWeight: 500,
            letterSpacing: 2.4,
            lineHeight: 1.35,
            textShadow: `0 0 18px ${HUD.cyan}55`,
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
