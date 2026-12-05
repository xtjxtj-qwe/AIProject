import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { C, EASE, F, T } from "../theme";

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

/** 四类统计：7 可检出 / 5 未见可检出 / 2 无法判定 / 2 无影像 —— 禁止合并、禁止改序 */
const GROUPS = [
  { key: "det", n: 7, label: "可检出位移", note: "受压侧" },
  { key: "none", n: 5, label: "未见可检出位移", note: "不等于绝对无变形" },
  { key: "unk", n: 2, label: "影像无法判定", note: "" },
  { key: "nop", n: 2, label: "无影像", note: "" },
];

/** 构图参数（方案 V1.5 §10） */
const CELL = 104;
const GAP = 20;
const X0 = 420;
const Y0 = 300;

/** 节奏参数（方案 V1.5 §10 · 任务单 §五 / 第二轮补正 §三） */
const CELL_STEP = 3.5;
const CELL_RAMP = 8;
/** 四组依次高亮：每组 12 帧窗口，前 8 帧起、后 4 帧落，任意时刻只有一组处于强调态 */
const HI_START = 56;
const HI_STEP = 12;
const HI_RISE = 8;
const HI_FALL = 4;
const TOTAL_LABEL_IN = 100;
const TOTAL_LABEL_FULL = 106;
const BAR_START = 126;
const BAR_END = 134;

/** 固定总数：全程恒定，不参与动画 */
const GRAND_TOTAL = 16;

/** 动态累计（已归类）：只显示 0 → 7 → 12 → 14 → 16 五个离散值，禁止出现"合计 7 个端部"这类中间总数 */
const CUM: [number, number][] = [
  [104, 0],
  [110, 7],
  [116, 12],
  [121, 14],
  [126, 16],
];
const cumulative = (f: number) => {
  let v = 0;
  for (const [at, n] of CUM) if (f >= at) v = n;
  return v;
};

/** 图例：起点 x=1180；计数右对齐 x=1520，使「网格 + 图例」整体视觉中心对齐画面中心 */
const LX = 1180;
const BLOCK = 22;
const LABEL_X = LX + BLOCK + 14;
const COUNT_X = 1520;
const ROW_Y = [340, 436, 532, 628];

export const EndGrid: React.FC = () => {
  const frame = useCurrentFrame();

  const cellStart = (i: number) => i * CELL_STEP;

  /** 每组高亮：12 帧窗口内 8 帧起、4 帧线性回落；窗口之间不重叠，结束后回普通态 */
  const hi = (gi: number) => {
    const s = HI_START + gi * HI_STEP;
    const rise = anim(frame, s, s + HI_RISE);
    const fall = interpolate(frame, [s + HI_RISE, s + HI_STEP], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return rise * (1 - fall);
  };

  const classIn = anim(frame, TOTAL_LABEL_IN, TOTAL_LABEL_FULL);
  const barIn = anim(frame, BAR_START, BAR_END);
  const legendIn = anim(frame, 4, 18);
  const classified = cumulative(frame);

  let idx = 0;
  const cells = GROUPS.flatMap((g, gi) =>
    Array.from({ length: g.n }).map(() => {
      const i = idx++;
      return { g, gi, i };
    })
  );

  return (
    <Sheet
      kicker="统计 ｜ DISTRIBUTION"
      title="16 个端部，7 处检出位移"
      footnote="统计口径来自照片检查记录：7 可检出 / 5 未见可检出 / 2 无法判定 / 2 无影像，合计 16。"
      delay={-10}
    >
      {/* 固定总数：全程恒定，与下方动态累计分开表达 */}
      <text
        x={1824}
        y={124}
        textAnchor="end"
        fontFamily={F.sans}
        fontSize={28}
        fontWeight={500}
        fill={C.text}
        letterSpacing={0.5}
      >
        {`合计 ${GRAND_TOTAL} 个端部`}
      </text>

      {/* 动态累计：标签与数值都和「合计」分开，避免中间帧读成中间总数 */}
      <g opacity={classIn}>
        <text x={LX} y={270} fontFamily={F.sans} fontSize={16} fill={C.sub}>
          已归类
        </text>
        <text
          x={LX + 62}
          y={270}
          fontFamily={F.mono}
          fontSize={18}
          fontWeight={700}
          fill={C.text}
        >
          {`${classified} / ${GRAND_TOTAL}`}
        </text>
      </g>

      {/* 16 格：逐格淡入 + 上移 4px */}
      <g>
        {cells.map(({ g, gi, i }) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = X0 + col * (CELL + GAP);
          const y = Y0 + row * (CELL + GAP);
          const appear = anim(frame, cellStart(i), cellStart(i) + CELL_RAMP);
          const lift = (1 - appear) * 4;
          const p = hi(gi);
          const det = g.key === "det";

          return (
            <g key={i} opacity={appear}>
              <rect
                x={x}
                y={y + lift}
                width={CELL}
                height={CELL}
                fill={det ? C.text : C.panel}
                fillOpacity={det ? 0.1 : 1}
                stroke={g.key === "nop" ? C.rule : det ? C.text : C.dim}
                strokeWidth={1 + 1.5 * p}
                strokeDasharray={g.key === "nop" ? "5 4" : undefined}
              />
              {g.key === "unk" ? (
                <g opacity={0.5}>
                  {Array.from({ length: 5 }).map((_, k) => (
                    <line
                      key={k}
                      x1={x + 11 + k * 21}
                      y1={y + lift + CELL}
                      x2={x + 11 + k * 21 + 42}
                      y2={y + lift}
                      stroke={C.dim}
                      strokeWidth={1}
                    />
                  ))}
                </g>
              ) : null}
              {det ? (
                <rect x={x} y={y + lift} width={8} height={CELL} fill={C.amber} opacity={0.85} />
              ) : null}
              {p > 0 ? (
                <rect
                  x={x}
                  y={y + lift}
                  width={CELL}
                  height={CELL}
                  fill={C.text}
                  opacity={0.05 * p}
                />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* 图例 + 计数 */}
      <g>
        {GROUPS.map((g, gi) => {
          const y = ROW_Y[gi];
          const p = hi(gi);
          return (
            <g key={g.key} opacity={legendIn * (0.7 + 0.3 * p)}>
              <rect
                x={LX}
                y={y - 18}
                width={BLOCK}
                height={BLOCK}
                fill={g.key === "det" ? C.text : C.panel}
                fillOpacity={g.key === "det" ? 0.1 : 1}
                stroke={g.key === "nop" ? C.rule : g.key === "det" ? C.text : C.dim}
                strokeWidth={1}
                strokeDasharray={g.key === "nop" ? "4 3" : undefined}
              />
              <text x={LABEL_X} y={y} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
                {g.label}
              </text>
              <text
                x={COUNT_X}
                y={y + 7}
                textAnchor="end"
                fontFamily={F.mono}
                fontSize={24}
                fontWeight={700}
                fill={g.key === "det" ? C.amber : C.text}
              >
                {g.n}
              </text>
              {g.note ? (
                <text x={LABEL_X} y={y + 28} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
                  {g.note}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>

      {/* 事实边界注记：与结论条同屏 */}
      <g opacity={barIn}>
        <text x={96} y={876} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          「未见可检出位移」只表示照片上看不出来，不等于该处绝对没有变形。
        </text>
      </g>

      {/* 底部结论条 */}
      <g opacity={barIn}>
        <rect x={96} y={908} width={2} height={52} fill={C.blue} />
        <text x={120} y={940} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text}>
          7 处检出位移；未见可检出 ≠ 无变形
        </text>
      </g>
    </Sheet>
  );
};
