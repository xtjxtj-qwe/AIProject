import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { Minimap } from "../components/Minimap";
import { C, EASE, F, T } from "../theme";

/**
 * 整桥定位。
 * 事实边界：示意图不按比例；文字只出现桥长与坍塌段长度两个已核实数字。
 */
export const BridgeOverview: React.FC = () => {
  const frame = useCurrentFrame();

  // 相机沿轴平移：整段缓慢右移，制造"扫描"感
  const pan = interpolate(frame, [0, 120], [0, -46], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // 目标框生长（12 帧）
  const box = interpolate(frame, [26, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const dim = interpolate(frame, [8, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const label = interpolate(frame, [40, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const BX = 140;
  const BW = 1640;
  const DECK = 512;
  const TH = 152;

  // 目标节点位置（示意，不对应真实里程）
  const targetX = 1016;
  const targetW = (BW / 14) * 1.05;
  const targetH = TH + 32;
  const perim = 2 * (targetW + targetH);

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="问题不在整座桥，而在一个节点"
      subtitle="全长 1,907 英尺的钢桁架桥，坍塌段约 1,000 英尺"
      footnote="桥长与坍塌段长度取自事故调查记录；本图为结构示意，杆件数与间距不按真实比例绘制。"
      delay={0}
    >
      <g transform={`translate(${pan} 0)`}>
        {/* 河面 */}
        <g opacity={0.5}>
          {[812, 836, 862, 890, 920].map((y, i) => (
            <line
              key={y}
              x1={BX - 40 + i * 18}
              y1={y}
              x2={BX + BW + 40}
              y2={y}
              stroke={C.rule}
              strokeWidth={0.8}
            />
          ))}
        </g>

        {/* 桥墩 */}
        {[352, 1180].map((px) => (
          <g key={px}>
            <rect x={px - 18} y={DECK + TH} width={36} height={824 - (DECK + TH)} fill={C.panel} stroke={C.sub} strokeWidth={1.1} />
            <line x1={px - 30} y1={824} x2={px + 30} y2={824} stroke={C.sub} strokeWidth={1.4} />
          </g>
        ))}

        <Truss x={BX} y={DECK} w={BW} h={TH} panels={14} strokeWidth={1.5} />

        {/* 全长标注 */}
        <g opacity={dim}>
          <line x1={BX} y1={404} x2={BX + BW} y2={404} stroke={C.sub} strokeWidth={1} />
          <line x1={BX} y1={396} x2={BX} y2={412} stroke={C.sub} strokeWidth={1} />
          <line x1={BX + BW} y1={396} x2={BX + BW} y2={412} stroke={C.sub} strokeWidth={1} />
          <text x={BX} y={390} fontFamily={F.mono} fontSize={15} fill={C.sub} textAnchor="start">
            1,907 ft ／ 581 m
          </text>
        </g>

        {/* 坍塌段标注 */}
        <g opacity={dim}>
          <line x1={980} y1={682} x2={BX + BW} y2={682} stroke={C.sub} strokeWidth={1} strokeDasharray="6 4" />
          <line x1={980} y1={674} x2={980} y2={690} stroke={C.sub} strokeWidth={1} />
          <line x1={BX + BW} y1={674} x2={BX + BW} y2={690} stroke={C.sub} strokeWidth={1} />
          <text x={BX + BW} y={712} textAnchor="end" fontFamily={F.mono} fontSize={T.minFact} fill={C.sub}>
            坍塌段 ≈ 1,000 ft
          </text>
        </g>

        {/* 目标节点框：图面蓝，12 帧生长 */}
        <g opacity={box}>
          <rect
            x={targetX - targetW / 2}
            y={DECK - 16}
            width={targetW}
            height={targetH}
            fill="none"
            stroke={C.blue}
            strokeWidth={1.6}
            strokeDasharray={`${perim * box} ${perim}`}
          />
          <line
            x1={targetX}
            y1={DECK - 16}
            x2={targetX}
            y2={340}
            stroke={C.blue}
            strokeWidth={1}
            strokeDasharray="4 4"
            opacity={box}
          />
        </g>

        <g opacity={label}>
          <text x={targetX + 14} y={326} fontFamily={F.mono} fontSize={20} fontWeight={700} fill={C.blue}>
            U10
          </text>
          <text x={targetX + 14} y={350} fontFamily={F.sans} fontSize={13} fill={C.sub}>
            主桁节点
          </text>
        </g>
      </g>

      <Minimap x={1496} y={296} w={328} h={116} center={0.62} span={0.1} progress={box} opacity={dim} />
    </Sheet>
  );
};
