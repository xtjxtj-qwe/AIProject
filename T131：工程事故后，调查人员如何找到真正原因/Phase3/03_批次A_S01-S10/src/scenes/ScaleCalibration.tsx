import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { GussetB0 } from "../components/Gusset";
import { FREE_EDGE, type Camera, projectB0 } from "../components/gusset-b0";
import { C, EASE, F, T } from "../theme";

/**
 * S07 ｜ 板边竖向跨度标定（90 帧）
 *
 * 只做一件事：让观众看清"量的是自由边这一段"，并给出 `28.98 in`。
 * - 主体复用 T01 的 `GussetB0`（B0 坐标系），不另画板件；
 * - 标尺、刻度、琥珀高亮段全部由相机投影逐帧求得，始终贴住板边；
 * - 文字为屏幕坐标（不随相机缩放），保证可读。
 */

/** 相机：承接 S06 末态，12 帧推到标定窗口（连续性 §2.1） */
export const CAM_START: Camera = { scale: 1.1, anchorScreen: { x: 1060, y: 580 } };
export const CAM_END: Camera = { scale: 1.55, anchorScreen: { x: 860, y: 540 } };

/** 标尺与板边的屏幕间距（终态，设计值 52px） */
export const RULER_GAP = 52;
/** 11 档刻度 / 10 等分 */
export const TICKS = 11;
/** 取景窗：x0 起可见，x0→fadeTo 线性淡入；与方案 V1.5 §7 的 x=560–1160 可视窗对齐 */
export const VIEW = { x0: 560, fadeTo: 740, y0: 150, w: 700, h: 760 } as const;

const anim = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

/** 相机状态：0–12 帧完成倍率 1.10→1.55 与锚点移动 (−200,−40) */
const cameraAt = (f: number): Camera => {
  const t = anim(f, 0, 12);
  return {
    scale: CAM_START.scale + (CAM_END.scale - CAM_START.scale) * t,
    anchorScreen: {
      x: CAM_START.anchorScreen.x + (CAM_END.anchorScreen.x - CAM_START.anchorScreen.x) * t,
      y: CAM_START.anchorScreen.y + (CAM_END.anchorScreen.y - CAM_START.anchorScreen.y) * t,
    },
  };
};

