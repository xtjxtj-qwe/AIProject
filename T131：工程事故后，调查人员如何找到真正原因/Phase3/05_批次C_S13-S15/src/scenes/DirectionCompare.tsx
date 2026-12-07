import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { GREEN, ModelPanel } from "../components/ModelPanel";
import { C, EASE, F } from "../theme";

/**
 * S15 ｜ 方向对照（240 帧 / 8s）
 *
 * A08 三列并置：平板模型 / 含既有弯曲模型 / 残骸观察。
 * 三列使用同一列内坐标（560×480）、同一 y、同一 scale=1，箭头同在 rel y=252，
 * 因此方向可以直接横向比较。
 *
 * 节奏：三列入场 → 60–78 三支箭头同时生长（18 帧）→ 结论条 → 绿色徽章 132–191（60 帧，2s）→ 定格。
 * 结论只表达方向对照，不升级为“证明事故原因”。
 */

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

const PANELS = [
  { x: 96, title: "平板模型", subtitle: "假定板面无既有弯曲", bowed: false, prediction: "预测：向桥内侧偏移", verdict: "✕ 与残骸不符" },
  { x: 680, title: "含既有弯曲模型", subtitle: "按照片所示方向输入弯曲", bowed: true, prediction: "预测：向桥外侧偏移", verdict: "✓ 与残骸相符" },
  { x: 1264, title: "残骸观察", subtitle: "坍塌后实物的实际偏移方向", bowed: true, prediction: "实测：向桥外侧偏移", verdict: "观察基准" },
] as const;

const PANEL_Y = 216;

export const DirectionCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const arrowP = anim(frame, 60, 78);
  const barIn = anim(frame, 86, 100);
  const line2In = anim(frame, 100, 112);
  const limIn = anim(frame, 112, 124);

  const badgeIn = anim(frame, 132, 138);
  const badgeOut = interpolate(frame, [186, 192], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const badge = Math.min(badgeIn, badgeOut);

  return (
    <Sheet
      kicker="方向检验 ｜ DIRECTION TEST"
      title="模型预测方向 ≈ 残骸观察方向"
      subtitle="同一节点、两种初始几何，给出的方向相反；残骸只认同其中一个"
      footnote="依据：NTSB #20 C. SYNOPSIS——平板情形，上端向桥内侧偏移；按照片所示方向输入弯曲后，转向桥外侧，且与坍塌残骸的实物观察一致。"
    >
      {PANELS.map((p, i) => {
        const t = anim(frame, 10 + i * 12, 26 + i * 12);
        return (
          <g
            key={p.title}
            opacity={t}
            transform={`translate(${p.x} ${PANEL_Y + (1 - t) * 12})`}
          >
            <ModelPanel
              mode="column"
              bowed={p.bowed}
              arrowProgress={arrowP}
              title={p.title}
              subtitle={p.subtitle}
              prediction={p.prediction}
              verdict={p.verdict}
              verdictColor={p.verdict.startsWith("✕") ? C.dim : undefined}
            />
          </g>
        );
      })}

      {/* 结论条 */}
      <g opacity={barIn}>
        <rect x={96} y={730} width={1728} height={78} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.75} />
        <text x={116} y={762} fontFamily={F.sans} fontSize={17} fontWeight={500} fill={C.text}>
          两个模型给出相反方向；只有与照片弯曲一致的那个，和残骸对上了。
        </text>
      </g>

      <g opacity={line2In}>
        <text x={116} y={790} fontFamily={F.sans} fontSize={13} fill={C.sub}>
          这是方向对照，不是对事故全过程的复现。
        </text>
      </g>

      {/* 绿色结论徽章：132–191 共 60 帧 / 2s */}
      <g opacity={badge}>
        <rect x={1580} y={740} width={224} height={40} rx={2} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeWidth={1} />
        <text
          x={1692}
          y={766}
          textAnchor="middle"
          fontFamily={F.sans}
          fontSize={15}
          fontWeight={500}
          fill={GREEN}
        >
          ✓ 方向一致
        </text>
      </g>

      <g opacity={limIn}>
        <text x={96} y={838} fontFamily={F.sans} fontSize={13} fill={C.sub}>
          限制：本镜只表现失稳起始时的方向判断，不表现失稳之后的过程。
        </text>
      </g>
    </Sheet>
  );
};

