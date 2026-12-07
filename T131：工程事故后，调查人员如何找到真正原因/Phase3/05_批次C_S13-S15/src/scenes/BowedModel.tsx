import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { HERO, ModelPanel } from "../components/ModelPanel";
import { EASE } from "../theme";

/**
 * S14 ｜ 含弯曲模型方向（210 帧 / 7s）
 *
 * 与 S13 共用 HERO 变换与 ModelPanel：唯一差别是 bowed=true。
 * 不翻转镜头、不改变观察方向、不缩放；硬切进入，位移向量同样 36 帧完成。
 */

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

export const BowedModel: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = anim(frame, 6, 22);
  const arrowP = anim(frame, 56, 92);
  const detailP = anim(frame, 92, 104);

  return (
    <Sheet
      kicker="方向检验 ｜ DIRECTION TEST"
      title="含弯曲模型 · 向桥外侧"
      subtitle="同一视角、同一尺度；只表现失稳起始"
      footnote="依据：NTSB #20 C. SYNOPSIS——按照片所示方向输入 U10W 节点板弯曲后，L9/U10W 受压斜杆上端转向桥外侧。本镜为解释性模型，不演示连续坍塌。"
    >
      <g
        opacity={inP}
        transform={`translate(${HERO.x} ${HERO.y + (1 - inP) * 16}) scale(${HERO.k})`}
      >
        <ModelPanel
          mode="hero"
          bowed
          arrowProgress={arrowP}
          detailOpacity={detailP}
          prediction="预测：向桥外侧偏移"
        />
      </g>
    </Sheet>
  );
};
