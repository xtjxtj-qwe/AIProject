import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { C, EASE, F, T } from "../theme";

/**
 * S04 三级递进：全桥 → 单榀 → U10 East 节点板（T06）。
 *
 * 坐标关系（重要）：
 *   第三级节点板画在**本镜头自己的局部坐标系**里（自由边在 x=0、板顶 y=0、板高 238.2），
 *   外层用 `translate(720, 437 − 119.1·s) scale(s)` 放置，s: 0.94 → 1.00 → 1.10。
 *   s=1.10 时自由边落在屏幕 x=720、y 306–568，与 S05（RefLine，OX=420 / OY=176 / EDGE_X=300、
 *   EDGE_TOP=130 / EDGE_BOT=392 → 自由边 x=720、y 306–568）在同一位置，用于 S04→S05 交接。
 *   局部坐标不是 T01 的 B0 坐标，两者没有共用基准，不得混用。
 */

/** 第三级节点板局部尺寸（自由边 = x 0，板顶 = y 0） */
const EL = 238.2; // 自由边长度：EL × 1.10 = 262 = S05 自由边长
const PW = 205; // 板宽
const AX = 720; // 自由边屏幕 x（= S05 首帧 EDGE_X + OX）
const MIDY = 437; // 自由边中点屏幕 y（= S05 首帧 (306+568)/2）

