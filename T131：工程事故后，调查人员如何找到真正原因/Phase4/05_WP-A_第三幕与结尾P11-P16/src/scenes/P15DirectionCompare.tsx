import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";
import { GREEN, ModelPanelWpa } from "../components/ModelPanelWpa";

/**
 * P15｜03:50–04:08｜方向对照
 *
 * 三列使用同一个 560×480 面板、同一个 y 基线、同一个箭头高度。
 * 只比较方向：平板→内侧；含弯曲→外侧；残骸观察→外侧。
 * 结论只支持“初始几何取为含弯曲”，不把它写成全过程模拟。
 */
export const P15DirectionCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const col1 = p(frame, [0, 22], [0.7, 1]);
  const col2 = p(frame, [8, 30], [0, 1]);
  const col3 = p(frame, [16, 38], [0, 1]);
  const arrow = p(frame, [56, 88], [0, 1]);
  const conclusion = p(frame, [88, 112], [0, 1]);
  const limit = p(frame, [32, 62], [0, 1]);

  return (
    <WpaFrame
      kicker="10 ｜ 方向检验 / DIRECTION TEST"
      title="方向对照：同一视角，三个方向"
      subtitle="平板 / 含弯曲 / 残骸观察：只比较方向，不比较渲染细节"
      footnote="依据：F10、F23、F24；NTSB #38 照片观察与 #20 C. SYNOPSIS。三列均为解释性模型/观察示意，不是真实事故复现。"
    >
      <g transform="translate(70 210)" opacity={col1}>
        <ModelPanelWpa
          mode="column"
          bowed={false}
          arrowProgress={arrow}
          title="平板模型"
          subtitle="条件A · 板面平直"
          prediction="预测：向桥内侧偏移"
          verdict="与残骸方向相反"
          accent={C.text}
        />
      </g>

      <g transform="translate(680 210)" opacity={col2}>
        <ModelPanelWpa
          mode="column"
          bowed
          arrowProgress={arrow}
          title="含弯曲模型"
          subtitle="条件B · 按照片弯曲"
          prediction="预测：向桥外侧偏移"
          verdict="与残骸方向一致"
          accent={C.text}
        />
      </g>

      <g transform="translate(1290 210)" opacity={col3}>
        <ModelPanelWpa
          mode="column"
          bowed
          arrowProgress={arrow}
          title="残骸观察"
          subtitle="坍塌后实物方向"
          prediction="观察：向桥外侧偏移"
          verdict="不是模型输出"
          accent={C.text}
        />
      </g>

      {/* 结论条 */}
      <g opacity={conclusion}>
        <rect x={96} y={736} width={1728} height={112} rx={2} fill={C.panel} stroke={GREEN} strokeWidth={1.2} />
        <rect x={96} y={736} width={8} height={112} fill={GREEN} />
        <text x={130} y={778} fontFamily={F.sans} fontSize={34} fontWeight={650} fill={GREEN}>
          方向一致
        </text>
        <text x={130} y={812} fontFamily={F.sans} fontSize={24} fill={C.text}>
          支持初始几何取为含弯曲
        </text>
        <text x={560} y={778} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          平板 → 内侧；含弯曲 → 外侧；残骸 → 外侧
        </text>
        <text x={560} y={812} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          方向一致不是全过程证明。
        </text>
        <text x={1778} y={778} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={GREEN}>
          DIRECTION / MATCH
        </text>
        <text x={1778} y={812} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={C.dim}>
          F10 / F23 / F24
        </text>
      </g>

      {/* 边界行：早出现、持续可读 */}
      <g opacity={limit}>
        <line x1={96} y1={884} x2={1824} y2={884} stroke={C.ruleHi} strokeWidth={0.8} />
        <text x={96} y={928} fontFamily={F.sans} fontSize={26} fontWeight={550} fill={C.text}>
          失稳后的行为需要动态求解
        </text>
        <text x={96} y={962} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          本片只做初始几何的方向检验，不把静力对比写成连续坍塌模拟。
        </text>
        <text x={1824} y={962} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={C.dim}>
          LIMIT / NOT A COLLAPSE SIMULATION
        </text>
      </g>
    </WpaFrame>
  );
};
