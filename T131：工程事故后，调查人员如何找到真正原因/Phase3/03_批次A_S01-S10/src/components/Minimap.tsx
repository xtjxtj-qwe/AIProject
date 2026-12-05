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
  /**
   * 版式档位。默认 "default" 与既有各镜头完全一致（y+44 / 桁架高 30）；
   * "large" 供 T05 的 384×150 使用，把桁架与框选下移放大以填满卡片。
   */
  size?: "default" | "large";
  /** 边框高亮脉冲 0–1（0 = 原样），供 T05 收束视线 */
  highlight?: number;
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
  size = "default",
  highlight = 0,
}) => {
  const innerW = w - 28;
  const trussH = size === "large" ? 44 : 30;
  const trussY = size === "large" ? y + 72 : y + 44;
  const boxW = innerW * span;
  const boxX = x + 14 + innerW * center - boxW / 2;

  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2}
        fill={C.bg}
        stroke={highlight > 0 ? C.blue : C.dim}
        strokeWidth={highlight > 0 ? 0.75 + highlight * 1.25 : 0.75}
      />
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
