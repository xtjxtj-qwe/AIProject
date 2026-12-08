import {interpolate} from 'remotion';
import hudData from '../../data/hud.json';
import {countdownSeconds, formatCountdown, tickPulse} from '../../lib/countdown';
import {FIXED} from '../../theme/tokens';
import {projectCartoonPoint, sampleCartoonCamera, type Vec3} from './camera';
import {CARTOON} from './theme';

type Anchor = {
  readonly id: string;
  readonly label: string;
  readonly pos: Vec3;
  readonly value: string;
  readonly from: number;
  readonly to: number;
};

const Plaque = ({
  x,
  y,
  text,
  color,
  opacity,
  scale,
  pulse,
  label,
}: {
  x: number;
  y: number;
  text: string;
  color: string;
  opacity: number;
  scale: number;
  pulse: number;
  label: string;
}) => {
  const width = 208 + text.length * 9;
  const height = 74;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect x={-width / 2 + 6} y={-height + 7} width={width} height={height} rx={20} fill="rgba(38,31,28,0.18)" />
      <rect x={-width / 2} y={-height} width={width} height={height} rx={20} fill={CARTOON.hudCream} stroke={CARTOON.hudInk} strokeWidth={5} />
      <rect x={-width / 2 + 10} y={-height + 10} width={width - 20} height={height - 20} rx={12} fill={color} opacity={0.12} />
      <circle cx={-width / 2 + 22} cy={-height + 18} r={6} fill={CARTOON.hudOrange} />
      <text x={0} y={-height / 2 + 13} textAnchor="middle" fontFamily="Arial Black, Noto Sans SC, sans-serif" fontWeight={900} fontSize={46} fill={CARTOON.hudInk} stroke={CARTOON.hudCream} strokeWidth={2} paintOrder="stroke">
        {text}
      </text>
      <text x={0} y={-6} textAnchor="middle" fontFamily="Noto Sans SC, sans-serif" fontWeight={700} fontSize={13} letterSpacing={2} fill={color}>
        {label}
      </text>
      {pulse > 0.02 ? <circle cx={width / 2 - 22} cy={-height + 18} r={4 + pulse * 5} fill={color} opacity={0.5 - pulse * 0.3} /> : null}
    </g>
  );
};

const colorFor = (id: string) => {
  if (id === 'HUD-TARGET') return CARTOON.hudOrange;
  if (id === 'HUD-PROTAGONIST') return CARTOON.hudPurple;
  if (id === 'HUD-S02-B') return CARTOON.hudBlue;
  return CARTOON.hudOrange;
};

export const CartoonHud = ({frame}: {frame: number}) => {
  const pose = sampleCartoonCamera(frame);
  const anchors = hudData.anchors as unknown as readonly Anchor[];
  return (
    <svg width={FIXED.width} height={FIXED.height} viewBox={`0 0 ${FIXED.width} ${FIXED.height}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {anchors.map((anchor) => {
        if (frame < anchor.from || frame > anchor.to) return null;
        const projection = projectCartoonPoint(anchor.pos, pose, FIXED.width, FIXED.height);
        if (!projection.visible) return null;
        const opacity = interpolate(frame, [anchor.from, anchor.from + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const enterScale = interpolate(frame, [anchor.from, anchor.from + 10], [0.72, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const baseScale = Math.min(1.0, Math.max(0.5, projection.scale * 0.0098));
        const text = anchor.value === 'countdown' ? formatCountdown(countdownSeconds(frame)) : anchor.value;
        const pulse = tickPulse(frame);
        return (
          <Plaque
            key={anchor.id}
            x={projection.x}
            y={projection.y - 24}
            text={text}
            color={colorFor(anchor.id)}
            opacity={opacity}
            scale={baseScale * enterScale}
            pulse={pulse}
            label={anchor.id === 'HUD-PROTAGONIST' ? 'YOUR TURN' : 'LIFETIME'}
          />
        );
      })}
    </svg>
  );
};
