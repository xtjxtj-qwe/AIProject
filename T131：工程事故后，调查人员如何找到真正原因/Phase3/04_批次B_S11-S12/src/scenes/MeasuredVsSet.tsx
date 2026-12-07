import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { C, EASE, F, T } from "../theme";

/**
 * S12 ｜ 实测 vs 设定（240 帧 / 8s）
 *
 * 两个数字、两个节点、两种性质，同屏对照：
 * - 左栏：U10 East 照片实测 0.69–0.81 in（朝西，端部最大偏移点），琥珀；
 * - 右栏：U10W 局部模型的初始最大面外偏移 0.5 in，明确标注"设定值"，蓝。
 *
 * 节奏（映射表）：左右栏各 15 帧入场（0–15 / 15–30），其后完全静止，
 * 末 45 帧（195–239）逐帧同值——用 `Math.min(frame, 194)` 冻结全部随时间变化的量，
 * 保证定格期没有任何残余漂移或文字闪烁。
 *
 * 事实口径（Phase 2 A07 + 核验表 7.0）：
 * - 0.69–0.81 in 来自 #38 的照片测量，属 U10 East 西侧（内侧）板端部最大偏移点；
 * - 0.5 in 来自 #20 §3.2.1 与 §10，是 U10W 局部模型的初始缺陷设定，不是实测值。
 * 本文件不出现任何未核实的第二方案数值。
 */

const anim = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

/** 定格起点：195–239 共 45 帧完全同值 */
const FREEZE_AT = 194;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 右栏小模型板：与原画同一套"网格随自由边弯曲"的画法，终态固定 */
const MINI = { xlT: 1120, xlB: 1160, xrT: 1546, xrB: 1506, yT: 596, yB: 754 } as const;
const MINI_BOW = 16;
const MINI_COLS = 5;
const MINI_ROWS = 3;

const MiniPlate: React.FC = () => {
  const leftX = (v: number) => lerp(MINI.xlT, MINI.xlB, v);
  const baseRightX = (v: number) => lerp(MINI.xrT, MINI.xrB, v);
  const shape = (v: number) => Math.sin(Math.PI * v);
  const rightX = (v: number) => baseRightX(v) + MINI_BOW * shape(v);
  const yAt = (v: number) => lerp(MINI.yT, MINI.yB, v);

  const outline = (() => {
    const steps = 24;
    let d = `M ${leftX(0)} ${yAt(0)} L ${rightX(0)} ${yAt(0)}`;
    for (let i = 1; i <= steps; i++) {
      const v = i / steps;
      d += ` L ${rightX(v)} ${yAt(v)}`;
    }
    d += ` L ${leftX(1)} ${yAt(1)} Z`;
    return d;
  })();

  const edge = Array.from({ length: 17 }, (_, i) => {
    const v = i / 16;
    return `${rightX(v)},${yAt(v)}`;
  }).join(" ");

  return (
    <g>
      <path d={outline} fill={C.panel} stroke={C.sub} strokeWidth={1.1} />

      {Array.from({ length: MINI_COLS - 1 }, (_, i) => {
        const u = (i + 1) / MINI_COLS;
        const pts = Array.from({ length: MINI_ROWS + 1 }, (_, j) => {
          const v = j / MINI_ROWS;
          return `${lerp(leftX(v), rightX(v), u)},${yAt(v)}`;
        }).join(" ");
        return <polyline key={`mc${i}`} points={pts} fill="none" stroke={C.rule} strokeWidth={0.9} />;
      })}

      {Array.from({ length: MINI_ROWS + 1 }, (_, j) => {
        const v = j / MINI_ROWS;
        return (
          <line
            key={`mr${j}`}
            x1={leftX(v)}
            y1={yAt(v)}
            x2={rightX(v)}
            y2={yAt(v)}
            stroke={C.rule}
            strokeWidth={0.9}
          />
        );
      })}

      <line
        x1={MINI.xrT}
        y1={MINI.yT}
        x2={MINI.xrB}
        y2={MINI.yB}
        stroke={C.sub}
        strokeWidth={0.7}
        strokeDasharray="5 5"
        opacity={0.42}
      />
      <polyline points={edge} fill="none" stroke={C.blue} strokeWidth={2.4} />
    </g>
  );
};

