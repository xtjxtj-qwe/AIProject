import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";
import { C, EASE, F, T } from "../theme";

const OX = 420;
const OY = 176;
const BOW = 64;
const midY = OY + (EDGE_TOP + EDGE_BOT) / 2;

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** 右侧解释块：统一的四步版式 */
const Side: React.FC<{
  step: string;
  name: string;
  lines: string[];
  opacity: number;
}> = ({ step, name, lines, opacity }) => (
  <g opacity={opacity}>
    <text x={1080} y={330} fontFamily={F.mono} fontSize={15} fill={C.sub} letterSpacing={2}>
      {step}
    </text>
    <text x={1080} y={368} fontFamily={F.sans} fontSize={26} fontWeight={500} fill={C.text}>
      {name}
    </text>
    <line x1={1080} y1={392} x2={1460} y2={392} stroke={C.rule} strokeWidth={0.75} />
    {lines.map((l, i) => (
      <text key={i} x={1080} y={432 + i * 30} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
        {l}
      </text>
    ))}
  </g>
);

/** 步骤一：建立参考线 */
export const RefLine: React.FC = () => {
  const frame = useCurrentFrame();
  const grow = anim(frame, 6, 20);
  const tag = anim(frame, 0, 8);

  const len = 520 * grow;
  const bottom = 720;
  const x = OX + EDGE_X;

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="先定一条直线，作为测量的零点"
      footnote="重建 1999 年照片测量流程的解释性示意，非现场影像。"
      delay={0}
    >
      {/* 参考线画在构件之下，避免视觉上穿过杆件 */}
      <line x1={x} y1={bottom} x2={x} y2={bottom - len} stroke={C.text} strokeWidth={1.4} strokeDasharray="9 6" />
      <circle cx={x} cy={bottom} r={3.4} fill={C.bg} stroke={C.text} strokeWidth={1.2} opacity={grow} />

      <g transform={`translate(${OX} ${OY})`}>
        <GussetEnd bow={BOW} />
      </g>

      {/* 说明引线 */}
      <g opacity={grow}>
        <line x1={x} y1={OY + 60} x2={x + 74} y2={OY + 60} stroke={C.rule} strokeWidth={0.8} />
        <text x={x + 84} y={OY + 65} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          若板未弯，这条边应落在此线上
        </text>
      </g>

      {/* 标出零点 */}
      <g opacity={grow}>
        <text x={x - 18} y={bottom + 28} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          零点
        </text>
      </g>

      <Side
        step="01"
        name="建立参考线"
        lines={[
          "照片里的位移，必须先有一个“应该在哪”的位置。",
          "报告的做法是沿未弯曲时的板边位置画一条直线，",
          "此后所有偏移都以这条线为零点来量。",
        ]}
        opacity={tag}
      />
    </Sheet>
  );
};

/** 步骤二：透视校正 */
export const Perspective: React.FC = () => {
  const frame = useCurrentFrame();
  const t = anim(frame, 6, 24);
  const tag = anim(frame, 0, 8);

  const TL = [420, 300];
  const TR = [880, 276];
  const BR = [920, 664];
  const BL = [380, 684];

  const lerp = (a: number, b: number) => a + (b - a) * t;

  const corners = [
    [lerp(TL[0], 420), lerp(TL[1], 300)],
    [lerp(TR[0], 880), lerp(TR[1], 300)],
    [lerp(BR[0], 880), lerp(BR[1], 684)],
    [lerp(BL[0], 420), lerp(BL[1], 684)],
  ];

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="照片是斜着拍的，先把边扶正"
      footnote="重建 1999 年照片测量流程的解释性示意，非现场影像。"
      delay={0}
    >
      {/* 原始梯形（淡） */}
      <polygon
        points={`${TL} ${TR} ${BR} ${BL}`}
        fill="none"
        stroke={C.dim}
        strokeWidth={1}
        strokeDasharray="6 5"
        opacity={0.9 - t * 0.4}
      />

      {/* 网格随形变 */}
      <g opacity={0.45}>
        {[0.25, 0.5, 0.75].map((k) => {
          const yA = corners[0][1] + (corners[3][1] - corners[0][1]) * k;
          const yB = corners[1][1] + (corners[2][1] - corners[1][1]) * k;
          return <line key={`h${k}`} x1={corners[0][0]} y1={yA} x2={corners[1][0]} y2={yB} stroke={C.dim} strokeWidth={0.8} />;
        })}
        {[0.25, 0.5, 0.75].map((k) => {
          const xA = corners[0][0] + (corners[1][0] - corners[0][0]) * k;
          const xB = corners[3][0] + (corners[2][0] - corners[3][0]) * k;
          return <line key={`v${k}`} x1={xA} y1={corners[0][1]} x2={xB} y2={corners[3][1]} stroke={C.dim} strokeWidth={0.8} />;
        })}
      </g>

      {/* 当前四边形 + 控制点 */}
      <polygon points={corners.map((c) => c.join(",")).join(" ")} fill="none" stroke={C.blue} strokeWidth={1.6} />
      {corners.map((c, i) => (
        <circle key={i} cx={c[0]} cy={c[1]} r={4.5} fill={C.bg} stroke={C.blue} strokeWidth={1.4} />
      ))}

      {/* 目标正投影矩形 */}
      <rect x={420} y={300} width={460} height={384} fill="none" stroke={C.text} strokeWidth={1} strokeDasharray="5 5" opacity={t} />
      <text x={420} y={288} fontFamily={F.sans} fontSize={T.note} fill={C.sub} opacity={t}>
        正投影平面
      </text>

      <Side
        step="02"
        name="透视校正"
        lines={[
          "镜头不是正对板面，越靠近边缘越被压缩。",
          "报告用四个可辨认的点定义板面，把斜视图拉回正投影；",
          "不校正，厚度与位移会同时被低估。",
        ]}
        opacity={tag}
      />
    </Sheet>
  );
};

