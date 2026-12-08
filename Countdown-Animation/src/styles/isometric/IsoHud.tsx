import {AbsoluteFill, useVideoConfig} from 'remotion';
import hudData from '../../data/hud.json';
import {clamp} from '../../lib/math';
import {countdownSeconds, formatCountdown, tickPulse} from '../../lib/countdown';
import {sampleIsoCamera, projectIso} from './isoCamera';
import {ISO} from './theme';

type Anchor = (typeof hudData.anchors)[number];

/**
 * 等距版头顶数字。
 *
 * 与 2.5D 的区别不是“换个字体”，而是**锚定方式跟着投影走**：
 * 数字用与正交相机完全一致的手工投影（projectIso）钉在头顶，
 * 因此平移/推近时数字会跟着人物在画面里移动，缩放比也严格等于正交 zoom，
 * 不会像贴纸那样固定挂在屏幕上。数字层在 3D 之上，永远不会被建筑挡住。
 */
export const IsoHud = ({frame}: {frame: number}) => {
  const {width, height} = useVideoConfig();
  const pose = sampleIsoCamera(frame);
  const pulse = tickPulse(frame);
  const anchors = hudData.anchors.filter((anchor: Anchor) => frame >= anchor.from && frame <= anchor.to);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <filter id="iso-hud-shadow" x="-40%" y="-60%" width="180%" height="240%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#04080b" floodOpacity="0.85" />
          </filter>
        </defs>

        {anchors.map((anchor: Anchor) => {
          const head = projectIso(
            [anchor.pos[0] ?? 0, anchor.pos[1] ?? 0, anchor.pos[2] ?? 0],
            pose,
            width,
            height,
          );
          if (!head.visible) return null;

          const feet = projectIso(
            [anchor.pos[0] ?? 0, 0.05, anchor.pos[2] ?? 0],
            pose,
            width,
            height,
          );

          const isLive = anchor.value === 'countdown';
          const label = isLive ? formatCountdown(countdownSeconds(frame)) : anchor.value;
          const font = clamp(pose.zoom * 0.2, 28, 110);
          const plateW = font * 3.15;
          const plateH = font * 1.14;
          const enter = clamp((frame - anchor.from) / 10, 0, 1);
          const exit = anchor.to < 449 ? clamp((anchor.to - frame) / 8, 0, 1) : 1;
          const opacity = Math.min(enter, exit);
          const rise = (1 - enter) * font * 0.5;
          const scale = isLive ? 1 + pulse * 0.04 : 1;

          const prefix = label.slice(0, 2);
          const seconds = label.slice(3);
          const secondsLeft = isLive ? countdownSeconds(frame) : null;
          const progress = secondsLeft === null ? 0 : secondsLeft / 5;

          const plateX = head.x;
          const plateY = head.y - font * 1.55 - rise;
          const diamondW = font * 0.62;

          return (
            <g key={anchor.id} opacity={opacity}>
              {/* 地面菱形：等距语境下的“这个人站在这里”，比一根竖线更像沙盘标记。 */}
              {feet.visible ? (
                <g transform={`translate(${feet.x} ${feet.y})`}>
                  <path
                    d={`M 0 ${-diamondW * 0.29} L ${diamondW / 2} 0 L 0 ${diamondW * 0.29} L ${-diamondW / 2} 0 Z`}
                    fill="none"
                    stroke={ISO.hudAccent}
                    strokeWidth={Math.max(1, font * 0.026)}
                    opacity={0.42}
                  />
                  <path
                    d={`M 0 ${-diamondW * 0.29} L ${diamondW / 2} 0 L 0 ${diamondW * 0.29} L ${-diamondW / 2} 0 Z`}
                    fill={ISO.hudAccent}
                    opacity={0.08}
                  />
                </g>
              ) : null}

              {/* 引线：从牌底落到头顶，长度随投影变化，数字因此“属于某个人”。 */}
              <line
                x1={plateX}
                y1={plateY + plateH / 2}
                x2={head.x}
                y2={head.y - font * 0.18}
                stroke={ISO.hudAccent}
                strokeWidth={Math.max(1, font * 0.022)}
                opacity={0.5}
              />
              <circle cx={head.x} cy={head.y - font * 0.18} r={Math.max(1.6, font * 0.035)} fill={ISO.hudAccent} opacity={0.7} />

              <g transform={`translate(${plateX} ${plateY}) scale(${scale})`}>
                {/* 等距厚板：主体 + 右下偏移的“厚度”，一眼看出是立起来的牌子。 */}
                <rect
                  x={-plateW / 2 + font * 0.07}
                  y={-plateH / 2 + font * 0.07}
                  width={plateW}
                  height={plateH}
                  rx={font * 0.06}
                  fill="#0a1014"
                  opacity={0.55}
                />
                <rect
                  x={-plateW / 2}
                  y={-plateH / 2}
                  width={plateW}
                  height={plateH}
                  rx={font * 0.06}
                  fill={ISO.hudPlate}
                  stroke={ISO.hudStroke}
                  strokeWidth={Math.max(1, font * 0.014)}
                />
                {/* 顶部刻线：读数区与状态区分离 */}
                <path
                  d={`M ${-plateW * 0.3} ${-plateH * 0.5 + font * 0.12} L ${plateW * 0.3} ${-plateH * 0.5 + font * 0.12}`}
                  stroke="rgba(255, 207, 140, 0.34)"
                  strokeWidth={Math.max(1, font * 0.012)}
                />

                <text
                  x={0}
                  y={font * 0.06}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
                  fontWeight={700}
                  fill={ISO.hudInk}
                  filter="url(#iso-hud-shadow)"
                >
                  <tspan fontSize={font * 0.56} fill="rgba(247, 242, 230, 0.62)">
                    {prefix}
                  </tspan>
                  <tspan fontSize={font * 0.5} fill="rgba(255, 207, 140, 0.66)">
                    :
                  </tspan>
                  <tspan fontSize={font * 1.0} fill={isLive ? ISO.hudAccent : ISO.hudInk}>
                    {seconds}
                  </tspan>
                </text>

                {/* 剩余秒数进度条：只对实时倒计时出现，帮助读出“还剩几秒”。 */}
                {isLive ? (
                  <>
                    <rect
                      x={-plateW * 0.4}
                      y={plateH * 0.5 - font * 0.2}
                      width={plateW * 0.8}
                      height={font * 0.055}
                      fill="rgba(255, 207, 140, 0.16)"
                    />
                    <rect
                      x={-plateW * 0.4}
                      y={plateH * 0.5 - font * 0.2}
                      width={plateW * 0.8 * progress}
                      height={font * 0.055}
                      fill={ISO.hudAccent}
                      opacity={0.85}
                    />
                  </>
                ) : null}
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
