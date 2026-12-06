import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { GussetB0 } from "../components/Gusset";
import { ANCHORS, projectB0, type Camera } from "../components/gusset-b0";
import { C, EASE, F, PAD, T } from "../theme";

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** 相机专用缓动：两端都收得平滑，避免拉远中途停顿或突然变速（与 S07/S08 同一支） */
const EASE_CAM = Easing.bezier(0.4, 0, 0.25, 1);
const animCam = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_CAM });


/* ---------------- 相机：S08 末帧 → 左侧示意图 ---------------- */

/** S08 末帧：scale 1.94、锚点 P3 落屏 (1150,540)，即 B0 空间 translate(-324.4,-585.2) */
const S09_S0 = 1.94;
const S09_AN0 = { x: 1150, y: 540 };
/** 结束态：局部空间 translate(150,200) scale(0.78)，等价 B0 平移 (-84,83) */
const S09_S1 = 0.78;
const S09_T = { x: -84, y: 83 };
const P3 = ANCHORS.P3;
const S09_AN1 = { x: S09_T.x + P3.x * S09_S1, y: S09_T.y + P3.y * S09_S1 };

/** 刻度轴与区间 */
const AX0 = 520;
const AX1 = 1720;
const AY = 700;
const AXW = AX1 - AX0;
const LO = 0.69;
const HI = 0.81;
const BAR_H = 18;
const BAR_Y = AY - 26;

/**
 * 测量结果：区间呈现。
 * 硬约束：0.69 与 0.81 同时出现，中间区间条同步展开；禁止 0→0.81 单值计数。
 * 0–14 帧从 S08 末帧的端部特写连续拉远，不跳回默认位置。
 */
