import {interpolate} from 'remotion';
import {M2} from './theme';
import {
  M2_PROTAGONIST,
  M2_S02_CAST,
  M2_S02_NUMBERS,
  M2_TARGET,
  protagonistCountdownText,
  targetCountdownText,
} from './layout';
import {
  projectMotion2DPoint,
  type Motion2DCameraPose,
  type Motion2DPoint,
} from './camera';

type Props = {
  readonly frame: number;
  readonly pose: Motion2DCameraPose;
};

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const headTop = (figure: {readonly x: number; readonly groundY: number; readonly height: number}): [number, number] => [
  figure.x,
  figure.groundY - figure.height * 1.08,
];

const headCenter = (figure: {readonly x: number; readonly groundY: number; readonly height: number}): [number, number] => [
  figure.x,
  figure.groundY - figure.height * 0.89,
];

const visible = (point: Motion2DPoint): boolean => point.x > -240 && point.x < 2160 && point.y > -160 && point.y < 1240;

const Leader = ({from, to}: {readonly from: Motion2DPoint; readonly to: Motion2DPoint}) => (
  <g stroke={M2.ink} strokeWidth={2} opacity={0.52}>
    <path d={`M ${from.x} ${from.y} L ${to.x} ${to.y}`} />
    <circle cx={to.x} cy={to.y} r={7} fill={M2.paper} stroke={M2.ink} />
  </g>
);

