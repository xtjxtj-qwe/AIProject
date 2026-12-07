import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { GussetB0 } from "../components/Gusset";
import { FREE_EDGE, projectB0, type Camera } from "../components/gusset-b0";
import { WpaFrame } from "../components/WpaFrame";

const CAM: Camera = {
  scale: 1.55,
  anchorB0: { x: 760, y: 430 },
  anchorScreen: { x: 930, y: 560 },
};

const edgeTop = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, CAM);
const edgeBot = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, CAM);

/**
 * P09｜02:20–02:38｜标定与端部偏移
 *
 * 28.98 in 是图纸跨度标定对象；Δ 只是端部最大偏移的视觉标记。
 * 02:29–02:35（局部 270–450 帧）不添加新文字、不添加任何声音，保留为阅读窗口。
 */
export const P09CalibrationDeflection: React.FC = () => {
  const frame = useCurrentFrame();

  const dim = p(frame, [0, 64], [0.15, 1]);
  const dimText = p(frame, [38, 100], [0, 1]);
  const delta = p(frame, [156, 238], [0, 1]);
  const note = p(frame, [238, 272], [0, 1]);
  const holdGlow = p(frame, [470, 520], [0, 0.28]);

  const yEnd = edgeTop.y + (edgeBot.y - edgeTop.y) * dim;
  const baselineX = 820;
  const endX = 972;
  const deltaY = 640;

  return (
    <WpaFrame
      kicker="06 ｜ 标定与偏移"
      title="这个数，是标尺；不是弯曲量"
      subtitle="先标定图纸跨度，再用 Δ 标出端部最大偏移点"
      footnote="Δ 的像素长度不代表实测弯曲量｜28.98 in 为图纸跨度标定对象，不是 ½ in；板件、标尺与箭头均为程序化示意。"
      footerOpacity={p(frame, [80, 140], [0, 1])}
    >
      <GussetB0 camera={CAM} bow={42} members={false} edgeColor={C.text} />

      {/* 图纸跨度标定：竖向尺寸线，落在板边之外，避免被读成板厚 */}
      <g opacity={0.95}>
        <line x1={1042} y1={edgeTop.y} x2={1042} y2={yEnd} stroke={C.amber} strokeWidth={1.8} />
        <line x1={1028} y1={edgeTop.y} x2={1056} y2={edgeTop.y} stroke={C.amber} strokeWidth={1.8} />
        <line x1={1028} y1={edgeBot.y} x2={1056} y2={edgeBot.y} stroke={C.amber} strokeWidth={1.8} opacity={dim > 0.98 ? 1 : 0} />
        {Array.from({ length: 11 }, (_, i) => {
          const y = edgeTop.y + ((edgeBot.y - edgeTop.y) * i) / 10;
          return <line key={i} x1={1036} y1={y} x2={1048} y2={y} stroke={C.amber} strokeWidth={1} opacity={0.55} />;
        })}
        <text x={1066} y={edgeTop.y + 12} fontFamily={F.sans} fontSize={S.micro} fill={C.amber} opacity={dimText}>
          28.98 in（图纸算得）
        </text>
        <text x={1066} y={edgeTop.y + 44} fontFamily={F.sans} fontSize={S.micro} fill={C.sub} opacity={dimText}>
          图纸跨度 · 标定用
        </text>
      </g>

      {/* Δ：从未弯基准指向端部视觉标记 */}
      <g opacity={delta}>
        <line x1={baselineX} y1={520} x2={baselineX} y2={800} stroke={C.sub} strokeWidth={1.1} strokeDasharray="5 5" />
        <text x={baselineX} y={500} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          未弯基准
        </text>
        <line x1={baselineX} y1={deltaY} x2={endX - 12} y2={deltaY} stroke={C.amber} strokeWidth={2.4} />
        <path d={`M ${endX} ${deltaY} L ${endX - 13} ${deltaY - 6} L ${endX - 13} ${deltaY + 6} Z`} fill={C.amber} />
        <circle cx={endX} cy={deltaY} r={13} fill="none" stroke={C.amber} strokeWidth={1.4} opacity={0.55} />
        <circle cx={endX} cy={deltaY} r={4.5} fill={C.amber} />
        <text x={endX + 20} y={deltaY + 8} fontFamily={F.mono} fontSize={34} fontWeight={700} fill={C.amber}>
          Δ
        </text>
        <text x={endX + 56} y={deltaY + 8} fontFamily={F.sans} fontSize={S.micro} fill={C.text}>
          端部最大偏移
        </text>
      </g>

      <g opacity={note}>
        <line x1={96} y1={872} x2={164} y2={872} stroke={C.rule} strokeWidth={1} />
        <text x={96} y={906} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          标定与偏移是两件事：先有标尺，才有可讨论的位移。
        </text>
        <text x={96} y={940} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          图示弯曲幅度已放大，只帮助辨认端部形态。
        </text>
      </g>

      {/* 静音阅读窗口内只保留一个极轻的边缘提示，不出现新文字 */}
      <rect x={0} y={0} width={1920} height={1080} fill={C.amber} opacity={holdGlow * 0.025} pointerEvents="none" />
    </WpaFrame>
  );
};
