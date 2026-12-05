import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, H, PAD, T, W } from "../theme";

type Props = {
  /** 占位说明行 */
  note: string;
  /** 视口缩放终值（用于表达未来推近，不放任何照片） */
  zoomTo?: number;
  /** 本镜头总帧数 */
  duration: number;
};

/**
 * S01 / S02 的占位画面。
 * 严格规矩：纯色底 + 明确的占位文字，不使用任何生成图、重绘图或"像照片"的处理。
 */
export const PhotoPlaceholder: React.FC<Props> = ({ note, zoomTo = 1, duration }) => {
  const frame = useCurrentFrame();

  const fade = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const scale = interpolate(frame, [0, duration], [1, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const barW = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const boxW = 960;
  const boxH = 540;
  const boxX = (W - boxW) / 2;
  const boxY = 236;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block", backgroundColor: C.bg }}>
      <rect x={0} y={0} width={W} height={H} fill={C.bg} />

      {/* 画幅占位框：只表达"这里是一张照片的位置与取景范围" */}
      <g
        transform={`translate(${W / 2} ${boxY + boxH / 2}) scale(${scale}) translate(${-W / 2} ${-(boxY + boxH / 2)})`}
        opacity={fade}
      >
        <rect x={boxX} y={boxY} width={boxW} height={boxH} fill={C.panel} stroke={C.dim} strokeWidth={1.5} strokeDasharray="8 6" />
        {/* 四角取景标记 */}
        {[
          [boxX, boxY, 1, 1],
          [boxX + boxW, boxY, -1, 1],
          [boxX, boxY + boxH, 1, -1],
          [boxX + boxW, boxY + boxH, -1, -1],
        ].map(([cx, cy, sx, sy], i) => (
          <path
            key={i}
            d={`M ${cx + sx * 26} ${cy} L ${cx} ${cy} L ${cx} ${cy + sy * 26}`}
            fill="none"
            stroke={C.sub}
            strokeWidth={1.5}
          />
        ))}
        <text x={W / 2} y={boxY + boxH / 2 - 12} textAnchor="middle" fontFamily={F.sans} fontSize={30} fill={C.sub} letterSpacing={4}>
          素材位待置入
        </text>
        <text x={W / 2} y={boxY + boxH / 2 + 28} textAnchor="middle" fontFamily={F.mono} fontSize={20} fill={C.sub} letterSpacing={3}>
          C1 · MVC-010F
        </text>
      </g>

      {/* 底部说明 */}
      <text x={W / 2} y={boxY + boxH + 62} textAnchor="middle" fontFamily={F.sans} fontSize={16} fill={C.sub} opacity={fade}>
        {note}
      </text>

      {/* 时长进度条：让审核者一眼看出镜头长度 */}
      <g opacity={fade * 0.7}>
        <line x1={PAD} y1={1004} x2={W - PAD} y2={1004} stroke={C.rule} strokeWidth={0.75} />
        <line x1={PAD} y1={1004} x2={PAD + (W - PAD * 2) * barW} y2={1004} stroke={C.dim} strokeWidth={2} />
        <text x={PAD} y={1032} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          占位镜头 · 不含任何历史照片或仿制影像
        </text>
      </g>
    </svg>
  );
};
