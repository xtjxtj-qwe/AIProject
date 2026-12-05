import React from "react";
import { C } from "../theme";

/**
 * 节点板端部的解释性重绘（非照片、非现场影像）。
 * 局部坐标系：宽 420 / 高 420，坐标原点由外层 <g transform> 放置。
 * 自由边位于 x = EDGE_X，向 +x（右）弯曲 bow 像素。
 */
export const EDGE_X = 300;
export const EDGE_TOP = 130;
export const EDGE_BOT = 392;

type Props = {
  /** 弯曲量（px），0 = 未弯 */
  bow?: number;
  opacity?: number;
  rivets?: boolean;
  /** 自由边描边颜色 */
  edgeColor?: string;
};

export const GussetEnd: React.FC<Props> = ({
  bow = 0,
  opacity = 1,
  rivets = true,
  edgeColor = C.text,
}) => {
  const midY = (EDGE_TOP + EDGE_BOT) / 2;

  const plate = `M 74 ${EDGE_TOP} L ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + bow} ${midY} ${EDGE_X} ${EDGE_BOT} L 74 ${EDGE_BOT} Z`;

  const dots: React.ReactNode[] = [];
  if (rivets) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 5; c++) {
        const rx = 108 + c * 40;
        const ry = 162 + r * 26;
        if (rx > EDGE_X - 34) continue;
        dots.push(
          <circle key={`r${r}-${c}`} cx={rx} cy={ry} r={2.6} fill="none" stroke={C.dim} strokeWidth={1} opacity={0.9} />
        );
      }
    }
  }

  return (
    <g opacity={opacity}>
      {/* 上弦杆件（横置块） */}
      <rect x={0} y={44} width={286} height={92} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
      <line x1={0} y1={90} x2={286} y2={90} stroke={C.rule} strokeWidth={0.8} />

      {/* 节点板本体：轮廓始终中性，只有被测量的自由边取 edgeColor */}
      <path d={plate} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />

      {/* 铆钉阵列 */}
      {dots}

      {/* 自由边加重（这是被测量的那条边） */}
      <path
        d={`M ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + bow} ${midY} ${EDGE_X} ${EDGE_BOT}`}
        fill="none"
        stroke={edgeColor}
        strokeWidth={3}
      />
    </g>
  );
};
