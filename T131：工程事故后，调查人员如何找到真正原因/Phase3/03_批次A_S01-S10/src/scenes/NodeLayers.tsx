import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { Minimap } from "../components/Minimap";
import { EDGE_BOT, EDGE_TOP, EDGE_X, GussetB0, GussetEnd } from "../components/Gusset";
import { b0ToLocal, type Camera, cameraTransform, FREE_EDGE, projectB0 } from "../components/gusset-b0";
import { C, EASE, F, T } from "../theme";

/**
 * S04 三级递进：全桥 → 单榀 → U10 East 节点板。
 *
 * T06-CORR-01（方案 C）：第三级从旧 `GussetEnd` 局部图形改为 T01 的 `GussetB0`，
 * 使 S04 末帧与 S05 首帧成为同一块 B0 板的连续观察（同一 Q0 轮廓、同一条直线自由边、
 * 同一组 8×9 铆钉、同一相机状态 `P2@(1060,580)`、scale 1.00）。
 *
 * 三个跨镜/跨层约束：
 *
 * 1) S03→S04（全桥层）：L1 沿用 S03 末帧取景常量（x=−50、w=1760、y=306、h=164），
 *    第 8 榀 U10 落在屏幕 x=955.71。
 *
 * 2) L2→L3（镜头内）：L2 单榀的 U10 上弦节点在 (955.71, 400)。L3 的相机在 78 帧把
 *    B0 自由边上端 B 钉在该节点、倍率 0.86；138 帧推到 `P2@(1060,580)`、倍率 1.00。
 *    板与全部杆件共用同一组 `cameraTransform`，相对关系恒定。
 *
 * 3) S04→S05（节点板层）：末帧相机与 S05 首帧完全同参 ——
 *    `cameraTransform` 都是 `translate(600 300) scale(1)`；自由边 x=1060、y=430–730；
 *    Q0 四角 (720,438)(1060,430)(1060,730)(704,786)；8×9 铆钉同一组 B0 坐标。
 *
 * 注意：B0 的上弦带（B0 300,190 → 760,280 → 420,288 → 300,296）下缘正好压在
 * 自由边上端，与 L2 的上弦（y=400 → 430）相接，不是另起一根杆。
 */

/** S08 `Deflection` 仍在用的旧局部图形常量 */
const OX = 420;
const OY = 176;
const BOW = 64;
const midY = OY + (EDGE_TOP + EDGE_BOT) / 2;

/** U10 上弦节点的屏幕坐标（L1 第 8 榀框中心 = L2 上弦节点 = L3 相机起点锚） */
const NODE_X = -50 + (8 / 14) * 1760; // 955.71
const NODE_Y = 400;

/** S05 首帧相机：P2@(1060,580)、scale 1.00 */
const ANC = { x: 1060, y: 580 };
/** 同一相机下 B0 自由边上端 B(760,280) 的屏幕位置 */
const ANC_B = { x: ANC.x, y: ANC.y + (FREE_EDGE.y0 - 430) }; // (1060, 430)
/** L3 相机锚点取 B（固定），只在屏幕位置上插值，避免中途换锚造成二次位移 */
const B0_B = { x: FREE_EDGE.x, y: FREE_EDGE.y0 };

/** 8×9 铆钉（B0）——与 S05 同一组坐标、同一半径 */
const RV_COLS = [480, 512, 544, 576, 608, 640, 672, 704];
const RV_ROWS = [320, 352, 384, 416, 448, 480, 512, 544, 576];
const RV_R = 3.2;

const L = (x: number, y: number) => b0ToLocal({ x, y });
const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");

/** 受压斜杆（板外左上，与 S05 同一条） */
const COMP_LEG = poly([L(405, 272), L(435, 304), L(165, 556), L(135, 524)]);
/** 下弦段（自 P4 向左横过板下，只露出板外一段，与 S05 同一条） */
const CHORD_LOW = poly([L(698, 620), L(702, 660), L(202, 710), L(198, 670)]);
/** 上弦带（A→B 板顶，下缘压在自由边上端，与 S05 同一条） */
const CHORD_TOP = poly([L(300, 190), L(760, 182), L(760, 280), L(420, 288), L(300, 296)]);

const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/**
 * T13：S03→S04 的 minimap 承接（连续性设计 §3「minimap 保留 0–20 帧后淡出」）。
 *
 * S03 的缩略图常量（BX=100、BW=1760、坍塌段按 1,000/1,907 换算）在这里按同一公式重算，
 * 不另立一套数值；框选进度在 S03 末帧已满，故本镜直接取 1。
 */
const MM_BX = 100;
const MM_BW = 1760;
const MM_CRASH_X0 = MM_BX + MM_BW - (MM_BW * 1000) / 1907;
const MM_CENTER = ((MM_CRASH_X0 + MM_BX + MM_BW) / 2 - MM_BX) / MM_BW;
const MM_SPAN = (MM_BW * 1000) / 1907 / MM_BW;

