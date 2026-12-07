import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { HERO, ModelPanel } from "../components/ModelPanel";
import { EASE } from "../theme";

/**
 * S13 ｜ 平板模型方向（180 帧 / 6s）
 *
 * 与 S14 共用 HERO 变换和 ModelPanel：唯一差别是 bowed=false。
 * 运动只做一件事——位移向量 0→目标长度，36 帧（1.2s）完成，随后定格；
 * 不演示失稳之后的连续过程。
 */

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

export const FlatModel: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = anim(frame, 6, 22);
  const arrowP = anim(frame, 56, 92);
  const detailP = anim(frame, 92, 104);

  return (
    <Sheet
      kicker="方向检验 ｜ DIRECTION TEST"
      title="平板模型 · 向桥内侧"
      subtitle="假定板面无既有弯曲；只表现失稳起始"
      footnote="依据：NTSB #20 C. SYNOPSIS——平板情形下，L9/U10W 受压斜杆上端向桥内侧偏移。本镜为解释性模型，只表现失稳起始，不演示连续坍塌。"
    >
      <g
        opacity={inP}
        transform={`translate(${HERO.x} ${HERO.y + (1 - inP) * 16}) scale(${HERO.k})`}
      >
        <ModelPanel
          mode="hero"
          bowed={false}
          arrowProgress={arrowP}
          detailOpacity={detailP}
          prediction="预测：向桥内侧偏移"
        />
      </g>
    </Sheet>
  );
};
