import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { BR } from "../lib/bridge";
import { BridgeElevation, Bracket } from "../components/BridgeElevation";
import { GussetB0 } from "../components/Gusset";
import { Truss } from "../components/Truss";
import { WpaFrame } from "../components/WpaFrame";
import { Tag } from "../components/Tag";

/**
 * P06｜01:26–01:44｜结构课
 *
 * 层级阅读：全桥（桁架所在）→ 单榀（杆件与节点）→ U10 节点板。
 * 三个词依次出现，前一层次退场后才出现下一层，不把“桁架/节点/节点板”同时堆在画面里。
 * 所有结构线均为程序化解释性重绘，不按真实比例，也不含现场影像。
 */
export const P06StructureLesson: React.FC = () => {
  const frame = useCurrentFrame();

  const bridgeOp = 1 - p(frame, [64, 88], [0, 1]);
  const trussOp = p(frame, [64, 88], [0, 1]) * (1 - p(frame, [252, 262], [0, 1]));
  const plateOp = p(frame, [252, 262], [0, 1]);

  const trussLabel = p(frame, [8, 38], [0, 1]) * (1 - p(frame, [86, 104], [0, 1]));
  const nodeLabel = p(frame, [118, 148], [0, 1]) * (1 - p(frame, [238, 252], [0, 1]));
  const plateLabel = p(frame, [270, 310], [0, 1]);
  const plateNote = p(frame, [320, 370], [0, 1]);
  const hookIn = 1;
  const layerIndex = frame < 88 ? 1 : frame < 262 ? 2 : 3;

  const nodeX = 960;
  const nodeY = 420;

  return (
    <WpaFrame
      kicker="03 ｜ 结构课"
      title="荷载最后落在哪里"
      subtitle="从一榀桁架，走到杆件交汇的那块板"
      footnote="全桥、单榀与节点板均为项目自绘解释图，不按真实比例，不含现场影像；构件命名沿用 NTSB 公开资料与 Phase 3 已验收结构语言（F05/F06）。"
      headerOpacity={hookIn}
      footerOpacity={p(frame, [120, 180], [0, 1])}
    >
      {/* 全桥层：保留 P02/P03 的立面语言，只把注意力收束到桥面桁架 */}
      <g opacity={bridgeOp}>
        <BridgeElevation
          reveal={1}
          mainHighlight={0.25 * p(frame, [0, 60], [0, 1])}
          showRiver
          showRiverLabel
          showPiers
          showCars
          carFrame={frame * 0.4}
          opacity={0.92}
        />
        <g opacity={trussLabel}>
          <Bracket x0={BR.trussX0} x1={BR.trussX1} y={536} progress={1} color={C.amber} dir={-1} thickness={2} />
          <Tag x={(BR.trussX0 + BR.trussX1) / 2} y={578} text="桁架" color={C.amber} align="center" fontSize={30} opacity={trussLabel} />
          <text x={BR.trussX1 + 18} y={540} fontFamily={F.sans} fontSize={S.micro} fill={C.sub} opacity={0.8}>
            桥面下的承重骨架
          </text>
        </g>
      </g>

      {/* 单榀层：一个节间一个节间地读，节点落在第 4 个竖杆上 */}
      <g opacity={trussOp}>
        <Truss x={160} y={420} w={1600} h={260} panels={8} strokeWidth={2.2} />
        <g opacity={nodeLabel}>
          <circle cx={nodeX} cy={nodeY} r={17} fill={C.bg} stroke={C.amber} strokeWidth={2.2} />
          <circle cx={nodeX} cy={nodeY} r={4.5} fill={C.amber} />
          <line x1={nodeX + 18} y1={nodeY - 18} x2={nodeX + 92} y2={nodeY - 62} stroke={C.amber} strokeWidth={1.4} />
          <text x={nodeX + 104} y={nodeY - 66} fontFamily={F.sans} fontSize={34} fontWeight={650} fill={C.amber}>
            节点
          </text>
          <text x={nodeX + 104} y={nodeY - 30} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            杆件在这里交汇
          </text>
        </g>
        <text x={160} y={370} fontFamily={F.sans} fontSize={S.micro} fill={C.sub} opacity={0.85}>
          单榀 · 8 个节间（拓扑示意）
        </text>
        <text x={160} y={748} fontFamily={F.sans} fontSize={S.micro} fill={C.dim} opacity={0.9}>
          上弦 / 下弦 / 竖杆 / 斜杆
        </text>
      </g>

      {/* 节点板层：同一块 U10 内侧板，只留两条构件标签 */}
      <g opacity={plateOp}>
        <GussetB0
          camera={{ scale: 1.5, anchorB0: { x: 760, y: 430 }, anchorScreen: { x: 1120, y: 590 } }}
          bow={0}
          members={false}
          edgeColor={C.text}
        />
        {/* 受压斜杆：从板左上方进入，作为“构件”而非第二块板 */}
        <polygon points="600,365 660,365 548,770 492,770" fill={C.panel} stroke={C.sub} strokeWidth={1.4} opacity={0.95} />
        <line x1={600} y1={392} x2={520} y2={392} stroke={C.rule} strokeWidth={0.8} opacity={0.8} />
        <g opacity={plateNote}>
          <line x1={560} y1={500} x2={460} y2={548} stroke={C.blue} strokeWidth={1.3} />
          <text x={452} y={540} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.blue}>
            受压斜杆
          </text>
          <line x1={786} y1={812} x2={722} y2={870} stroke={C.sub} strokeWidth={1.3} />
          <text x={722} y={878} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            内侧板
          </text>
        </g>
        <g opacity={plateLabel}>
          <line x1={1250} y1={600} x2={1170} y2={586} stroke={C.amber} strokeWidth={1.5} />
          <text x={1264} y={596} fontFamily={F.sans} fontSize={38} fontWeight={650} fill={C.amber}>
            节点板
          </text>
          <text x={1264} y={634} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            杆件交汇处的连接件
          </text>
          <text x={1264} y={672} fontFamily={F.mono} fontSize={S.micro} fill={C.dim}>
            U10 · 内侧 / 受压侧
          </text>
        </g>
      </g>

      {/* 首帧不空：全桥已可见；这个角标只做说明，不替代结构 */}
      <text x={96} y={956} fontFamily={F.sans} fontSize={S.micro} fill={C.dim} opacity={0.9}>
        结构层级 {layerIndex} / 3
      </text>
    </WpaFrame>
  );
};