/** 步骤三：比例标定（数值留空） */
export const ScaleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const grow = anim(frame, 6, 18);
  const tag = anim(frame, 0, 8);

  // 竖向标尺：沿板边量一个已知跨度（数值待定）
  const rx = OX + EDGE_X + 52;
  const yTop = OY + EDGE_TOP;
  const total = 300;
  const len = total * grow;

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="拿一个图纸上已知的尺寸，换算出比例"
      footnote="重建 1999 年照片测量流程的解释性示意，非现场影像。"
      delay={0}
    >
      <g transform={`translate(${OX} ${OY})`}>
        <GussetEnd bow={BOW} />
      </g>

      {/* 竖向标尺（沿板边） */}
      <line x1={rx} y1={yTop} x2={rx} y2={yTop + len} stroke={C.text} strokeWidth={1.6} />
      <line x1={rx - 14} y1={yTop} x2={rx + 14} y2={yTop} stroke={C.text} strokeWidth={1.4} />
      <line x1={rx - 14} y1={yTop + 1} x2={rx + 14} y2={yTop + 1} stroke={C.text} strokeWidth={1.4} />
      {Array.from({ length: 11 }).map((_, i) => {
        const ty = yTop + (total / 10) * i;
        if (ty > yTop + len) return null;
        const tall = i % 5 === 0;
        return <line key={i} x1={rx} y1={ty} x2={rx + (tall ? 14 : 8)} y2={ty} stroke={C.text} strokeWidth={1.2} />;
      })}
      <line x1={rx - 14} y1={yTop + len} x2={rx + 14} y2={yTop + len} stroke={C.amber} strokeWidth={1.4} opacity={grow > 0.98 ? 1 : 0} />

      {/* 数值占位：留空 */}
      <g opacity={grow}>
        <rect x={OX + 40} y={640} width={340} height={104} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.75} strokeDasharray="4 3" />
        <text x={OX + 56} y={666} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          已知尺寸（比例标定用）
        </text>
        <text x={OX + 56} y={696} fontFamily={F.sans} fontSize={17} fill={C.sub}>
          数值暂不展示
        </text>
        <text x={OX + 56} y={718} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          标定对象已确认：节点板边缘竖向跨度
        </text>
      </g>

      <Side
        step="03"
        name="比例标定"
        lines={[
          "像素本身没有长度，必须用图纸已知的尺寸换算。",
          "选择的尺寸要与待测部位同平面、同距离，",
          "并且尽量长，以减少端点判读的误差。",
        ]}
        opacity={tag}
      />
    </Sheet>
  );
};

/** 步骤四：端部最大偏移 */
export const Deflection: React.FC = () => {
  const frame = useCurrentFrame();
  const grow = anim(frame, 6, 18);
  const spot = anim(frame, 18, 22);
  const tag = anim(frame, 0, 8);

  const baseX = OX + EDGE_X;
  const tipX = baseX + BOW;
  const arrowX = baseX + (tipX - baseX) * grow;

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="只量端部那个最远的点"
      footnote="重建 1999 年照片测量流程的解释性示意，非现场影像。"
      delay={0}
    >
      {/* 基准面 */}
      <line x1={baseX} y1={midY - 150} x2={baseX} y2={midY + 150} stroke={C.sub} strokeWidth={1} strokeDasharray="7 5" />

      <g transform={`translate(${OX} ${OY})`}>
        <GussetEnd bow={BOW} />
      </g>

      {/* 偏移箭头：垂直于基准面 */}
      <line x1={baseX} y1={midY} x2={arrowX} y2={midY} stroke={C.amber} strokeWidth={2} />
      <path d={`M ${arrowX - 8} ${midY - 4.5} L ${arrowX} ${midY} L ${arrowX - 8} ${midY + 4.5}`} fill="none" stroke={C.amber} strokeWidth={2} />
      <text x={baseX + 12} y={midY - 20} fontFamily={F.mono} fontSize={15} fill={C.amber}>
        Δ
      </text>

      {/* 端点高亮 */}
      <circle cx={tipX} cy={midY} r={5 + 10 * spot} fill="none" stroke={C.amber} strokeWidth={1.4} opacity={spot * 0.8} />
      <circle cx={tipX} cy={midY} r={3} fill={C.amber} opacity={spot} />

      <text x={OX + 40} y={OY + EDGE_BOT + 44} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub} opacity={tag}>
        弯曲幅度已放大，非真实比例
      </text>

      <Side
        step="04"
        name="端部最大偏移"
        lines={[
          "只取端部偏离基准线最远的那一点，不外推整块板。",
          "箭头垂直于基准面；沿板边斜着画出来的长度没有意义。",
          "单张照片只能给范围，给不出确切值。",
        ]}
        opacity={tag}
      />
    </Sheet>
  );
};



