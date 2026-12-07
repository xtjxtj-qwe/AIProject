import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { C, EASE, F, T } from "../theme";

/**
 * S11 ｜ 弯曲形态入模（180 帧 / 6s）
 *
 * 只做一件事：让观众看见"照片里的弯曲形态，被带进模型，成为初始几何缺陷"。
 * - 形态是示意：一块带网格的板，自由边在 24 帧（0.8s）内由平直弯到设定幅度；
 * - 网格列随自由边一起弯，行保持水平——这是"几何缺陷"最直观的画法；
 * - 虚线是未弯位置，用来交代"弯了多少方向"，不给任何数值；
 * - 不使用照片、不写实、不表现真实变形记录。
 *
 * 色彩语义沿用 Phase 2 资产：琥珀 = 照片测量侧；蓝 = 模型侧。
 */

const anim = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

/** 板件四角（屏幕坐标，梯形：下缘略窄，接近轴测里的节点板） */
const P = { xlTop: 800, xlBot: 832, xrTop: 1330, xrBot: 1298, yTop: 292, yBot: 856 } as const;
const COLS = 8;
const ROWS = 6;
/** 终态最大弯曲量（px，示意值；不代表任何实测幅度） */
const BOW_MAX = 46;
/** 平→弯：24 帧（40–64），符合映射表"24 帧完成" */
const MORPH = { from: 52, to: 76 } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const leftX = (v: number) => lerp(P.xlTop, P.xlBot, v);
const baseRightX = (v: number) => lerp(P.xrTop, P.xrBot, v);
/** 两端不动、中间最大：正弦包络 */
const bowShape = (v: number) => Math.sin(Math.PI * Math.min(Math.max(v, 0), 1));
const rightX = (v: number, bow: number) => baseRightX(v) + bow * bowShape(v);
const yAt = (v: number) => lerp(P.yTop, P.yBot, v);

const platePath = (bow: number) => {
  const steps = 40;
  let d = `M ${leftX(0)} ${yAt(0)} L ${rightX(0, bow)} ${yAt(0)}`;
  for (let i = 1; i <= steps; i++) {
    const v = i / steps;
    d += ` L ${rightX(v, bow)} ${yAt(v)}`;
  }
  d += ` L ${leftX(1)} ${yAt(1)} Z`;
  return d;
};

const edgePoints = (bow: number) =>
  Array.from({ length: 25 }, (_, i) => {
    const v = i / 24;
    return `${rightX(v, bow)},${yAt(v)}`;
  }).join(" ");

export const BowInput: React.FC = () => {
  const frame = useCurrentFrame();

  const bow = BOW_MAX * anim(frame, MORPH.from, MORPH.to);

  const plateIn = anim(frame, 0, 14);
  const refIn = anim(frame, 10, 24);
  const srcIn = anim(frame, 8, 22);
  const arrowIn = anim(frame, 22, 34);
  const dstIn = anim(frame, 80, 96);
  const lineIn = anim(frame, 98, 114);

  return (
    <Sheet
      kicker="参数传递 ｜ PARAMETER HANDOFF"
      title="照片里的弯曲，成为模型的初始形状"
      footnote="解释性示意：弯曲形态与方位取自照片，幅度为分析设定（非实测值）；本镜不表现现场真实变形记录。"
      delay={-10}
    >
      {/* 板件本体 + 网格：网格列随弯曲一起变形，行保持水平 */}
      <g opacity={plateIn}>
        <path d={platePath(bow)} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />

        {Array.from({ length: COLS + 1 }, (_, i) => {
          const u = i / COLS;
          const pts = Array.from({ length: ROWS + 1 }, (_, j) => {
            const v = j / ROWS;
            const x = lerp(leftX(v), rightX(v, bow), u);
            return `${x},${yAt(v)}`;
          }).join(" ");
          const isEdge = i === COLS;
          if (isEdge) return null;
          return (
            <polyline
              key={`c${i}`}
              points={pts}
              fill="none"
              stroke={C.rule}
              strokeWidth={1}
              opacity={0.95}
            />
          );
        })}

        {Array.from({ length: ROWS + 1 }, (_, j) => {
          const v = j / ROWS;
          return (
            <line
              key={`r${j}`}
              x1={leftX(v)}
              y1={yAt(v)}
              x2={rightX(v, bow)}
              y2={yAt(v)}
              stroke={C.rule}
              strokeWidth={1}
              opacity={0.95}
            />
          );
        })}

        {/* 未弯位置：虚线，只交代方向，不给数值 */}
        <line
          x1={P.xrTop}
          y1={P.yTop}
          x2={P.xrBot}
          y2={P.yBot}
          stroke={C.sub}
          strokeWidth={0.8}
          strokeDasharray="6 6"
          opacity={0.5 * refIn}
        />

        {/* 自由边 = 被带进模型的那条边 */}
        <polyline points={edgePoints(bow)} fill="none" stroke={C.blue} strokeWidth={3} />
      </g>

      <text
        x={1330}
        y={884}
        fontFamily={F.sans}
        fontSize={T.note}
        fill={C.dim}
        opacity={refIn}
      >
        虚线 = 未弯位置
      </text>

      {/* 左：照片侧（琥珀） */}
      <g opacity={srcIn}>
        <text x={180} y={402} fontFamily={F.sans} fontSize={17} fontWeight={500} fill={C.amber}>
          ① 照片中的弯曲形态
        </text>
        <text x={180} y={430} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          形态与方位取自照片
        </text>

        <path
          d="M 180 560 L 430 560 Q 492 560 520 496"
          fill="none"
          stroke={C.amber}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <line
          x1={180}
          y1={560}
          x2={566}
          y2={560}
          stroke={C.rule}
          strokeWidth={0.8}
          strokeDasharray="6 5"
        />
        <text x={574} y={576} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          基准面
        </text>
      </g>

      {/* 中：形态 → 设定 */}
      <g opacity={arrowIn}>
        <line x1={620} y1={560} x2={748} y2={560} stroke={C.rule} strokeWidth={1.2} />
        <path d="M 740 555 L 748 560 L 740 565" fill="none" stroke={C.rule} strokeWidth={1.2} />
        <text x={620} y={540} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          形态 →
        </text>
      </g>

      {/* 右：模型侧（蓝） */}
      <g opacity={dstIn}>
        <text x={1424} y={402} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text}>
          ② 模型初始几何缺陷
        </text>
        <line x1={1424} y1={420} x2={1800} y2={420} stroke={C.rule} strokeWidth={0.75} />
        <text x={1424} y={454} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          形状、方位：取自照片
        </text>
        <text x={1424} y={480} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          幅度：分析设定
        </text>
        <text x={1424} y={506} fontFamily={F.sans} fontSize={T.minFact} fill={C.dim}>
          不是实测值
        </text>
      </g>

      {/* 底部一句话：本镜的结论 */}
      <text
        x={960}
        y={944}
        textAnchor="middle"
        fontFamily={F.sans}
        fontSize={20}
        fontWeight={500}
        fill={C.text}
        opacity={lineIn}
      >
        照片中的弯曲形态 → 模型初始几何缺陷
      </text>
    </Sheet>
  );
};

