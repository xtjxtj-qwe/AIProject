import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

type Line = {
  readonly from: number;
  readonly to: number;
  readonly text: string;
  readonly who: 'chen' | 'su' | 'clerk' | 'voice';
};

const LINES: readonly Line[] = [
  {from: 930, to: 989, text: '要袋子吗？', who: 'clerk'},
  {from: 1410, to: 1499, text: '那是什么？', who: 'chen'},
  {from: 2640, to: 2699, text: '别看上面！', who: 'chen'},
  {from: 2760, to: 2799, text: '什么？', who: 'su'},
  {from: 4200, to: 4270, text: '轮到你了。', who: 'voice'},
  {from: 5160, to: 5224, text: '我抓住你了。', who: 'chen'},
];

const colorFor = (who: Line['who']): string => {
  if (who === 'voice') return '#ffd28a';
  if (who === 'su') return '#f0d7c8';
  if (who === 'clerk') return '#d9d2c2';
  return '#e8ecec';
};

export const Subtitles09 = () => {
  const frame = useCurrentFrame();
  const line = LINES.find((item) => frame >= item.from && frame < item.to);
  if (!line) return null;
  const opacity = interpolate(
    frame,
    [line.from, line.from + 5, line.to - 5, line.to],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const rise = interpolate(frame, [line.from, line.from + 6], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '8.5%',
          display: 'flex',
          justifyContent: 'center',
          opacity,
          transform: `translateY(${rise}px)`,
        }}
      >
        <div
          style={{
            padding: '10px 22px 12px',
            borderRadius: 4,
            background: 'rgba(3, 7, 10, 0.58)',
            borderLeft: line.who === 'voice' ? '2px solid rgba(255,210,138,0.75)' : '2px solid rgba(232,236,236,0.28)',
            color: colorFor(line.who),
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif',
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: '0.08em',
            lineHeight: 1.2,
            textShadow: '0 2px 12px rgba(0,0,0,0.75)',
          }}
        >
          {line.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
