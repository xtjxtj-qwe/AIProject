import React from "react";
import { C, F, S } from "../theme";
import { estimateTextWidth } from "../lib/anim";

type TagProps = {
  x: number;
  y: number;
  text: string;
  sub?: string;
  color?: string;
  align?: "left" | "center" | "right";
  opacity?: number;
  fontSize?: number;
  plate?: boolean;
  width?: number;
};

/**
 * 证据标签：底板 + 左侧色条 + 主文/副文。
 * 所有标签统一用 22px 以上字号；底板用于压住背后的结构线，保证可读。
 */
export const Tag: React.FC<TagProps> = ({
  x,
  y,
  text,
  sub,
  color = C.text,
  align = "left",
  opacity = 1,
  fontSize = S.label,
  plate = true,
  width,
}) => {
  const w = width ?? Math.max(estimateTextWidth(text, fontSize), sub ? estimateTextWidth(sub, S.micro) : 0) + 24;
  const h = fontSize + 16 + (sub ? 30 : 0);
  const left = align === "left" ? x : align === "center" ? x - w / 2 : x - w;
  const textX = align === "left" ? x + 12 : align === "center" ? x : x - 12;
  return (
    <g opacity={opacity}>
      {plate ? (
        <>
          <rect x={left} y={y - fontSize - 6} width={w} height={h} rx={3} fill={C.bg} opacity={0.88} />
          <rect x={left} y={y - fontSize - 6} width={3} height={h} fill={color} opacity={0.9} />
          <rect
            x={left}
            y={y - fontSize - 6}
            width={w}
            height={h}
            rx={3}
            fill="none"
            stroke={color}
            strokeOpacity={0.22}
            strokeWidth={1}
          />
        </>
      ) : null}
      <text
        x={textX}
        y={y}
        fontFamily={F.sans}
        fontSize={fontSize}
        fontWeight={600}
        fill={color}
        textAnchor={align === "left" ? "start" : align === "center" ? "middle" : "end"}
        letterSpacing={0.2}
      >
        {text}
      </text>
      {sub ? (
        <text
          x={textX}
          y={y + 29}
          fontFamily={F.sans}
          fontSize={S.micro}
          fontWeight={400}
          fill={C.sub}
          textAnchor={align === "left" ? "start" : align === "center" ? "middle" : "end"}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
};

type LeaderProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  opacity?: number;
  progress?: number;
  dash?: string;
  dot?: boolean;
};

/** 折线/直线引线，progress 控制生长，终点可带一个定位点 */
export const Leader: React.FC<LeaderProps> = ({
  x1,
  y1,
  x2,
  y2,
  color = C.sub,
  opacity = 1,
  progress = 1,
  dash,
  dot = true,
}) => {
  const mx = x1 + (x2 - x1) * progress;
  const my = y1 + (y2 - y1) * progress;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={mx} y2={my} stroke={color} strokeWidth={1.4} strokeDasharray={dash} />
      {dot && progress > 0.98 ? <circle cx={x2} cy={y2} r={3.2} fill={color} /> : null}
    </g>
  );
};

/** 小角标：用于“示意”“无影像”等状态，不参与主标题层级 */
export const MicroBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  opacity?: number;
  align?: "left" | "right";
}> = ({ x, y, text, color = C.amber, opacity = 1, align = "left" }) => {
  const w = estimateTextWidth(text, S.micro) + 22;
  const left = align === "left" ? x : x - w;
  return (
    <g opacity={opacity}>
      <rect x={left} y={y - 19} width={w} height={30} rx={2} fill={C.bg} opacity={0.9} />
      <rect x={left} y={y - 19} width={w} height={30} rx={2} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={1} />
      <text
        x={left + 11}
        y={y + 2}
        fontFamily={F.sans}
        fontSize={S.micro}
        fontWeight={500}
        fill={color}
        letterSpacing={0.4}
      >
        {text}
      </text>
    </g>
  );
};
