import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, H, PAD, T, W } from "../theme";
import { Sheet } from "../components/Sheet";
import { GussetB0 } from "../components/Gusset";
import {
  ANCHORS,
  CAMERA_B0,
  FREE_EDGE,
  type Camera,
  projectB0,
} from "../components/gusset-b0";

/**
 * S02 ｜ 结构解释镜头（150 帧 / 5 s）
 *
 * 叙事：从一张历史照片，转向一个可以被分析和测量的工程结构。
 * 画面里只有三样东西：
 *   1) 左下 320×240 的候选影像槽（空槽、待授权，不放任何照片像素）；
 *   2) 主画面 = T01 已验收的 GussetB0 项目自绘板端（markers=false）；
 *   3) 右侧三类来源说明，明确区分"候选照片槽 / 项目自绘结构 / 非照片像素"。
 *
 * 本镜头不出现任何测量数值，也不把自由边参考线说成已测得的变形。
 */

/**
 * S01 素材槽的末态 = 本镜缩小的起点（T13 切点对位）。
 *
 * S01 全画面有一层 1.000→1.022 的极缓推近（`PhotoArchive`：20–78 帧，
 * transformOrigin (760,540)），所以 S01 末帧的槽不是 640×480 @(296,240)，而是
 *   x = 760 + (296−760)·1.022 = 285.792
 *   y = 540 + (240−540)·1.022 = 233.4
 *   w = 640·1.022 = 654.08   h = 480·1.022 = 490.56
 * 起点直接取这组数，切点处细框才不位移、不缩放；本镜自身版式未变。
 */
const SLOT_FROM = { x: 285.792, y: 233.4, w: 654.08, h: 490.56 } as const;
/** S02 素材槽终态 */
const SLOT_TO = { x: 140, y: 700, w: 320, h: 240 } as const;

/** 时间表（任务单 §五） */
const T_SLOT = [0, 24] as const;
const T_PLATE = [12, 40] as const;
const T_EDGE = [40, 64] as const;
const T_PUSH = [64, 150] as const;

/** 推近倍率（相对本镜起始） */
const PUSH_TO = 1.12;

/** 板端基准倍率：1.10 让 680×620 包围盒落在 x 560–1500 / y 220–820 内 */
const BASE_SCALE = 1.1;
/** 锚点 = 自由边中点 P2，落在屏幕 (1150, 535)，即推镜中心 */
const ANCHOR_SCREEN = { x: 1150, y: 535 } as const;

const cameraAt = (scale: number): Camera => ({
  scale,
  anchorB0: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
  anchorScreen: { x: ANCHOR_SCREEN.x, y: ANCHOR_SCREEN.y },
});

/** 右侧三类来源说明 */
const SOURCES: ReadonlyArray<string> = [
  "候选照片：左下素材槽",
  "本画面：项目自绘结构示意",
  "线条与铆钉不代表照片像素",
];

export const PhotoStructure: React.FC = () => {
  const frame = useCurrentFrame();

  // 0–24：素材槽 640×480 @(296,240) → 320×240 @(140,700)
  const slotP = interpolate(frame, [T_SLOT[0], T_SLOT[1]], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const slot = {
    x: SLOT_FROM.x + (SLOT_TO.x - SLOT_FROM.x) * slotP,
    y: SLOT_FROM.y + (SLOT_TO.y - SLOT_FROM.y) * slotP,
    w: SLOT_FROM.w + (SLOT_TO.w - SLOT_FROM.w) * slotP,
    h: SLOT_FROM.h + (SLOT_TO.h - SLOT_FROM.h) * slotP,
  };

  // 12–40：板端淡入 + 0.92 → 1.00 入场缩放
  const plateIn = interpolate(frame, [T_PLATE[0], T_PLATE[1]], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const enterScale = interpolate(frame, [T_PLATE[0], T_PLATE[1]], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // 64–150：全画面缓慢推近 1.00 → 1.12，中心 = 自由边中点（锚点固定，故以 P2 为心缩放）
  const push = interpolate(frame, [T_PUSH[0], T_PUSH[1]], [1, PUSH_TO], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const scale = BASE_SCALE * enterScale * push;
  const cam = cameraAt(scale);

  // 40–64：自由边强调，1 → 2.5px，落到 C.blue
  const edgeP = interpolate(frame, [T_EDGE[0], T_EDGE[1]], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const edgeW = 1 + (2.5 - 1) * edgeP;

  // 自由边端点（B0 → 屏幕），用于在 T01 组件之上叠一条强调线（不改 GussetB0 几何与描边）
  const edgeTop = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, cam);
  const edgeBot = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, cam);

  // 三类来源说明：与板端同步进入
  const srcIn = interpolate(frame, [T_PLATE[0] + 6, T_PLATE[1] + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // 素材槽第 0 帧与 S01 末态完全一致（无淡入，避免切换时闪断）；只有上方标记随后淡入
  const slotLabelIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Sheet
        delay={-10}
        kicker="结构示意 ｜ SCHEMATIC"
        title="从一张照片，到一个可测量的边"
        subtitle="先看清结构，再谈这条边偏了多少"
        footnote="本画面为项目自绘结构示意：线条、铆钉与杆件均不是照片像素，也不含任何测量数值。"
      >
        {/* 主画面：项目自绘板端（复用 T01 GussetB0，markers 关闭） */}
        <g opacity={plateIn}>
          {/* 只给节点板本体 + 铆钉：B0 的杆件在包围盒边界被截断，短镜头内无法交代连接关系，
              故不展示杆件（与 S07 同一取舍），避免把断裂感读成"结构已连接" */}
          <GussetB0 camera={cam} markers={false} members={false} edgeColor={C.sub} />
        </g>

        {/* 自由边强调线：只叠颜色与线宽，不改板件几何 */}
        <line
          x1={edgeTop.x}
          y1={edgeTop.y}
          x2={edgeBot.x}
          y2={edgeBot.y}
          stroke={C.blue}
          strokeWidth={edgeW}
          strokeLinecap="butt"
          opacity={edgeP}
        />

        {/* 左下候选影像槽（空槽，待授权） */}
        <g>
          <rect
            x={slot.x}
            y={slot.y}
            width={slot.w}
            height={slot.h}
            fill={C.panel}
            stroke={C.rule}
            strokeWidth={1}
            strokeDasharray="8 6"
          />
          <text
            x={slot.x + slot.w / 2}
            y={slot.y + slot.h / 2 + 5}
            textAnchor="middle"
            fontFamily={F.sans}
            fontSize={T.minFact}
            fill={C.sub}
          >
            待授权 · 不嵌入照片
          </text>
          <text
            x={slot.x}
            y={slot.y - 14}
            fontFamily={F.sans}
            fontSize={T.note}
            fill={C.sub}
            opacity={slotLabelIn}
          >
            C1 候选影像槽 · 0.5× · 待授权
          </text>
        </g>

        {/* 右侧三类来源说明 */}
        <g opacity={srcIn}>
          <text x={1560} y={286} fontFamily={F.sans} fontSize={T.note} fill={C.sub} letterSpacing={1.6}>
            来源区分 ｜ SOURCE
          </text>
          <line x1={1560} y1={300} x2={1824} y2={300} stroke={C.rule} strokeWidth={0.75} />
          {SOURCES.map((s, i) => (
            <text
              key={s}
              x={1560}
              y={340 + i * 32}
              fontFamily={F.sans}
              fontSize={T.minFact}
              fill={C.sub}
            >
              {s}
            </text>
          ))}
        </g>
      </Sheet>
    </AbsoluteFill>
  );
};
