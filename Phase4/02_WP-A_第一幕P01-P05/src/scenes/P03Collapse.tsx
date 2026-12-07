import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { BR, MAIN_RANGE_M, TRUSS_RANGE_M } from "../lib/bridge";
import { WpaFrame } from "../components/WpaFrame";
import { BridgeElevation, Bracket, VDims } from "../components/BridgeElevation";
import { MicroBadge, Tag } from "../components/Tag";

/**
 * P03｜00:32–00:50｜坍塌示意
 *
 * 先框“桥面桁架坍塌范围约 305 m（三跨）”，再单独让其中约 139 m 的主跨
 * 下沉、断开、落向河面。相邻两跨只轻微下沉，不标“主跨”。
 * 本镜不出现任何真实坍塌影像。
 */
export const P03Collapse: React.FC = () => {
  const frame = useCurrentFrame();

  const collapse = p(frame, [190, 330], [0, 1]);
  const sag = p(frame, [210, 340], [0, 0.55]);
  const dust = p(frame, [290, 420], [0, 1]);
  const trussRange = p(frame, [0, 70], [0, 1]);
  const mainHighlight = p(frame, [0, 130], [0.9, 1]);
  const panelIn = p(frame, [20, 80], [0, 1]);
  const bars = p(frame, [80, 160], [0, 1]);
  const mainTagOld = 1 - p(frame, [60, 100], [0, 1]);
  const mainTagNew = p(frame, [90, 130], [0, 1]);
  const dropDim = p(frame, [260, 350], [0, 1]);
  const inspectionFade = 1 - p(frame, [0, 25], [0, 1]);
  const rulerFade = 1 - p(frame, [0, 40], [0, 1]);
  const badgeIn = p(frame, [30, 80], [0, 1]);
  const outro = p(frame, [505, 540], [1, 0.12]);
  const outroUi = p(frame, [505, 540], [1, 0]);

  const barW = 400;
  const mainBarW = (barW * MAIN_RANGE_M) / TRUSS_RANGE_M;

  return (
    <WpaFrame
      kicker="02 ｜ 坍塌"
      title="塌下去的是哪一段？"
      subtitle="先把“坍塌范围”和“落水主跨”分开"
      footnote="长度与落差取自 NTSB HWY07MH024 / HAR-08/03（F02）；桥跨与构件为程序化示意，不按真实比例，非现场影像。"
      footerOpacity={outroUi}
    >
      <BridgeElevation
        collapse={collapse}
        sag={sag}
        reveal={1}
        mainHighlight={mainHighlight}
        dust={dust}
        dustFrame={frame}
        showRiver
        showRiverLabel
        showCars
        carFrame={599 + frame}
        opacity={outro}
      />

      {/* 305 m：桥面桁架坍塌范围（三跨） */}
      <g opacity={trussRange * outroUi}>
        <Bracket x0={BR.trussX0} x1={BR.trussX1} y={486} progress={trussRange} color={C.amber} dir={-1} thickness={2.4} />
        <Tag
          x={BR.trussX0}
          y={454}
          text="桥面桁架坍塌范围约 305 m"
          sub="约 1,000 ft · 三跨"
          color={C.amber}
          align="left"
          fontSize={28}
          opacity={trussRange}
        />
      </g>

      {/* 139 m：其中落水主跨；括号常驻，作为 P04 取景框的形态种子 */}
      <Bracket x0={BR.mainX0} x1={BR.mainX1} y={816} progress={1} color={C.blue} dir={1} thickness={2.2} />
      <g opacity={mainTagOld * outroUi}>
        <Tag x={(BR.mainX0 + BR.mainX1) / 2} y={872} text="主跨约 139 m（456 ft）" color={C.blue} align="center" fontSize={28} />
      </g>
      <g opacity={mainTagNew * outroUi}>
        <Tag
          x={(BR.mainX0 + BR.mainX1) / 2}
          y={872}
          text="其中主跨约 139 m 落水"
          sub="约 456 ft · 主跨范围"
          color={C.blue}
          align="center"
          fontSize={28}
        />
        <line x1={BR.mainX0} y1={806} x2={BR.mainX0} y2={610} stroke={C.blue} strokeWidth={1} strokeDasharray="5 6" opacity={0.35} />
        <line x1={BR.mainX1} y1={806} x2={BR.mainX1} y2={610} stroke={C.blue} strokeWidth={1} strokeDasharray="5 6" opacity={0.35} />
      </g>

      {/* 落差 33 m，只绑定主跨，不绑定整段 305 m */}
      <g opacity={dropDim * outroUi}>
        <VDims x={1206} y0={BR.deckY} y1={BR.riverTop} progress={dropDim} color={C.amber} />
        <Tag x={1222} y={700} text="落差约 33 m" sub="约 108 ft" color={C.amber} fontSize={24} opacity={dropDim} />
      </g>

      {/* 两个范围对照：同一比例条，防止把 305 与 139 混为一谈 */}
      <g opacity={panelIn * outroUi}>
        <rect x={1282} y={196} width={542} height={252} rx={3} fill={C.panel} opacity={0.94} />
        <rect x={1282} y={196} width={542} height={252} rx={3} fill="none" stroke={C.ruleHi} strokeWidth={1} />
        <text x={1304} y={232} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          两个范围，不是一回事
        </text>

        <text x={1304} y={278} fontFamily={F.mono} fontSize={26} fontWeight={600} fill={C.amber}>
          305 m
        </text>
        <text x={1398} y={278} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          桥面桁架坍塌范围
        </text>
        <rect x={1304} y={290} width={barW} height={10} fill={C.rule} opacity={0.7} />
        <rect x={1304} y={290} width={barW * bars} height={10} fill={C.amber} opacity={0.9} />

        <text x={1304} y={344} fontFamily={F.mono} fontSize={26} fontWeight={600} fill={C.blue}>
          139 m
        </text>
        <text x={1398} y={344} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          其中主跨落水
        </text>
        <rect x={1304} y={356} width={barW} height={10} fill={C.rule} opacity={0.7} />
        <rect x={1304} y={356} width={mainBarW * bars} height={10} fill={C.blue} opacity={0.95} />

        <text x={1304} y={414} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          同一比例 · 两条量尺直接可比
        </text>
      </g>

      {/* P02 的受检标签与标尺在本镜退场，避免与范围信息抢层级 */}
      <g opacity={inspectionFade}>
        <rect x={1460} y={286} width={300} height={128} rx={3} fill={C.panel} opacity={0.92} />
        <rect x={1460} y={286} width={4} height={128} fill={C.amber} />
        <text x={1480} y={334} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          定期检查
        </text>
        <text x={1480} y={370} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          检查频率高于当时标准
        </text>
      </g>

      <g opacity={rulerFade}>
        <line x1={BR.x} y1={520} x2={BR.x + BR.totalW} y2={520} stroke={C.sub} strokeWidth={1.4} />
        <text x={BR.x + BR.totalW / 2} y={492} textAnchor="middle" fontFamily={F.sans} fontSize={28} fontWeight={500} fill={C.text}>
          全长 581 m（1,907 ft）
        </text>
      </g>

      <MicroBadge x={1800} y={520} text="示意，非现场影像" color={C.amber} opacity={badgeIn * outroUi} align="right" />
    </WpaFrame>
  );
};
