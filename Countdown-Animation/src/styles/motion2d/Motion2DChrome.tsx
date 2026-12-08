import {useCurrentFrame} from 'remotion';
import {motion2DShotAt} from './camera';
import {SHOT_LABEL, M2, M2_LAYOUT} from './theme';

/**
 * 固定在画框上的编辑标记，不是 HUD：
 * 只有片名、段落、时码与一根进度线，颜色在浅底/深底段落间切换。
 */
export const Motion2DChrome = () => {
  const frame = useCurrentFrame();
  const shot = motion2DShotAt(frame).shot;
  const dark = shot === 'S02';
  const color = dark ? M2.cream : M2.ink;
  const halo = dark ? M2.ink : M2.paper;
  const accent = dark ? M2.yellow : M2.coral;
  const progress = frame / 449;
  const pausedOpacity = frame >= 330 && frame < 390 ? 1 : 0;

  return (
    <g fontFamily={M2.fontMono} fill={color}>
      <path d={`M ${M2_LAYOUT.margin} 48 L 1850 48`} stroke={color} strokeWidth={1} opacity={0.35} />
      <text x={M2_LAYOUT.margin} y={36} fontSize={13} letterSpacing={3} opacity={0.82} stroke={halo} strokeWidth={3} paintOrder="stroke">
        COUNTDOWN / 05 — 2D MOTION STUDY
      </text>
      <text x={1850} y={36} textAnchor="end" fontSize={12} letterSpacing={2} opacity={0.72} stroke={halo} strokeWidth={3} paintOrder="stroke">
        {String(frame).padStart(3, '0')} / 449 · 30 FPS
      </text>

      <rect x={55} y={61} width={282} height={44} fill={dark ? M2.ink : M2.paper} />
      <text x={M2_LAYOUT.margin} y={88} fontFamily={M2.fontDisplay} fontSize={26} fontWeight={900} letterSpacing={-0.5} fill={dark ? M2.cream : M2.ink}>
        {SHOT_LABEL[shot]}
      </text>
      <text x={1850} y={88} textAnchor="end" fontSize={11} letterSpacing={2} opacity={0.62} stroke={halo} strokeWidth={3} paintOrder="stroke">
        1920 × 1080 / 15.000 SEC
      </text>

      <g transform="translate(1850 620) rotate(90)" opacity={0.62} fontSize={11} letterSpacing={3}>
        <text>2D / GEOMETRY · TYPE · MASK · RHYTHM</text>
      </g>

      <g opacity={pausedOpacity}>
        <rect x={1470} y={112} width={380} height={34} fill={M2.red} />
        <text x={1490} y={134} fontSize={12} letterSpacing={3} fill={M2.cream}>WORLD PAUSED / 00:00</text>
      </g>

      <path
        d={`M ${M2_LAYOUT.margin} 1032 L 1850 1032`}
        stroke={color}
        strokeWidth={1}
        opacity={0.28}
      />
      <path
        d={`M ${M2_LAYOUT.margin} 1032 L ${M2_LAYOUT.margin + (1850 - M2_LAYOUT.margin) * progress} 1032`}
        stroke={accent}
        strokeWidth={4}
      />
      <circle cx={M2_LAYOUT.margin + (1850 - M2_LAYOUT.margin) * progress} cy={1032} r={4} fill={accent} />

      <g fontSize={10} letterSpacing={2} opacity={0.46}>
        <text x={M2_LAYOUT.margin} y={1054}>00:00</text>
        <text x={960} y={1054} textAnchor="middle">A / B / C / D / E</text>
        <text x={1850} y={1054} textAnchor="end">00:15</text>
      </g>
    </g>
  );
};