const TargetTag = ({frame, pose}: Props) => {
  const text = targetCountdownText(frame);
  if (!text || frame >= 390) return null;
  // 168–179 的目标位于 S02 街面（x=1360）；180 起切到 S03 的舞台目标（x=620）。
  const targetFigure =
    frame < 180 ? M2_S02_CAST.find((figure) => figure.role === 'target') ?? M2_TARGET : M2_TARGET;
  const top = projectMotion2DPoint(headTop(targetFigure), pose);
  if (!visible(top)) return null;

  const preview = frame < 180;
  if (preview) {
    const scaleIn = interpolate(frame, [168, 174], [0.7, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const width = 246;
    const height = 76;
    const left = clamp(top.x - width / 2, 36, M2.width - width - 36);
    const tagTop = clamp(top.y - 108, 40, M2.height - height - 40);
    const center = projectMotion2DPoint(headCenter(targetFigure), pose);
    return (
      <g opacity={scaleIn}>
        <Leader from={{x: left + width / 2, y: tagTop + height}} to={center} />
        <g transform={`translate(${left} ${tagTop})`}>
          <rect width={width} height={height} fill={M2.ink} />
          <rect width={8} height={height} fill={M2.coral} />
          <text x={22} y={23} fontFamily={M2.fontMono} fontSize={10} letterSpacing={2} fill={M2.coral}>SUBJECT 018 / PREVIEW</text>
          <text x={22} y={61} fontFamily={M2.fontDisplay} fontSize={40} fontWeight={900} letterSpacing={-2} fill={M2.cream}>{text}</text>
        </g>
      </g>
    );
  }

  const expired = frame >= 330;
  // 330–360 让标签随摄影机拉远而平滑收小，避免在冻结帧突然换一套字号。
  const compact = interpolate(frame, [330, 360], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const width = 430 + (342 - 430) * compact;
  const height = 126 + (102 - 126) * compact;
  const labelSize = 12 + (10 - 12) * compact;
  const numberSize = 88 + (64 - 88) * compact;
  const numberY = 98 + (80 - 98) * compact;
  const left = clamp(top.x - width / 2, 24, M2.width - width - 24);
  const tagTop = clamp(top.y - (148 + 16 * compact), 28, 270);
  const center = projectMotion2DPoint(headCenter(targetFigure), pose);
  const reveal = interpolate(frame, [180, 186], [0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const periodic = frame >= 180 ? frame % 30 : 0;
  const tick = Math.max(0, 1 - periodic / 9);
  const numberOffsetY = -tick * 6;
  const tint = expired ? M2.red : M2.ink;

  return (
    <g opacity={reveal * (expired ? 0.92 : 1)}>
      <defs>
        <clipPath id="m2-target-countdown-clip">
          <rect x={left} y={tagTop + height * (1 - reveal)} width={width} height={height * reveal} />
        </clipPath>
      </defs>
      <Leader from={{x: left + width / 2, y: tagTop + height}} to={center} />
      <g clipPath="url(#m2-target-countdown-clip)">
        <g transform={`translate(${left} ${tagTop})`}>
          <rect width={width} height={height} fill={tint} />
          <rect x={0} y={0} width={10} height={height} fill={expired ? M2.ink : M2.coral} />
          <rect x={width - 10} y={0} width={10} height={height} fill={M2.yellow} />
          <text x={28} y={26} fontFamily={M2.fontMono} fontSize={labelSize} letterSpacing={3} fill={expired ? M2.yellow : M2.coral}>
            {expired ? 'SUBJECT 018 / EXPIRED' : 'SUBJECT 018 / COUNT'}
          </text>
          <text
            x={28}
            y={numberY + numberOffsetY}
            fontFamily={M2.fontDisplay}
            fontSize={numberSize}
            fontWeight={900}
            letterSpacing={-7}
            fill={expired ? M2.cream : M2.paper}
          >
            {text}
          </text>
          <text x={width - 22} y={height - 16} textAnchor="end" fontFamily={M2.fontMono} fontSize={10} letterSpacing={2} fill={M2.paper} opacity={0.6}>
            {expired ? 'WORLD CLOCK / 00' : `UNRESOLVED / ${text.slice(-2)}`}
          </text>
          {expired ? <path d={`M 24 ${height - 22} L ${width - 24} ${height - 22}`} stroke={M2.yellow} strokeWidth={3} /> : null}
        </g>
      </g>
    </g>
  );
};

const ProtagonistTag = ({frame, pose}: Props) => {
  const text = protagonistCountdownText(frame);
  if (!text) return null;
  const top = projectMotion2DPoint(headTop(M2_PROTAGONIST), pose);
  if (!visible(top)) return null;

  const reveal = frame >= 420 ? 1 : 0;
  const width = 466;
  const height = 166;
  const left = clamp(top.x - width / 2, 30, M2.width - width - 30);
  const tagTop = clamp(top.y - 236, 20, 120);
  const center = projectMotion2DPoint(headCenter(M2_PROTAGONIST), pose);
  return (
    <g opacity={reveal}>
      <defs>
        <clipPath id="m2-protagonist-countdown-clip">
          <rect x={left} y={tagTop + height * (1 - reveal)} width={width} height={height * reveal} />
        </clipPath>
      </defs>
      <Leader from={{x: left + width / 2, y: tagTop + height}} to={center} />
      <g clipPath="url(#m2-protagonist-countdown-clip)">
        <g transform={`translate(${left} ${tagTop})`}>
          <rect width={width} height={height} fill={M2.ink} />
          <rect x={0} y={0} width={12} height={height} fill={M2.yellow} />
          <text x={30} y={30} fontFamily={M2.fontMono} fontSize={12} letterSpacing={3} fill={M2.yellow}>SUBJECT 001 / UNREGISTERED</text>
          <text x={30} y={126} fontFamily={M2.fontDisplay} fontSize={118} fontWeight={900} letterSpacing={-8} fill={M2.cream}>
            {text}
          </text>
          <text x={width - 28} y={height - 20} textAnchor="end" fontFamily={M2.fontMono} fontSize={11} letterSpacing={2} fill={M2.paper} opacity={0.65}>
            YOUR TURN / 09
          </text>
        </g>
      </g>
    </g>
  );
};

const StreetNumberTags = ({frame, pose}: Props) => (
  <g>
    {M2_S02_NUMBERS.map((tag) => {
      // 目标女性的预览由 TargetTag 单独渲染，避免 168 帧出现双标签。
      if (tag.id === 'target') return null;
      const figure = M2_S02_CAST.find((candidate) => candidate.id === tag.id);
      if (!figure || frame < tag.from || frame > tag.to) return null;
      const top = projectMotion2DPoint(headTop(figure), pose);
      if (!visible(top)) return null;
      const progress = interpolate(frame, [tag.from, tag.from + 6], [0.65, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const isTarget = tag.id === 'target';
      const width = isTarget ? 250 : 202;
      const height = isTarget ? 78 : 66;
      const left = clamp(top.x - width / 2, 30, M2.width - width - 30);
      const tagTop = clamp(top.y - (isTarget ? 112 : 98), 38, M2.height - height - 38);
      const center = projectMotion2DPoint(headCenter(figure), pose);
      return (
        <g key={`tag-${tag.id}`} opacity={progress}>
          <Leader from={{x: left + width / 2, y: tagTop + height}} to={center} />
          <g transform={`translate(${left} ${tagTop - (1 - progress) * 14})`}>
            <rect width={width} height={height} fill={isTarget ? M2.coral : M2.ink} />
            <text
              x={16}
              y={19}
              fontFamily={M2.fontMono}
              fontSize={9}
              letterSpacing={2}
              fill={isTarget ? M2.cream : M2.coral}
            >
              {tag.label}
            </text>
            <text
              x={16}
              y={isTarget ? 62 : 53}
              fontFamily={M2.fontDisplay}
              fontSize={isTarget ? 40 : 32}
              fontWeight={900}
              letterSpacing={-2}
              fill={M2.cream}
            >
              {tag.value}
            </text>
          </g>
        </g>
      );
    })}
  </g>
);

export const Motion2DCountdowns = ({frame, pose}: Props) => (
  <g>
    {frame < 180 ? <StreetNumberTags frame={frame} pose={pose} /> : null}
    <TargetTag frame={frame} pose={pose} />
    <ProtagonistTag frame={frame} pose={pose} />
  </g>
);
