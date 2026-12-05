import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { Minimap } from "../components/Minimap";
import { C, EASE, F, T } from "../theme";

const fade = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/**
 * 三级定位：全桥 → 单榀 → 节点。
 * 约束：东/西不得镜像；受压与受拉只靠线型与线宽编码，不用颜色。
 */
export const NodeLayers: React.FC = () => {
  const frame = useCurrentFrame();

  const l1 = fade(frame, 0, 6) * (1 - fade(frame, 36, 42));
  const l2 = fade(frame, 36, 42) * (1 - fade(frame, 96, 102));
  const l3 = fade(frame, 96, 102);

  // 构件逐个高亮，每根 9 帧
  const hi1 = fade(frame, 46, 52);
  const hi2 = fade(frame, 55, 61);
  const hi3 = fade(frame, 64, 70);

  const noteOpacity = fade(frame, 106, 116);

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="从这个节点往里看，是一块板"
      footnote="内侧/外侧为构件方位，东西为结构分区；本页为解释性重绘，不含现场影像。"
      delay={0}
    >
      {/* ---------- 第一级：全桥 ---------- */}
      <g opacity={l1}>
        <Truss x={280} y={430} w={1360} h={96} panels={14} strokeWidth={1.4} opacity={0.85} />
        <rect x={846} y={416} width={112} height={124} fill="none" stroke={C.blue} strokeWidth={1.4} strokeDasharray="5 4" />
        <text x={480} y={392} fontFamily={F.sans} fontSize={14} fill={C.sub}>
          全桥
        </text>
      </g>

      {/* ---------- 第二级：单榀 ---------- */}
      <g opacity={l2}>
        <Truss x={360} y={400} w={1000} h={220} panels={4} strokeWidth={1.8} />
        {/* 上弦 */}
        <line x1={360} y1={400} x2={1360} y2={400} stroke={C.text} strokeWidth={1.8 + 1.6 * hi1} />
        {/* 受压斜杆：白实线加粗 */}
        <line x1={860} y1={400} x2={610} y2={620} stroke={hi2 > 0.5 ? C.text : C.sub} strokeWidth={1.8 + 1.6 * hi2} />
        {/* 受拉斜杆：灰虚线 */}
        <line
          x1={860}
          y1={400}
          x2={1110}
          y2={620}
          stroke={hi3 > 0.5 ? C.text : C.sub}
          strokeWidth={1.8 + 1.2 * hi3}
          strokeDasharray="10 7"
        />

        <g opacity={hi1}>
          <text x={360} y={372} fontFamily={F.sans} fontSize={14} fill={C.text}>
            上弦杆
          </text>
        </g>
        <g opacity={hi2}>
          <text x={560} y={652} fontFamily={F.sans} fontSize={14} fill={C.text}>
            受压斜杆
          </text>
          <text x={560} y={674} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
            实线加粗 = 受压侧
          </text>
        </g>
        <g opacity={hi3}>
          <text x={1120} y={652} fontFamily={F.sans} fontSize={14} fill={C.text}>
            受拉斜杆
          </text>
          <text x={1120} y={674} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
            虚线 = 受拉侧
          </text>
        </g>

        <Minimap x={1520} y={840} w={300} h={120} center={0.62} span={0.08} progress={1} opacity={0.8} />
      </g>

      {/* ---------- 第三级：节点 ---------- */}
      <g opacity={l3}>
        {/* 上弦 */}
        <rect x={330} y={286} width={430} height={96} fill={C.panel} stroke={C.sub} strokeWidth={1.5} />
        <text x={342} y={274} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          上弦
        </text>

        {/* 节点板本体 */}
        <path d="M 356 382 L 706 382 L 706 566 L 626 706 L 356 706 Z" fill={C.panel} stroke={C.text} strokeWidth={1.8} />

        {/* 铆钉阵列 */}
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 8 }).map((__, c) => {
            const cx = 386 + c * 38;
            const cy = 414 + r * 32;
            if (cx > 690 || cy > 690) return null;
            return <circle key={`${r}-${c}`} cx={cx} cy={cy} r={2.6} fill="none" stroke={C.dim} strokeWidth={1} />;
          })
        )}

        {/* 受压斜杆接入 */}
        <path d="M 598 706 L 668 706 L 812 856 L 742 856 Z" fill={C.panel} stroke={C.text} strokeWidth={1.6} />

        {/* 基准面：自由边 */}
        <line x1={706} y1={330} x2={706} y2={756} stroke={C.sub} strokeWidth={1} strokeDasharray="7 5" />

        {/* 端部位置提示 */}
        <g>
          <line x1={706} y1={640} x2={812} y2={640} stroke={C.blue} strokeWidth={1} strokeDasharray="4 4" />
          <text x={822} y={634} fontFamily={F.sans} fontSize={14} fill={C.blue}>
            U10 East · 内侧
          </text>
          <text x={822} y={658} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
            内侧即西侧板
          </text>
          <text x={822} y={684} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
            端部 = 这页要测量的那条边
          </text>
        </g>

        {/* 东西板形对照：形状 + 填充方式区分 */}
        <g>
          <text x={1180} y={318} fontFamily={F.sans} fontSize={T.note} fill={C.sub} letterSpacing={1.4}>
            板形区分
          </text>

          <defs>
            <clipPath id="westClip">
              <path d="M 1180 520 L 1296 520 L 1332 556 L 1332 616 L 1180 616 Z" />
            </clipPath>
          </defs>

          <rect x={1180} y={344} width={152} height={98} rx={22} fill={C.blue} fillOpacity={0.16} stroke={C.blue} strokeWidth={1.5} />
          <text x={1180} y={478} fontFamily={F.sans} fontSize={13} fill={C.blue}>
            East　圆角
          </text>

          <g clipPath="url(#westClip)">
            <rect x={1180} y={520} width={152} height={96} fill={C.panel} />
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={i} x1={1180 + i * 14} y1={616} x2={1180 + i * 14 + 28} y2={520} stroke={C.dim} strokeWidth={1} />
            ))}
            <path d="M 1180 520 L 1296 520 L 1332 556 L 1332 616 L 1180 616 Z" fill="none" stroke={C.sub} strokeWidth={1.5} />
          </g>
          <text x={1180} y={648} fontFamily={F.sans} fontSize={13} fill={C.sub}>
            West　切角 + 斜纹
          </text>
        </g>
      </g>
    </Sheet>
  );
};
