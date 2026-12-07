import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { WpaFrame } from "../components/WpaFrame";

type CardProps = {
  x: number;
  y: number;
  date: string;
  curve: number;
  dateOpacity: number;
  id: string;
};

const OutlineCard: React.FC<CardProps> = ({ x, y, date, curve, dateOpacity, id }) => {
  const w = 760;
  const h = 470;
  const bow = 120 * curve;

  const tl = { x: x + 72, y: y + 96 };
  const tr = { x: x + w - 72, y: y + 48 };
  const br = { x: x + w - 34, y: y + h - 52 };
  const bl = { x: x + 98, y: y + h - 76 };
  const midY = (tr.y + br.y) / 2;
  const cardPath = `M ${tl.x} ${tl.y} L ${tr.x} ${tr.y} Q ${tr.x + bow} ${midY} ${br.x} ${br.y} L ${bl.x} ${bl.y} Z`;

  return (
    <g>
      <defs>
        <clipPath id={`p07clip-${id}`}>
          <path d={cardPath} />
        </clipPath>
      </defs>

      <rect x={x} y={y} width={w} height={h} rx={3} fill={C.panel} opacity={0.5} />
      <rect x={x} y={y} width={w} height={h} rx={3} fill="none" stroke={C.ruleHi} strokeWidth={1.1} />

      <g clipPath={`url(#p07clip-${id})`}>
        {/* 程序化“照片轮廓”：透视梯形 + 网格，不复制任何第三方照片 */}
        <path d={cardPath} fill={C.panel2} stroke={C.sub} strokeWidth={1.2} />
        {Array.from({ length: 9 }, (_, i) => {
          const xx = x + 72 + ((w - 106) * i) / 8;
          return <line key={`v${i}`} x1={xx} y1={y + 48} x2={xx} y2={y + h - 52} stroke={C.sub} strokeWidth={0.7} opacity={0.22} />;
        })}
        {Array.from({ length: 7 }, (_, i) => {
          const yy = y + 48 + ((h - 100) * i) / 6;
          return <line key={`h${i}`} x1={x + 72} y1={yy} x2={x + w - 34} y2={yy} stroke={C.sub} strokeWidth={0.7} opacity={0.18} />;
        })}

        {/* 未弯的竖直参考，让“外鼓”可见但不被读成真实测量线 */}
        <line x1={tr.x} y1={tr.y} x2={br.x} y2={br.y} stroke={C.dim} strokeWidth={0.8} strokeDasharray="7 7" opacity={0.55} />

        {/* 端部两个小锚点：只说明观察位置 */}
        <circle cx={tr.x} cy={tr.y} r={4} fill={C.amber} />
        <circle cx={br.x} cy={br.y} r={4} fill={C.amber} />

        {/* 角点标定块，暗示“轮廓”而不是照片 */}
        {[
          [tl.x, tl.y],
          [tr.x, tr.y],
          [br.x, br.y],
          [bl.x, bl.y],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} stroke={C.blue} strokeWidth={1} opacity={0.8} />
            <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} stroke={C.blue} strokeWidth={1} opacity={0.8} />
          </g>
        ))}
      </g>

      {/* 外鼓端部：与板面共用同一条路径，避免出现第二条“悬浮曲线” */}
      <path d={cardPath} fill="none" stroke={C.text} strokeWidth={4} />

      <text x={x + 24} y={y + 36} fontFamily={F.mono} fontSize={S.micro} fill={C.dim} letterSpacing={1.4}>
        OUTLINE / 轮廓
      </text>
      <text x={x + 24} y={y + 82} fontFamily={F.mono} fontSize={34} fontWeight={650} fill={C.text} opacity={dateOpacity}>
        {date}
      </text>
      <text x={x + 24} y={y + h - 22} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
        端部曲线为示意
      </text>
    </g>
  );
};

/**
 * P07｜01:44–02:02｜1999 / 2003 的弯曲
 *
 * 两块程序化“照片轮廓”，不带第三方照片、不做档案照仿真。
 * 两侧都从平直开始，随后出现同样的外鼓曲线；日期和“无明显变化”在曲线之后出现。
 */
export const P07TwoRecords: React.FC = () => {
  const frame = useCurrentFrame();

  const curve = p(frame, [42, 182], [0, 1]);
  const dateA = 1;
  const dateB = 1;
  const compare = p(frame, [258, 322], [0, 1]);
  const bridge = p(frame, [300, 350], [0, 1]) * (1 - p(frame, [506, 540], [0, 0.2]));

  return (
    <WpaFrame
      kicker="04 ｜ 时间证据"
      title="这块板，在事故前已经弯了"
      subtitle="两次记录，四年间隔；先看形态，再看变化"
      footnote="示意轮廓，非原始照片｜只比较图示轮廓，不把“无明显变化”扩展为“没有任何变化”或结构安全结论（F08/F13）。"
      footerOpacity={p(frame, [160, 220], [0, 1])}
    >
      <text x={96} y={226} fontFamily={F.sans} fontSize={S.micro} fill={C.sub} opacity={0.85}>
        同一块 U10 内侧板 · 两次记录
      </text>

      <OutlineCard x={142} y={272} date="1999-08" curve={curve} dateOpacity={dateA} id="a" />
      <OutlineCard x={1018} y={272} date="2003-06" curve={curve} dateOpacity={dateB} id="b" />

      {/* 中间只放一个比较关系，不用等号/安全结论 */}
      <g opacity={compare}>
        <line x1={928} y1={500} x2={990} y2={500} stroke={C.rule} strokeWidth={1} />
        <circle cx={959} cy={500} r={4} fill={C.amber} />
        <text x={959} y={548} textAnchor="middle" fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          同一观察位置
        </text>
      </g>

      <g opacity={bridge}>
        <rect x={96} y={820} width={3} height={50} fill={C.amber} />
        <text x={120} y={842} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.text}>
          四年间无明显变化
        </text>
        <text x={120} y={876} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          1999-08 → 2003-06 · 记录日期见 #38 Table 1
        </text>
      </g>

      <text x={96} y={922} fontFamily={F.sans} fontSize={S.micro} fill={C.dim} opacity={0.9 * p(frame, [340, 390], [0, 1])}>
        线稿只表达端部形态，不表示真实比例或实测弯曲量。
      </text>
    </WpaFrame>
  );
};
