import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetEnd } from "../components/Gusset";
import { C, EASE, F, T } from "../theme";

/**
 * S04 三级递进：全桥 → 单榀 → U10 East 节点板（T06 二轮补正）。
 *
 * 两条跨镜交接是硬约束，本文件为它们服务：
 *
 * 1) S03→S04（全桥层）：L1 直接沿用 S03 末帧的取景常量（pan 后的 x=−50、w=1760、y=306、h=164），
 *    因此第 8 榀即 U10 落在屏幕 x=955.71，与 S03 末帧的 U10 框同一屏幕位置；
 *    框的尺寸也取 S03 的 132×173（step×1.05 × 竖向 173）。
 *
 * 2) S04→S05（节点板层）：L3 直接复用 S05 所用的 <GussetEnd bow={64}/>，
 *    放在与 S05 完全相同的 (420,176)，推近 0.86→0.93→1.00 以自由边中点 (720,437) 为锚。
 *    末帧 s=1.00 时 L3 与 S05 首帧是同一个组件、同一位置、同一参数 —— 板宽、铆钉阵列、
 *    自由边弧线全部天然重合，不靠"各画一块板再对齐端点"。
 *
 * 说明：推近区间的绝对值由 0.94/1.00/1.10 等比缩为 0.86/0.93/1.00，
 * 视觉幅度不变，但末帧倍率必须回到 1.00，否则与 S05 首帧（无缩放）必然差 10%。
 */

const OX = 420; // 与 S05 MeasureSteps.RefLine 相同
const OY = 176;
const BOW = 64; // 与 S05 相同的挠度
const AX = OX + EDGE_X; // 720：自由边屏幕 x
const EDGE_MID = (EDGE_TOP + EDGE_BOT) / 2; // 261（局部）
const MIDY = OY + EDGE_MID; // 437：自由边中点屏幕 y

const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const NodeLayers: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- 三级图层 ----------
  const l1 = fade(frame, 0, 6) * (1 - fade(frame, 34, 44));
  const l2 = fade(frame, 34, 46) * (1 - fade(frame, 86, 98));
  const l3 = fade(frame, 78, 90);
  const uDash = lin(frame, 10, 30); // U10 框虚线巡回（整 4 个周期，首末相位相同）

  // ---------- 第二级：构件逐个高亮（升起 / 退出，结束即恢复普通状态） ----------
  const hiChord = fade(frame, 30, 38) * (1 - fade(frame, 40, 46));
  const hiComp = fade(frame, 46, 52) * (1 - fade(frame, 56, 62));
  const hiTens = fade(frame, 62, 68) * (1 - fade(frame, 70, 74));
  const l2Stroke = 1.2;
  const chordW = 1.6 + 0.9 * hiChord;

  // ---------- 第三级：推近（末帧必须回到 1.00，与 S05 首帧同尺度） ----------
  const s = frame <= 96 ? 0.86 + 0.07 * fade(frame, 78, 96) : 0.93 + 0.07 * lin(frame, 96, 138);
  const edgeHi = fade(frame, 126, 138);

  // ---------- 第二级几何 ----------
  const x0 = 460;
  const w2 = 1000;
  const top2 = 400;
  const h2 = 220 + 40 * fade(frame, 36, 86);
  const bot2 = top2 + h2;
  const nodeX = x0 + 2 * (w2 / 4); // 960

  // ---------- 第三级派生（全部由 s 推出，不对任何坐标写死复用） ----------
  const edgeTopY = MIDY + (EDGE_TOP - EDGE_MID) * s;
  const edgeBotY = MIDY + (EDGE_BOT - EDGE_MID) * s;
  const plateLeftX = AX + (74 - EDGE_X) * s;
  const chordLeftX = AX + (0 - EDGE_X) * s;
  const chordTopY = MIDY + (44 - EDGE_MID) * s;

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
          x={-50 + (8 / 14) * 1760 - 66}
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

      {/* ================= 第二级：单榀（节点落在 960，与 U10 的 955.7 相差 4.3px） ================= */}
      <g opacity={l2}>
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

      {/* ================= 第三级：U10 East 节点板（复用 S05 的同一组件） ================= */}
      <g opacity={l3}>
        <g transform={`translate(${AX} ${MIDY}) scale(${s}) translate(${-EDGE_X} ${-EDGE_MID})`}>
          <GussetEnd bow={BOW} />
          {/* 端部高亮：沿同一条弧线叠加，线宽按 1/s 折算，屏幕上恒为 2px */}
          <path
            d={`M ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + BOW} ${EDGE_MID} ${EDGE_X} ${EDGE_BOT}`}
            fill="none"
            stroke={C.blue}
            strokeWidth={2 / s}
            opacity={edgeHi}
          />
        </g>

        {/* 自由边竖向参考线（未弯位置），端点随缩放走 */}
        <line
          x1={AX}
          y1={edgeTopY - 30}
          x2={AX}
          y2={edgeBotY + 30}
          stroke={C.sub}
          strokeWidth={0.8}
          strokeDasharray="7 5"
          opacity={0.5}
        />

        {/* 上弦标注：跟随板件缩放后的上弦块左上角 */}
        <g>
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

        {/* 右侧说明面板 */}
        <g>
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
