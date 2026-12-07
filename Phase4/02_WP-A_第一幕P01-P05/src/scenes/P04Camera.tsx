import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";
import { MicroBadge } from "../components/Tag";
import { BridgeElevation } from "../components/BridgeElevation";

/**
 * P04｜00:50–01:08｜摄像头的能与不能
 *
 * 抽象时间轴 + 摄像头符号 + 三个灰块画格。
 * “最初破坏”是一个空白虚线框，位于记录段之前；
 * 不伪造真实监控、不写具体秒数、不使用 M-11。
 */
export const P04Camera: React.FC = () => {
  const frame = useCurrentFrame();

  const morph = p(frame, [0, 80], [0, 1]);
  const fx = 794 + (620 - 794) * morph;
  const fy = 820 + (330 - 820) * morph;
  const fw = 392 + (920 - 392) * morph;
  const fh = 40 + (320 - 40) * morph;

  const cameraIn = p(frame, [30, 80], [0, 1]);
  const timeline = p(frame, [60, 130], [0, 1]);
  const emptyIn = p(frame, [50, 100], [0, 1]);
  const playhead = p(frame, [90, 220], [300, 560]);
  const frameA = p(frame, [120, 150], [0, 1]);
  const frameB = p(frame, [150, 180], [0, 1]);
  const frameC = p(frame, [180, 210], [0, 1]);
  const bracket = p(frame, [205, 265], [0, 1]);
  const callout = p(frame, [230, 290], [0, 1]);
  const pulse = p(frame, [230, 252, 276], [0, 1, 0]);
  const toBoard = p(frame, [450, 540], [0, 1]);
  const chromeOut = 1 - p(frame, [430, 490], [0, 1]);

  const boardX = 360 + (120 - 360) * toBoard;
  const boardY = 520 + (220 - 520) * toBoard;
  const boardW = 240 + (1220 - 240) * toBoard;
  const boardH = 135 + (720 - 135) * toBoard;

  const frames = [
    { x: 680, label: "A", o: frameA },
    { x: 950, label: "B", o: frameB },
    { x: 1220, label: "C", o: frameC },
  ];

  return (
    <WpaFrame
      kicker="03 ｜ 影像证据"
      title="摄像头拍到了什么？"
      subtitle="过程有画面，起点没有"
      footnote="摄像头符号、时间轴与画格均为程序化示意；未使用 M-11 原始监控，不写具体秒数（F04）。"
      footerOpacity={p(frame, [80, 140], [0, 1]) * chromeOut}
      headerOpacity={1}
    >
      <defs>
        <pattern id="p04Hatch" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="9" stroke={C.sub} strokeWidth="1.1" opacity="0.35" />
        </pattern>
      </defs>

      {/* P03 尾帧的桥体残影：只保留 30 帧，帮助观众把蓝色括号接到取景框 */}
      <g opacity={0.12 * (1 - p(frame, [0, 30], [0, 1]))}>
        <BridgeElevation
          collapse={1}
          sag={0.55}
          reveal={1}
          mainHighlight={1}
          dust={0.6}
          dustFrame={539}
          showRiver
          showRiverLabel={false}
          showCars={false}
        />
      </g>

      {/* 从 P03 主跨括号抬升、展开为摄像头取景框 */}
      <g opacity={chromeOut}>
        <rect x={fx} y={fy} width={fw} height={fh} rx={2} fill="none" stroke={C.blue} strokeWidth={2} opacity={0.9} />
        {[
          [fx, fy, 1, 1],
          [fx + fw, fy, -1, 1],
          [fx, fy + fh, 1, -1],
          [fx + fw, fy + fh, -1, -1],
        ].map(([x, y, sx, sy], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2={x + 26 * sx} y2={y} stroke={C.blue} strokeWidth={3} />
            <line x1={x} y1={y} x2={x} y2={y + 26 * sy} stroke={C.blue} strokeWidth={3} />
          </g>
        ))}
        <text x={fx + fw - 16} y={fy + 30} textAnchor="end" fontFamily={F.mono} fontSize={S.micro} fill={C.blue} opacity={p(frame, [50, 90], [0, 1])}>
          REC / 示意
        </text>
      </g>

      {/* 摄像头符号 */}
      <g opacity={cameraIn * chromeOut}>
        <rect x={168} y={382} width={196} height={124} rx={8} fill={C.panel} stroke={C.text} strokeWidth={2} />
        <rect x={204} y={362} width={72} height={22} rx={4} fill={C.panel} stroke={C.text} strokeWidth={2} />
        <circle cx={266} cy={444} r={38} fill={C.bgDeep} stroke={C.blue} strokeWidth={3} />
        <circle cx={266} cy={444} r={19} fill={C.blueSoft} stroke={C.blue} strokeWidth={2} />
        <circle cx={266} cy={444} r={5} fill={C.blue} />
        <circle cx={336} cy={404} r={7} fill={C.red} />
        <text x={350} y={412} fontFamily={F.mono} fontSize={S.micro} fill={C.red}>
          REC
        </text>
        <text x={168} y={548} fontFamily={F.sans} fontSize={S.label} fontWeight={500} fill={C.sub}>
          附近摄像头
        </text>
      </g>

      {/* 时间轴 */}
      <g opacity={chromeOut * timeline}>
        <line x1={300} y1={770} x2={300 + 1340 * timeline} y2={770} stroke={C.ruleHi} strokeWidth={2} opacity={0.9} />
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={300 + i * 111.6} y1={764} x2={300 + i * 111.6} y2={776} stroke={C.dim} strokeWidth={1.2} opacity={0.55} />
        ))}
        <line x1={340} y1={770} x2={600} y2={770} stroke={C.amber} strokeWidth={2.2} strokeDasharray="8 7" opacity={0.9} />
        <line x1={620} y1={770} x2={1480} y2={770} stroke={C.blue} strokeWidth={2.2} opacity={0.55} />
        <line x1={playhead} y1={650} x2={playhead} y2={790} stroke={C.amber} strokeWidth={2.4} />
        <path d={`M ${playhead - 7} 782 L ${playhead} 792 L ${playhead + 7} 782`} fill="none" stroke={C.amber} strokeWidth={2.2} />
        <text x={1620} y={748} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          时间 →
        </text>
      </g>

      {/* 空白虚线框：最初破坏 */}
      <g opacity={emptyIn * chromeOut}>
        <rect
          x={360}
          y={520}
          width={240}
          height={135}
          fill={C.bg}
          fillOpacity={0.5}
          stroke={C.amber}
          strokeWidth={2.2}
          strokeDasharray="9 7"
        />
        {pulse > 0.01 ? <rect x={352} y={512} width={256} height={151} fill="none" stroke={C.amber} strokeWidth={2} opacity={pulse * 0.4} /> : null}
        <text x={480} y={574} textAnchor="middle" fontFamily={F.sans} fontSize={S.label} fontWeight={600} fill={C.amber}>
          最初破坏
        </text>
        <text x={480} y={616} textAnchor="middle" fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.amber}>
          无影像
        </text>
      </g>

      {/* 三个抽象画格：灰块、扫描线、A/B/C，不伪造真实画面 */}
      {frames.map((f) => (
        <g key={f.label} opacity={f.o * chromeOut}>
          <rect x={f.x} y={520} width={230} height={130} fill={C.panel2} stroke={C.ruleHi} strokeWidth={1.4} />
          <rect x={f.x} y={520} width={230} height={130} fill="url(#p04Hatch)" opacity={0.5} />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={f.x + 8} y1={536 + i * 18} x2={f.x + 222} y2={536 + i * 18} stroke={C.sub} strokeWidth={0.8} opacity={0.18} />
          ))}
          <rect x={f.x + 10} y={532} width={36} height={26} fill={C.bg} opacity={0.75} />
          <text x={f.x + 28} y={552} textAnchor="middle" fontFamily={F.mono} fontSize={S.micro} fontWeight={600} fill={C.sub}>
            {f.label}
          </text>
          <line x1={f.x + 115} y1={630} x2={f.x + 115} y2={770} stroke={C.sub} strokeWidth={1} opacity={0.22} />
        </g>
      ))}

      {/* 记录段括号 */}
      <g opacity={bracket * chromeOut}>
        <line x1={660} y1={680} x2={660 + 820 * bracket} y2={680} stroke={C.blue} strokeWidth={2.2} />
        <line x1={660} y1={680} x2={660} y2={696} stroke={C.blue} strokeWidth={2.2} />
        <line x1={1480} y1={680} x2={1480} y2={696} stroke={C.blue} strokeWidth={2.2} opacity={bracket > 0.985 ? 1 : 0} />
        <text x={660} y={714} fontFamily={F.sans} fontSize={28} fontWeight={600} fill={C.blue}>
          记录了坍塌过程
        </text>
      </g>

      <MicroBadge x={1500} y={714} text="画格为示意" color={C.sub} opacity={p(frame, [180, 230], [0, 1]) * chromeOut} align="right" />

      {/* 解释句：只在此处出现一次，避免与旁白重复堆叠 */}
      <g opacity={callout * chromeOut}>
        <line x1={480} y1={660} x2={480} y2={820} stroke={C.amber} strokeWidth={1.2} strokeDasharray="5 6" opacity={0.6} />
        <text x={480} y={856} textAnchor="middle" fontFamily={F.sans} fontSize={30} fontWeight={500} fill={C.text}>
          视频记录的是结果，不是起点
        </text>
        <text x={480} y={896} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          过程可被看到；最初破坏没有被拍到
        </text>
      </g>

      {/* P04 → P05：空白虚线框扩展为残骸俯视板 */}
      <g opacity={toBoard}>
        <rect
          x={boardX}
          y={boardY}
          width={boardW}
          height={boardH}
          fill={C.bg}
          fillOpacity={0.25}
          stroke={C.amber}
          strokeWidth={2}
          strokeDasharray="10 8"
        />
      </g>
    </WpaFrame>
  );
};
