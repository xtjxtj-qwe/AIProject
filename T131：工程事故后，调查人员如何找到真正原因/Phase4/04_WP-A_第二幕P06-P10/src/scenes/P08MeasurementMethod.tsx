import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, S } from "../theme";
import { p } from "../lib/anim";
import { GussetB0 } from "../components/Gusset";
import { FREE_EDGE, projectB0, type Camera, Q0 } from "../components/gusset-b0";
import { WpaFrame } from "../components/WpaFrame";
import { Tag } from "../components/Tag";

const CAM: Camera = {
  scale: 1.45,
  anchorB0: { x: 760, y: 430 },
  anchorScreen: { x: 930, y: 560 },
};

const L = (x: number, y: number) => projectB0({ x, y }, CAM);

const Q = [Q0.A, Q0.B, Q0.C, Q0.D].map((v) => L(v.x, v.y));
const qPath = Q.map((v) => `${v.x},${v.y}`).join(" ");

const edgeTop = L(FREE_EDGE.x, FREE_EDGE.y0);
const edgeBot = L(FREE_EDGE.x, FREE_EDGE.y1);
const refX = edgeTop.x + 46 * CAM.scale;

const bilinear = (u: number, v: number) => {
  const top = { x: Q[0].x + (Q[1].x - Q[0].x) * u, y: Q[0].y + (Q[1].y - Q[0].y) * u };
  const bot = { x: Q[3].x + (Q[2].x - Q[3].x) * u, y: Q[3].y + (Q[2].y - Q[3].y) * u };
  return { x: top.x + (bot.x - top.x) * v, y: top.y + (bot.y - top.y) * v };
};

