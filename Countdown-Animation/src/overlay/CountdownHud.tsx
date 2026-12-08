import {AbsoluteFill, useVideoConfig} from 'remotion';
import hudData from '../data/hud.json';
import {clamp} from '../lib/math';
import {sampleCamera} from '../lib/camera';
import {countdownSeconds, formatCountdown, tickPulse} from '../lib/countdown';
import {projectPoint} from '../lib/projection';
import {FIXED, PLACEHOLDER} from '../theme/tokens';

type Anchor = (typeof hudData.anchors)[number];

/**
 * 倒计时数字（SVG 层）。
 * 数字锚点用 projectPoint 与 Three.js 机位共用同一份 camera.json，
 * 所以“数字稳稳长在人头上”不是靠手调坐标，而是靠同一套投影。
 */
export const CountdownHud = ({frame}: {frame: number}) => {
  const {width, height} = useVideoConfig();
  const pose = sampleCamera(frame);
  const pulse = tickPulse(frame);

  const visible = hudData.anchors.filter(
    (anchor: Anchor) => frame >= anchor.from && frame <= anchor.to,
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="hud-glow" x="-40%" y="-60%" width="180%" height="240%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {visible.map((anchor: Anchor) => {
          const projected = projectPoint(
            [anchor.pos[0] ?? 0, anchor.pos[1] ?? 0, anchor.pos[2] ?? 0],
            pose,
            width,
            height,
          );
          if (!projected.visible) return null;

          const isLiveCountdown = anchor.value === 'countdown';
          const label = isLiveCountdown
            ? formatCountdown(countdownSeconds(frame))
            : anchor.value;
          const fontSize = clamp(
            FIXED.hudDigitHeightMeters * projected.scale,
            FIXED.hudDigitMinPx,
            FIXED.hudDigitMaxPx,
          );
          const enter = clamp((frame - anchor.from) / 9, 0, 1);
          const rise = (1 - enter) * fontSize * 0.35;
          const scale = isLiveCountdown ? 1 + pulse * 0.04 : 1;

          return (
            <g
              key={anchor.id}
              transform={`translate(${projected.x} ${projected.y - rise}) scale(${scale})`}
              opacity={enter}
            >
              <rect
                x={-fontSize * 1.62}
                y={-fontSize * 0.9}
                width={fontSize * 3.24}
                height={fontSize * 1.2}
                rx={fontSize * 0.16}
                fill="rgba(5, 11, 17, 0.52)"
              />
              <text
                x={0}
                y={0}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                fontSize={fontSize}
                fontWeight={600}
                letterSpacing="0.04em"
                fill={PLACEHOLDER.hudColor}
                filter="url(#hud-glow)"
              >
                {label}
              </text>
              {/* 与头部的连接短线：说明“数字属于这个人”，不是漂浮贴纸 */}
              <line
                x1={0}
                y1={fontSize * 0.3}
                x2={0}
                y2={fontSize * 0.92}
                stroke={PLACEHOLDER.hudShadow}
                strokeWidth={Math.max(1, fontSize * 0.03)}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
