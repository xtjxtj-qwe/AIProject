import React from "react";
import { C } from "../theme";
import {
  ANCHORS,
  ANCHOR_KEYS,
  type AnchorKey,
  BBOX,
  b0ToLocal,
  cameraTransform,
  type Camera,
  CAMERA_B0,
  FREE_EDGE,
  Q0,
  type Q0Key,
  rivetPoints,
} from "./gusset-b0";

/**
 * 节点板端部的解释性重绘（非照片、非现场影像）。
 * 局部坐标系：宽 420 / 高 420，坐标原点由外层 <g transform> 放置。
 * 自由边位于 x = EDGE_X，向 +x（右）弯曲 bow 像素。
 */
export const EDGE_X = 300;
export const EDGE_TOP = 130;
export const EDGE_BOT = 392;

type Props = {
  /** 弯曲量（px），0 = 未弯 */
  bow?: number;
  opacity?: number;
  rivets?: boolean;
  /** 自由边描边颜色 */
  edgeColor?: string;
  /**
   * 铆钉列／行的局部坐标与半径（T06 第三轮新增的可选参数）。
   * 默认值与历史硬编码完全等价：列 108+40c（c<5，且 rx>EDGE_X−34 仍被跳过 → 实际 4 列）、
   * 行 162+26r（r<9）、半径 2.6、每列不透明度 1。
   * 传入时逐列生效，用于在同一块板上表达"铆钉阵列的变化"而不复制第二块板。
   */
  rivetCols?: number[];
  rivetRows?: number[];
  rivetR?: number;
  /** 与 rivetCols 等长；缺省视为全 1 */
  rivetColOpacity?: number[];
};

export const GussetEnd: React.FC<Props> = ({
  bow = 0,
  opacity = 1,
  rivets = true,
  edgeColor = C.text,
  rivetCols = [108, 148, 188, 228, 268],
  rivetRows = [162, 188, 214, 240, 266, 292, 318, 344, 370],
  rivetR = 2.6,
  rivetColOpacity,
}) => {
  const midY = (EDGE_TOP + EDGE_BOT) / 2;

  const plate = `M 74 ${EDGE_TOP} L ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + bow} ${midY} ${EDGE_X} ${EDGE_BOT} L 74 ${EDGE_BOT} Z`;

  const dots: React.ReactNode[] = [];
  if (rivets) {
    rivetCols.forEach((rx, c) => {
      if (rx > EDGE_X - 34) return;
      const colOp = rivetColOpacity ? (rivetColOpacity[c] ?? 1) : 1;
      if (colOp <= 0.001) return;
      rivetRows.forEach((ry, r) => {
        dots.push(
          <circle
            key={`r${r}-${c}`}
            cx={rx}
            cy={ry}
            r={rivetR}
            fill="none"
            stroke={C.dim}
            strokeWidth={1}
            opacity={0.9 * colOp}
          />
        );
      });
    });
  }

  return (
    <g opacity={opacity}>
      {/* 上弦杆件（横置块） */}
      <rect x={0} y={44} width={286} height={92} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
      <line x1={0} y1={90} x2={286} y2={90} stroke={C.rule} strokeWidth={0.8} />

      {/* 节点板本体：轮廓始终中性，只有被测量的自由边取 edgeColor */}
      <path d={plate} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />

      {/* 铆钉阵列 */}
      {dots}

      {/* 自由边加重（这是被测量的那条边） */}
      <path
        d={`M ${EDGE_X} ${EDGE_TOP} Q ${EDGE_X + bow} ${midY} ${EDGE_X} ${EDGE_BOT}`}
        fill="none"
        stroke={edgeColor}
        strokeWidth={3}
      />
    </g>
  );
};

/* ------------------------------------------------------------------ *
 * T01 · 统一板件组件（B0 坐标系）
 *
 * 与上面的 `GussetEnd` 并存：`GussetEnd` 是既有镜头在用的旧局部图形，
 * 本轮不改它的输出，也不把 S05–S09 迁移过来（迁移会改变已验收画面，
 * 属 D-05 第二步 B 的范围）。本组件只新增能力，测试标记层单独开关。
 * ------------------------------------------------------------------ */

export type GussetB0Props = {
  /** 相机状态：倍率 + 锚点 B0 位置 + 锚点屏幕位置；默认即 translate(300,150) scale(1) */
  camera?: Camera;
  /** 自由边弯曲量（px），0 = 未弯；仅影响自由边描边的挠度，不改 Q0 顶点 */
  bow?: number;
  opacity?: number;
  rivets?: boolean;
  edgeColor?: string;
  /** 杆件接入（上弦块 + 下弦斜杆），默认开 */
  members?: boolean;
  /** 测试标记层：包围盒、Q0 顶点、P1–P4 锚点。默认关，不得出现在正式画面 */
  markers?: boolean;
};