export const P08MeasurementMethod: React.FC = () => {
  const frame = useCurrentFrame();

  const grow = p(frame, [0, 80], [0.18, 1]);
  const perspIn = p(frame, [160, 205], [0, 1]);
  const morph = p(frame, [190, 310], [0, 1]);
  const gridIn = p(frame, [255, 350], [0, 1]);
  const ruler = p(frame, [360, 435], [0, 1]);
  const rulerText = p(frame, [400, 455], [0, 1]);

  const step1 = 1 - p(frame, [150, 185], [0, 1]);
  const step2 = p(frame, [160, 195], [0, 1]) * (1 - p(frame, [330, 365], [0, 1]));
  const step3 = p(frame, [350, 390], [0, 1]);

  // 透视起点：右侧被压缩的斜视四边形，终点是正投影的板面 Q
  const start = [
    { x: 430, y: 370 },
    { x: 890, y: 350 },
    { x: 900, y: 790 },
    { x: 470, y: 855 },
  ];
  const mix = (a: number, b: number) => a + (b - a) * morph;
  const P = start.map((v, i) => ({ x: mix(v.x, Q[i].x), y: mix(v.y, Q[i].y) }));
  const quad = P.map((v) => `${v.x},${v.y}`).join(" ");
  const at = (u: number, v: number) => {
    const top = { x: P[0].x + (P[1].x - P[0].x) * u, y: P[0].y + (P[1].y - P[0].y) * u };
    const bot = { x: P[3].x + (P[2].x - P[3].x) * u, y: P[3].y + (P[2].y - P[3].y) * u };
    return { x: top.x + (bot.x - top.x) * v, y: top.y + (bot.y - top.y) * v };
  };
  const grid = [
    ...Array.from({ length: 4 }, (_, i) => [at((i + 1) / 5, 0), at((i + 1) / 5, 1)]),
    ...Array.from({ length: 4 }, (_, i) => [at(0, (i + 1) / 5), at(1, (i + 1) / 5)]),
  ];

  return (
    <WpaFrame
      kicker="05 ｜ 测量方法"
      title="先把照片里的板边扶正"
      subtitle="参考线、透视校正、比例标定，三步在同一条板边上完成"
      footnote="板件、网格、透视框与标尺均为项目自绘的测量方法示意，非现场影像；标定对象是图纸跨度，不是 ½ in。"
      footerOpacity={p(frame, [120, 180], [0, 1])}
    >
      <GussetB0 camera={CAM} bow={0} members={false} edgeColor={C.text} />

      {/* 参考线：从下向上生长，错开 46px 只为看清 */}
      <g opacity={0.95}>
        <line
          x1={refX}
          y1={edgeTop.y + (edgeBot.y - edgeTop.y) * (1 - grow)}
          x2={refX}
          y2={edgeBot.y}
          stroke={C.text}
          strokeWidth={1.4}
          strokeDasharray="7 5"
        />
        <line x1={refX - 9} y1={edgeTop.y} x2={refX + 9} y2={edgeTop.y} stroke={C.text} strokeWidth={1.4} opacity={grow > 0.98 ? 1 : 0.3} />
        <circle cx={edgeBot.x} cy={edgeBot.y} r={4.5} fill={C.bg} stroke={C.text} strokeWidth={1.3} />
        <text x={refX + 22} y={edgeTop.y + 8} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
          未弯基准
        </text>
        <text x={refX + 22} y={edgeTop.y + 40} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
          错开画，不表示偏移
        </text>
      </g>

      {/* 透视校正：四角从斜视四边形拉到板面四角，网格同时归正 */}
      <g opacity={perspIn}>
        <polygon points={quad} fill="none" stroke={C.blue} strokeWidth={1.8} strokeDasharray="8 5" />
        {P.map((v, i) => (
          <g key={i}>
            <rect x={v.x - 5} y={v.y - 5} width={10} height={10} fill={C.bg} stroke={C.blue} strokeWidth={1.4} />
            <text x={v.x + 10} y={v.y - 9} fontFamily={F.mono} fontSize={S.micro} fill={C.blue}>
              {String.fromCharCode(65 + i)}
            </text>
          </g>
        ))}
        <g clipPath="url(#p08gridClip)" opacity={gridIn * 0.9}>
          {grid.map(([a, b], i) => (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.dim} strokeWidth={1} />
          ))}
        </g>
        <text x={430} y={330} fontFamily={F.sans} fontSize={S.micro} fill={C.blue}>
          斜视 → 正投影
        </text>
      </g>

      {/* 比例标定：竖向标尺。此处只出现“对象”，数值留到 P09 */}
      <g opacity={ruler}>
        <line x1={1062} y1={edgeTop.y} x2={1062} y2={edgeTop.y + (edgeBot.y - edgeTop.y) * ruler} stroke={C.amber} strokeWidth={1.6} />
        <line x1={1052} y1={edgeTop.y} x2={1072} y2={edgeTop.y} stroke={C.amber} strokeWidth={1.6} />
        <line x1={1052} y1={edgeBot.y} x2={1072} y2={edgeBot.y} stroke={C.amber} strokeWidth={1.6} opacity={ruler > 0.98 ? 1 : 0} />
        {Array.from({ length: 7 }, (_, i) => {
          const y = edgeTop.y + ((edgeBot.y - edgeTop.y) * i) / 6;
          return <line key={i} x1={1058} y1={y} x2={1068} y2={y} stroke={C.amber} strokeWidth={1} opacity={0.65} />;
        })}
        <g opacity={rulerText}>
          <line x1={1062} y1={edgeTop.y + 100} x2={1110} y2={edgeTop.y + 100} stroke={C.amber} strokeWidth={1.2} />
          <text x={1120} y={edgeTop.y + 96} fontFamily={F.sans} fontSize={S.micro} fill={C.amber}>
            标定对象
          </text>
          <text x={1120} y={edgeTop.y + 128} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>
            图纸跨度
          </text>
          <text x={1120} y={edgeTop.y + 160} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>
            不是 ½ in
          </text>
        </g>
      </g>

      <defs>
        <clipPath id="p08gridClip">
          <polygon points={quad} />
        </clipPath>
      </defs>

      {/* 右侧步骤：一次只强调一步，避免三条说明同时抢读 */}
      <g>
        <rect x={1268} y={250} width={548} height={474} fill={C.panel} opacity={0.7} />
        <line x1={1268} y1={250} x2={1268} y2={724} stroke={C.blue} strokeWidth={3} />
        <text x={1300} y={294} fontFamily={F.mono} fontSize={S.micro} fill={C.blue} letterSpacing={1.4}>
          MEASUREMENT / 3 STEPS
        </text>

        <g opacity={step1}>
          <text x={1300} y={354} fontFamily={F.mono} fontSize={30} fontWeight={700} fill={C.amber}>01</text>
          <text x={1360} y={354} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.text}>参考线</text>
          <text x={1360} y={392} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>先把未弯的自由边作为基准。</text>
        </g>
        <g opacity={step2}>
          <text x={1300} y={354} fontFamily={F.mono} fontSize={30} fontWeight={700} fill={C.amber}>02</text>
          <text x={1360} y={354} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.text}>透视校正</text>
          <text x={1360} y={392} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>四个可辨认点，把斜视板面拉回正投影。</text>
          <text x={1360} y={424} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>不校正，厚度与位移会被压缩。</text>
        </g>
        <g opacity={step3}>
          <text x={1300} y={354} fontFamily={F.mono} fontSize={30} fontWeight={700} fill={C.amber}>03</text>
          <text x={1360} y={354} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={C.text}>比例标定</text>
          <text x={1360} y={392} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>把图纸跨度作为标尺，量板边上的像素。</text>
          <text x={1360} y={424} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>标定的是图纸跨度，不是板厚。</text>
        </g>

        <line x1={1300} y1={470} x2={1790} y2={470} stroke={C.rule} strokeWidth={1} />
        <text x={1300} y={510} fontFamily={F.sans} fontSize={S.micro} fill={C.sub}>读法</text>
        <text x={1300} y={544} fontFamily={F.sans} fontSize={S.micro} fill={C.text}>线 → 四角 → 网格 → 标尺</text>
        <text x={1300} y={578} fontFamily={F.sans} fontSize={S.micro} fill={C.dim}>每一步都在同一条板边上完成。</text>
      </g>

      <Tag x={96} y={940} text="程序化示意" color={C.sub} fontSize={S.micro} opacity={0.9} />
    </WpaFrame>
  );
};