/**
 * T06-CORR-02：图层透明度专用缓动（只给 l1 / l2 / l3 的交叉替换段用）。
 *
 * 全局 `EASE`（0.16, 1, 0.3, 1）是"快速起步"曲线：t=0.083 就到 0.43、t=0.2 就到 0.75。
 * 用在位移上没问题（前面 20% 时间走掉 75% 行程，观感是"利落"）；但用作长静默之后的
 * 透明度淡入，会让第一帧就吃掉四成行程 —— 审片在 f034→f035、f078→f079 看到的
 * "静止→突变"就是这么来的。
 *
 * 这里另起一条两端都收零的曲线（0.40, 0, 0.25, 1）：首帧增量 1.7%（12 帧段）、
 * 峰值增量 19.9% 出现在第 4 帧。不动全局令牌，也不影响位移、推近、挠度、蓝边、面板。
 */
const EASE_OP = Easing.bezier(0.4, 0, 0.25, 1);
const fadeOp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OP });

const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const NodeLayers: React.FC = () => {
  const frame = useCurrentFrame();

  // ---------- 三级图层 ----------
  // T13：L1（全桥）在切点必须是「已存在」的——S03 末帧整桥满屏，此处若再从 0 淡入，
  // 切点后会有 6 帧空画面（实测 S03 末帧→S04 首帧 3.3% 像素差、首帧几乎全黑）。
  // 故 L1 起始透明度恒为 1，只保留 34–44 帧的退场。
  // T18 批次3C：交叉窗口由 34–44 / 34–46 收紧为 34–42 / 38–46，
  // 让 L1 上弦（y=306）与 L2 上弦（y=400）不再同时以可见亮度并存（原 f37–40 四线）。
  // T18 批次3D / 3E 曾把 L2 起点前移到 36、37 验证：空档可消，但双线会挪到 f38–f39。
  // 批次3F 定稿采用 3C 的 38–46，接受 f38–f40 约 0.1 s 的过渡空档，换取不出现双节点。
  const l1 = 1 - fadeOp(frame, 34, 42);
  // T18 批次4C：退场窗由 118–136 提前到 100–116（批次4B 方案A）。
  // 依据：两层 >0.80 的「满亮共存」由 34 帧/1.13 s 降到 16 帧/0.53 s；L2 的三组说明
  // （上弦 30–46 / 受压 46–62 / 受拉 62–74）均已在 74 帧前结束，提前退场不截断文字。
  const l2 = fadeOp(frame, 38, 46) * (1 - fade(frame, 100, 116));
  const l3 = fadeOp(frame, 78, 90);
  const lPanel = fade(frame, 124, 138); // 138–149 共 12 帧完全静止，供 S05 硬切承接
  const uDash = lin(frame, 10, 30); // U10 框虚线巡回（整 4 个周期，首末相位相同）
  // T13：S03 的 minimap 在本镜前 20 帧原样保留（12–20 帧淡出），不重复出现第二张
  const mmFade = 1 - fade(frame, 12, 20);

  // ---------- 第二级：构件逐个高亮（升起 / 退出，结束即恢复普通状态） ----------
  const hiChord = fade(frame, 30, 38) * (1 - fade(frame, 40, 46));
  const hiComp = fade(frame, 46, 52) * (1 - fade(frame, 56, 62));
  const hiTens = fade(frame, 62, 68) * (1 - fade(frame, 70, 74));
  const l2Stroke = 1.2;
  const chordW = 1.6 + 0.9 * hiChord;

  // ---------- 第三级：相机推进（帧驱动的 translate + scale） ----------
  // 78 帧：B 钉在 U10 上弦节点、0.86 —— 138 帧：P2@(1060,580)、1.00
  const camT = lin(frame, 78, 138);
  const s = 0.86 + 0.14 * camT;
  const cam: Camera = {
    scale: s,
    anchorB0: B0_B,
    anchorScreen: {
      x: NODE_X + (ANC_B.x - NODE_X) * camT,
      y: NODE_Y + (ANC_B.y - NODE_Y) * camT,
    },
  };
  const xf = cameraTransform(cam);
  const Px = cam.anchorScreen.x; // 自由边端点屏幕 x：955.71 → 1060
  const PyTop = cam.anchorScreen.y; // 自由边上端屏幕 y：400 → 430

  // ---------- 第三级：自由边挠度与推近同步收敛（板在弯 → 未弯基准，78–138 帧） ----------
  // S05 首帧是直线；挠度随 camT 线性收到 0，不用 opacity 掩盖位移，也不在末段单独做一次变形
  const bow = BOW * (1 - camT);

  // ---------- 第三级：端部高亮（蓝 → 白，138 帧前退完，保证末 12 帧完全静止） ----------
  const edgeHi = fade(frame, 122, 132) * (1 - fade(frame, 132, 138));

  // ---------- 第三级几何（局部坐标，由 B0 推出，不另写一套） ----------
  const edgeTop = L(FREE_EDGE.x, FREE_EDGE.y0); // (460,130)
  const edgeBot = L(FREE_EDGE.x, FREE_EDGE.y1); // (460,430)
  const edgeMidY = (edgeTop.y + edgeBot.y) / 2;
  const chordTL = projectB0({ x: 300, y: 190 }, cam); // 上弦带左上角（屏幕）

  // ---------- 第二级几何 ----------
  const w2 = 1000;
  const x0 = NODE_X - 2 * (w2 / 4); // 455.71：节点恰在 955.71
  const top2 = NODE_Y;
  const h2 = 220 + 40 * fade(frame, 36, 86);
  const bot2 = top2 + h2;
  const nodeX = NODE_X;

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="从这个节点往里看，是一块板"
      footnote="内侧/外侧为构件方位，东西为结构分区；本页为解释性重绘，不含现场影像。"
      delay={-10}
    >
      {/* ================= 第一级：全桥（与 S03 末帧同一取景） ================= */}
      <g opacity={l1}>
        {/* 描边 1.5 / 不透明度 1：与 S03 的 `Truss` 同参，切点处桁架不忽明忽暗 */}
        <Truss x={-50} y={306} w={1760} h={164} panels={14} strokeWidth={1.5} opacity={1} />
        {/* U10 框：屏幕位置与尺寸承自 S03 末帧（中心 955.71, 384；132×172；1.6px） */}
        <rect
          x={NODE_X - 66}
          y={298}
          width={132}
          height={172}
          fill="none"
          stroke={C.blue}
          strokeWidth={1.6}
          strokeDasharray="5 4"
          strokeDashoffset={-36 * uDash}
        />
        <text x={100} y={286} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          全桥
        </text>
      </g>

      {/* T13：S03 的 minimap 原样承接，12–20 帧淡出（只此一张，不另画第二张缩略图） */}
      <Minimap
        x={1440}
        y={690}
        w={384}
        h={150}
        center={MM_CENTER}
        span={MM_SPAN}
        progress={1}
        opacity={mmFade}
        label="U10 所在区段"
        size="large"
      />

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

      {/* ================= 第三级：U10 East 节点板（B0，与 S05 同一块） ================= */}
      <g opacity={l3}>
        {/* 板外杆件先画，板会盖住内侧，只露出板外一段 */}
        <g transform={xf}>
          <polygon points={COMP_LEG} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
          <polygon points={CHORD_LOW} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
        </g>

        {/* 整板：Q0 四边形板面；杆件与铆钉自绘，几何全部取 B0 */}
        <GussetB0 camera={cam} bow={bow} rivets={false} members={false} edgeColor={C.text} />

        <g transform={xf}>
          {/* 上弦带：A→B 板顶，下缘压在自由边上端 */}
          <polygon points={CHORD_TOP} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
          <line x1={0} y1={90} x2={460} y2={82} stroke={C.rule} strokeWidth={0.8} />

          {/* 8×9 铆钉（B0 等距，与 S05 逐点相同） */}
          {RV_COLS.map((cx, ci) =>
            RV_ROWS.map((cy, ri) => {
              const p = L(cx, cy);
              return (
                <circle
                  key={`rv-${ci}-${ri}`}
                  cx={p.x}
                  cy={p.y}
                  r={RV_R}
                  fill="none"
                  stroke={C.dim}
                  strokeWidth={1}
                  opacity={0.9}
                />
              );
            })
          )}

          {/* 端部高亮：沿同一条自由边叠加，屏幕线宽恒为 2px；122–132 帧亮起、132–138 退完 */}
          <path
            d={`M ${edgeTop.x} ${edgeTop.y} Q ${edgeTop.x + bow} ${edgeMidY} ${edgeBot.x} ${edgeBot.y}`}
            fill="none"
            stroke={C.blue}
            strokeWidth={2 / s}
            opacity={edgeHi}
          />
        </g>

        {/* 上弦标注：跟随上弦带左上角 */}
        <g opacity={lPanel}>
          <line x1={chordTL.x} y1={chordTL.y + 26} x2={chordTL.x - 22} y2={chordTL.y + 12} stroke={C.rule} strokeWidth={0.8} />
          <text
            x={chordTL.x - 26}
            y={chordTL.y + 6}
            textAnchor="end"
            fontFamily={F.sans}
            fontSize={T.minFact}
            fill={C.sub}
          >
            上弦
          </text>
        </g>

        {/* 右侧说明面板（推进完成后淡入）。整块右移 300px：末帧板右缘 1060，面板左缘 1080 */}
        <g opacity={lPanel} transform="translate(300 0)">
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
          <line x1={Px - 294} y1={424} x2={778} y2={424} stroke={C.sub} strokeWidth={1} />
        </g>
      </g>
    </Sheet>
  );
};
