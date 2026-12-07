import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";
import { MicroBadge, Tag } from "../components/Tag";

const BOARD = { x: 120, y: 220, w: 1220, h: 720 };
const PANEL = { x: 1380, y: 220, w: 420, h: 720 };

const DLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  color?: string;
  width?: number;
  opacity?: number;
}> = ({ x1, y1, x2, y2, progress, color = C.sub, width = 2, opacity = 1 }) => (
  <line
    x1={x1}
    y1={y1}
    x2={x2}
    y2={y2}
    stroke={color}
    strokeWidth={width}
    opacity={opacity}
    pathLength={1}
    strokeDasharray="1"
    strokeDashoffset={1 - progress}
  />
);

/**
 * P05｜01:08–01:26｜残骸
 *
 * 俯视程序化结构示意：两条弦杆、L9/U10W、U10 节点板、L11、桥墩。
 * 只标注分镜与事实矩阵列出的构件；断口只落在 U10 节点板，
 * 不凭视觉美观增加构件、断口或空间关系。位置为示意。
 */
export const P05Debris: React.FC = () => {
  const frame = useCurrentFrame();

  const boardIn = p(frame, [0, 30], [0, 1]);
  const grid = p(frame, [15, 70], [0, 1]);
  const chords = p(frame, [20, 90], [0, 1]);
  const diag = p(frame, [55, 155], [0, 1]);
  const pier = p(frame, [30, 100], [0, 1]);
  const plate = p(frame, [90, 160], [0, 1]);
  const breakLine = p(frame, [270, 335], [0, 1]);
  const deform = p(frame, [360, 425], [0, 1]);
  const panelIn = p(frame, [320, 390], [0, 1]);
  const badge = p(frame, [410, 460], [0, 1]);
  const endDim = p(frame, [520, 540], [0, 0.55]);

  const labels = [
    p(frame, [120, 145], [0, 1]),
    p(frame, [140, 165], [0, 1]),
    p(frame, [160, 185], [0, 1]),
    p(frame, [180, 205], [0, 1]),
    p(frame, [200, 225], [0, 1]),
    p(frame, [220, 245], [0, 1]),
  ];

  const arrowEnd = 950 - 90 * deform;

  return (
    <WpaFrame
      kicker="04 ｜ 物证"
      title="回到残骸"
      subtitle="先编号，再看断口和方向"
      footnote="构件命名依据 NTSB #11 / #38 / #20；俯视位置为程序化示意，不表示真实残骸坐标、构件数量或断裂顺序（F05/F06）。"
      footerOpacity={p(frame, [390, 450], [0, 1])}
    >
      <defs>
        <clipPath id="p05BoardClip">
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={4} />
        </clipPath>
        <pattern id="p05PierHatch" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="7" stroke={C.sub} strokeWidth="1.1" opacity="0.45" />
        </pattern>
      </defs>

      {/* 画板：P04 虚线框在这里变实、变宽 */}
      <rect
        x={BOARD.x}
        y={BOARD.y}
        width={BOARD.w}
        height={BOARD.h}
        rx={4}
        fill={C.bgDeep}
        fillOpacity={0.55}
        stroke={C.amber}
        strokeWidth={2}
        strokeDasharray="10 8"
        opacity={1 - boardIn}
      />
      <rect
        x={BOARD.x}
        y={BOARD.y}
        width={BOARD.w}
        height={BOARD.h}
        rx={4}
        fill={C.bgDeep}
        fillOpacity={0.55}
        stroke={C.ruleHi}
        strokeWidth={1.2}
        opacity={boardIn}
      />

      <g clipPath="url(#p05BoardClip)">
        {/* 坐标网格 */}
        <g opacity={grid}>
          {Array.from({ length: 21 }, (_, i) => (
            <line key={`gx${i}`} x1={BOARD.x + i * 60} y1={BOARD.y} x2={BOARD.x + i * 60} y2={BOARD.y + BOARD.h} stroke={C.sub} strokeWidth={0.6} opacity={0.10} />
          ))}
          {Array.from({ length: 13 }, (_, i) => (
            <line key={`gy${i}`} x1={BOARD.x} y1={BOARD.y + i * 60} x2={BOARD.x + BOARD.w} y2={BOARD.y + i * 60} stroke={C.sub} strokeWidth={0.6} opacity={0.10} />
          ))}
        </g>

        {/* 河面：只做空间背景，不代表残骸真实落点 */}
        <g opacity={grid}>
          <rect x={BOARD.x} y={820} width={BOARD.w} height={120} fill={C.bgDeep} opacity={0.55} />
          {[836, 858, 880, 902, 924].map((y, i) => (
            <line key={y} x1={BOARD.x + 20} y1={y} x2={BOARD.x + BOARD.w - 20} y2={y} stroke={C.sub} strokeWidth={1} opacity={0.12 + i * 0.02} />
          ))}
          <text x={1280} y={900} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
            河面
          </text>
        </g>

        <text x={BOARD.x + 20} y={BOARD.y + 34} fontFamily={F.sans} fontSize={S.micro} fill={C.dim} letterSpacing={1.4}>
          俯视 / 程序化重绘
        </text>

        {/* 桥墩：只画一个，作为方向锚 */}
        <g opacity={pier}>
          <rect x={222} y={660} width={36} height={200} fill="url(#p05PierHatch)" stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <line x1={222} y1={660} x2={258} y2={660} stroke={C.text} strokeWidth={2.2} />
        </g>

        {/* 上弦 / 下弦：连续画过 U10，断口只落在节点板 */}
        <DLine x1={240} y1={380} x2={1220} y2={380} progress={chords} color={C.text} width={3.2} />
        <DLine x1={240} y1={660} x2={1220} y2={660} progress={chords} color={C.sub} width={2.8} />

        {/* L9/U10W 与 L11：两条斜杆，端点停/起于节点板边缘 */}
        <DLine x1={820} y1={660} x2={940} y2={420} progress={diag} color={C.sub} width={2.6} />
        <DLine x1={1070} y1={420} x2={1180} y2={660} progress={diag} color={C.sub} width={2.6} />

        {/* U10 节点板 */}
        <g opacity={plate}>
          <polygon
            points="960,340 1060,340 1070,420 950,420"
            fill={C.blueSoft}
            fillOpacity={0.55}
            stroke={C.blue}
            strokeWidth={2}
          />
          <polygon points="960,340 1060,340 1070,420 950,420" fill="none" stroke={C.blue} strokeWidth={1} opacity={0.5} />
        </g>

        {/* 断口：12px 红色锯齿，只落在 U10 节点板 */}
        <g opacity={breakLine}>
          <polyline
            points="972,346 990,362 976,378 996,394 982,410"
            fill="none"
            stroke={C.red}
            strokeWidth={12}
            strokeLinejoin="miter"
            strokeLinecap="butt"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - breakLine}
          />
          <text x={940} y={330} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fontWeight={600} fill={C.red}>
            断口
          </text>
          <line x1={944} y1={338} x2={968} y2={348} stroke={C.red} strokeWidth={1.2} opacity={0.8} />
        </g>

        {/* 变形方向：箭头只表示方向，不表示位移量 */}
        <g opacity={deform}>
          <line x1={950} y1={400} x2={arrowEnd} y2={400} stroke={C.amber} strokeWidth={4} />
          <path d={`M ${arrowEnd + 12} 392 L ${arrowEnd} 400 L ${arrowEnd + 12} 408`} fill="none" stroke={C.amber} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
          <text x={arrowEnd - 8} y={438} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fontWeight={600} fill={C.amber}>
            变形方向
          </text>
        </g>

        {/* 六个构件标签：只列分镜与矩阵可确认的构件 */}
        <g opacity={labels[0]}>
          <line x1={812} y1={520} x2={892} y2={520} stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <circle cx={892} cy={520} r={3} fill={C.sub} />
          <Tag x={690} y={530} text="L9/U10W" color={C.text} fontSize={24} opacity={labels[0]} />
        </g>
        <g opacity={labels[1]}>
          <line x1={1050} y1={356} x2={1030} y2={372} stroke={C.blue} strokeWidth={1.2} opacity={0.8} />
          <Tag x={1050} y={330} text="U10" color={C.blue} fontSize={28} opacity={labels[1]} />
        </g>
        <g opacity={labels[2]}>
          <line x1={1130} y1={520} x2={1115} y2={520} stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <circle cx={1115} cy={520} r={3} fill={C.sub} />
          <Tag x={1130} y={530} text="L11" color={C.text} fontSize={24} opacity={labels[2]} />
        </g>
        <g opacity={labels[3]}>
          <line x1={340} y1={360} x2={340} y2={380} stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <Tag x={280} y={340} text="上弦" color={C.text} fontSize={24} opacity={labels[3]} />
        </g>
        <g opacity={labels[4]}>
          <line x1={340} y1={708} x2={340} y2={660} stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <Tag x={280} y={730} text="下弦" color={C.text} fontSize={24} opacity={labels[4]} />
        </g>
        <g opacity={labels[5]}>
          <line x1={230} y1={790} x2={240} y2={780} stroke={C.sub} strokeWidth={1.2} opacity={0.65} />
          <Tag x={138} y={810} text="桥墩" color={C.text} fontSize={24} opacity={labels[5]} />
        </g>

        {/* 读图提示：只做一次，避免在板面上堆叠 */}
        <g opacity={p(frame, [200, 260], [0, 1])}>
          <text x={1220} y={280} textAnchor="end" fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
            编号 → 断口 → 方向
          </text>
        </g>
      </g>

      {/* 右侧读图面板 */}
      <g opacity={panelIn}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill={C.panel} opacity={0.92} />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill="none" stroke={C.ruleHi} strokeWidth={1} />
        <text x={PANEL.x + 24} y={PANEL.y + 42} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.text}>
          读图顺序
        </text>
        <line x1={PANEL.x + 24} y1={PANEL.y + 58} x2={PANEL.x + PANEL.w - 24} y2={PANEL.y + 58} stroke={C.rule} strokeWidth={1} />

        <text x={PANEL.x + 24} y={PANEL.y + 108} fontFamily={F.mono} fontSize={28} fontWeight={700} fill={C.amber}>
          01
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 108} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          构件编号
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 140} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          先定位构件属于哪里
        </text>

        <text x={PANEL.x + 24} y={PANEL.y + 208} fontFamily={F.mono} fontSize={28} fontWeight={700} fill={C.red}>
          02
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 208} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          断口位置
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 240} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          红色锯齿标出板件断口
        </text>

        <text x={PANEL.x + 24} y={PANEL.y + 308} fontFamily={F.mono} fontSize={28} fontWeight={700} fill={C.amber}>
          03
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 308} fontFamily={F.sans} fontSize={26} fontWeight={600} fill={C.text}>
          变形方向
        </text>
        <text x={PANEL.x + 76} y={PANEL.y + 340} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          箭头只表示方向，不表示位移量
        </text>

        {/* U10 节点板细部：只重复同一块板，不新增构件 */}
        <rect x={PANEL.x + 24} y={PANEL.y + 388} width={PANEL.w - 48} height={280} rx={3} fill={C.bgDeep} stroke={C.rule} strokeWidth={1} />
        <text x={PANEL.x + 42} y={PANEL.y + 420} fontFamily={F.sans} fontSize={24} fontWeight={600} fill={C.blue}>
          U10 节点板
        </text>
        <polygon
          points={`${PANEL.x + 58},${PANEL.y + 486} ${PANEL.x + 154},${PANEL.y + 466} ${PANEL.x + 204},${PANEL.y + 548} ${PANEL.x + 118},${PANEL.y + 590} ${PANEL.x + 54},${PANEL.y + 540}`}
          fill={C.blueSoft}
          fillOpacity={0.4}
          stroke={C.blue}
          strokeWidth={1.8}
        />
        <polyline
          points={`${PANEL.x + 104},${PANEL.y + 476} ${PANEL.x + 124},${PANEL.y + 498} ${PANEL.x + 108},${PANEL.y + 516} ${PANEL.x + 130},${PANEL.y + 538} ${PANEL.x + 114},${PANEL.y + 556}`}
          fill="none"
          stroke={C.red}
          strokeWidth={7}
          strokeLinejoin="miter"
          opacity={breakLine}
        />
        <text x={PANEL.x + 222} y={PANEL.y + 506} fontFamily={F.sans} fontSize={S.micro} fill={C.red}>
          断口
        </text>
        <text x={PANEL.x + 42} y={PANEL.y + 632} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          板件位置与形态为示意
        </text>
      </g>

      <MicroBadge x={1800} y={970} text="位置为示意" color={C.amber} opacity={badge} align="right" />

      {/* 尾声只压暗，不做全黑，避免被误判为意外黑帧 */}
      <rect x={0} y={0} width={1920} height={1080} fill={C.bgDeep} opacity={endDim} />
    </WpaFrame>
  );
};
