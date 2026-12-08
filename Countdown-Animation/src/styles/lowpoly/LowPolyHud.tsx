import {interpolate} from 'remotion';
import hudData from '../../data/hud.json';
import {countdownSeconds, formatCountdown, tickPulse} from '../../lib/countdown';
import {FIXED} from '../../theme/tokens';
import {projectLowPolyPoint, sampleLowPolyCamera, type Vec3} from './camera';
import {LOWPOLY} from './theme';

type Anchor = {
  readonly id: string;
  readonly label: string;
  readonly pos: Vec3;
  readonly value: string;
  readonly from: number;
  readonly to: number;
};

const HUD_ANCHORS = hudData.anchors as unknown as readonly Anchor[];
const TARGET_ANCHOR = HUD_ANCHORS.find((anchor) => anchor.id === 'HUD-TARGET');

type PlaqueProps = {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly accent: string;
  readonly opacity: number;
  readonly scale: number;
  readonly pulse: number;
};

/**
 * 头顶数字不是 HUD 界面，而是一块有厚度的多边石板：
 * 深色切面 + 暖色边线 + 指向头顶的三角锚点；不遮挡脸，不铺满画面。
 */
const Plaque = ({x, y, text, accent, opacity, scale, pulse}: PlaqueProps) => {
  const width = 206;
  const height = 70;
  const cut = 18;
  const plate = [
    [-width / 2, -height],
    [width / 2 - cut, -height],
    [width / 2, -height + cut],
    [width / 2, -8],
    [width / 2 - 12, 0],
    [-width / 2 + 12, 0],
    [-width / 2, -12],
  ]
    .map(([px, py]) => `${px},${py}`)
    .join(' ');
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {/* 指向头顶的锚线，先于石板绘制，保持“数字属于这个人”。 */}
      <path d={`M 0 10 L 0 -10 L -7 -18 L 0 -14 L 7 -18 Z`} fill={accent} opacity={0.9} />
      <g transform="translate(0 -18)">
        <polygon points={plate} transform="translate(5 6)" fill="rgba(15,22,23,0.32)" />
        <polygon points={plate} fill={LOWPOLY.hudPanel} stroke={LOWPOLY.hudPanelEdge} strokeWidth={4} />
        <polyline
          points={`${-width / 2 + 14},-9 ${-width / 2 + 14},-height + 10 ${width / 2 - cut - 6},-height + 10`}
          fill="none"
          stroke={accent}
          strokeWidth={3}
          opacity={0.85}
        />
        <text
          x={0}
          y={-height / 2 + 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="Arial Narrow, Roboto Condensed, Noto Sans SC, sans-serif"
          fontWeight={800}
          fontSize={54}
          letterSpacing={1.4}
          fill={LOWPOLY.hudText}
        >
          {text}
        </text>
        {pulse > 0.02 ? (
          <polygon
            points={`${width / 2 - 24},${-height + 16} ${width / 2 - 12},${-height + 26} ${width / 2 - 24},${-height + 36} ${width / 2 - 36},${-height + 26}`}
            fill={accent}
            opacity={0.35 + pulse * 0.5}
          />
        ) : null}
      </g>
    </g>
  );
};

const colorFor = (id: string): string => {
  if (id === 'HUD-TARGET') return LOWPOLY.hudTarget;
  if (id === 'HUD-PROTAGONIST') return LOWPOLY.hudProtagonist;
  return LOWPOLY.hudOther;
};

export const LowPolyHud = ({frame}: {frame: number}) => {
  const pose = sampleLowPolyCamera(frame);
  return (
    <svg
      width={FIXED.width}
      height={FIXED.height}
      viewBox={`0 0 ${FIXED.width} ${FIXED.height}`}
      style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
    >
      {HUD_ANCHORS.map((anchor) => {
        if (frame < anchor.from || frame > anchor.to) return null;
        const projection = projectLowPolyPoint(
          [anchor.pos[0], anchor.pos[1] + 0.1, anchor.pos[2]],
          pose,
          FIXED.width,
          FIXED.height,
        );
        if (!projection.visible) return null;
        // 数字牌不允许被画面边缘裁切；离开安全区就交给下一个锚点，而不是露半块。
        if (projection.x < 140 || projection.x > FIXED.width - 140) return null;
        const opacity = interpolate(frame, [anchor.from, anchor.from + 7], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const scale = Math.min(1.05, Math.max(0.58, projection.scale / 260));
        const text = anchor.value === 'countdown' ? formatCountdown(countdownSeconds(frame)) : anchor.value;
        return (
          <Plaque
            key={anchor.id}
            x={projection.x}
            y={projection.y - 8}
            text={text}
            accent={colorFor(anchor.id)}
            opacity={opacity}
            scale={scale}
            pulse={tickPulse(frame)}
          />
        );
      })}

      {/* S02 末段的目标预告：168–179 只露 00:05 起手式，180 起接管正式倒计时。 */}
      {frame >= 168 && frame <= 179 && TARGET_ANCHOR ? (
        (() => {
          const projection = projectLowPolyPoint(
            [TARGET_ANCHOR.pos[0], TARGET_ANCHOR.pos[1] + 0.1, TARGET_ANCHOR.pos[2]],
            pose,
            FIXED.width,
            FIXED.height,
          );
          if (!projection.visible) return null;
          const opacity = interpolate(frame, [168, 175], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <Plaque
              x={projection.x}
              y={projection.y - 8}
              text="00:05"
              accent={LOWPOLY.hudTarget}
              opacity={opacity}
              scale={Math.min(1.05, Math.max(0.58, projection.scale / 260))}
              pulse={0}
            />
          );
        })()
      ) : null}
    </svg>
  );
};