export const RangeResult: React.FC = () => {
  const frame = useCurrentFrame();

  // 相机：0–14 拉远（倍率 1.94→0.78，锚点始终在 P3，屏幕位置连续滑动）
  const tp = animCam(frame, 0, 14);
  const cam: Camera = {
    scale: S09_S0 + (S09_S1 - S09_S0) * tp,
    anchorB0: { x: P3.x, y: P3.y },
    anchorScreen: {
      x: S09_AN0.x + (S09_AN1.x - S09_AN0.x) * tp,
      y: S09_AN0.y + (S09_AN1.y - S09_AN0.y) * tp,
    },
  };

  // 遮罩：f0 与 S08 末帧完全同一条（左缘淡出 + 页眉带），随拉远解体
  const mk = 1 - animCam(frame, 0, 12);
  const leftX = projectB0({ x: 330, y: 190 }, cam).x;
  const fadeX0 = leftX + 64.2 - 144.2 * animCam(frame, 0, 12);
  const fadeX1 = fadeX0 + 140;


  // 板件：与 S08 同一块板、同一条灰边、未弯（GussetB0 的 Q0 为直边轮廓，
  // bow>0 只会把自由边描边甩出板面，故端部示意保持 straight）

  const axisT = anim(frame, 10, 40); // 横轴生长
  const tickT = anim(frame, 26, 44); // 四档刻度 + 两条强调线
  const barT = anim(frame, 44, 68); // 区间条展开
  const leadT = anim(frame, 60, 80); // 板端 → 区间条两端的引导线
  const noteT = anim(frame, 80, 104); // 方向说明 + 底部事实说明

  const AXX = (v: number) => AX0 + ((v - 0.6) / 0.3) * AXW;
  const axisEnd = AX0 + AXW * axisT;
  const xLo = AXX(LO);
  const xHi = AXX(HI);
  const p3 = projectB0(P3, cam);

  // 刻度只在横轴到达之后出现，避免刻度悬在空中
  const gate = (x: number) => Math.max(0, Math.min(1, (axisEnd - x + 40) / 40));
  const barMidY = BAR_Y + BAR_H / 2;

  return (
    <Sheet
      kicker="测量结果 ｜ MEASUREMENT RESULT"
      title="实际测量不是一个数，是一段"
      subtitle="U10 East 实测范围（in）"
      footnote="区间来自照片测量并经透视校正；板端到区间条的引导线只表示对应关系，不构成额外的测量结果。"
      delay={-10}
    >
      <defs>
        <linearGradient id="s09LeftFade" gradientUnits="userSpaceOnUse" x1={fadeX0} y1={0} x2={fadeX1} y2={0}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={1 - mk} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
        </linearGradient>
        <mask id="s09LeftMask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect x={0} y={0} width={1920} height={1080} fill="url(#s09LeftFade)" />
        </mask>
        <linearGradient id="s09TopFade" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={240}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={1 - mk} />
          <stop offset="0.62" stopColor="#FFFFFF" stopOpacity={1 - mk} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
        </linearGradient>
        <mask id="s09TopMask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect x={0} y={0} width={1920} height={1080} fill="url(#s09TopFade)" />
        </mask>
      </defs>

      {/* 左侧：节点板端部示意（S08 同一块板、同一相机，0–14 帧拉远到 0.78） */}
      <g mask="url(#s09TopMask)">
        <g mask="url(#s09LeftMask)">
          <GussetB0 camera={cam} members={false} edgeColor={C.sub} />
        </g>
      </g>


      {/* 刻度轴 */}
      <g>
        <line x1={AX0} y1={AY} x2={axisEnd} y2={AY} stroke={C.sub} strokeWidth={1.2} />
        <text x={AX0 - 22} y={AY + 5} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.sub} opacity={axisT}>
          in
        </text>
        {[0.6, 0.7, 0.8, 0.9].map((t) => (
          <g key={t} opacity={tickT * gate(AXX(t))}>
            <line x1={AXX(t)} y1={AY} x2={AXX(t)} y2={AY + 9} stroke={C.dim} strokeWidth={1} />
            <text
              x={AXX(t)}
              y={AY + 32}
              textAnchor="middle"
              fontFamily={F.mono}
              fontSize={13}
              fill={C.sub}
            >
              {t.toFixed(2)}
            </text>
          </g>
        ))}
      </g>

      {/* 区间条：0.69–0.81，琥珀 0.22、高 18 */}
      <rect
        x={xLo}
        y={BAR_Y}
        width={(xHi - xLo) * barT}
        height={BAR_H}
        fill={C.amber}
        fillOpacity={0.22}
      />

      {/* 两条强调线 + 数字（同时出现） */}
      <g opacity={tickT}>
        <line x1={xLo} y1={AY - 70} x2={xLo} y2={AY + 20} stroke={C.amber} strokeWidth={1.6} />
        <line x1={xHi} y1={AY - 70} x2={xHi} y2={AY + 20} stroke={C.amber} strokeWidth={1.6} />
        <text x={xLo} y={AY - 78} textAnchor="middle" fontFamily={F.mono} fontSize={24} fontWeight={700} fill={C.amber}>
          0.69
        </text>
        <text x={xHi} y={AY - 78} textAnchor="middle" fontFamily={F.mono} fontSize={24} fontWeight={700} fill={C.amber}>
          0.81
        </text>
      </g>

      {/* 板端 → 区间条两端：只表示视觉对应，不构成额外测量 */}
      <g opacity={leadT}>
        <line
          x1={p3.x}
          y1={p3.y}
          x2={xLo}
          y2={barMidY}
          stroke={C.amber}
          strokeWidth={1.2}
          strokeDasharray="6 5"
        />
        <line
          x1={p3.x}
          y1={p3.y}
          x2={xHi}
          y2={barMidY}
          stroke={C.amber}
          strokeWidth={1.2}
          strokeDasharray="6 5"
        />
        <circle cx={p3.x} cy={p3.y} r={5} fill="none" stroke={C.amber} strokeWidth={1.4} />
      </g>

      {/* 方向：朝西。英文说明移到 0.81 数字左侧（右对齐到 x=1260），避免与刻度、数字相贴 */}
      <g opacity={noteT}>
        <text x={1260} y={AY - 122} textAnchor="end" fontFamily={F.sans} fontSize={15} fill={C.text}>
          朝西
        </text>
        <text x={1260} y={AY - 102} textAnchor="end" fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          towards the west
        </text>
      </g>

      {/* 底部事实说明：区间，不是单值 */}
      <text x={PAD} y={848} fontFamily={F.sans} fontSize={17} fill={C.sub} opacity={noteT}>
        这是区间，不是单值：报告给的是估计范围，不能据此指认某一个具体端点。
      </text>
    </Sheet>
  );
};
