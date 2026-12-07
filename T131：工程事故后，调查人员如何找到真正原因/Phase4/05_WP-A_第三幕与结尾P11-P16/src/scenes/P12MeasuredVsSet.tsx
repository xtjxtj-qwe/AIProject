import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";

/**
 * P12｜03:16–03:34｜照片测量 ≠ 模型设定
 *
 * 左：U10 East 西侧（内侧）板的照片测量范围 0.69–0.81 in。
 * 右：U10W 局部模型两块节点板同取 0.5 in（#20 §3.2.1）。
 * 两个数字属于不同节点/不同用途，不能互相代入。
 */
export const P12MeasuredVsSet: React.FC = () => {
  const frame = useCurrentFrame();
  const leftIn = p(frame, [0, 22], [0.7, 1]);
  const rightIn = p(frame, [16, 38], [0, 1]);
  const valuesIn = p(frame, [34, 58], [0, 1]);
  const conclusionIn = p(frame, [120, 146], [0, 1]);
  const hold = p(frame, [146, 170], [0, 1]);

  return (
    <WpaFrame
      kicker="09 ｜ 数量级 / SCALE"
      title="两个数字，不能互相代入"
      subtitle="一个是照片测量范围，一个是模型初始偏移设定"
      footnote="依据：F09–F10、F23；#20 §3.2.1。左为 U10 East 西侧（内侧）板的照片测量范围；右为 U10W 局部模型两块板的初始偏移设定。"
    >
      {/* 左：照片测量 */}
      <g opacity={leftIn} transform={`translate(${(1 - leftIn) * -22} 0)`}>
        <rect x={110} y={248} width={790} height={560} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.9} />
        <rect x={110} y={248} width={790} height={6} fill={C.amber} />
        <text x={142} y={292} fontFamily={F.sans} fontSize={S.micro} fill={C.amber} letterSpacing={1.2}>
          PHOTO-MEASURED / U10 EAST
        </text>
        <text x={142} y={334} fontFamily={F.sans} fontSize={28} fontWeight={550} fill={C.text}>
          照片测量
        </text>
        <text x={142} y={366} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          U10 East · 西侧（内侧）板
        </text>

        <text x={142} y={470} fontFamily={F.mono} fontSize={68} fontWeight={650} fill={C.amber}>
          0.69–0.81 in
        </text>
        <text x={142} y={506} fontFamily={F.sans} fontSize={20} fill={C.text}>
          照片测量范围
        </text>

        {/* 示意曲线：照片能读出的端部变形 */}
        <g transform="translate(0 20)">
          <line x1={150} y1={700} x2={850} y2={700} stroke={C.ruleHi} strokeWidth={1.1} />
          <line x1={150} y1={660} x2={850} y2={660} stroke={C.dim} strokeWidth={1} strokeDasharray="5 5" />
          <path
            d="M 168 690 Q 430 682 560 636 Q 690 590 830 682"
            fill="none"
            stroke={C.amber}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={560} cy={636} r={5} fill={C.amber} />
          <line x1={560} y1={636} x2={560} y2={660} stroke={C.amber} strokeWidth={1.2} />
          <text x={576} y={626} fontFamily={F.sans} fontSize={18} fill={C.amber}>
            端部最大偏移点
          </text>
          <text x={250} y={724} fontFamily={F.sans} fontSize={17} fill={C.sub}>
            朝西 · 受压侧
          </text>
          <text x={780} y={724} textAnchor="end" fontFamily={F.sans} fontSize={17} fill={C.dim}>
            虚线为未弯参考
          </text>
        </g>

        <text x={142} y={776} fontFamily={F.sans} fontSize={17} fill={C.dim}>
          照片可读的是端部偏差范围，不是 16 端同一读数。
        </text>
      </g>

      {/* 中间不等号 */}
      <text x={940} y={548} textAnchor="middle" fontFamily={F.sans} fontSize={64} fill={C.dim}>
        ≠
      </text>

      {/* 右：模型设定 */}
      <g opacity={rightIn} transform={`translate(${(1 - rightIn) * 22} 0)`}>
        <rect x={1020} y={248} width={790} height={560} rx={2} fill={C.panel} stroke={C.rule} strokeWidth={0.9} />
        <rect x={1020} y={248} width={790} height={6} fill={C.blue} />
        <text x={1052} y={292} fontFamily={F.sans} fontSize={S.micro} fill={C.blue} letterSpacing={1.2}>
          MODEL INITIAL IMPERFECTION / U10W
        </text>
        <text x={1052} y={334} fontFamily={F.sans} fontSize={28} fontWeight={550} fill={C.text}>
          模型初始偏移设定
        </text>
        <text x={1052} y={366} fontFamily={F.sans} fontSize={20} fill={C.sub}>
          U10W · 局部模型
        </text>

        <text x={1052} y={470} fontFamily={F.mono} fontSize={68} fontWeight={650} fill={C.blue}>
          0.5 in
        </text>
        <text x={1052} y={506} fontFamily={F.sans} fontSize={20} fill={C.text}>
          两块板同取 0.5 in（#20 §3.2.1）
        </text>

        {/* 两块板的示意：不是把左图测量值抄进来 */}
        <g transform="translate(0 18)">
          {[0, 1].map((i) => {
            const x = 1110 + i * 210;
            return (
              <g key={i}>
                <path
                  d={`M ${x} 646 Q ${x + 32} 590 ${x} 534`}
                  fill="none"
                  stroke={C.blue}
                  strokeWidth={2.2}
                />
                <path
                  d={`M ${x + 86} 646 Q ${x + 54} 590 ${x + 86} 534`}
                  fill="none"
                  stroke={C.blue}
                  strokeWidth={2.2}
                />
                <line x1={x} y1={646} x2={x + 86} y2={646} stroke={C.blue} strokeWidth={1} opacity={0.55} />
                <line x1={x} y1={534} x2={x + 86} y2={534} stroke={C.blue} strokeWidth={1} opacity={0.55} />
                <text x={x + 43} y={682} textAnchor="middle" fontFamily={F.sans} fontSize={18} fill={C.sub}>
                  {i === 0 ? "板 1" : "板 2"}
                </text>
              </g>
            );
          })}
          <line x1={1090} y1={720} x2={1420} y2={720} stroke={C.blue} strokeWidth={1} />
          <line x1={1090} y1={712} x2={1090} y2={728} stroke={C.blue} strokeWidth={1} />
          <line x1={1420} y1={712} x2={1420} y2={728} stroke={C.blue} strokeWidth={1} />
          <text x={1255} y={752} textAnchor="middle" fontFamily={F.sans} fontSize={17} fill={C.blue}>
            同一设定值 · 两块板
          </text>
        </g>

      </g>

      {/* 结论条 */}
      <g opacity={conclusionIn}>
        <rect x={110} y={842} width={1700} height={92} rx={2} fill={C.amberSoft} stroke={C.amber} strokeWidth={1} />
        <text x={142} y={884} fontFamily={F.sans} fontSize={30} fontWeight={650} fill={C.text}>
          不同节点，不可互相代入
        </text>
        <text x={142} y={916} fontFamily={F.sans} fontSize={21} fill={C.sub}>
          0.69–0.81 in 是照片测量范围；0.5 in 是 U10W 模型初始偏移设定。
        </text>
        <text x={1778} y={884} textAnchor="end" fontFamily={F.mono} fontSize={16} fill={C.amber}>
          F09–F10 / F23
        </text>
      </g>

      <g opacity={hold * 0.9}>
        <text x={96} y={972} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          读数边界：照片测量不等于模型设定，也不等于 16 端统一读数。
        </text>
      </g>
    </WpaFrame>
  );
};
