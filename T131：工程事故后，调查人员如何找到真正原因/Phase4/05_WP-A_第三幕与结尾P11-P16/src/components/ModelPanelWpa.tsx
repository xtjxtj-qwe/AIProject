import React from "react";
import { C, F } from "../theme";

/**
 * P13 / P14 / P15 共用的受压缩斜杆—节点板示意。
 *
 * 坐标系固定为 560×480；P13 与 P14 必须使用同一个 HERO 变换，
 * 唯一允许变化的参数是 `bowed`。`bowed` 只改变初始几何：
 * 节点、斜杆控制点与杆端位置；镜头、轴、箭杆起始高度全部不变。
 */
export const HERO = { x: 414, y: 58, k: 1.95 } as const;

export const GREEN = "#4E8C6A";

const G = {
  chordX: 40,
  chordY: 128,
  chordW: 480,
  chordH: 32,
  hangerX: 280,
  diagTopY: 160,
  diagKneeY: 200,
  diagCtrlY: 244,
  nodeY: 270,
  nodeDx: 38,
  ctrlDx: 4.56,
  memberDx: 17.1,
  memberEndY: 320,
  arrowY: 272,
  arrowLen: 62,
  axisY: 368,
} as const;

type Props = {
  mode?: "hero" | "column";
  /** true = 含初始弯曲；false = 平板。除此之外不得改变任何几何常量。 */
  bowed?: boolean;
  arrowProgress?: number;
  opacity?: number;
  title?: string;
  subtitle?: string;
  prediction?: string;
  verdict?: string;
  accent?: string;
};

export const ModelPanelWpa: React.FC<Props> = ({
  mode = "column",
  bowed = false,
  arrowProgress = 1,
  opacity = 1,
  title,
  subtitle,
  prediction,
  verdict,
  accent = C.text,
}) => {
  const nx = G.hangerX + (bowed ? G.nodeDx : -G.nodeDx);
  const cx = G.hangerX + (bowed ? G.ctrlDx : -G.ctrlDx);
  const mx = nx + (bowed ? G.memberDx : -G.memberDx);
  const dir = bowed ? 1 : -1;
  const p = Math.max(0, Math.min(1, arrowProgress));
  const tipX = nx + dir * G.arrowLen * p;
  const head = 8;
  const headW = 5;

  const panel =
    mode === "hero"
      ? { x: 0, y: 70, w: 560, h: 374 }
      : { x: 0, y: 0, w: 560, h: 500 };
  const predY = mode === "hero" ? 420 : 452;

  return (
    <g opacity={opacity}>
      <rect
        x={panel.x}
        y={panel.y}
        width={panel.w}
        height={panel.h}
        rx={2}
        fill={C.panel}
        stroke={C.rule}
        strokeWidth={0.9}
      />

      {mode === "column" && title ? (
        <text x={22} y={38} fontFamily={F.sans} fontSize={24} fontWeight={550} fill={C.text}>
          {title}
        </text>
      ) : null}
      {mode === "column" && subtitle ? (
        <text x={22} y={64} fontFamily={F.sans} fontSize={16} fill={C.sub}>
          {subtitle}
        </text>
      ) : null}

      {/* 上弦 */}
      <rect
        x={G.chordX}
        y={G.chordY}
        width={G.chordW}
        height={G.chordH}
        fill="#232C36"
        stroke={C.text}
        strokeWidth={1.2}
      />
      <text x={46} y={G.chordY - 10} fontFamily={F.sans} fontSize={18} fill={C.sub}>
        上弦
      </text>
      <line
        x1={G.hangerX}
        y1={G.chordY + 4}
        x2={G.hangerX}
        y2={G.diagTopY - 2}
        stroke={C.dim}
        strokeWidth={0.9}
        strokeDasharray="4 4"
      />

      {/* 受压斜杆：bowed 只改控制点与节点位置 */}
      <path
        d={`M ${G.hangerX} ${G.diagTopY} L ${G.hangerX} ${G.diagKneeY} Q ${cx} ${G.diagCtrlY} ${nx} ${G.nodeY}`}
        fill="none"
        stroke={C.text}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={nx} cy={G.nodeY} r={5.5} fill={C.bg} stroke={C.text} strokeWidth={1.8} />
      <line
        x1={nx}
        y1={G.nodeY}
        x2={mx}
        y2={G.memberEndY}
        stroke={C.text}
        strokeWidth={11}
        strokeLinecap="butt"
        opacity={0.9}
      />
      <text
        x={nx}
        y={G.memberEndY + 30}
        textAnchor="middle"
        fontFamily={F.sans}
        fontSize={18}
        fill={C.sub}
      >
        L9/U10W 受压斜杆上端
      </text>

      {/* 位移向量：方向由 bowed 决定，长度只由 arrowProgress 决定 */}
      {p > 0.001 ? (
        <g>
          <line
            x1={nx}
            y1={G.arrowY}
            x2={tipX}
            y2={G.arrowY}
            stroke={accent}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d={`M ${tipX - dir * head} ${G.arrowY - headW} L ${tipX} ${G.arrowY} L ${tipX - dir * head} ${G.arrowY + headW}`}
            fill="none"
            stroke={accent}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* 方向参照：两镜完全相同的轴与文字位置 */}
      <line x1={40} y1={G.axisY} x2={520} y2={G.axisY} stroke={C.dim} strokeWidth={0.9} />
      <text x={40} y={G.axisY + 26} fontFamily={F.sans} fontSize={18} fill={C.sub}>
        ← 桥内侧（东）
      </text>
      <text x={520} y={G.axisY + 26} textAnchor="end" fontFamily={F.sans} fontSize={18} fill={C.sub}>
        桥外侧（西） →
      </text>

      {prediction ? (
        <text
          x={280}
          y={predY}
          textAnchor="middle"
          fontFamily={F.sans}
          fontSize={22}
          fontWeight={550}
          fill={C.text}
        >
          {prediction}
        </text>
      ) : null}

      {verdict ? (
        <text
          x={280}
          y={mode === "hero" ? 446 : 478}
          textAnchor="middle"
          fontFamily={F.sans}
          fontSize={18}
          fontWeight={500}
          fill={C.sub}
        >
          {verdict}
        </text>
      ) : null}
    </g>
  );
};
