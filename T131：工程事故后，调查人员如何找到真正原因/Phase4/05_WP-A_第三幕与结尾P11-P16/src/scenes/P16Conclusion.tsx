import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { GREEN } from "../components/ModelPanelWpa";

const AMBER = C.amber;
const BLUE = C.blue;

type Layer = {
  y: number;
  h: number;
  label: string;
  sub: string;
  color: string;
  lines: string[];
};

const LAYERS: Layer[] = [
  {
    y: 214,
    h: 170,
    label: "可能原因",
    sub: "NTSB PROBABLE CAUSE",
    color: AMBER,
    lines: [
      "U10 节点板承载力不足 · 源于设计错误",
      "桥梁改造增重 + 当日交通 + 集中施工荷载的组合",
    ],
  },
  {
    y: 402,
    h: 154,
    label: "促成设计错误的因素",
    sub: "CONTRIBUTING TO THE DESIGN ERROR",
    color: BLUE,
    lines: ["设计单位质量控制程序不足", "联邦与州交通部门的设计审查不足"],
  },
  {
    y: 574,
    h: 154,
    label: "促成事故的因素",
    sub: "CONTRIBUTING TO THE ACCIDENT",
    color: GREEN,
    lines: ["检查中对节点板变形关注不足", "荷载评级把节点板排除在外"],
  },
];

/**
 * P16｜04:08–04:32｜三层结论与片尾
 *
 * 三层不是一条单一因果链：
 * 1) 可能原因：U10 节点板承载力不足，源于设计错误；
 * 2) 促成设计错误的因素：S&P 质量控制、联邦/州设计审查；
 * 3) 促成事故的因素：检查关注不足、荷载评级排除节点板。
 */
