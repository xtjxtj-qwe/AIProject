import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";
import { C, EASE, F, T } from "../theme";

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/**
 * 测量结果：区间呈现。
 * 硬约束：0.69 与 0.81 两条刻度同时出现，中间区间条同步填充；禁止 0→0.81 单值计数。
 */
export const RangeResult: React.FC = () => {
  const frame = useCurrentFrame();

  const axisIn = anim(frame, 0, 10);
  const ticks = anim(frame, 20, 34);
  const dir = anim(frame, 43, 53);
  const note = anim(frame, 56, 66);

  const AX0 = 560;
  const AX1 = 1760;
  const AY = 730;
  const v = (val: number) => AX0 + ((val - 0.6) / 0.3) * (AX1 - AX0);

  const lo = 0.69;
  const hi = 0.81;

  return (
    <Sheet
      kicker="测量结果 ｜ MEASUREMENT RESULT"
      title="可检出位移，只出现在受压一侧"
      subtitle="U10 East 内侧（西侧板）端部，经透视校正后的照片测量"
      footnote="数值为照片测量并经透视校正后的估计区间；单张照片无法确定区间内的具体取值。"
      delay={0}
    >
      {/* 左侧：端部示意，琥珀只给既有弯曲 */}
      <g transform="translate(150 200) scale(0.78)" opacity={axisIn}>
        <GussetEnd bow={44} edgeColor={C.amber} rivets={false} />
        <line x1={EDGE_X} y1={EDGE_TOP - 40} x2={EDGE_X} y2={EDGE_BOT + 40} stroke={C.sub} strokeWidth={1.2} strokeDasharray="6 5" />
      </g>
      <text x={150} y={640} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub} opacity={axisIn}>
        弯曲幅度已放大，非真实比例
      </text>

      {/* 刻度轴 */}
      <g opacity={axisIn}>
        <line x1={AX0} y1={AY} x2={AX0 + (AX1 - AX0) * axisIn} y2={AY} stroke={C.sub} strokeWidth={1.2} />
        {[0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9].map((t) => (
          <g key={t}>
            <line x1={v(t)} y1={AY} x2={v(t)} y2={AY + 9} stroke={C.dim} strokeWidth={1} />
            <text x={v(t)} y={AY + 32} textAnchor="middle" fontFamily={F.mono} fontSize={T.note} fill={C.sub}>
              {t.toFixed(2)}
            </text>
          </g>
        ))}
        <text x={AX0 - 26} y={AY + 5} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          in
        </text>
      </g>

      {/* 区间：两条刻度同时出现 + 中间填充 */}
      <g opacity={ticks}>
        <line x1={v(lo)} y1={AY - 62} x2={v(lo)} y2={AY + 18} stroke={C.amber} strokeWidth={1.6} />
        <line x1={v(hi)} y1={AY - 62} x2={v(hi)} y2={AY + 18} stroke={C.amber} strokeWidth={1.6} />

        <text x={v(lo)} y={AY - 78} textAnchor="middle" fontFamily={F.mono} fontSize={24} fontWeight={700} fill={C.amber}>
          0.69
        </text>
        <text x={v(hi)} y={AY - 78} textAnchor="middle" fontFamily={F.mono} fontSize={24} fontWeight={700} fill={C.amber}>
          0.81
        </text>

        <rect
          x={v(lo)}
          y={AY - 30}
          width={(v(hi) - v(lo)) * ticks}
          height={24}
          fill={C.amber}
          fillOpacity={0.22}
          stroke={C.amber}
          strokeWidth={1}
        />
      </g>

      {/* 方向：延后出现 */}
      <g opacity={dir}>
        <text x={v(hi) + 34} y={AY - 122} fontFamily={F.sans} fontSize={15} fill={C.text}>
          朝西
        </text>
        <text x={v(hi) + 34} y={AY - 102} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          towards the west
        </text>
      </g>

      {/* 事实边界 */}
      <g opacity={note}>
        <text x={AX0} y={840} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          这是区间，不是单值：报告给的是估计范围，不能据此指认某一个具体端点。
        </text>
      </g>
    </Sheet>
  );
};


