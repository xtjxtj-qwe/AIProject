import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";
import { C, EASE, F, T } from "../theme";

/**
 * S04 三级递进：全桥 → 单榀 → U10 East 节点板（T06 第三轮补正）。
 *
 * 三个跨镜/跨层约束，本文件为它们服务：
 *
 * 1) S03→S04（全桥层）：L1 沿用 S03 末帧取景常量（pan 后 x=−50、w=1760、y=306、h=164），
 *    第 8 榀 U10 落在屏幕 x=955.71，与 S03 末帧 U10 框同一屏幕位置与尺寸。
 *
 * 2) L2→L3（镜头内）：L2 单榀的 U10 上弦节点被显式放在 (955.71, 400)。
 *    L3 的自由边上端点在该节点处开始（78 帧，倍率 0.86），由同一组变换推进到
 *    S05 的位置（720, 306，倍率 1.00）。推进是帧驱动的相机变换（translate+scale），
 *    板与杆件在同一组内，相对关系恒定；不靠"两个图层各自静止再交叉淡化"。
 *
 * 3) S04→S05（节点板层）：末帧 L3 与 S05 首帧完全同构 ——
 *    translate(720,306) scale(1) translate(-300,-130) ≡ translate(420,176)，同一个 <GussetEnd>。
 *    铆钉阵列在同一块板上由 8 列×9 行（r=3.2）过渡到 4 列×9 行（r=2.6），末帧与 S05 逐点一致。
 */

const OX = 420; // S05 MeasureSteps.RefLine 的放置
const OY = 176;
const BOW = 64; // 与 S05 相同的挠度
const AX = OX + EDGE_X; // 720：末帧自由边屏幕 x
const EDGE_MID = (EDGE_TOP + EDGE_BOT) / 2; // 261（局部）
const MIDY = OY + EDGE_MID; // 437：末帧自由边中点屏幕 y
const AY_TOP = OY + EDGE_TOP; // 306：末帧自由边上端点屏幕 y

/** U10 上弦节点的屏幕坐标（L1 第 8 榀框中心 = L2 上弦节点 = L3 起点锚） */
const NODE_X = -50 + (8 / 14) * 1760; // 955.71
const NODE_Y = 400; // L2 上弦 y

