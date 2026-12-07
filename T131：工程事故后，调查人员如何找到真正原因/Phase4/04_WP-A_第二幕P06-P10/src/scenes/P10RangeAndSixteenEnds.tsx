import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";

const GROUPS = [
  { key: "det", n: 7, label: "检出", note: "受压侧", color: C.amber },
  { key: "none", n: 5, label: "未见", note: "不等于绝对无变形", color: C.sub },
  { key: "unk", n: 2, label: "无法判定", note: "", color: C.blue },
  { key: "nop", n: 2, label: "无影像", note: "", color: C.dim },
] as const;

const CELL = 100;
const GAP = 14;
const GX = 180;
const GY = 318;
const LEGEND_X = 774;
const ROW_Y = [350, 442, 534, 626];
const TOTAL = 16;

/**
 * P10｜02:38–02:58｜区间与 16 端统计
 *
 * 0.69–0.81 in 只描述照片测量范围；16 端按四类逐格落位：
 * 7 检出 / 5 未见 / 2 无法判定 / 2 无影像。图形格数与四类数字一一对应。
 */
export const P10RangeAndSixteenEnds: React.FC = () => {
  const frame = useCurrentFrame();

  const band = p(frame, [18, 104], [0, 1]);
  const chartTextIn = p(frame, [62, 118], [0, 1]);
  const chartCountIn = p(frame, [170, 205], [0, 1]);
  const chartLabelsOut = 1 - p(frame, [175, 190], [0, 1]);
  const chartText = chartTextIn * chartLabelsOut;
  const chartCount = chartCountIn * chartLabelsOut;
  const chartOut = 1 - p(frame, [190, 196], [0, 1]);
  const gridChrome = p(frame, [189, 195], [0, 1]);
  const cellBase = p(frame, [190, 195], [0, 1]);
  const direction = p(frame, [200, 240], [0, 1]);
  const legendIn = p(frame, [210, 255], [0, 1]);
  const totalIn = p(frame, [255, 315], [0, 1]);
  const footerIn = p(frame, [315, 380], [0, 1]);

  const axisX0 = 190;
  const axisX1 = 1210;
  const axisY = 560;
  const span = axisX1 - axisX0;
  const ratio = (v: number) => (v - 0.6) / 0.3;
  const bandX = axisX0 + span * ratio(0.69);
  const bandW = span * (ratio(0.81) - ratio(0.69));

  const cells = GROUPS.flatMap((g, gi) =>
    Array.from({ length: g.n }, () => ({ g, gi })),
  );

  return (
    <WpaFrame
      kicker="07 ｜ 分布"
      title="一个范围，十六个端部"
      subtitle="先看照片测量区间，再按四类逐格核对"
      footnote="区间为照片测量范围，不是 16 端同一读数，也不是模型设定值；「未见」不等于绝对无变形（F09–F12）。"
      footerOpacity={footerIn}
    >
      {/* 区间图：0.60–0.90 轴，0.69–0.81 用琥珀色带标出 */}
      <g opacity={chartOut}>
        <text x={96} y={246} fontFamily={F.sans} fontSize={S.micro} fill={C.sub} opacity={chartLabelsOut}>
          照片测量区间 / PHOTO-MEASURED RANGE
        </text>
        <line x1={axisX0} y1={axisY} x2={axisX1} y2={axisY} stroke={C.ruleHi} strokeWidth={1.4} />
        {[0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9].map((v) => {
          const x = axisX0 + span * ratio(v);
          const major = v === 0.6 || v === 0.7 || v === 0.8 || v === 0.9;
          return (
            <g key={v}>
              <line x1={x} y1={axisY - (major ? 12 : 7)} x2={x} y2={axisY + (major ? 12 : 7)} stroke={C.sub} strokeWidth={major ? 1.4 : 1} />
              {major ? (
                <text x={x} y={axisY + 42} textAnchor="middle" fontFamily={F.mono} fontSize={S.micro} fill={C.sub}>
                  {v.toFixed(2)}
                </text>
              ) : null}
            </g>
          );
        })}

        <rect x={bandX} y={axisY - 92} width={bandW * band} height={92} fill={C.amber} opacity={0.16} />
        <rect x={bandX} y={axisY - 92} width={bandW * band} height={92} fill="none" stroke={C.amber} strokeWidth={1.5} opacity={band > 0.98 ? 1 : 0.4} />
        <line x1={bandX} y1={axisY} x2={bandX} y2={axisY - 104} stroke={C.amber} strokeWidth={1.3} />
        <line x1={bandX + bandW} y1={axisY} x2={bandX + bandW} y2={axisY - 104} stroke={C.amber} strokeWidth={1.3} opacity={band > 0.98 ? 1 : 0.35} />

        <g opacity={chartText}>
          <text x={bandX + bandW / 2} y={axisY - 154} textAnchor="middle" fontFamily={F.mono} fontSize={64} fontWeight={650} fill={C.amber}>
            0.69–0.81 in
          </text>
          <text x={bandX + bandW / 2} y={axisY - 118} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fill={C.text}>
            照片测量范围
          </text>
          <text x={bandX + bandW / 2} y={axisY + 84} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            不是 16 端同一读数
          </text>
        </g>

        <g opacity={chartCount}>
          <text x={96} y={900} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
            轴：图纸测量的英寸刻度（示意）
          </text>
          <text x={96} y={938} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
            区间只说明照片测量的落点，不替代逐端检查。
          </text>
        </g>
      </g>

      {/* 4×4 网格：16 格逐格落位。先立起空网格，再逐格填充，避免切换瞬间空场 */}
      <g>
        <g opacity={gridChrome}>
          <text x={GX} y={270} fontFamily={F.sans} fontSize={32} fontWeight={650} fill={C.text}>
            16 端 · 逐格核对
          </text>
          <text x={GX} y={300} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            格数 = 类别数字；不合并、不改序
          </text>

          <g opacity={direction}>
            <line x1={GX + 382} y1={244} x2={GX + 442} y2={244} stroke={C.blue} strokeWidth={2} />
            <path d={`M ${GX + 368} 244 L ${GX + 382} 237 L ${GX + 382} 251 Z`} fill={C.blue} />
            <text x={GX + 454} y={250} fontFamily={F.sans} fontSize={S.micro} fill={C.blue}>
              朝西 · 受压侧
            </text>
          </g>
        </g>

        {cells.map(({ g, gi }, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = GX + col * (CELL + GAP);
          const y = GY + row * (CELL + GAP);
          const appear = p(frame, [205 + i * 3, 235 + i * 3], [0, 1]);
          const lift = (1 - appear) * 5;
          return (
            <g key={i} opacity={cellBase * (0.55 + 0.45 * appear)}>
              <rect
                x={x}
                y={y + lift}
                width={CELL}
                height={CELL}
                rx={3}
                fill={g.key === "det" ? C.amberSoft : C.panel}
                fillOpacity={g.key === "det" ? 0.34 : 0.9}
                stroke={g.key === "nop" ? C.dim : g.key === "det" ? C.amber : C.ruleHi}
                strokeWidth={g.key === "det" ? 2 : 1.2}
                strokeDasharray={g.key === "nop" ? "6 4" : undefined}
              />
              {g.key === "det" ? <rect x={x} y={y + lift} width={8} height={CELL} fill={C.amber} /> : null}
              {g.key === "unk" ? (
                <g opacity={0.55}>
                  {Array.from({ length: 5 }, (_, k) => (
                    <line key={k} x1={x + 8 + k * 19} y1={y + lift + CELL} x2={x + 8 + k * 19 + 43} y2={y + lift} stroke={C.dim} strokeWidth={1} />
                  ))}
                </g>
              ) : null}
              <text x={x + 12} y={y + lift + 30} fontFamily={F.mono} fontSize={18} fill={g.color}>
                {g.key === "det" ? "D" : g.key === "none" ? "N" : g.key === "unk" ? "?" : "—"}
              </text>
            </g>
          );
        })}

        {/* 图例：四类数字与格子一一对应，放在网格右侧近处 */}
        <g opacity={legendIn}>
          {GROUPS.map((g, gi) => {
            const y = ROW_Y[gi];
            return (
              <g key={g.key}>
                <rect x={LEGEND_X} y={y - 22} width={24} height={24} rx={2} fill={g.key === "det" ? C.amberSoft : C.panel} stroke={g.key === "nop" ? C.dim : g.key === "det" ? C.amber : C.ruleHi} strokeWidth={1.2} strokeDasharray={g.key === "nop" ? "5 3" : undefined} />
                <text x={LEGEND_X + 38} y={y} fontFamily={F.sans} fontSize={S.micro} fill={C.text}>
                  {g.label}
                </text>
                <text x={1788} y={y + 6} textAnchor="end" fontFamily={F.mono} fontSize={34} fontWeight={650} fill={g.color}>
                  {g.n}
                </text>
                {g.note ? (
                  <text x={LEGEND_X + 38} y={y + 30} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
                    {g.note}
                  </text>
                ) : null}
              </g>
            );
          })}
          <line x1={LEGEND_X} y1={690} x2={1790} y2={690} stroke={C.ruleHi} strokeWidth={1} />
          <text x={LEGEND_X} y={728} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            7 处检出均在受压侧
          </text>
        </g>

        <g opacity={totalIn}>
          <text x={GX} y={850} fontFamily={F.mono} fontSize={30} fontWeight={650} fill={C.text}>
            7 + 5 + 2 + 2 = 16
          </text>
          <text x={GX} y={886} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            每一格对应一个端部，不把“未见”改写成“无变形”。
          </text>
        </g>
      </g>
    </WpaFrame>
  );
};