export const ScaleCalibration: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = cameraAt(frame);

  // 自由边两端在屏幕上的位置（板边竖直：x 恒为 anchorScreen.x）
  const edgeTop = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, cam);
  const edgeBot = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, cam);
  const spanPx = edgeBot.y - edgeTop.y;

  // 标尺：跟随相机贴边，终态间距恰为 RULER_GAP
  const rulerX = edgeTop.x + RULER_GAP * (cam.scale / CAM_END.scale);

  const rulerGrow = anim(frame, 10, 30); // 0→满量程
  const rulerTip = edgeTop.y + spanPx * rulerGrow;

  // 11 档刻度：24–34 帧逐档出现
  const ticks = Array.from({ length: TICKS }, (_, i) => {
    const y = edgeTop.y + (spanPx / (TICKS - 1)) * i;
    const on = anim(frame, 24 + i, 25 + i);
    const tall = i % 5 === 0;
    return { i, y, on: y <= rulerTip + 0.5 ? on : 0, w: tall ? 14 : 9 };
  });

  // 端点短横：18px；70–90 帧内只闪一次
  const blink = interpolate(frame, [76, 80, 84], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barOpacity = 1 - 0.65 * blink;
  const topBar = anim(frame, 10, 13) * barOpacity;
  const botBar = anim(frame, 28, 30) * barOpacity;

  // 跨度高亮：34–52 帧由中点向两端展开
  const highGrow = anim(frame, 34, 52);
  const midY = (edgeTop.y + edgeBot.y) / 2;
  const highTop = midY - (midY - edgeTop.y) * highGrow;
  const highBot = midY + (edgeBot.y - midY) * highGrow;

  // 文字：52–70 帧淡入（数值与三项说明同屏，D-02 约束）
  const textIn = anim(frame, 52, 70);
  const sideIn = anim(frame, 54, 70);

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="量的是这一段边，不是弯曲量"
      footnote="重建 1999 年照片测量流程的解释性示意，非现场影像；标定方法为技术建议，不构成工程结论。"
      delay={-10}
    >
      {/* 板件本体（复用 T01 GussetB0）：自由边用中性灰加粗，琥珀高亮段叠在其上。
          取景窗：只让板边及其左侧一小段进入画面，向左 560→740 线性淡出，
          避免整块 Q0 板面完整呈现（方案 V1.5 §7 的 x=560–1160 可视窗）。 */}
      <defs>
        <linearGradient id="s07EdgeReveal" gradientUnits="userSpaceOnUse" x1={VIEW.x0} y1={0} x2={VIEW.fadeTo} y2={0}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
        </linearGradient>
        <mask id="s07EdgeMask" maskUnits="userSpaceOnUse" x={VIEW.x0} y={VIEW.y0} width={VIEW.w} height={VIEW.h}>
          <rect x={VIEW.x0} y={VIEW.y0} width={VIEW.w} height={VIEW.h} fill="url(#s07EdgeReveal)" />
        </mask>
      </defs>
      <g mask="url(#s07EdgeMask)">
        <GussetB0 camera={cam} bow={0} members={false} edgeColor={C.sub} />
      </g>

      {/* 竖标尺：贴板边，自上向下生长 */}
      <line x1={rulerX} y1={edgeTop.y} x2={rulerX} y2={rulerTip} stroke={C.text} strokeWidth={1.6} />
      <line x1={rulerX - 9} y1={edgeTop.y} x2={rulerX + 9} y2={edgeTop.y} stroke={C.text} strokeWidth={1.4} opacity={topBar} />
      <line x1={rulerX - 9} y1={edgeBot.y} x2={rulerX + 9} y2={edgeBot.y} stroke={C.text} strokeWidth={1.4} opacity={botBar} />

      {ticks.map((t) => (
        <line
          key={t.i}
          x1={rulerX}
          y1={t.y}
          x2={rulerX + t.w}
          y2={t.y}
          stroke={C.text}
          strokeWidth={1.2}
          opacity={t.on}
        />
      ))}

      {/* 跨度高亮：只覆盖自由边 y=280–580 这一段，2.5px 琥珀 */}
      <line x1={edgeTop.x} y1={highTop} x2={edgeTop.x} y2={highBot} stroke={C.amber} strokeWidth={2.5} strokeLinecap="butt" />

      {/* 数值：24px 琥珀，与三项说明同屏。整块移至板面右侧空白区（x=1080），引导线同步延至 1072 */}
      <g opacity={textIn}>
        <line x1={rulerX + 20} y1={midY} x2={1072} y2={midY} stroke={C.rule} strokeWidth={0.75} />
        <text x={1080} y={528} fontFamily={F.sans} fontSize={24} fontWeight={500} fill={C.amber}>
          28.98 in
        </text>
        <text x={1080} y={556} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          节点板边缘竖向跨度
        </text>
        <text x={1080} y={580} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          不是弯曲量
        </text>
        <text x={1080} y={604} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          NTSB 报告第 12–13 页
        </text>
      </g>

      {/* 右侧说明块 */}
      <g opacity={sideIn}>
        <text x={1420} y={330} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text} letterSpacing={0.5}>
          03 / 比例标定
        </text>
        <line x1={1420} y1={348} x2={1824} y2={348} stroke={C.rule} strokeWidth={0.75} />
        <text x={1420} y={382} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          标尺贴住自由边，量程就是板边的竖向跨度。
        </text>
        <text x={1420} y={408} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          数值只用于像素换算，不作变形结论。
        </text>
      </g>
    </Sheet>
  );
};