const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const NodeLayers: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- 三级图层 ----------
  const l1 = fade(frame, 0, 6) * (1 - fade(frame, 34, 44));
  const ubox = lin(frame, 6, 30); // U10 框从大范围收拢到精确榀（匀速，避免尾段静止）
  const l2 = fade(frame, 34, 46) * (1 - fade(frame, 86, 98));
  const l3 = fade(frame, 78, 90);

  // ---------- 第二级：构件逐个高亮（升起 8 帧 / 退出 6 帧，结束即恢复普通状态） ----------
  const hiChord = fade(frame, 30, 38) * (1 - fade(frame, 40, 46)); // 上弦杆 30–46
  const hiComp = fade(frame, 46, 52) * (1 - fade(frame, 56, 62)); // 受压斜杆 46–62
  const hiTens = fade(frame, 62, 68) * (1 - fade(frame, 70, 74)); // 受拉斜杆 62–74
  const l2Stroke = 1.2; // Truss 基础线宽（上弦 1.56px），自画上弦从 1.6px 加粗到 2.5px 才看得出强调
  const chordW = 1.6 + 0.9 * hiChord;

  // ---------- 第三级：推近与端部高亮 ----------
  const s = frame <= 96 ? 0.94 + 0.06 * fade(frame, 78, 96) : 1 + 0.1 * lin(frame, 96, 138);
  const edgeHi = fade(frame, 126, 138);
  const edgeW = 1.4 + 0.6 * edgeHi; // 1.4 → 2.0px

  /** 第三级局部坐标 → 屏幕坐标 */
  const P = (x: number, y: number): [number, number] => [AX + x * s, MIDY + (y - EL / 2) * s];

  // ---------- 第二级几何 ----------
  const x0 = 460;
  const w2 = 1000;
  const top2 = 400;
  const h2 = 220 + 40 * fade(frame, 36, 86);
  const bot2 = top2 + h2;
  const nodeX = x0 + 2 * (w2 / 4); // 860：4 榀中的第 2 个竖杆节点

  // ---------- 第三级派生 ----------
  const [edgeTopY] = P(0, 0).slice(1);
  const [, edgeBotY] = P(0, EL);

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="从这个节点往里看，是一块板"
      footnote="内侧/外侧为构件方位，东西为结构分区；本页为解释性重绘，不含现场影像。"
      delay={0}
    >
      {/* ================= 第一级：全桥 ================= */}
      <g opacity={l1}>
        <Truss x={280} y={430} w={1360} h={96} panels={14} strokeWidth={1.4} opacity={0.85} />
        {/* U10 框：与 S03 相同的相对位置（桁架第 8 榀）；6–30 帧由大框收拢到精确框 */}
        <rect
          x={280 + (8 / 14) * 1360 - (240 - 137 * ubox) / 2}
          y={478 - (200 - 88 * ubox) / 2}
          width={240 - 137 * ubox}
          height={200 - 88 * ubox}
          fill="none"
          stroke={C.blue}
          strokeWidth={1.4}
          strokeDasharray="5 4"
        />
        <text x={280} y={412} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          全桥
        </text>
      </g>

      {/* ================= 第二级：单榀 ================= */}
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

      {/* ================= 第三级：U10 East 节点板 ================= */}
      <g opacity={l3}>
        <g transform={`translate(${AX} ${MIDY - (EL / 2) * s}) scale(${s})`}>
          {/* 受压斜杆接入：等宽条带，端部伸进板内被板遮住，不留空隙 */}
          <g transform="translate(-120 190) rotate(140)">
            <rect x={0} y={-17} width={232} height={34} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
            <line x1={8} y1={0} x2={224} y2={0} stroke={C.rule} strokeWidth={0.8} />
          </g>

          {/* 上弦接入：横置块，底边压入板顶，右端收到自由边内侧 3px（不遮住端部线） */}
          <rect x={-272} y={-42} width={269} height={48} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
          <line x1={-272} y1={-20} x2={-8} y2={-20} stroke={C.rule} strokeWidth={0.8} />

          {/* 节点板本体 */}
          <path d={`M 0 0 L ${-PW} 0 L ${-PW} ${EL} L 0 ${EL} Z`} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />

          {/* 铆钉阵列 8×9，r=3.2（示意，不代表真实孔位） */}
          {Array.from({ length: 9 }).map((_, r) =>
            Array.from({ length: 8 }).map((__, c) => (
              <circle
                key={`rv${r}-${c}`}
                cx={-185 + c * 21.7}
                cy={26 + r * 22.8}
                r={3.2}
                fill="none"
                stroke={C.dim}
                strokeWidth={1}
              />
            ))
          )}

          {/* 自由边：中性描边打底 + 蓝色端部高亮（只强调这一条边） */}
          <line x1={0} y1={0} x2={0} y2={EL} stroke={C.text} strokeWidth={1.4} />
        </g>

        {/* 自由边（屏幕坐标，避免随缩放变粗）：138 帧起 2px C.blue */}
        <line
          x1={AX}
          y1={edgeTopY}
          x2={AX}
          y2={edgeBotY}
          stroke={C.blue}
          strokeWidth={edgeW}
          opacity={Math.min(1, edgeHi + 0.15)}
        />

        {/* 自由边竖向参考线（未弯位置） */}
        <line
          x1={AX}
          y1={edgeTopY - 34}
          x2={AX}
          y2={edgeBotY + 34}
          stroke={C.sub}
          strokeWidth={0.8}
          strokeDasharray="7 5"
          opacity={0.5}
        />

        {/* 上弦 / 受压斜杆 标注（跟随板件缩放） */}
        <g>
          <line
            x1={P(-272, -42)[0]}
            y1={P(-272, -42)[1]}
            x2={P(-272, -42)[0] - 26}
            y2={P(-272, -42)[1] - 14}
            stroke={C.rule}
            strokeWidth={0.8}
          />
          <text
            x={P(-272, -42)[0] - 30}
            y={P(-272, -42)[1] - 20}
            textAnchor="end"
            fontFamily={F.sans}
            fontSize={T.minFact}
            fill={C.sub}
          >
            上弦
          </text>

          <line
            x1={P(-309, 318)[0]}
            y1={P(-309, 318)[1]}
            x2={P(-309, 318)[0] - 30}
            y2={P(-309, 318)[1] + 16}
            stroke={C.rule}
            strokeWidth={0.8}
          />
          <text
            x={P(-309, 318)[0] - 34}
            y={P(-309, 318)[1] + 34}
            textAnchor="end"
            fontFamily={F.sans}
            fontSize={T.minFact}
            fill={C.sub}
          >
            受压斜杆
          </text>
        </g>

        {/* 右侧说明面板：与板件等高，避免右侧大面积空置 */}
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