const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const NodeLayers: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- 三级图层 ----------
  const l1 = fade(frame, 0, 6) * (1 - fade(frame, 34, 44));
  const l2 = fade(frame, 34, 46) * (1 - fade(frame, 118, 136));
  const l3 = fade(frame, 78, 90);
  // 说明面板与上弦标注在推进完成后出现，避免推进期与移动中的板件重叠
  const lPanel = fade(frame, 132, 147);
  const uDash = lin(frame, 10, 30); // U10 框虚线巡回（整 4 个周期，首末相位相同）

  // ---------- 第二级：构件逐个高亮（升起 / 退出，结束即恢复普通状态） ----------
  const hiChord = fade(frame, 30, 38) * (1 - fade(frame, 40, 46));
  const hiComp = fade(frame, 46, 52) * (1 - fade(frame, 56, 62));
  const hiTens = fade(frame, 62, 68) * (1 - fade(frame, 70, 74));
  const l2Stroke = 1.2;
  const chordW = 1.6 + 0.9 * hiChord;

  // ---------- 第三级：相机推进（帧驱动的 translate + scale） ----------
  // camT 0→1：78 帧锚在 L2 的 U10 上弦节点，138 帧落到 S05 的位置
  const camT = lin(frame, 78, 138);
  const s = 0.86 + 0.14 * camT; // 倍率 0.86 → 1.00（末帧与 S05 同尺度）
  const Px = NODE_X + (AX - NODE_X) * camT; // 自由边端点屏幕 x：955.71 → 720
  const PyTop = NODE_Y + (AY_TOP - NODE_Y) * camT; // 自由边上端点屏幕 y：400 → 306

  // ---------- 第三级：铆钉阵列过渡（同一块板，8 列 × 9 行 → 4 列 × 9 行） ----------
  const rvT = lin(frame, 104, 138);
  const P8 = [88, 113, 138, 163, 188, 213, 238, 263]; // 8 列（等距 25）
  const P4 = [108, 148, 188, 228]; // 4 列（等距 40，与 S05 的默认列完全相同）
  const rivetCols = P8.map((v, i) => {
    const keep = i % 2 === 0;
    const target = keep ? P4[i / 2] : v;
    return v + (target - v) * rvT;
  });
  const rivetColOpacity = P8.map((_, i) => (i % 2 === 0 ? 1 : 1 - rvT));
  const rivetR = 3.2 - 0.6 * rvT; // 3.2 → 2.6（与 S05 相同）

  // ---------- 第三级：受压斜杆接入与收束 ----------
  // 端点落在板左上角 (74, 130)，不悬空；方向承 L2（自节点向左下）
  const compLeg = fade(frame, 78, 84) * (1 - fade(frame, 118, 136));

  // ---------- 第三级：端部高亮（蓝 → 白，避免切点突跳） ----------
  const edgeHi = fade(frame, 126, 136) * (1 - fade(frame, 138, 149));

  // ---------- 第二级几何 ----------
  const w2 = 1000;
  const x0 = NODE_X - 2 * (w2 / 4); // 455.71：节点恰在 955.71
  const top2 = NODE_Y;
  const h2 = 220 + 40 * fade(frame, 36, 86);
  const bot2 = top2 + h2;
  const nodeX = NODE_X;

  // ---------- 第三级派生（由相机推出，不对任何坐标写死复用） ----------
  const chordLeftX = Px + (0 - EDGE_X) * s; // 上弦块左端
  const chordTopY = PyTop + (44 - EDGE_TOP) * s; // 上弦块上沿
  const edgeBotY = PyTop + (EDGE_BOT - EDGE_TOP) * s; // 自由边下端点

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="从这个节点往里看，是一块板"
      footnote="内侧/外侧为构件方位，东西为结构分区；本页为解释性重绘，不含现场影像。"
      delay={0}
    >
      {/* ================= 第一级：全桥（与 S03 末帧同一取景） ================= */}
      <g opacity={l1}>
        <Truss x={-50} y={306} w={1760} h={164} panels={14} strokeWidth={1.6} opacity={0.85} />
        {/* U10 框：屏幕位置与尺寸承自 S03 末帧（中心 955.71, 383.5；132×173） */}
        <rect
          x={NODE_X - 66}
          y={297}
          width={132}
          height={173}
          fill="none"
          stroke={C.blue}
          strokeWidth={1.4}
          strokeDasharray="5 4"
          strokeDashoffset={-36 * uDash}
        />
        <text x={100} y={286} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          全桥
        </text>
      </g>

      {/* ================= 第二级：单榀（U10 节点落在 955.71） =================
          推进期与 L3 同步平移：节点锚点始终钉在板上端点，杆件与板的相对关系不散 */}
      <g opacity={l2} transform={`translate(${Px - NODE_X} ${PyTop - NODE_Y})`}>
        <Truss x={x0} y={top2} w={w2} h={h2} panels={4} strokeWidth={l2Stroke} />

        {/* 上弦杆：基线 1.6px，30–46 帧加粗到 2.5px */}
        <line x1={x0 - 8} y1={top2} x2={x0 + w2 + 8} y2={top2} stroke={C.text} strokeWidth={chordW} />

        {/* 受压斜杆：C.sub 1.8px → C.text 2.5px */}
        <line
          x1={nodeX}
          y1={top2}
          x2={nodeX - 250}
          y2={bot2}
          stroke={hiComp > 0.5 ? C.text : C.sub}
          strokeWidth={1.8 + 0.7 * hiComp}
        />

        {/* 受拉斜杆：虚线，强调用既定虚线编码 */}
        <line
          x1={nodeX}
          y1={top2}
          x2={nodeX + 250}
          y2={bot2}
          stroke={hiTens > 0.5 ? C.text : C.sub}
          strokeWidth={1.8 + 0.7 * hiTens}
          strokeDasharray="10 7"
        />

        <g opacity={hiChord}>
          <text x={x0} y={top2 - 28} fontFamily={F.sans} fontSize={T.minFact} fill={C.text}>
            上弦杆
          </text>
        </g>
        <g opacity={hiComp}>
          <text x={nodeX - 330} y={bot2 + 30} fontFamily={F.sans} fontSize={T.minFact} fill={C.text}>
            受压斜杆
          </text>
          <text x={nodeX - 330} y={bot2 + 58} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
            实线加粗 = 受压侧
          </text>
        </g>
        <g opacity={hiTens}>
          <text x={nodeX + 90} y={bot2 + 30} fontFamily={F.sans} fontSize={T.minFact} fill={C.text}>
            受拉斜杆
          </text>
          <text x={nodeX + 90} y={bot2 + 58} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
            虚线 = 受拉侧
          </text>
        </g>
      </g>

      {/* ================= 第三级：U10 East 节点板（同一组相机变换） ================= */}
      <g opacity={l3}>
        <g transform={`translate(${Px} ${PyTop}) scale(${s}) translate(${-EDGE_X} ${-EDGE_TOP})`}>
          <GussetEnd bow={BOW} rivetCols={rivetCols} rivetR={rivetR} rivetColOpacity={rivetColOpacity} />

          {/* 受压斜杆接入：端点落在板左上角 (74,130)，118–136 帧收束退出 */}
          <line
            x1={74}
            y1={EDGE_TOP}
            x2={-150}
            y2={330}
            stroke={C.sub}
            strokeWidth={1.8}
            opacity={compLeg}
          />

          {/* 端部高亮：沿同一条弧线叠加，屏幕线宽恒为 2px；138–149 帧退回白色（露出下层 C.text 边） */}
          <path
            d={`M ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + BOW} ${EDGE_MID} ${EDGE_X} ${EDGE_BOT}`}
            fill="none"
            stroke={C.blue}
            strokeWidth={2 / s}
            opacity={edgeHi}
          />
        </g>

        {/* 自由边竖向参考线（未弯位置），端点随相机走 */}
        <line
          x1={Px}
          y1={PyTop - 30}
          x2={Px}
          y2={edgeBotY + 30}
          stroke={C.sub}
          strokeWidth={0.8}
          strokeDasharray="7 5"
          opacity={0.5 * l3}
        />

        {/* 上弦标注：跟随板件左上角 */}
        <g opacity={lPanel}>
          <line x1={chordLeftX} y1={chordTopY + 18 * s} x2={chordLeftX - 22} y2={chordTopY + 6} stroke={C.rule} strokeWidth={0.8} />
          <text
            x={chordLeftX - 26}
            y={chordTopY + 2}
            textAnchor="end"
            fontFamily={F.sans}
            fontSize={T.minFact}
            fill={C.sub}
          >
            上弦
          </text>
        </g>

        {/* 右侧说明面板（推进完成后淡入） */}
        <g opacity={lPanel}>
          <rect x={780} y={300} width={620} height={274} fill={C.panel} stroke={C.rule} strokeWidth={0.75} opacity={0.9} />

          <text x={812} y={338} fontFamily={F.mono} fontSize={T.minFact} fill={C.blue} letterSpacing={1.4}>
            U10
          </text>
          <text x={812} y={372} fontFamily={F.sans} fontSize={20} fill={C.text}>
            U10 East · 内侧（即西侧板）
          </text>
          <line x1={812} y1={394} x2={1368} y2={394} stroke={C.rule} strokeWidth={0.75} />

          <text x={812} y={430} fontFamily={F.sans} fontSize={T.minFact} fill={C.text}>
            端部 = 这页要测量的那条边
          </text>
          <line x1={AX + 6} y1={424} x2={778} y2={424} stroke={C.sub} strokeWidth={1} />

          <text x={812} y={486} fontFamily={F.sans} fontSize={T.minFact} fill={C.text} letterSpacing={1.2}>
            东西分区标识
          </text>
          <text x={812} y={516} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
            East 圆角 / West 切角：视觉分区标识，不代表结构差异
          </text>
        </g>
      </g>
    </Sheet>
  );
};




