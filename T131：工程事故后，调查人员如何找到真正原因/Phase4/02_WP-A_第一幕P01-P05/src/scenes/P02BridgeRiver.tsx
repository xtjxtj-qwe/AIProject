import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { C, F, H, S, W } from "../theme";
import { p } from "../lib/anim";
import { BR } from "../lib/bridge";
import { WpaFrame } from "../components/WpaFrame";
import { BridgeElevation, Bracket } from "../components/BridgeElevation";
import { MicroBadge, Tag } from "../components/Tag";

/**
 * P02｜00:12–00:32｜桥与河
 *
 * 先用 USGS 2004 正射影像建立“桥在河上”的位置感，
 * 影像收缩为左上角位置窗，A01 拓扑重绘的全桥立面接管画面。
 * 本镜只出现 581 m 全长与 139 m 主跨，305 m 留到 P03。
 */
export const P02BridgeRiver: React.FC = () => {
  const frame = useCurrentFrame();

  const imgFade = p(frame, [0, 30], [0, 1]);
  const shrink = p(frame, [150, 260], [0, 1]);
  const imgX = 380 + (96 - 380) * shrink;
  const imgY = 70 + (210 - 70) * shrink;
  const imgW = 1160 + (360 - 1160) * shrink;
  const imgH = 870 + (270 - 870) * shrink;
  const push = p(frame, [30, 150], [1, 1.06]);
  const header = p(frame, [230, 280], [0, 1]);
  const reveal = p(frame, [255, 345], [0, 1]);
  const ruler = p(frame, [340, 410], [0, 1]);
  const mainRange = p(frame, [360, 430], [0, 1]);
  const inspection = p(frame, [470, 525], [0, 1]);
  const cardOut = 1 - p(frame, [150, 215], [0, 1]);
  const cardIn = p(frame, [20, 70], [0, 1]);
  const dotFade = 1 - p(frame, [0, 35], [0, 1]);

  const cx = imgX + imgW / 2;
  const cy = imgY + imgH / 2;

  return (
    <WpaFrame
      kicker="01 ｜ 桥与河"
      title="先看清它有多大"
      subtitle="一座每天都有车流经过的桥，横跨密西西比河"
      footnote="USGS 2004 正射影像（M-05，公有领域）｜立面拓扑参考 A01 与 NTSB 公开资料重绘；结构为示意，不按比例。"
      headerOpacity={header}
      footerOpacity={p(frame, [120, 180], [0, 1])}
    >
      <defs>
        <clipPath id="p02ImgClip">
          <rect x={imgX} y={imgY} width={imgW} height={imgH} />
        </clipPath>
      </defs>

      <g clipPath="url(#p02ImgClip)">
        <g opacity={imgFade}>
          <g transform={`translate(${cx} ${cy}) scale(${push}) translate(${-cx} ${-cy})`}>
            <image
              href={staticFile("wpa/usgs_2004_bridge.jpg")}
              x={imgX}
              y={imgY}
              width={imgW}
              height={imgH}
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
          <rect x={imgX} y={imgY} width={imgW} height={imgH} fill={C.bgDeep} opacity={0.24} />
          <rect x={imgX} y={imgY} width={imgW} height={imgH} fill="none" stroke={C.blue} strokeWidth={1.4} opacity={0.65} />
          <text x={imgX + 16} y={imgY + 32} fontFamily={F.mono} fontSize={S.micro} fill={C.text} opacity={0.85}>
            USGS 2004 · M-05
          </text>

          {/* 影像内的桥位十字，不做元数据表 */}
          <g opacity={0.9}>
            <line x1={imgX + imgW * 0.54} y1={imgY + imgH * 0.34} x2={imgX + imgW * 0.54} y2={imgY + imgH * 0.68} stroke={C.blue} strokeWidth={1.2} opacity={0.8} />
            <line x1={imgX + imgW * 0.42} y1={imgY + imgH * 0.53} x2={imgX + imgW * 0.68} y2={imgY + imgH * 0.53} stroke={C.blue} strokeWidth={1.2} opacity={0.8} />
            <circle cx={imgX + imgW * 0.54} cy={imgY + imgH * 0.53} r={4} fill={C.blue} />
          </g>
        </g>
      </g>

      {/* 大图时期的地点卡；影像收缩后让位给页眉 */}
      <g opacity={cardOut * cardIn}>
        <text x={420} y={300} fontFamily={F.sans} fontSize={72} fontWeight={600} fill={C.text} letterSpacing={1.2}>
          I-35W
        </text>
        <text x={422} y={356} fontFamily={F.sans} fontSize={30} fontWeight={400} fill={C.text} opacity={0.9}>
          密西西比河
        </text>
        <text x={422} y={404} fontFamily={F.mono} fontSize={S.label} fill={C.sub} letterSpacing={1.4}>
          Minneapolis · 2007
        </text>
      </g>

      {/* 全桥立面接管 */}
      <BridgeElevation
        reveal={reveal}
        mainHighlight={mainRange * 0.9}
        showRiver
        showRiverLabel
        showCars
        carFrame={frame}
        dust={0}
        opacity={0.98}
      />

      {/* 全长标尺 */}
      <g opacity={ruler}>
        <line x1={BR.x} y1={520} x2={BR.x + BR.totalW * ruler} y2={520} stroke={C.sub} strokeWidth={1.4} />
        <line x1={BR.x} y1={512} x2={BR.x} y2={528} stroke={C.sub} strokeWidth={1.4} />
        <line x1={BR.x + BR.totalW} y1={512} x2={BR.x + BR.totalW} y2={528} stroke={C.sub} strokeWidth={1.4} opacity={ruler > 0.985 ? 1 : 0} />
        <text x={BR.x + BR.totalW / 2} y={492} textAnchor="middle" fontFamily={F.sans} fontSize={28} fontWeight={500} fill={C.text}>
          全长 581 m（1,907 ft）
        </text>
      </g>

      {/* 主跨括号：只标 139 m，不出现 305 m */}
      <g opacity={mainRange}>
        <Bracket x0={BR.mainX0} x1={BR.mainX1} y={816} progress={mainRange} color={C.blue} dir={1} thickness={2.2} />
        <Tag
          x={(BR.mainX0 + BR.mainX1) / 2}
          y={872}
          text="主跨约 139 m（456 ft）"
          color={C.blue}
          align="center"
          fontSize={28}
          opacity={mainRange}
        />
      </g>

      <text x={BR.x + 10} y={570} fontFamily={F.sans} fontSize={S.label} fontWeight={600} fill={C.text} opacity={reveal}>
        I-35W
      </text>

      {/* 受检反差：只说检查事实，不引申为“检查没用” */}
      <g opacity={inspection}>
        <rect x={1460} y={286} width={300} height={128} rx={3} fill={C.panel} opacity={0.92} />
        <rect x={1460} y={286} width={4} height={128} fill={C.amber} />
        <rect x={1460} y={286} width={300} height={128} rx={3} fill="none" stroke={C.ruleHi} strokeWidth={1} />
        <circle cx={1500} cy={326} r={13} fill="none" stroke={C.amber} strokeWidth={2} />
        <path d="M 1494 326 L 1499 331 L 1507 321" fill="none" stroke={C.amber} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        <text x={1524} y={334} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          定期检查
        </text>
        <text x={1480} y={370} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          检查频率高于当时标准
        </text>
        <text x={1480} y={398} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          受检记录 · F03
        </text>
      </g>

      <MicroBadge x={96} y={968} text="位置说明影像，不代表结构" color={C.sub} opacity={p(frame, [300, 360], [0, 1])} />

      {/* P01 → P02 的定位点承接 */}
      <g opacity={dotFade}>
        <circle cx={1145} cy={704} r={26} fill="none" stroke={C.blue} strokeWidth={1.2} opacity={0.4} />
        <circle cx={1145} cy={704} r={6} fill={C.blue} />
      </g>
    </WpaFrame>
  );
};
