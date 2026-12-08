import {interpolate} from 'remotion';
import {M2} from './theme';

/**
 * 切点上的“铅笔划线”：不是叠化，也不延长镜头，只做 6 帧的图形标点。
 * 底层画面仍然在 90 / 180 帧硬切，线的方向与下一段的运动方向一致。
 */
const CutLine = ({
  frame,
  start,
  color,
  label,
  reverse,
}: {
  readonly frame: number;
  readonly start: number;
  readonly color: string;
  readonly label: string;
  readonly reverse?: boolean;
}) => {
  if (frame < start || frame > start + 9) return null;
  const progress = interpolate(frame, [start, start + 9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = reverse ? 2100 - progress * 2500 : -180 + progress * 2500;
  const opacity = Math.sin(progress * Math.PI);
  return (
    <g opacity={opacity} pointerEvents="none">
      <path d={`M ${x} -60 L ${x + 300} 1140`} stroke={color} strokeWidth={7} />
      <g transform={`translate(${x + (reverse ? 322 : -24)} ${reverse ? 850 : 170}) rotate(${reverse ? 90 : -90})`}>
        <rect x={-10} y={-16} width={154} height={30} fill={M2.paper} />
        <text x={0} y={5} fontFamily={M2.fontMono} fontSize={11} letterSpacing={3} fill={M2.ink}>
          {label}
        </text>
      </g>
    </g>
  );
};

export const Motion2DCuts = ({frame}: {readonly frame: number}) => (
  <g>
    <CutLine frame={frame} start={90} color={M2.coral} label="CUT / 02" />
    <CutLine frame={frame} start={180} color={M2.ink} label="CUT / 03" reverse />
  </g>
);