/** Q0 轮廓的局部坐标路径（A→B→C→D） */
const q0PathLocal = () => {
  const a = b0ToLocal(Q0.A);
  const b = b0ToLocal(Q0.B);
  const c = b0ToLocal(Q0.C);
  const d = b0ToLocal(Q0.D);
  return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} L ${d.x} ${d.y} Z`;
};

export const GussetB0: React.FC<GussetB0Props> = ({
  camera = CAMERA_B0,
  bow = 0,
  opacity = 1,
  rivets = true,
  edgeColor = C.text,
  members = true,
  markers = false,
}) => {
  const edge = b0ToLocal({ x: FREE_EDGE.x, y: FREE_EDGE.y0 });
  const edgeBottom = b0ToLocal({ x: FREE_EDGE.x, y: FREE_EDGE.y1 });
  const midY = (edge.y + edgeBottom.y) / 2;
  const edgeLen = edgeBottom.y - edge.y;

  const boxTL = b0ToLocal({ x: BBOX.x, y: BBOX.y });

  const dots = rivets ? rivetPoints().map((p) => b0ToLocal(p)) : [];
  const p4Local = b0ToLocal(ANCHORS.P4);

  return (
    <g transform={cameraTransform(camera)} opacity={opacity}>
      {members ? (
        <>
          {/* 上弦杆件：横置块，右端到自由边 */}
          <rect x={0} y={0} width={edge.x} height={edge.y} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
          <line x1={0} y1={edge.y / 2} x2={edge.x} y2={edge.y / 2} stroke={C.rule} strokeWidth={0.8} />

          {/* 下弦斜杆：自 P4 向右下伸出（局部坐标，上沿贴住板面下缘，末端落在包围盒内） */}
          <path
            d={`M ${p4Local.x - 40} ${p4Local.y - 20} L ${p4Local.x} ${p4Local.y} L 600 620 L 500 620 Z`}
            fill={C.panel}
            stroke={C.sub}
            strokeWidth={1.4}
          />
        </>
      ) : null}

      {/* 板面本体：只有 Q0 是轮廓 */}
      <path d={q0PathLocal()} fill={C.panel} stroke={C.sub} strokeWidth={1.4} />

      {/* 铆钉阵列（只保留落在 Q0 内、且离自由边 ≥18px 的点） */}
      {dots.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.2} fill="none" stroke={C.dim} strokeWidth={1} opacity={0.9} />
      ))}

      {/* 自由边：被测量的那条边，允许挠度 bow，但端点不动 */}
      <path
        d={`M ${edge.x} ${edge.y} Q ${edge.x + bow} ${midY} ${edge.x} ${edgeBottom.y}`}
        fill="none"
        stroke={edgeColor}
        strokeWidth={3}
      />
      {/* 自由边竖直参考（未弯位置） */}
      <line
        x1={edge.x}
        y1={edge.y}
        x2={edge.x}
        y2={edge.y + edgeLen}
        stroke={C.sub}
        strokeWidth={0.6}
        strokeDasharray="6 6"
        opacity={0.5}
      />

      {markers ? (
        <g>
          {/* 包围盒：只作构造参考，不是板面轮廓 */}
          <rect
            x={boxTL.x}
            y={boxTL.y}
            width={BBOX.w}
            height={BBOX.h}
            fill="none"
            stroke={C.dim}
            strokeWidth={1}
            strokeDasharray="10 6"
          />
          <text x={boxTL.x + 6} y={boxTL.y - 8} fontFamily='"Noto Sans SC","Microsoft YaHei",sans-serif' fontSize={14} fill={C.sub}>
            BBOX 680×620（含杆件伸出段，非板面轮廓）
          </text>

          {/* Q0 四顶点 */}
          {(Object.keys(Q0) as Q0Key[]).map((k) => {
            const p = b0ToLocal(Q0[k]);
            return (
              <g key={k}>
                <rect x={p.x - 5} y={p.y - 5} width={10} height={10} fill="none" stroke={C.sub} strokeWidth={1.4} />
                <text x={p.x + 9} y={p.y - 7} fontFamily="Consolas,monospace" fontSize={15} fill={C.sub}>
                  {k}
                </text>
              </g>
            );
          })}

          {/* P1–P4 锚点：十字 + 标签 */}
          {ANCHOR_KEYS.map((k: AnchorKey) => {
            const p = b0ToLocal({ x: ANCHORS[k].x, y: ANCHORS[k].y });
            return (
              <g key={k}>
                <line x1={p.x - 8} y1={p.y} x2={p.x + 8} y2={p.y} stroke={C.amber} strokeWidth={1.4} />
                <line x1={p.x} y1={p.y - 8} x2={p.x} y2={p.y + 8} stroke={C.amber} strokeWidth={1.4} />
                {/* 中心实心方块：像素测量取它的质心，比十字臂稳定 */}
                <rect x={p.x - 2.5} y={p.y - 2.5} width={5} height={5} fill={C.amber} />
                <text x={p.x + 11} y={p.y + 16} fontFamily="Consolas,monospace" fontSize={15} fill={C.amber}>
                  {k}
                </text>
              </g>
            );
          })}

          {/* 自由边标注：放在端部下方 44px，避开 P3 标记的测量窗口 */}
          <text
            x={edge.x + 14}
            y={edgeBottom.y + 44}
            fontFamily='"Noto Sans SC","Microsoft YaHei",sans-serif'
            fontSize={14}
            fill={C.amber}
          >
            自由边 B→C · x=760 · y=280–580
          </text>
        </g>
      ) : null}
    </g>
  );
};

