import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, F, H, S, W } from "../theme";
import { clamp, p } from "../lib/anim";

/**
 * P01｜00:00–00:12｜冷开场
 *
 * 视觉钩子不是“日期淡入”，而是一条桥面线先出现、再在画面右侧断开下沉，
 * 日期从这个断口下方被“扫描”出来。这样时间、地点、事件由一个动作串起来，
 * 避免 PPT 式逐条入场。
 */
export const P01ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();

  const lineDraw = p(frame, [4, 30], [0, 1]);
  const tipX = 160 + 1600 * lineDraw;
  const trussIn = p(frame, [24, 58], [0, 1]);
  const fracture = p(frame, [58, 84], [0, 1]);
  const flash = p(frame, [58, 62, 72], [0, 0.1, 0]);
  const dateReveal = p(frame, [78, 124], [0, 1]);
  const locationIn = p(frame, [120, 156], [0, 1]);
  const bottomIn = p(frame, [186, 226], [0, 1]);
  const push = p(frame, [240, 330], [0, 1]);
  const endFade = p(frame, [330, 352], [1, 0]);
  const dotIn = p(frame, [336, 356], [0, 1]);

  const carX = p(frame, [188, 286], [210, 1040]);
  const carOpacity = p(frame, [188, 198, 272, 286], [0, 1, 1, 0]);

  const gapStart = 1080;
  const gapEnd = 1210;
  const deckY = 690;
  const drop = 14 * fracture;
  const rot = 1.5 * fracture;

  const truss = (x0: number, x1: number, opacity: number) => {
    const step = 80;
    const verticals: React.ReactNode[] = [];
    const diagonals: React.ReactNode[] = [];
    for (let x = x0, i = 0; x <= x1 + 1; x += step, i++) {
      verticals.push(<line key={`v${x}`} x1={x} y1={deckY} x2={x} y2={deckY + 62} stroke={C.sub} strokeWidth={1.3} opacity={0.55} />);
      if (x + step <= x1) {
        diagonals.push(
          <line
            key={`d${x}`}
            x1={x}
            y1={deckY}
            x2={x + step}
            y2={deckY + 62}
            stroke={C.sub}
            strokeWidth={1.2}
            opacity={0.42}
          />,
        );
      }
    }
    return (
      <g opacity={opacity}>
        <line x1={x0} y1={deckY + 62} x2={x1} y2={deckY + 62} stroke={C.sub} strokeWidth={1.3} opacity={0.65} />
        {verticals}
        {diagonals}
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: C.bgDeep }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <defs>
          <radialGradient id="p01Vignette" cx="48%" cy="56%" r="70%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="62%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.82" />
          </radialGradient>
          <linearGradient id="p01Flash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={C.amber} stopOpacity="0" />
            <stop offset="48%" stopColor={C.amber} stopOpacity="1" />
            <stop offset="100%" stopColor={C.amber} stopOpacity="0" />
          </linearGradient>
          <clipPath id="p01DateClip">
            <rect x={148} y={318} width={940 * dateReveal} height={220} />
          </clipPath>
          <clipPath id="p01LineClip">
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>

        <rect width={W} height={H} fill={C.bgDeep} />

        <g transform={`translate(${W / 2} ${H / 2}) scale(${1 + push * 0.012}) translate(${-W / 2} ${-H / 2})`}>
          {/* 桥面线：从左向右生长 */}
          <g clipPath="url(#p01LineClip)">
            <line x1={160} y1={deckY} x2={gapStart} y2={deckY} stroke={C.text} strokeWidth={3.2} opacity={lineDraw > 0.02 ? 0.95 : 0} />
            <g transform={`translate(0 ${drop}) rotate(${rot} ${gapEnd} ${deckY})`}>
              <line x1={gapEnd} y1={deckY} x2={1600 * lineDraw + 160} y2={deckY} stroke={C.text} strokeWidth={3.2} opacity={lineDraw > 0.02 ? 0.95 : 0} />
            </g>
            {lineDraw < 0.995 ? <circle cx={tipX} cy={deckY} r={3.2} fill={C.amber} /> : null}
          </g>

          {/* 极简桁架：只给“这是桥”的最低信息 */}
          <g opacity={trussIn}>
            {truss(160, gapStart, 1)}
            <g transform={`translate(0 ${drop}) rotate(${rot} ${gapEnd} ${deckY})`}>{truss(gapEnd, 1760, 1)}</g>
          </g>

          {/* 桥墩刻线，不承担结构说明 */}
          <g opacity={trussIn * 0.8}>
            {[300, 520, 740, 960, 1370, 1580].map((x) => (
              <line key={x} x1={x} y1={deckY + 4} x2={x} y2={deckY + 92} stroke={C.dim} strokeWidth={1.2} opacity={0.5} />
            ))}
          </g>

          {/* 断口闪光与断口标记 */}
          <rect x={gapStart - 60} y={deckY - 10} width={gapEnd - gapStart + 120} height={4} fill="url(#p01Flash)" opacity={flash} />
          <g opacity={fracture}>
            <line x1={gapStart} y1={deckY - 16} x2={gapStart} y2={deckY + 18} stroke={C.amber} strokeWidth={2.4} />
            <g transform={`translate(0 ${drop}) rotate(${rot} ${gapEnd} ${deckY})`}>
              <line x1={gapEnd} y1={deckY - 16} x2={gapEnd} y2={deckY + 18} stroke={C.amber} strokeWidth={2.4} />
            </g>
          </g>

          {/* 日期：从断口方向被扫描出来 */}
          <g clipPath="url(#p01DateClip)">
            <text x={160} y={470} fontFamily={F.mono} fontSize={S.mega} fontWeight={600} fill={C.amber} letterSpacing={1.5}>
              2007
            </text>
            <text x={520} y={470} fontFamily={F.mono} fontSize={S.mega} fontWeight={600} fill={C.text} letterSpacing={1.5}>
              .08.01
            </text>
          </g>
          <line x1={160} y1={520} x2={160 + 830 * dateReveal} y2={520} stroke={C.amber} strokeWidth={2} opacity={0.85} />

          {/* 地点 */}
          <g opacity={locationIn}>
            <rect x={136} y={402} width={3} height={210} fill={C.amber} opacity={0.8} />
            <text x={160} y={586} fontFamily={F.sans} fontSize={34} fontWeight={600} fill={C.text} letterSpacing={2.2}>
              Minneapolis
            </text>
            <text x={160} y={632} fontFamily={F.sans} fontSize={28} fontWeight={400} fill={C.sub} letterSpacing={1.2}>
              密西西比河
            </text>
          </g>

          {/* 制作概括，不加数字 */}
          <g opacity={bottomIn}>
            <line x1={160} y1={820} x2={206} y2={820} stroke={C.amber} strokeWidth={2} />
            <text x={160} y={864} fontFamily={F.sans} fontSize={28} fontWeight={400} fill={C.sub} letterSpacing={0.6}>
              一座每天都有车流经过的桥
            </text>
          </g>

          {/* 车流点：从左侧驶向断口，在断口前消失 */}
          <rect x={carX} y={deckY - 22} width={16} height={5} rx={2} fill={C.text} opacity={carOpacity * 0.9} />
          <rect x={carX + 30} y={deckY - 22} width={10} height={5} rx={2} fill={C.amber} opacity={carOpacity * 0.65} />
        </g>

        <rect width={W} height={H} fill="url(#p01Vignette)" />

        <rect width={W} height={H} fill={C.bgDeep} opacity={1 - endFade} />

        {/* 片尾保留一个定位点，P02 从同一点展开 */}
        <g opacity={dotIn}>
          <circle cx={1145} cy={deckY + 14} r={26} fill="none" stroke={C.blue} strokeWidth={1.2} opacity={0.35} />
          <circle cx={1145} cy={deckY + 14} r={6} fill={C.blue} />
          <circle cx={1145} cy={deckY + 14} r={12} fill="none" stroke={C.blue} strokeWidth={1.4} opacity={0.8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
