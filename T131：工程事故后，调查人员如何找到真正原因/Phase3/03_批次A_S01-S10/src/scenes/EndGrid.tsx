import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { C, EASE, F, T } from "../theme";

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** 四类统计：7 可检出 / 5 未见可检出 / 2 无法判定 / 2 无照片 —— 禁止合并 */
const GROUPS = [
  { key: "det", n: 7, label: "可检出位移", note: "受压侧" },
  { key: "none", n: 5, label: "未见可检出位移", note: "不等于绝对无变形" },
  { key: "unk", n: 2, label: "影像无法判定", note: "" },
  { key: "nop", n: 2, label: "无影像", note: "" },
];

export const EndGrid: React.FC = () => {
  const frame = useCurrentFrame();

  const CELL = 96;
  const GAP = 18;
  const X0 = 300;
  const Y0 = 300;

  // 16 格逐个出现，3 帧/格
  const cellStart = (i: number) => i * 3;

  const groupStart = 56;
  const hi = (gi: number) => {
    const s = groupStart + gi * 12;
    return anim(frame, s, s + 8);
  };

  const total = anim(frame, 111, 126);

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
      title="16 个端部，只有 7 个量得出来"
      footnote="统计口径来自照片检查记录：7 可检出 / 5 未见可检出 / 2 无法判定 / 2 无影像，合计 16。"
      delay={0}
    >
      {/* 网格 */}
      <g>
        {cells.map(({ g, gi, i }) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = X0 + col * (CELL + GAP);
          const y = Y0 + row * (CELL + GAP);
          const appear = anim(frame, cellStart(i), cellStart(i) + 6);
          const dim = 1 - 0.55 * Math.max(hi(0), hi(1), hi(2), hi(3)) * (1 - (gi === 0 && hi(0) > 0 ? 1 : 0));

          return (
            <g key={i} opacity={appear}>
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                fill={g.key === "det" ? C.text : C.panel}
                fillOpacity={g.key === "det" ? 0.1 : 1}
                stroke={g.key === "nop" ? C.rule : g.key === "det" ? C.text : C.dim}
                strokeWidth={1}
                strokeDasharray={g.key === "nop" ? "5 4" : undefined}
              />
              {g.key === "unk" ? (
                <g opacity={0.5}>
                  {Array.from({ length: 5 }).map((_, k) => (
                    <line key={k} x1={x + 10 + k * 20} y1={y + CELL} x2={x + 10 + k * 20 + 40} y2={y} stroke={C.dim} strokeWidth={1} />
                  ))}
                </g>
              ) : null}
              {g.key === "det" ? (
                <rect x={x} y={y} width={8} height={CELL} fill={C.amber} opacity={0.85} />
              ) : null}
            </g>
          );
        })}
      </g>

      {/* 图例 + 计数 */}
      <g>
        {GROUPS.map((g, gi) => {
          const y = 330 + gi * 92;
          const p = hi(gi);
          return (
            <g key={g.key} opacity={0.55 + 0.45 * p}>
              <rect
                x={1080}
                y={y - 16}
                width={18}
                height={18}
                fill={g.key === "det" ? C.text : C.panel}
                stroke={g.key === "nop" ? C.rule : C.dim}
                strokeWidth={1}
                strokeDasharray={g.key === "nop" ? "4 3" : undefined}
              />
              <text x={1110} y={y} fontFamily={F.sans} fontSize={15} fill={p > 0.5 ? C.text : C.sub}>
                {g.label}
              </text>
              <text
                x={1420}
                y={y}
                textAnchor="end"
                fontFamily={F.mono}
                fontSize={22}
                fontWeight={700}
                fill={p > 0.5 ? (g.key === "det" ? C.amber : C.text) : C.sub}
              >
                {g.n}
              </text>
              {g.note ? (
                <text x={1110} y={y + 24} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
                  {g.note}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>

      {/* 合计 */}
      <g opacity={total}>
        <line x1={1080} y1={706} x2={1440} y2={706} stroke={C.rule} strokeWidth={0.75} />
        <text x={1080} y={742} fontFamily={F.sans} fontSize={15} fill={C.sub}>
          合计
        </text>
        <text x={1440} y={744} textAnchor="end" fontFamily={F.mono} fontSize={28} fontWeight={700} fill={C.text}>
          16
        </text>
      </g>

      {/* 事实边界 */}
      <g opacity={total}>
        <text x={300} y={808} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          「未见可检出位移」只表示照片上看不出来，不等于该处绝对没有变形。
        </text>
      </g>
    </Sheet>
  );
};