export const MeasuredVsSet: React.FC = () => {
  const raw = useCurrentFrame();
  const frame = Math.min(raw, FREEZE_AT);

  const lIn = anim(frame, 0, 15);
  const rIn = anim(frame, 15, 30);
  /** 结论晚于两栏入场，给观众先读数字的时间 */
  const cIn = anim(frame, 128, 144);

  return (
    <Sheet
      kicker="参数传递 ｜ PARAMETER HANDOFF"
      title="两个数字，两个节点，不能互相代入"
      subtitle="一个是照片量出来的，一个是模型里设进去的"
      footnote="依据：NTSB #38（U10 East 测量值 0.69–0.81 in）；#20 Modeling Group Chairman Final Report 08-119 §3.2.1 与 §10。0.5 in 为模型设定值，不是实测值。"
      delay={-10}
    >
      {/* 左栏：照片实测 */}
      <g opacity={lIn} transform={`translate(0 ${(1 - lIn) * 14})`}>
        <rect x={150} y={250} width={790} height={570} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.75} />
        <text x={190} y={302} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.amber} letterSpacing={0.5}>
          照片实测
        </text>
        <line x1={190} y1={320} x2={900} y2={320} stroke={C.rule} strokeWidth={0.75} />
        <text x={190} y={352} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          U10 East · 西侧（内侧）板
        </text>

        <text x={190} y={444} fontFamily={F.sans} fontSize={56} fontWeight={500} fill={C.amber}>
          0.69–0.81 in
        </text>
        <text x={190} y={484} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          朝西 · 端部最大偏移点
        </text>

        <path
          d="M 210 690 L 540 690 Q 620 690 676 606"
          fill="none"
          stroke={C.amber}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <line x1={210} y1={690} x2={700} y2={690} stroke={C.rule} strokeWidth={0.75} strokeDasharray="6 5" />
        <text x={210} y={664} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          向上 = 朝西（桥外侧）
        </text>
        <text x={690} y={596} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          板端
        </text>
        <text x={706} y={706} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          基准面
        </text>
        <text x={210} y={730} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          示意剖面
        </text>
        <text x={900} y={796} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          #38 · 照片测量
        </text>
      </g>

      {/* 右栏：参数研究设定 */}
      <g opacity={rIn} transform={`translate(0 ${(1 - rIn) * 14})`}>
        <rect x={980} y={250} width={790} height={570} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.75} />
        <text x={1020} y={302} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.blue} letterSpacing={0.5}>
          参数研究设定
        </text>
        <line x1={1020} y1={320} x2={1730} y2={320} stroke={C.rule} strokeWidth={0.75} />
        <text x={1020} y={352} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          U10W · 局部精细模型
        </text>

        <text x={1020} y={444} fontFamily={F.sans} fontSize={56} fontWeight={500} fill={C.blue}>
          0.5 in
        </text>
        <rect x={1176} y={406} width={104} height={38} rx={2} fill="none" stroke={C.blue} strokeWidth={1} />
        <text x={1228} y={432} textAnchor="middle" fontFamily={F.sans} fontSize={17} fontWeight={500} fill={C.blue}>
          设定值
        </text>
        <text x={1020} y={484} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          初始最大面外偏移（分析设定）
        </text>

        <MiniPlate />
        <text x={1120} y={794} fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          缺陷方向取自照片
        </text>
        <text x={1730} y={796} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.dim}>
          #20 §3.2.1 / §10
        </text>
      </g>

      {/* 底部：对照关系的唯一结论 */}
      <g opacity={cIn} transform={`translate(0 ${(1 - cIn) * 10})`}>
        <text x={960} y={878} textAnchor="middle" fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text}>
          两个数字属于两个不同的节点，不能互相代入。
        </text>
        <text x={960} y={912} textAnchor="middle" fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          0.69–0.81 in 是照片测量；0.5 in 是模型初始偏移设定。
        </text>
      </g>
    </Sheet>
  );
};



