import React, { useId } from "react";
import { C, F, S } from "../theme";
import { clamp, noise } from "../lib/anim";
import { BR, DROP_PX, MAIN_CENTER, diagonalSegments, panelXs } from "../lib/bridge";

type BridgeProps = {
  /** 0–1：主跨下沉、旋转、断口出现 */
  collapse?: number;
  /** 0–1：相邻两跨随之下沉 */
  sag?: number;
  /** 0–1：从左向右绘制 */
  reveal?: number;
  /** 0–1：主跨蓝色高亮 */
  mainHighlight?: number;
  /** 0–1：尘雾 */
  dust?: number;
  /** 尘雾动画帧，默认 0 */
  dustFrame?: number;
  showRiver?: boolean;
  showRiverLabel?: boolean;
  showPiers?: boolean;
  showCars?: boolean;
  carFrame?: number;
  opacity?: number;
};

const TrussSpan: React.FC<{
  x: number;
  w: number;
  panels: number;
  color?: string;
  accent?: string;
  accentOpacity?: number;
  stroke?: number;
}> = ({ x, w, panels, color = C.sub, accent = C.blue, accentOpacity = 0, stroke = 1.4 }) => {
  const xs = panelXs(x, w, panels);
  const diagonals = diagonalSegments(x, w, panels, BR.deckY, BR.trussBottom);
  const content = (
    <>
      {/* 桥面板 */}
      <rect x={x} y={BR.deckY - 9} width={w} height={15} fill={C.panel2} stroke={C.text} strokeWidth={1.2} />
      {/* 上弦 / 下弦 */}
      <line x1={x} y1={BR.deckY} x2={x + w} y2={BR.deckY} stroke={color} strokeWidth={stroke * 1.6} />
      <line x1={x} y1={BR.trussBottom} x2={x + w} y2={BR.trussBottom} stroke={color} strokeWidth={stroke * 1.45} />
      {xs.map((px, i) => (
        <line
          key={`v${i}`}
          x1={px}
          y1={BR.deckY}
          x2={px}
          y2={BR.trussBottom}
          stroke={color}
          strokeWidth={stroke * 0.72}
          opacity={0.58}
        />
      ))}
      {diagonals.map((d, i) => (
        <line
          key={`d${i}`}
          x1={d.x1}
          y1={d.y1}
          x2={d.x2}
          y2={d.y2}
          stroke={color}
          strokeWidth={stroke * 0.92}
          opacity={0.78}
        />
      ))}
      {xs.map((px, i) => (
        <g key={`n${i}`}>
          <circle cx={px} cy={BR.deckY} r={2.2} fill={color} opacity={0.75} />
          <circle cx={px} cy={BR.trussBottom} r={2.2} fill={color} opacity={0.75} />
        </g>
      ))}
      {accentOpacity > 0 ? (
        <g opacity={accentOpacity}>
          <line x1={x} y1={BR.deckY} x2={x + w} y2={BR.deckY} stroke={accent} strokeWidth={stroke * 2.1} />
          <line x1={x} y1={BR.trussBottom} x2={x + w} y2={BR.trussBottom} stroke={accent} strokeWidth={stroke * 1.9} />
          {xs.map((px, i) => (
            <line key={`av${i}`} x1={px} y1={BR.deckY} x2={px} y2={BR.trussBottom} stroke={accent} strokeWidth={stroke * 0.9} opacity={0.7} />
          ))}
          {diagonals.map((d, i) => (
            <line
              key={`ad${i}`}
              x1={d.x1}
              y1={d.y1}
              x2={d.x2}
              y2={d.y2}
              stroke={accent}
              strokeWidth={stroke * 1.2}
              opacity={0.8}
            />
          ))}
        </g>
      ) : null}
    </>
  );
  return <g>{content}</g>;
};

const ApproachSpan: React.FC<{ x: number; w: number; opacity?: number }> = ({ x, w, opacity = 1 }) => {
  const count = Math.max(2, Math.round(w / 80));
  return (
    <g opacity={opacity}>
      <rect x={x} y={BR.deckY - 8} width={w} height={14} fill={C.panel2} stroke={C.sub} strokeWidth={1.1} />
      <line x1={x} y1={BR.deckY + 6} x2={x + w} y2={BR.deckY + 6} stroke={C.dim} strokeWidth={1} opacity={0.65} />
      {Array.from({ length: count + 1 }, (_, i) => (
        <line
          key={i}
          x1={x + (i * w) / count}
          y1={BR.deckY - 8}
          x2={x + (i * w) / count}
          y2={BR.deckY + 6}
          stroke={C.dim}
          strokeWidth={1}
          opacity={0.45}
        />
      ))}
    </g>
  );
};

