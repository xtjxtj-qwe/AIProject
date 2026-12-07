import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";
import { HERO, ModelPanelWpa } from "../components/ModelPanelWpa";

type Props = {
  bowed: boolean;
  code: string;
  condition: string;
  title: string;
  prediction: string;
  accent: string;
};

/**
 * P13 / P14 的唯一实现。
 *
 * 两镜的 HERO 变换、面板尺寸、箭头起点、轴线、字号全部相同；
 * 差别只有 `bowed`（初始几何）以及必须随条件变化的文字/角标颜色。
 */
export const ConditionShot: React.FC<Props> = ({
  bowed,
  code,
  condition,
  title,
  prediction,
  accent,
}) => {
  const frame = useCurrentFrame();
  const panelIn = p(frame, [0, 24], [0.7, 1]);
  const arrow = p(frame, [48, 96], [0, 1]);
  const noteIn = p(frame, [96, 120], [0, 1]);

  return (
    <WpaFrame
      kicker="10 ｜ 方向检验 / DIRECTION TEST"
      title={title}
      subtitle="同一节点、同一视角、同一尺度；只改变板面初始几何"
      footnote="依据：NTSB #20 C. SYNOPSIS。解释性模型，只表现失稳起始方向，不演示连续坍塌，也不是真实事故复现。"
    >
      {/* 条件角标：位置固定，不随 bowed 移动 */}
      <g opacity={panelIn}>
        <rect x={96} y={226} width={300} height={58} rx={2} fill={C.panel} stroke={accent} strokeWidth={1.2} />
        <rect x={96} y={226} width={7} height={58} fill={accent} />
        <text x={120} y={254} fontFamily={F.mono} fontSize={S.micro} fill={accent} letterSpacing={1.5}>
          {code}
        </text>
        <text x={120} y={276} fontFamily={F.sans} fontSize={24} fontWeight={550} fill={C.text}>
          {condition}
        </text>
      </g>

      {/* 两镜完全相同的 HERO 变换 */}
      <g transform={`translate(${HERO.x} ${HERO.y + (1 - panelIn) * 10}) scale(${HERO.k})`}>
        <ModelPanelWpa
          mode="hero"
          bowed={bowed}
          arrowProgress={arrow}
          opacity={panelIn}
          prediction={prediction}
          accent={C.text}
        />
      </g>

      {/* 右侧固定说明：不是第二个镜头参数，只是阅读提示 */}
      <g opacity={panelIn * 0.9}>
        <line x1={1546} y1={300} x2={1546} y2={700} stroke={C.ruleHi} strokeWidth={1} />
        <text x={1570} y={332} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          同一 HERO 变换
        </text>
        <text x={1570} y={362} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          560 × 480 面板坐标
        </text>
        <text x={1570} y={408} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          唯一变量
        </text>
        <text x={1570} y={438} fontFamily={F.sans} fontSize={24} fontWeight={550} fill={accent}>
          初始几何
        </text>
        <text x={1570} y={486} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          不改变镜头、尺度、
        </text>
        <text x={1570} y={514} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          坐标轴或构件大小
        </text>
      </g>

      <g opacity={noteIn}>
        <line x1={96} y1={902} x2={1824} y2={902} stroke={C.rule} strokeWidth={0.8} />
        <text x={96} y={944} fontFamily={F.sans} fontSize={24} fill={C.sub}>
          只表现失稳起始 · 不演示连续坍塌
        </text>
        <text x={1824} y={944} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          A / B 两镜并排核对，不以镜头角度制造差异
        </text>
      </g>
    </WpaFrame>
  );
};
