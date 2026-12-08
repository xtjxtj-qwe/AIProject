import {AbsoluteFill, useVideoConfig} from 'remotion';
import hudData from '../../data/hud.json';
import {clamp} from '../../lib/math';
import {sampleCamera} from '../../lib/camera';
import {countdownSeconds, formatCountdown, tickPulse} from '../../lib/countdown';
import {projectPoint} from '../../lib/projection';
import {FIXED} from '../../theme/tokens';
import {CINEMA} from './theme';

type Anchor = (typeof hudData.anchors)[number];

const HUD_CORNERS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;

/**
 * 2.5D 版的头顶数字：
 * - 锚点仍来自 hud.json + 同一份 camera.json 的 projectPoint，不改“数字属于谁”；
 * - 保留分秒结构，弱化“00”，突出秒数；
 * - 用细角标、暗色底和一条引线把数字钉在头顶，而不是悬浮贴纸。
 */
export const CinematicHud = ({frame}: {frame: number}) => {
  const {width, height} = useVideoConfig();
  const pose = sampleCamera(frame);
  const pulse = tickPulse(frame);
  const visible = hudData.anchors.filter((anchor: Anchor) => frame >= anchor.from && frame <= anchor.to);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="cinema-hud-shadow" x="-50%" y="-70%" width="200%" height="260%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#02070a" floodOpacity="0.9" />
            <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#ffbd73" floodOpacity="0.32" />
          </filter>
          <filter id="cinema-hud-reflect" x="-50%" y="-70%" width="200%" height="260%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <linearGradient id="cinema-hud-plate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141b20" stopOpacity="0.88" />
            <stop offset="1" stopColor="#070b0e" stopOpacity="0.54" />
          </linearGradient>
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
          const label = isLiveCountdown ? formatCountdown(countdownSeconds(frame)) : anchor.value;
          const fontSize = Math.max(
            28,
            clamp(
              FIXED.hudDigitHeightMeters * projected.scale,
              FIXED.hudDigitMinPx,
              FIXED.hudDigitMaxPx,
            ),
          );
          const enter = clamp((frame - anchor.from) / 10, 0, 1);
          const exit = anchor.to < FIXED.durationInFrames - 1 ? clamp((anchor.to - frame) / 8, 0, 1) : 1;
          const opacity = Math.min(enter, exit);
          const rise = (1 - enter) * fontSize * 0.28;
          const scale = isLiveCountdown ? 1 + pulse * 0.035 : 1;
          const prefix = label.slice(0, 2);
          const seconds = label.slice(3);
          const plateWidth = fontSize * (isLiveCountdown ? 3.15 : 3.0);
          const plateHeight = fontSize * 1.18;
          const headProjected = projectPoint(
            [anchor.pos[0] ?? 0, (anchor.pos[1] ?? 0) - 0.2, anchor.pos[2] ?? 0],
            pose,
            width,
            height,
          );
          const headDx = headProjected.visible ? (headProjected.x - projected.x) / scale : 0;
          const headDy = headProjected.visible
            ? (headProjected.y - (projected.y - rise)) / scale
            : plateHeight * 1.38;

          return (
            <g
              key={anchor.id}
              transform={`translate(${projected.x} ${projected.y - rise}) scale(${scale})`}
              opacity={opacity}
            >
              {/* 引线从号码底边落到真实头顶投影，避免数字悬空。 */}
              <line
                x1={0}
                y1={plateHeight * 0.42}
                x2={headDx}
                y2={headDy}
                stroke="rgba(255, 220, 166, 0.58)"
                strokeWidth={Math.max(1, fontSize * 0.018)}
              />
              <circle
                cx={headDx}
                cy={headDy}
                r={Math.max(1.4, fontSize * 0.026)}
                fill={CINEMA.hudAccent}
                opacity={0.65}
              />

              <rect
                x={-plateWidth / 2}
                y={-plateHeight / 2}
                width={plateWidth}
                height={plateHeight}
                rx={fontSize * 0.07}
                fill="url(#cinema-hud-plate)"
                stroke="rgba(255, 220, 166, 0.30)"
                strokeWidth={Math.max(1, fontSize * 0.012)}
              />
              {/* 四角细线：电影 HUD 的框，不是玩具面板。 */}
              {HUD_CORNERS.map(([sx, sy]) => (
                <path
                  key={`corner-${sx}-${sy}`}
                  d={`M ${sx * (plateWidth / 2 - fontSize * 0.12)} ${sy * (plateHeight / 2 - fontSize * 0.1)} L ${sx * (plateWidth / 2 - fontSize * 0.04)} ${sy * (plateHeight / 2 - fontSize * 0.1)} L ${sx * (plateWidth / 2 - fontSize * 0.04)} ${sy * (plateHeight / 2 - fontSize * 0.02)}`}
                  fill="none"
                  stroke={CINEMA.hudAccent}
                  strokeWidth={Math.max(1.2, fontSize * 0.015)}
                  opacity={0.66}
                />
              ))}

              <text
                x={0}
                y={-fontSize * 0.02}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                fontWeight={700}
                letterSpacing="0.015em"
                fill={CINEMA.hudMain}
                filter="url(#cinema-hud-shadow)"
              >
                <tspan fontSize={fontSize * 0.58} fill="rgba(243, 240, 230, 0.68)">
                  {prefix}
                </tspan>
                <tspan fontSize={fontSize * 0.54} fill="rgba(255, 210, 138, 0.72)">
                  :
                </tspan>
                <tspan fontSize={fontSize * 1.06} fill={isLiveCountdown ? CINEMA.hudAccent : CINEMA.hudMain}>
                  {seconds}
                </tspan>
              </text>
              {/* 轻微反光副本，只在暗底上增加“玻璃/金属”质感。 */}
              <text
                x={0}
                y={fontSize * 0.36}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                fontSize={fontSize * 0.3}
                fontWeight={700}
                fill="#ffd29a"
                opacity={0.15}
                filter="url(#cinema-hud-reflect)"
              >
                {seconds}
              </text>

              {/* 顶端状态刻线，提示这是倒计时而不是普通时间。 */}
              <path
                d={`M ${-plateWidth * 0.27} ${-plateHeight * 0.56} L ${plateWidth * 0.27} ${-plateHeight * 0.56}`}
                stroke="rgba(243, 240, 230, 0.32)"
                strokeWidth={Math.max(1, fontSize * 0.014)}
                strokeDasharray={`${fontSize * 0.12} ${fontSize * 0.06}`}
              />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