/** 单侧范围括号：水平线 + 两端竖向勾，dir=1 向下，dir=-1 向上 */
export const Bracket: React.FC<{
  x0: number;
  x1: number;
  y: number;
  progress: number;
  color?: string;
  dir?: 1 | -1;
  opacity?: number;
  thickness?: number;
}> = ({ x0, x1, y, progress, color = C.amber, dir = -1, opacity = 1, thickness = 2 }) => {
  const end = x0 + (x1 - x0) * progress;
  const tick = 14;
  return (
    <g opacity={opacity}>
      <line x1={x0} y1={y} x2={end} y2={y} stroke={color} strokeWidth={thickness} />
      <line x1={x0} y1={y} x2={x0} y2={y + tick * dir} stroke={color} strokeWidth={thickness} />
      {progress > 0.985 ? (
        <line x1={x1} y1={y} x2={x1} y2={y + tick * dir} stroke={color} strokeWidth={thickness} />
      ) : null}
    </g>
  );
};

/** 竖向尺寸线：两端横线 + 箭头 + 可选标签位置 */
export const VDims: React.FC<{
  x: number;
  y0: number;
  y1: number;
  progress: number;
  color?: string;
  opacity?: number;
}> = ({ x, y0, y1, progress, color = C.amber, opacity = 1 }) => {
  const end = y0 + (y1 - y0) * progress;
  const arrow = 7;
  return (
    <g opacity={opacity}>
      <line x1={x} y1={y0} x2={x} y2={end} stroke={color} strokeWidth={1.6} />
      <line x1={x - 8} y1={y0} x2={x + 8} y2={y0} stroke={color} strokeWidth={1.6} />
      <line x1={x - 8} y1={y1} x2={x + 8} y2={y1} stroke={color} strokeWidth={1.6} opacity={progress > 0.985 ? 1 : 0} />
      {progress > 0.02 ? (
        <path d={`M ${x - arrow} ${end - arrow * 1.4} L ${x} ${end} L ${x + arrow} ${end - arrow * 1.4}`} fill="none" stroke={color} strokeWidth={1.6} />
      ) : null}
    </g>
  );
};

/**
 * WP-A 全桥立面。
 * P02 用于建立尺度；P03 用于区分 305 m 坍塌范围与 139 m 落水主跨。
 * 所有长度只按比例表达，桥墩数量与桁架节间为拓扑性重绘。
 */
