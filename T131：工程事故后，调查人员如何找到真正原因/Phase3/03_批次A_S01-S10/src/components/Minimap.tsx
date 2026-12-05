import React from "react";
import { C, F, T } from "../theme";
import { Truss } from "./Truss";

type Props = {
  x: number;
  y: number;
  w?: number;
  h?: number;
  /** 当前观察区域中心（0–1 归一化） */
  center?: number;
  /** 区域框宽度（0–1） */
  span?: number;
  /** 区域框出现进度 0–1 */
  progress?: number;
  label?: string;
  opacity?: number;
};

/** 全桥定位缩略图：当前区域框一律用图面蓝，不用琥珀 */
export const Minimap: React.FC<Props> = ({
  x,
  y,
  w = 232,
  h = 116,
  center = 0.5,
  span = 0.12,
  progress = 1,
  label = "当前观察区域",
  opacity = 1,
}) => {
  const innerW = w - 28;
  const trussH = 30;
  const trussY = y + 44;
  const boxW = innerW * span;
  const boxX = x + 14 + innerW * center - boxW / 2;

  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={C.bg} stroke={C.dim} strokeWidth={0.75} />
      <text x={x + 14} y={y + 22} fontFamily={F.sans} fontSize={T.note} fill={C.sub} letterSpacing={1.2}>
        全桥定位
      </text>
      <Truss x={x + 14} y={trussY} w={innerW} h={trussH} panels={14} strokeWidth={0.9} dense />
      <rect
        x={boxX}
        y={trussY - 8}
        width={boxW}
        height={trussH + 16}
        fill="none"
        stroke={C.blue}
        strokeWidth={1.25}
        opacity={progress}
      />
      <text
        x={x + w - 14}
        y={y + 22}
        textAnchor="end"
        fontFamily={F.sans}
        fontSize={T.note}
        fill={C.sub}
        opacity={0.9}
      >
        {label}
      </text>
    </g>
  );
};
