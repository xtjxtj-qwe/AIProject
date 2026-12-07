import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";

/**
 * P11｜02:58–03:16｜设计文件：计算不完整
 *
 * 图纸与计算书都是解释性重绘：
 * - 不复制 #59 原图；
 * - 不写任何虚构的数值、公式结果或计算结论；
 * - 红框只标“斜杆/竖杆剪切项未充分覆盖”这一事实边界。
 */
export const P11DesignDocuments: React.FC = () => {
  const frame = useCurrentFrame();
  const sheetIn = p(frame, [0, 30], [0.7, 1]);
  const calcIn = p(frame, [24, 54], [0, 1]);
  const redIn = p(frame, [60, 90], [0, 1]);
  const magIn = p(frame, [90, 120], [0, 1]);
  const scan = p(frame, [24, 160], [0, 1]);
  const hold = p(frame, [150, 180], [0, 1]);

  const redLen = 1500;
  const sheetRot = -1.1;
  const calcRot = 1.0;

  return (
    <WpaFrame
      kicker="09 ｜ 设计文件 / DESIGN RECORD"
      title="节点板的计算，并不完整"
      subtitle="从照片回到设计文件：哪些计算做了，哪些没有充分覆盖"
      footnote="依据：F23；NTSB 设计错误专题材料（S&P failed to fully perform necessary computations）。图纸与计算书均为解释性重绘，不复制 #59 原图，不写虚构数值。"
    >
      {/* 桌面底色 */}
      <rect x={64} y={210} width={1792} height={690} fill={C.bgDeep} opacity={0.45} />
      <line x1={64} y1={900} x2={1856} y2={900} stroke={C.rule} strokeWidth={0.8} />

      {/* 左：节点详图 */}
      <g
        opacity={sheetIn}
        transform={`translate(${96 - (1 - sheetIn) * 60} 230) rotate(${sheetRot} 430 325)`}
      >
        <rect x={0} y={0} width={860} height={650} rx={2} fill="#101720" stroke="#3A5268" strokeWidth={1.2} />
        <rect x={18} y={18} width={824} height={614} fill="none" stroke="#4C6B84" strokeWidth={0.8} opacity={0.8} />

        <text x={36} y={54} fontFamily={F.mono} fontSize={S.micro} fill="#7FA4BE" letterSpacing={1.5}>
          U10 JOINT / MAIN TRUSS
        </text>
        <text x={36} y={84} fontFamily={F.sans} fontSize={24} fill={C.text}>
          主桁节点详图 · 解释性重绘
        </text>

        {/* 节点板轮廓 */}
        <path
          d="M 258 154 L 606 154 L 696 438 L 300 512 Z"
          fill="#18232E"
          stroke="#7FA4BE"
          strokeWidth={1.6}
        />

        {/* 铆钉阵列，裁剪在节点板内 */}
        <defs>
          <clipPath id="p11PlateClip">
            <path d="M 258 154 L 606 154 L 696 438 L 300 512 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#p11PlateClip)" opacity={0.8}>
          {Array.from({ length: 8 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <circle
                key={`${r}-${c}`}
                cx={286 + c * 44}
                cy={190 + r * 39}
                r={3.2}
                fill="none"
                stroke="#6E8799"
                strokeWidth={1}
              />
            )),
          )}
        </g>

        {/* 上弦 */}
        <rect x={88} y={132} width={544} height={48} fill="#232C36" stroke={C.text} strokeWidth={1.4} />
        <text x={96} y={164} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          上弦 U9/U10
        </text>

        {/* 竖杆 */}
        <rect x={330} y={174} width={42} height={300} fill="#232C36" stroke={C.text} strokeWidth={1.4} />
        <text x={386} y={356} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          竖杆 U10/L10
        </text>

        {/* 受压斜杆 */}
        <path d="M 350 192 L 618 430" stroke={C.text} strokeWidth={34} strokeLinecap="butt" />
        <text x={560} y={470} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          受压斜杆 L9/U10W
        </text>

        {/* 节点标记 */}
        <circle cx={350} cy={192} r={8} fill={C.bg} stroke={C.amber} strokeWidth={2} />
        <text x={300} y={184} textAnchor="end" fontFamily={F.mono} fontSize={S.micro} fill={C.amber}>
          U10
        </text>

        {/* 尺寸线（无数值，只交代节点板范围） */}
        <g stroke="#6E8799" strokeWidth={0.9} opacity={0.85}>
          <line x1={716} y1={154} x2={716} y2={438} />
          <line x1={706} y1={154} x2={726} y2={154} />
          <line x1={706} y1={438} x2={726} y2={438} />
          <line x1={258} y1={540} x2={696} y2={540} />
          <line x1={258} y1={530} x2={258} y2={550} />
          <line x1={696} y1={530} x2={696} y2={550} />
        </g>
        <text x={736} y={300} fontFamily={F.sans} fontSize={18} fill="#7FA4BE">
          节点板
        </text>
        <text x={470} y={566} textAnchor="middle" fontFamily={F.sans} fontSize={18} fill="#7FA4BE">
          节点板范围（示意）
        </text>

        {/* 图签 */}
        <rect x={18} y={582} width={824} height={50} fill="none" stroke="#4C6B84" strokeWidth={0.8} />
        <text x={36} y={614} fontFamily={F.sans} fontSize={17} fill={C.sub}>
          非 #59 原图 · 几何为示意，不作为按图比例依据
        </text>
        <text x={824} y={614} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={C.dim}>
          T131 / WPA / P11
        </text>
      </g>

      {/* 右：计算书 */}
      <g
        opacity={calcIn}
        transform={`translate(1000 ${250 + (1 - calcIn) * 36}) rotate(${calcRot} 395 305) scale(${0.94 + 0.06 * calcIn})`}
      >
        <rect x={0} y={0} width={790} height={610} rx={2} fill="#181F27" stroke="#5A6675" strokeWidth={1.2} />
        <rect x={16} y={16} width={758} height={578} fill="none" stroke={C.ruleHi} strokeWidth={0.8} />

        <text x={34} y={56} fontFamily={F.mono} fontSize={S.micro} fill={C.amber} letterSpacing={1.4}>
          CALCULATION SHEET / MAIN TRUSS
        </text>
        <text x={34} y={88} fontFamily={F.sans} fontSize={26} fontWeight={550} fill={C.text}>
          主桁节点板计算书
        </text>
        <line x1={34} y1={104} x2={756} y2={104} stroke={C.ruleHi} strokeWidth={0.8} />

        {/* 抽象计算行：不写数值，只表示“有计算页” */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 142 + i * 33;
          const w = i % 3 === 0 ? 470 : i % 3 === 1 ? 610 : 390;
          return (
            <g key={i}>
              <text x={34} y={y} fontFamily={F.mono} fontSize={15} fill={C.dim}>
                {String(i + 1).padStart(2, "0")}
              </text>
              <line x1={66} y1={y - 5} x2={66 + w} y2={y - 5} stroke={C.sub} strokeWidth={1} opacity={0.22} />
            </g>
          );
        })}

        {/* 红框：斜杆/竖杆剪切项 */}
        <g opacity={redIn}>
          <rect
            x={58}
            y={238}
            width={520}
            height={154}
            fill="none"
            stroke={C.red}
            strokeWidth={2.4}
            strokeDasharray={redLen}
            strokeDashoffset={(1 - redIn) * redLen}
          />
          <rect x={58} y={238} width={8} height={154} fill={C.red} opacity={0.8} />
          <text x={76} y={230} fontFamily={F.sans} fontSize={20} fontWeight={550} fill={C.red}>
            计算缺口：斜杆 / 竖杆剪切项未充分覆盖
          </text>
          <text x={76} y={274} fontFamily={F.sans} fontSize={17} fill={C.sub}>
            已有计算存在，但不能把“未充分”写成“完全没有计算”。
          </text>
        </g>

        {/* 扫描线 */}
        <line
          x1={34}
          y1={120}
          x2={34}
          y2={560}
          stroke={C.amber}
          strokeWidth={2}
          opacity={0.55}
          transform={`translate(${scan * 670} 0)`}
        />

        {/* 局部放大 */}
        <g opacity={magIn} transform={`translate(${600} ${402 + (1 - magIn) * 14})`}>
          <circle cx={0} cy={0} r={86} fill="#0C1219" stroke={C.amber} strokeWidth={1.6} />
          <clipPath id="p11MagClip">
            <circle cx={0} cy={0} r={82} />
          </clipPath>
          <g clipPath="url(#p11MagClip)">
            {Array.from({ length: 5 }, (_, i) => (
              <line
                key={i}
                x1={-62}
                y1={-52 + i * 26}
                x2={62 - (i % 2) * 18}
                y2={-52 + i * 26}
                stroke={i === 2 ? C.red : C.sub}
                strokeWidth={i === 2 ? 2.2 : 1.1}
                opacity={i === 2 ? 0.9 : 0.3}
              />
            ))}
            <rect x={-68} y={-16} width={136} height={22} fill="none" stroke={C.red} strokeWidth={1.2} strokeDasharray="5 4" />
          </g>
          <text x={0} y={106} textAnchor="middle" fontFamily={F.sans} fontSize={17} fill={C.amber}>
            局部放大 · 示意
          </text>
        </g>
        <line x1={578} y1={330} x2={600} y2={402} stroke={C.amber} strokeWidth={1} opacity={0.55 * magIn} />
      </g>

      {/* 底部结论行 */}
      <g opacity={hold}>
        <line x1={96} y1={916} x2={1824} y2={916} stroke={C.ruleHi} strokeWidth={0.8} />
        <text x={96} y={958} fontFamily={F.sans} fontSize={32} fontWeight={550} fill={C.text}>
          主桁节点板计算不完整
        </text>
        <text x={96} y={992} fontFamily={F.sans} fontSize={24} fill={C.amber}>
          斜杆与竖杆的剪切作用未充分计算
        </text>
        <text x={1824} y={992} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={C.dim}>
          F23 / 解释性示意
        </text>
      </g>
    </WpaFrame>
  );
};