export const BridgeElevation: React.FC<BridgeProps> = ({
  collapse = 0,
  sag = 0,
  reveal = 1,
  mainHighlight = 0,
  dust = 0,
  dustFrame = 0,
  showRiver = true,
  showRiverLabel = false,
  showPiers = true,
  showCars = false,
  carFrame = 0,
  opacity = 1,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[:]/g, "");
  const clipId = `bridgeReveal${uid}`;
  const hatchId = `pierHatch${uid}`;
  const dustId = `dustFade${uid}`;

  const drop = DROP_PX * collapse;
  const rotation = 1.5 * collapse;
  const sideSag = 14 * sag;
  const carOpacity = clamp(1 - collapse * 2.2) * (showCars ? 1 : 0);

  const piers = [BR.x, 280, 420, BR.trussX0, BR.trussX1, 1560, 1700, 1780];

  const dustParticles = Array.from({ length: 22 }, (_, i) => {
    const baseX = BR.mainX0 + noise(i, 3) * BR.mainW;
    const drift = (noise(i, 7) - 0.5) * 46;
    const rise = 18 + noise(i, 11) * 70;
    const phase = (dustFrame * (0.5 + noise(i, 13) * 0.8) + noise(i, 17) * 60) % 90;
    const y = BR.riverTop + 8 - phase * 0.55 * dust;
    const r = 3 + noise(i, 19) * 8;
    return { x: baseX + drift * dust, y, r, o: (0.06 + noise(i, 23) * 0.18) * dust * clamp(1 - phase / 90) };
  });

  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={clipId}>
          <rect x={BR.x - 30} y={260} width={(BR.totalW + 60) * reveal} height={760} />
        </clipPath>
        <pattern id={hatchId} width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="7" stroke={C.sub} strokeWidth="1.1" opacity="0.5" />
        </pattern>
        <linearGradient id={dustId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={C.amber} stopOpacity="0.0" />
          <stop offset="30%" stopColor={C.amber} stopOpacity="0.6" />
          <stop offset="100%" stopColor={C.amber} stopOpacity="0.0" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {showRiver ? (
          <g>
            <rect x={BR.x - 60} y={BR.riverTop} width={BR.totalW + 120} height={BR.riverBottom - BR.riverTop} fill={C.bgDeep} opacity={0.55} />
            {[820, 848, 876, 904, 932, 960].map((y, i) => (
              <line
                key={y}
                x1={BR.x - 30}
                y1={y}
                x2={BR.x + BR.totalW + 30}
                y2={y}
                stroke={C.sub}
                strokeWidth={1}
                opacity={0.10 + i * 0.018}
              />
            ))}
            <line x1={BR.x - 30} y1={BR.riverTop} x2={BR.x + BR.totalW + 30} y2={BR.riverTop} stroke={C.ruleHi} strokeWidth={1} opacity={0.5} />
            {showRiverLabel ? (
              <text x={BR.x + BR.totalW - 10} y={930} textAnchor="end" fontFamily={F.sans} fontSize={S.label} fill={C.sub} opacity={0.8}>
                密西西比河
              </text>
            ) : null}
          </g>
        ) : null}

        {showPiers
          ? piers.map((px) => (
              <rect
                key={px}
                x={px - 10}
                y={BR.deckY + 10}
                width={20}
                height={BR.riverTop - BR.deckY + 18}
                fill={`url(#${hatchId})`}
                stroke={C.sub}
                strokeWidth={1.1}
                opacity={0.8}
              />
            ))
          : null}

        <ApproachSpan x={BR.x} w={BR.leftApproachW} />
        <ApproachSpan x={BR.trussX1} w={BR.rightApproachW} />

        {/* 左侧边跨：随主跨坍塌轻微下沉，但不标“主跨” */}
        <g transform={`translate(0 ${sideSag})`}>
          <TrussSpan x={BR.trussX0} w={BR.sideW} panels={BR.sidePanels} />
        </g>

        {/* 主跨：下沉 + 旋转 + 断口 */}
        <g transform={`translate(0 ${drop}) rotate(${rotation} ${MAIN_CENTER} ${BR.deckY})`}>
          <TrussSpan
            x={BR.mainX0}
            w={BR.mainW}
            panels={BR.mainPanels}
            accent={C.blue}
            accentOpacity={mainHighlight * 0.9}
            stroke={1.6}
          />
          {collapse > 0.04 ? (
            <g opacity={clamp(collapse * 2.2)}>
              {[BR.mainX0, BR.mainX1].map((bx) => (
                <polyline
                  key={bx}
                  points={`${bx - 4},${BR.deckY - 16} ${bx + 4},${BR.deckY - 2} ${bx - 4},${BR.deckY + 12} ${bx + 4},${BR.deckY + 26} ${bx - 2},${BR.deckY + 40}`}
                  fill="none"
                  stroke={C.red}
                  strokeWidth={4.2}
                  strokeLinejoin="miter"
                />
              ))}
            </g>
          ) : null}
        </g>

        {/* 右侧边跨 */}
        <g transform={`translate(0 ${sideSag})`}>
          <TrussSpan x={BR.mainX1} w={BR.sideW} panels={BR.sidePanels} />
        </g>

        {showCars ? (
          <g opacity={carOpacity}>
            {[0, 1, 2].map((i) => {
              const x = BR.x + 20 + ((carFrame * (2.6 + i * 0.7) + i * 420) % (BR.totalW - 40));
              return <rect key={i} x={x} y={BR.deckY - 22} width={11} height={4} rx={1.5} fill={i === 0 ? C.amber : C.text} opacity={0.85} />;
            })}
          </g>
        ) : null}

        {dust > 0.01 ? (
          <g>
            <ellipse cx={(BR.mainX0 + BR.mainX1) / 2} cy={BR.riverTop + 6} rx={BR.mainW * 0.46} ry={26} fill={`url(#${dustId})`} opacity={0.35 * dust} />
            {dustParticles.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={C.amber} opacity={d.o} />
            ))}
          </g>
        ) : null}
      </g>
    </g>
  );
};
