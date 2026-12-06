import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { Truss } from "../components/Truss";
import { Minimap } from "../components/Minimap";
import { C, EASE, F, T } from "../theme";

/**
 * 整桥定位（T05 补正版）。
 * 事实边界：示意图不按比例；画面只出现桥长与坍塌段长度两个已核实数字。
 *
 * 构图（任务单 §五）：
 *   BX=100 / BW=1760 / DECK=470 / TH=164 → 上弦顶边 y = 470 − 164 = 306
 * 标注（任务单 §五.2 / §五.3）：全长标尺与坍塌段括号都放在桥体之外，
 *   避免与 306–470 的桁架本体相互压线。
 */
export const BridgeOverview: React.FC = () => {
  const frame = useCurrentFrame();

  // 主体横移：0–100 帧 0 → −150px，线性（不使用 EASE），100–120 帧静止
  const pan = interpolate(frame, [0, 100], [0, -150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 全长标尺：12–34 帧由左向右生长
  const ruler = interpolate(frame, [12, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const rulerText = interpolate(frame, [22, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // 坍塌段虚线：26–44 帧框定
  const crash = interpolate(frame, [26, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  // U10 蓝框：44–56 帧生长
  const box = interpolate(frame, [44, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  // U10 竖向引线：56–62 帧落下
  const lead = interpolate(frame, [56, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  // U10 文字：56–66 帧淡入
  const label = interpolate(frame, [56, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  // U10 → 坍塌段 引线：76–112 帧绘制
  const link = interpolate(frame, [76, 112], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  // 100–120 帧：minimap 边框高亮一次
  const pulse = interpolate(frame, [100, 108, 120], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const BX = 100;
  const BW = 1760;
  const DECK = 470; // 桥面 / 下弦线
  const TH = 164; // 桁架高
  const TOP = DECK - TH; // 306

  const STEP = BW / 14;
  const RULER_Y = 216;
  const CRASH_Y = 520;
  // 坍塌段按 1,000 ft / 1,907 ft = 52.4% 桥长换算，右端对齐桥体右端
  const COLLAPSED_W = (BW * 1000) / 1907;
  const CRASH_X0 = BX + BW - COLLAPSED_W;

  const targetX = BX + 8 * STEP; // U10 对齐第 8 榀竖杆
  const targetW = STEP * 1.05;
  const boxY = TOP - 8;
  const boxH = TH + 8;
  const perim = 2 * (targetW + boxH);
  const linkLen = CRASH_Y - (boxY + boxH);

  return (
    <Sheet
      kicker="结构定位 ｜ STRUCTURE"
      title="问题不在整座桥，而在一个节点"
      subtitle="坍塌段约 1,000 ft，U10 是其中一处主桁节点"
      footnote="桥长与坍塌段长度取自事故调查记录；本图为结构示意，杆件数与间距不按真实比例绘制，节点在桥上的横向位置亦为示意，不代表真实桩号或精确位置。"
      delay={-10}
    >
      <g transform={`translate(${pan} 0)`}>
        {/* 河面：4 条，C.sub，0.30 */}
        <g opacity={0.3}>
          {[806, 836, 868, 900].map((y) => (
            <line key={y} x1={BX - 40} y1={y} x2={BX + BW + 40} y2={y} stroke={C.sub} strokeWidth={1.15} />
          ))}
        </g>

        {/* 桥墩：只留本体，无装饰性高光 */}
        {[352, 1180].map((px) => (
          <rect
            key={px}
            x={px - 18}
            y={DECK}
            width={36}
            height={806 - DECK}
            fill={C.panel}
            stroke={C.sub}
            strokeWidth={1.1}
          />
        ))}

        <Truss x={BX} y={TOP} w={BW} h={TH} panels={14} strokeWidth={1.5} />

        {/* 全长标尺：y=216（桥体上方，不与桁架相交），12–34 帧生长 */}
        <g>
          <line x1={BX} y1={RULER_Y} x2={BX + BW * ruler} y2={RULER_Y} stroke={C.sub} strokeWidth={1} />
          <line x1={BX} y1={RULER_Y - 8} x2={BX} y2={RULER_Y + 8} stroke={C.sub} strokeWidth={1} />
          <line
            x1={BX + BW}
            y1={RULER_Y - 8}
            x2={BX + BW}
            y2={RULER_Y + 8}
            stroke={C.sub}
            strokeWidth={1}
            opacity={ruler > 0.995 ? 1 : 0}
          />
          <text
            x={BX + BW}
            y={RULER_Y - 14}
            fontFamily={F.mono}
            fontSize={T.minFact}
            fill={C.sub}
            textAnchor="end"
            opacity={rulerText}
          >
            1,907 ft ／ 581 m
          </text>
        </g>

        {/* 坍塌段：桥体下方 y=520，虚线自左端生长到桥体右端 */}
        <g opacity={crash}>
          <line
            x1={CRASH_X0}
            y1={CRASH_Y}
            x2={CRASH_X0 + COLLAPSED_W * crash}
            y2={CRASH_Y}
            stroke={C.sub}
            strokeWidth={1}
            strokeDasharray="6 4"
          />
          <line x1={CRASH_X0} y1={CRASH_Y - 8} x2={CRASH_X0} y2={CRASH_Y + 8} stroke={C.sub} strokeWidth={1} />
          <line
            x1={BX + BW}
            y1={CRASH_Y - 8}
            x2={BX + BW}
            y2={CRASH_Y + 8}
            stroke={C.sub}
            strokeWidth={1}
            opacity={crash > 0.995 ? 1 : 0}
          />
          <text x={BX + BW} y={CRASH_Y + 26} textAnchor="end" fontFamily={F.mono} fontSize={T.minFact} fill={C.sub}>
            坍塌段 ≈ 1,000 ft
          </text>
        </g>

        {/* U10 蓝框：44–56 帧生长 */}
        <g opacity={box > 0 ? 1 : 0}>
          <rect
            x={targetX - targetW / 2}
            y={boxY}
            width={targetW}
            height={boxH}
            fill="none"
            stroke={C.blue}
            strokeWidth={1.6}
            strokeDasharray={`${perim * box} ${perim}`}
          />
          {/* 竖向引线：56–62 帧落下 */}
          <line
            x1={targetX}
            y1={boxY}
            x2={targetX}
            y2={boxY - 40 * lead}
            stroke={C.blue}
            strokeWidth={1}
            strokeDasharray="4 4"
            opacity={lead}
          />
        </g>

        {/* U10 文字 */}
        <g opacity={label}>
          <text x={targetX - targetW / 2} y={252} fontFamily={F.mono} fontSize={20} fontWeight={700} fill={C.blue}>
            U10
          </text>
          <text x={targetX - targetW / 2 + 50} y={252} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
            主桁节点
          </text>
        </g>

        {/* U10 → 坍塌段 引线：1px C.sub，76–112 帧绘出，不穿文字 */}
        <g>
          <line
            x1={targetX}
            y1={boxY + boxH}
            x2={targetX}
            y2={boxY + boxH + linkLen * link}
            stroke={C.sub}
            strokeWidth={1}
            opacity={link > 0 ? 1 : 0}
          />
          <line
            x1={targetX - 6}
            y1={CRASH_Y}
            x2={targetX + 6}
            y2={CRASH_Y}
            stroke={C.sub}
            strokeWidth={1}
            opacity={link > 0.995 ? 1 : 0}
          />
        </g>
      </g>

      <Minimap
        x={1440}
        y={690}
        w={384}
        h={150}
        center={((CRASH_X0 + BX + BW) / 2 - BX) / BW}
        span={COLLAPSED_W / BW}
        progress={box}
        opacity={crash > 0.5 ? 1 : crash * 2}
        label="U10 所在区段"
        size="large"
        highlight={pulse}
      />
    </Sheet>
  );
};