export const P16Conclusion: React.FC = () => {
  const frame = useCurrentFrame();

  const reveal = [
    p(frame, [0, 60], [0.7, 1]),
    p(frame, [60, 120], [0, 1]),
    p(frame, [120, 180], [0, 1]),
  ];
  const noteIn = p(frame, [180, 210], [0, 1]);
  const dim = p(frame, [288, 330], [0, 1]);
  const titleIn = p(frame, [312, 348], [0, 1]);
  const titleOut = p(frame, [558, 576], [0, 1]);
  const sourceIn = p(frame, [576, 612], [0, 1]);
  const black = p(frame, [688, 696], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {/* 结论文本 */}
        <g opacity={1 - dim}>
          <text x={96} y={76} fontFamily={F.mono} fontSize={S.micro} fill={C.amber} letterSpacing={2}>
            CONCLUSION / NTSB HAR-08/03 · p.152
          </text>
          <text x={96} y={126} fontFamily={F.sans} fontSize={40} fontWeight={600} fill={C.text}>
            NTSB 的三层结论
          </text>
          <text x={96} y={164} fontFamily={F.sans} fontSize={22} fill={C.sub}>
            可能原因与两类促成因素，必须分开读
          </text>
          <line x1={96} y1={190} x2={1824} y2={190} stroke={C.ruleHi} strokeWidth={0.8} />

          {LAYERS.map((l, i) => {
            const r = reveal[i];
            return (
              <g key={l.label} opacity={r} transform={`translate(${(1 - r) * -22} 0)`}>
                <rect x={96} y={l.y} width={1728} height={l.h} fill={C.panel} stroke={C.rule} strokeWidth={0.9} />
                <rect x={96} y={l.y} width={8} height={l.h} fill={l.color} />
                <text x={128} y={l.y + 46} fontFamily={F.sans} fontSize={i === 0 ? 34 : 28} fontWeight={650} fill={l.color}>
                  {l.label}
                </text>
                <text x={128} y={l.y + 76} fontFamily={F.mono} fontSize={14} fill={C.dim} letterSpacing={0.9}>
                  {l.sub}
                </text>
                {l.lines.map((line, k) => (
                  <text
                    key={line}
                    x={520}
                    y={l.y + (k === 0 ? 58 : 104)}
                    fontFamily={F.sans}
                    fontSize={i === 0 ? 28 : 25}
                    fontWeight={k === 0 ? 550 : 400}
                    fill={k === 0 ? C.text : C.sub}
                  >
                    {line}
                  </text>
                ))}
                {i === 0 ? (
                  <text x={520} y={l.y + 146} fontFamily={F.sans} fontSize={17} fill={C.dim}>
                    设计错误是承载力不足的原因；增重与当日荷载是共同作用条件。
                  </text>
                ) : null}
              </g>
            );
          })}

          <g opacity={noteIn}>
            <line x1={96} y1={762} x2={1824} y2={762} stroke={C.ruleHi} strokeWidth={0.8} />
            <text x={96} y={802} fontFamily={F.sans} fontSize={24} fontWeight={550} fill={C.text}>
              三层并列，不是一条单一因果链
            </text>
            <text x={96} y={836} fontFamily={F.sans} fontSize={18} fill={C.sub}>
              把“设计错误”“促成设计错误的因素”“促成事故的因素”拆开，才看得见调查的分层。
            </text>
            <text x={1824} y={836} textAnchor="end" fontFamily={F.mono} fontSize={15} fill={C.dim}>
              F28 / F24 / F25
            </text>
          </g>
        </g>

        {/* 压暗层：只压暗结论，不切断文字 */}
        <rect x={0} y={0} width={1920} height={1080} fill="#000000" opacity={dim * 0.74} />

        {/* 片名卡 */}
        <g opacity={titleIn * (1 - titleOut)}>
          <text x={960} y={470} textAnchor="middle" fontFamily={F.sans} fontSize={82} fontWeight={650} fill={C.text} letterSpacing={6}>
            一块板，一座桥
          </text>
          <text x={960} y={528} textAnchor="middle" fontFamily={F.sans} fontSize={26} fill={C.sub} letterSpacing={2}>
            I-35W 事故调查视觉笔记
          </text>
          <line x1={760} y1={566} x2={1160} y2={566} stroke={C.ruleHi} strokeWidth={0.8} />
          <text x={960} y={604} textAnchor="middle" fontFamily={F.mono} fontSize={16} fill={C.dim} letterSpacing={2}>
            T131 / WP-A / SILENT PREVIEW
          </text>
        </g>

        {/* 来源页 */}
        <g opacity={sourceIn}>
          <text x={96} y={180} fontFamily={F.mono} fontSize={S.micro} fill={C.amber} letterSpacing={2}>
            SOURCES / READ-BACK RECORD
          </text>
          <text x={96} y={244} fontFamily={F.sans} fontSize={36} fontWeight={600} fill={C.text}>
            来源与边界
          </text>
          <line x1={96} y1={280} x2={1824} y2={280} stroke={C.ruleHi} strokeWidth={0.8} />

          {[
            ["01", "NTSB HAR-08/03, p.152", "probable cause 与两层 contributing factors 的定位页"],
            ["02", "NTSB Docket HWY07MH024", "#20 C. SYNOPSIS / #38 照片测量与模型设定"],
            ["03", "NTSB 设计错误专题材料", "S&P failed to fully perform necessary computations"],
          ].map((row, i) => (
            <g key={row[0]}>
              <text x={96} y={360 + i * 92} fontFamily={F.mono} fontSize={20} fill={C.amber}>
                {row[0]}
              </text>
              <text x={160} y={360 + i * 92} fontFamily={F.sans} fontSize={26} fill={C.text}>
                {row[1]}
              </text>
              <text x={160} y={392 + i * 92} fontFamily={F.sans} fontSize={19} fill={C.sub}>
                {row[2]}
              </text>
            </g>
          ))}

          <line x1={96} y1={680} x2={1824} y2={680} stroke={C.ruleHi} strokeWidth={0.8} />
          <text x={96} y={724} fontFamily={F.sans} fontSize={19} fill={C.sub}>
            官方网页全文已回读；PDF 文本层未读取，p.152 仅用于定位。结构图为解释性示意，不按图比例。
          </text>
          <text x={96} y={760} fontFamily={F.sans} fontSize={19} fill={C.dim}>
            本片不录旁白、不制作音乐、不做混音；静音预览不代表正式成片。
          </text>
        </g>

        {/* 最后 24 帧黑场 */}
        <rect x={0} y={0} width={1920} height={1080} fill="#000000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};
