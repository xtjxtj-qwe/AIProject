import React from "react";
import { C } from "../theme";

type Props = {
  x: number;
  y: number;
  w: number;
  h: number;
  panels?: number;
  opacity?: number;
  strokeWidth?: number;
  /** 高亮某根杆件的索引：-1 不高亮 */
  highlight?: number;
  highlightColor?: string;
  /** 只画线不画节点圆点（缩得很小时用） */
  dense?: boolean;
};

/**
 * 下承式（穿式）桁架侧立面示意，程序化生成，不按真实比例。
 * 以 panel 为单位循环，保证任一缩放级别下杆件拓扑一致。
 */
export const Truss: React.FC<Props> = ({
  x,
  y,
  w,
  h,
  panels = 14,
  opacity = 1,
  strokeWidth = 1.4,
  highlight = -1,
  highlightColor = C.blue,
  dense = false,
}) => {
  const step = w / panels;
  const top = y;
  const bot = y + h;

  const verticals: React.ReactNode[] = [];
  const diagonals: React.ReactNode[] = [];

  for (let i = 0; i <= panels; i++) {
    const px = x + i * step;
    verticals.push(
      <line
        key={`v${i}`}
        x1={px}
        y1={top}
        x2={px}
        y2={bot}
        stroke={C.sub}
        strokeWidth={strokeWidth * 0.6}
        opacity={0.55}
      />
    );
  }

  for (let i = 0; i < panels; i++) {
    const x1 = x + i * step;
    const x2 = x + (i + 1) * step;
    const up = i % 2 === 0;
    diagonals.push(
      <line
        key={`d${i}`}
        x1={up ? x1 : x2}
        y1={top}
        x2={up ? x2 : x1}
        y2={bot}
        stroke={i === highlight ? highlightColor : C.sub}
        strokeWidth={i === highlight ? strokeWidth * 2.4 : strokeWidth * 0.85}
        opacity={i === highlight ? 1 : 0.8}
      />
    );
  }

  const nodes: React.ReactNode[] = [];
  if (!dense) {
    for (let i = 0; i <= panels; i++) {
      const px = x + i * step;
      nodes.push(
        <circle key={`n0${i}`} cx={px} cy={top} r={2.2} fill={C.sub} opacity={0.7} />,
        <circle key={`n1${i}`} cx={px} cy={bot} r={2.2} fill={C.sub} opacity={0.7} />
      );
    }
  }

  return (
    <g opacity={opacity}>
      {/* 桥面 */}
      <line x1={x - 8} y1={top} x2={x + w + 8} y2={top} stroke={C.text} strokeWidth={strokeWidth * 1.3} />
      <line x1={x - 8} y1={top - 7} x2={x + w + 8} y2={top - 7} stroke={C.sub} strokeWidth={strokeWidth * 0.5} opacity={0.5} />
      {/* 下弦 */}
      <line x1={x} y1={bot} x2={x + w} y2={bot} stroke={C.text} strokeWidth={strokeWidth * 1.1} />
      {verticals}
      {diagonals}
      {nodes}
    </g>
  );
};
