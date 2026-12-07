import React from "react";
import { C, F } from "../theme";

/**
 * A08 单列图形的共享绘制组件（S13 / S14 / S15 共用）。
 *
 * 坐标系直接沿用 A08 源 SVG 的“列内坐标”：每列 560×480，
 * 三列在 A08 里的差异只有两处——斜杆控制点 ±4.56、节点 ±38、杆端 ±17.1 和箭头方向。
 * 本组件把这几处参数化，其余（上弦、吊杆、轴线、文字位置）全部为同一套常量，
 * 因此 S13 与 S14 只要传入相同的 transform，就必然是同一参照系、同一尺度、同一视角。
 */

/** 印证绿：只用于方向相符的短暂确认 */
export const GREEN = "#4E8C6A";

/** S13 / S14 共用的主视觉变换（两镜必须完全一致，禁止在场景内覆盖） */
export const HERO = { x: 414, y: 58, k: 1.95 } as const;

const G = {
  chordX: 40,
  chordY: 108,
  chordW: 480,
  chordH: 32,
  hangerX: 280,
  diagTopY: 140,
  diagKneeY: 180,
  diagCtrlY: 224,
  nodeY: 250,
  nodeDx: 38,
  ctrlDx: 4.56,
  memberDx: 17.1,
  memberEndY: 298,
  arrowY: 252,
  arrowLen: 60,
  axisY: 350,
} as const;

export type PanelMode = "hero" | "column";
export type PanelStatus = "none" | "mismatch" | "match" | "baseline";

type Props = {
  mode?: PanelMode;
  /** true = 含既有弯曲模型；false = 平板模型 */
  bowed?: boolean;
  /** 位移向量生长进度 0..1 */
  arrowProgress?: number;
  status?: PanelStatus;
  statusOpacity?: number;
  /** 底部“预测/实测”一行 */
  detailOpacity?: number;
  /** 列内判定行（不加框，避免与底部徽章重复抢注意力） */
  verdict?: string;
  verdictColor?: string;
  title?: string;
  subtitle?: string;
  prediction?: string;
};

export const ModelPanel: React.FC<Props> = ({
  mode = "column",
  bowed = false,
  arrowProgress = 1,
  detailOpacity = 1,
  title,
  subtitle,
  prediction,
  verdict,
  verdictColor,
}) => {
  const nx = G.hangerX + (bowed ? G.nodeDx : -G.nodeDx);
  const cx = G.hangerX + (bowed ? G.ctrlDx : -G.ctrlDx);
  const mx = nx + (bowed ? G.memberDx : -G.memberDx);
  const dir = bowed ? 1 : -1;

  const p = Math.max(0, Math.min(1, arrowProgress));
  const tipX = nx + dir * G.arrowLen * p;
  const head = 7;
  const headW = 4.5;

  const panelRect =
    mode === "hero"
      ? { x: 0, y: 78, w: 560, h: 354 }
      : { x: 0, y: 0, w: 560, h: 480 };

  /** hero 模式压缩底部留白，让面板贴合内容 */
  const predY = mode === "hero" ? 404 : 458;

  return (
    <g>
      <rect
        x={panelRect.x}
        y={panelRect.y}
        width={panelRect.w}
        height={panelRect.h}
        rx={2}
        fill={C.panel}
        stroke={C.rule}
        strokeWidth={0.75}
      />

      {mode === "column" && title ? (
        <text x={22} y={38} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text}>
          {title}
        </text>
      ) : null}
      {mode === "column" && subtitle ? (
        <text x={22} y={62} fontFamily={F.sans} fontSize={13} fill={C.sub}>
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
        strokeWidth={1.25}
      />
      <text x={46} y={102} fontFamily={F.sans} fontSize={13} fill={C.sub}>
        上弦
      </text>
      <line
        x1={G.hangerX}
        y1={112}
        x2={G.hangerX}
        y2={136}
        stroke={C.dim}
        strokeWidth={0.75}
        strokeDasharray="3 3"
      />

      {/* 受压斜杆：弯曲模型只改控制点与节点位置 */}
      <path
        d={`M ${G.hangerX} ${G.diagTopY} L ${G.hangerX} ${G.diagKneeY} Q ${cx} ${G.diagCtrlY} ${nx} ${G.nodeY}`}
        fill="none"
        stroke={C.text}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={nx} cy={G.nodeY} r={4.5} fill={C.bg} stroke={C.text} strokeWidth={1.5} />
      <line
        x1={nx}
        y1={G.nodeY}
        x2={mx}
        y2={G.memberEndY}
        stroke={C.text}
        strokeWidth={10}
        strokeLinecap="butt"
        opacity={0.9}
      />
      <text
        x={nx}
        y={322}
        fontFamily={F.sans}
        fontSize={13}
        fill={C.sub}
        textAnchor="middle"
      >
        L9/U10W 受压斜杆上端
      </text>

      {/* 位移向量 */}
      {p > 0.001 ? (
        <g>
          <line
            x1={nx}
            y1={G.arrowY}
            x2={tipX}
            y2={G.arrowY}
            stroke={C.text}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${tipX - dir * head} ${G.arrowY - headW} L ${tipX} ${G.arrowY} L ${tipX - dir * head} ${G.arrowY + headW}`}
            fill="none"
            stroke={C.text}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* 方向参照 */}
      <line x1={40} y1={G.axisY} x2={520} y2={G.axisY} stroke={C.dim} strokeWidth={0.75} />
      <text x={40} y={370} fontFamily={F.sans} fontSize={13} fill={C.sub}>
        ← 桥内侧（东）
      </text>
      <text x={520} y={370} fontFamily={F.sans} fontSize={13} fill={C.sub} textAnchor="end">
        桥外侧（西） →
      </text>

      {prediction ? (
        <text
          x={280}
          y={predY}
          fontFamily={F.sans}
          fontSize={15}
          fontWeight={500}
          fill={C.text}
          textAnchor="middle"
          opacity={detailOpacity}
        >
          {prediction}
        </text>
      ) : null}

      {verdict ? (
        <text
          x={280}
          y={412}
          fontFamily={F.sans}
          fontSize={15}
          fontWeight={500}
          fill={verdictColor ?? C.sub}
          textAnchor="middle"
        >
          {verdict}
        </text>
      ) : null}
    </g>
  );
};
