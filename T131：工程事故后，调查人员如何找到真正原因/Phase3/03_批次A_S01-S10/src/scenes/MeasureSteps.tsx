import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Sheet } from "../components/Sheet";
import { GussetB0 } from "../components/Gusset";
import { b0ToLocal, type Camera, cameraTransform, FREE_EDGE, projectB0 } from "../components/gusset-b0";
import { C, EASE, F, T } from "../theme";

const anim = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/**
 * 相机推近专用缓动（T07 最终验收补正）。
 *
 * 推近原来直接套 `EASE`（0.16, 1, 0.3, 1）：t=0.05 就到 0.30、t=0.08 到 0.42，
 * 于是 52 帧起步的第一帧走掉 4% 行程的 16%、前三帧走掉 42%，实测相邻帧灰度差
 * 从 0.005 一帧跳到 0.729（其后整个推近每帧只有 0.24–0.5）。观感是"猛地一动，
 * 再越走越慢"，不像缓推。
 *
 * 只给 camT 换这条两端收零的曲线，生长、文字、端点圆仍用原 `anim`，
 * 起止帧不变（52 帧 1.00×、90 帧 1.04×），S06 承接的末态不受影响。
 */
const EASE_CAM = Easing.bezier(0.4, 0, 0.25, 1);
const animCam = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_CAM });

/** 右侧解释块：统一的四步版式
 *
 * T18 批次4E：由「15px mono 编号＋26px 名称」两行改为与 S07/S08 同构的单行
 * `0X / 名称`（20px / 500 / C.text / letterSpacing 0.5），分隔线随之从 y=392 上移到
 * y=348、长度统一 404，正文起始 432 → 382、行距 30 → 26。只改版式，正文一字未动。
 *
 * T18 批次1D：整块右移 24px（1080 → 1104，分隔线 1104→1508，长度仍 404），
 * 拉开与板角（x=1060）的间距；只动 x，y、字号、颜色、字距、行距全部不变。 */
const Side: React.FC<{
  step: string;
  name: string;
  lines: string[];
  opacity: number;
}> = ({ step, name, lines, opacity }) => (
  <g opacity={opacity}>
    <text
      x={1104}
      y={330}
      fontFamily={F.sans}
      fontSize={20}
      fontWeight={500}
      fill={C.text}
      letterSpacing={0.5}
    >
      {step} / {name}
    </text>
    <line x1={1104} y1={348} x2={1508} y2={348} stroke={C.rule} strokeWidth={0.75} />
    {lines.map((l, i) => (
      <text key={i} x={1104} y={382 + i * 26} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
        {l}
      </text>
    ))}
  </g>
);

/* ------------------------------------------------------------------ *
 * S05 · 整板与参考线（T07 重写）
 *
 * 本镜改用 T01 的 `GussetB0`（B0 坐标系、Q0 四边形板面），不再用 `GussetEnd`
 * 的 226×262 局部板。相机口径取《连续性设计 V1.2》§2.1 的
 * `C(1.00; P2@(1060,580)) → C(1.04; P2@(1060,580))`。
 *
 * B0 → 屏幕（scale 1、锚点 P2@1060,580）：屏幕 = B0 + (300,150)。
 * 参考线与板件同处一个 <g transform>，B0 间距 46px 全程恒定。
 * ------------------------------------------------------------------ */

/** P2 = 自由边中点（B0 760,430） */
const P2 = { x: FREE_EDGE.x, y: (FREE_EDGE.y0 + FREE_EDGE.y1) / 2 };
/** 相机锚点屏幕位置：全链基准，S06/S07 共用 */
const ANC = { x: 1060, y: 580 };
const CAM_S0 = 1.0;
const CAM_S1 = 1.04;

/** 参考线与自由边的 B0 间距（任务单 §3.3：46px，误差 ≤1px） */
const REF_GAP = 46;
const REF_X = FREE_EDGE.x + REF_GAP; // 806
const REF_TOP = 200;
const REF_BOT = 820;
const REF_LEN = REF_BOT - REF_TOP; // 620

/** 8×9 铆钉（B0）：列距 32、行距 32，全部落在 Q0 内、离自由边 ≥56px */
const RV_COLS = [480, 512, 544, 576, 608, 640, 672, 704];
const RV_ROWS = [320, 352, 384, 416, 448, 480, 512, 544, 576];
const RV_R = 3.2;

/** B0 → 局部（外层 <g transform> 用 cameraTransform，作用在局部坐标上） */
const L = (x: number, y: number) => b0ToLocal({ x, y });

/** 步骤一：整板与参考线 */
export const RefLine: React.FC = () => {
  const frame = useCurrentFrame();

  // 相机：52–90 帧 1.00 → 1.04，锚点 P2 固定 (1060,580)；用 animCam 缓起缓收（见文件头注释）
  const camT = animCam(frame, 52, 90);
  const cam: Camera = {
    scale: CAM_S0 + (CAM_S1 - CAM_S0) * camT,
    anchorB0: P2,
    anchorScreen: ANC,
  };
  const xf = cameraTransform(cam);

  // 参考线自下向上生长：6–40 帧 0 → 620px
  const grow = anim(frame, 6, 40);
  const grown = REF_LEN * grow;
  const capIn = anim(frame, 38, 44);
  const dotIn = anim(frame, 8, 16);

  // 引线与文字：30–52 帧
  const lead = anim(frame, 30, 52);
  const tag = anim(frame, 34, 52);
  const rows = anim(frame, 36, 58);

  // 参考线中点的屏幕坐标（随相机一起走，用于引线起点）
  const refMid = projectB0({ x: REF_X, y: (REF_TOP + REF_BOT) / 2 }, cam);

  // 自由边与参考线在屏幕上的 x：P2 落在自由边上，左侧恒为锚点 1060，右侧随 1.00→1.04 微移
  const edgeScreenX = projectB0({ x: FREE_EDGE.x, y: 0 }, cam).x;
  const refScreenX = projectB0({ x: REF_X, y: 0 }, cam).x;

  // 引线注记的落点：固定在推近结束时的位置（取整），不跟着引线漂。
  // 推近只有 2px，文字若跟着走，逐帧抗锯齿会抖成"字在游"；固定后说明层全程是死静的。
  const camEnd: Camera = { scale: CAM_S1, anchorB0: P2, anchorScreen: ANC };
  const refMidEnd = projectB0({ x: REF_X, y: (REF_TOP + REF_BOT) / 2 }, camEnd);
  const tagX = Math.round(refMidEnd.x) + 132;
  const tagY = Math.round(refMidEnd.y);

  const ref = L(REF_X, REF_TOP);
  const refBotLocal = L(REF_X, REF_BOT);
  const p3 = L(FREE_EDGE.x, FREE_EDGE.y1);

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="先立一条线，再谈偏了多少"
      footnote="板件与参考线均为项目自绘的解释性示意，非现场影像；参考线为便于辨认横向错开绘制，不是 NTSB 原始标记。"
      delay={-10}
    >
      {/* 受压斜杆、下弦段：画在板之前，板会盖住内侧，只露出板外一段 */}
      <g transform={xf}>
        {/* 受压斜杆：自板上缘 A 附近向左下（与 S04 同一方向） */}
        <polygon
          points="105,122 135,154 -135,406 -165,374"
          fill={C.panel}
          stroke={C.sub}
          strokeWidth={1.4}
        />
        {/* 下弦段：自 P4 向左横过板下，只露出板外一段；不越过参考线 */}
        <polygon
          points="398,470 402,510 -98,560 -102,520"
          fill={C.panel}
          stroke={C.sub}
          strokeWidth={1.4}
        />
      </g>

      {/* 整板：Q0 四边形板面；杆件与铆钉由本镜自绘，几何仍取 B0 */}
      <GussetB0 camera={cam} bow={0} rivets={false} members={false} edgeColor={C.text} />

      <g transform={xf}>
        {/* 上弦段：沿板顶 A→B 的一条杆件带 */}
        <polygon
          points="0,40 460,32 460,130 120,138 0,146"
          fill={C.panel}
          stroke={C.sub}
          strokeWidth={1.4}
        />
        <line x1={0} y1={90} x2={460} y2={82} stroke={C.rule} strokeWidth={0.8} />
        {/* 8×9 铆钉阵列（B0 等距，落在 Q0 内） */}
        {RV_COLS.map((cx, ci) =>
          RV_ROWS.map((cy, ri) => {
            const p = L(cx, cy);
            return (
              <circle
                key={`rv-${ci}-${ri}`}
                cx={p.x}
                cy={p.y}
                r={RV_R}
                fill="none"
                stroke={C.dim}
                strokeWidth={1}
                opacity={0.9}
              />
            );
          })
        )}

        {/* 参考线：白色 1px 虚线（6/4），自 y=820 向上生长到 y=200 */}
        <defs>
          <clipPath id="t07-grow" clipPathUnits="userSpaceOnUse">
            <rect
              x={ref.x - 18}
              y={refBotLocal.y - grown}
              width={36}
              height={Math.max(grown, 0.001)}
            />
          </clipPath>
        </defs>
        <line
          x1={ref.x}
          y1={ref.y}
          x2={ref.x}
          y2={refBotLocal.y}
          stroke={C.text}
          strokeWidth={1}
          strokeDasharray="6 4"
          clipPath="url(#t07-grow)"
        />

        {/* 顶端 14px 短横 + 1px「基准方向」小箭头 */}
        <g opacity={capIn}>
          <line x1={ref.x - 7} y1={ref.y} x2={ref.x + 7} y2={ref.y} stroke={C.text} strokeWidth={1} />
          <line x1={ref.x} y1={ref.y} x2={ref.x} y2={ref.y - 8} stroke={C.text} strokeWidth={1} />
          <path
            d={`M ${ref.x - 4} ${ref.y - 4} L ${ref.x} ${ref.y - 8} L ${ref.x + 4} ${ref.y - 4}`}
            fill="none"
            stroke={C.text}
            strokeWidth={1}
          />
        </g>

        {/* 自由边下端 P3：4px 空心圆，零点锚 */}
        <circle cx={p3.x} cy={p3.y} r={4} fill={C.bg} stroke={C.text} strokeWidth={1} opacity={dotIn} />
      </g>

      {/* 两线间距的显式标注：横向错开是画法，不是实测偏移。
          用屏幕坐标画、固定 y=600（避开三行说明与注记的横向带），文字不随 1.00→1.04 缩放；
          标注文字放在尺寸线下方（基线 626，字形 615–626，与短竖线抗锯齿底端 609 留 6px），
          不压在线上；与左侧注记同步淡入（原右侧三行说明已在批次 2A 删除）。 */}
      <g opacity={rows}>
        <line x1={edgeScreenX} y1={600} x2={refScreenX} y2={600} stroke={C.sub} strokeWidth={1} />
        <line x1={edgeScreenX} y1={594} x2={edgeScreenX} y2={606} stroke={C.sub} strokeWidth={1} />
        <line x1={refScreenX} y1={594} x2={refScreenX} y2={606} stroke={C.sub} strokeWidth={1} />
        <text x={refScreenX + 12} y={626} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
          横向错位仅为示意，非实际距离
        </text>
      </g>

      {/* 引线：从参考线中点向右 120px（屏幕坐标，不随缩放放大） */}
      <line
        x1={refMid.x}
        y1={refMid.y}
        x2={refMid.x + 120 * lead}
        y2={refMid.y}
        stroke={C.rule}
        strokeWidth={0.9}
      />
      <circle cx={refMid.x} cy={refMid.y} r={2.4} fill={C.text} opacity={lead} />

      {/* 引线注记（18px C.text）：说清这根线代表什么，不再暗示两线应当合拢。
          T18 批次4E：前置步骤编号 `01 / 参考线`（与 S06–S08 标题同一套字体/颜色/字距），
          不新建独立标题块；原注记文字、坐标、字号、颜色全部不动。 */}
      <text
        x={tagX}
        y={tagY + 6}
        fontFamily={F.sans}
        fontSize={18}
        fill={C.text}
        opacity={tag}
      >
        <tspan fontSize={20} fontWeight={500} letterSpacing={0.5}>
          01 / 参考线
        </tspan>
        <tspan dx={12}>这块板此刻未弯，自由边就是基准。</tspan>
      </text>
      {/* 补充行（13px C.sub）：把“横移只为看清”讲明白，防止把 46px 读成偏移 */}
      <text
        x={tagX}
        y={tagY + 34}
        fontFamily={F.sans}
        fontSize={T.note}
        fill={C.sub}
        opacity={tag}
      >
        虚线是基准的替身，画在板外约 46px，只为两条线都看得见。
      </text>
    </Sheet>
  );
};

/** 步骤二：透视校正（T08 重写：板件与 S05 末帧同框同位置，网格与四角标定叠在板面上） */
export const Perspective: React.FC = () => {
  const frame = useCurrentFrame();
  const qIn = anim(frame, 2, 10); // 校正四边形、四角标定淡入
  const t = anim(frame, 8, 26); // 照片斜视 → 正投影，终点与板边重合
  const gIn = anim(frame, 14, 36); // 网格自左上铺开
  const tag = anim(frame, 0, 8);

  // 相机承接 S05 末帧：1.04×、锚点 P2@(1060,580)。
  // T13 补：60–90 帧按连续性设计 §2.1 继续推到 1.10×，末帧正好交 S07 的起手 1.10×；
  // 锚点不动（P2 落在自由边上），所以推近只放大、不发生横向漂移。
  const s06Push = animCam(frame, 60, 90);
  const cam: Camera = { scale: 1.04 + (1.1 - 1.04) * s06Push, anchorB0: P2, anchorScreen: ANC };
  const xf = cameraTransform(cam);

  // 板件四角（B0 A/B/C/D → 局部）：校正的终点就是这四个角
  const qa = L(420, 288);
  const qb = L(760, 280);
  const qc = L(760, 580);
  const qd = L(404, 636);
  // 起始四边形＝照片斜视：左侧近、右侧远（右缘被压缩），顶边随之向右下沉
  const pa = { x: 116, y: 142 };
  const pb = { x: 470, y: 182 };
  const pc = { x: 470, y: 410 };
  const pd = { x: 100, y: 498 };
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const ca = { x: lerp(pa.x, qa.x), y: lerp(pa.y, qa.y) };
  const cb = { x: lerp(pb.x, qb.x), y: lerp(pb.y, qb.y) };
  const cc = { x: lerp(pc.x, qc.x), y: lerp(pc.y, qc.y) };
  const cd = { x: lerp(pd.x, qd.x), y: lerp(pd.y, qd.y) };

  // 四边形内部任一点（双线性插值）：网格随四边形一起展平，不是另画一套矩形
  const at = (u: number, v: number) => ({
    x: (1 - u) * (1 - v) * ca.x + u * (1 - v) * cb.x + u * v * cc.x + (1 - u) * v * cd.x,
    y: (1 - u) * (1 - v) * ca.y + u * (1 - v) * cb.y + u * v * cc.y + (1 - u) * v * cd.y,
  });
  const seg = (p: { x: number; y: number }, q: { x: number; y: number }) =>
    `M ${p.x.toFixed(2)} ${p.y.toFixed(2)} L ${q.x.toFixed(2)} ${q.y.toFixed(2)}`;
  const gridV = [0.25, 0.5, 0.75].map((u) => seg(at(u, 0), at(u, gIn)));
  const gridH = [0.25, 0.5, 0.75].map((v) => seg(at(0, v), at(gIn, v)));
  const quad = [ca, cb, cc, cd].map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="照片是斜着拍的，先把边扶正"
      footnote="板件与网格、校正框均为项目自绘的解释性示意，非现场影像；网格不是照片自带标记。"
      delay={-10}
    >
      {/* 受压斜杆、下弦段：与 S05 同一套 B0 几何，画在板之前，板会盖住内侧 */}
      <g transform={xf}>
        <polygon
          points="105,122 135,154 -135,406 -165,374"
          fill={C.panel}
          stroke={C.sub}
          strokeWidth={1.4}
        />
        <polygon
          points="398,470 402,510 -98,560 -102,520"
          fill={C.panel}
          stroke={C.sub}
          strokeWidth={1.4}
        />
      </g>

      {/* 整板：与 S05 末帧同源——同一 B0、同一 1.04×、同一 P2 锚点，不重画另一套几何 */}
      <GussetB0 camera={cam} bow={0} rivets={false} members={false} edgeColor={C.text} />

      {/* 板面网格：裁在 Q0 板面内，画在板之上、杆件与铆钉之下，不压轮廓与阵列 */}
      <defs>
        <clipPath id="t08-plate-grid" clipPathUnits="userSpaceOnUse">
          <polygon points={[qa, qb, qc, qd].map((p) => `${p.x},${p.y}`).join(" ")} />
        </clipPath>
      </defs>
      <g transform={xf} clipPath="url(#t08-plate-grid)">
        <path d={gridV.join(" ")} fill="none" stroke={C.dim} strokeWidth={1} opacity={0.6} />
        <path d={gridH.join(" ")} fill="none" stroke={C.dim} strokeWidth={1} opacity={0.6} />
      </g>

      <g transform={xf}>
        {/* 上弦段与 8×9 铆钉：坐标与 S05 完全一致 */}
        <polygon points="0,40 460,32 460,130 120,138 0,146" fill={C.panel} stroke={C.sub} strokeWidth={1.4} />
        <line x1={0} y1={90} x2={460} y2={82} stroke={C.rule} strokeWidth={0.8} />
        {RV_COLS.map((cx, ci) =>
          RV_ROWS.map((cy, ri) => {
            const p = L(cx, cy);
            return (
              <circle
                key={`rv-${ci}-${ri}`}
                cx={p.x}
                cy={p.y}
                r={RV_R}
                fill={C.panel}
                stroke={C.dim}
                strokeWidth={1}
                opacity={0.9}
              />
            );
          })
        )}


        {/* 校正四边形 + 四角标定：起点是照片斜视，终点落在板角上 */}
        <g opacity={qIn}>
          {/* 锁定后压到 0.55，让底下 3px 的白色自由边透出来，不把板边替换成校正框 */}
          <polygon points={quad} fill="none" stroke={C.blue} strokeWidth={1.6} strokeOpacity={1 - 0.45 * t} />
          {[ca, cb, cc, cd].map((p, i) => (
            <rect
              key={i}
              x={p.x - 3}
              y={p.y - 3}
              width={6}
              height={6}
              fill={C.bg}
              stroke={C.blue}
              strokeWidth={1.2}
            />
          ))}
        </g>
      </g>

      <Side
        step="02"
        name="透视校正"
        lines={[
          "镜头不是正对板面，越靠近边缘越被压缩。",
          "报告用四个可辨认的点定义板面，把斜视图拉回正投影；",
          "不校正，厚度与位移会同时被低估。",
        ]}
        opacity={tag}
      />
    </Sheet>
  );
};

/* 步骤三（比例标定）已按 T09 迁出：见 `scenes/ScaleCalibration.tsx`。
 * 旧的竖向标尺 + 340×104 数值卡片 + 占位数值文案整体删除，
 * 不在本文件保留任何旧文案或死代码，避免与已确认的 D-02（正式展示 28.98 in）冲突。 */

/* ------------------------------------------------------------------ *
 * S08 · 端部最大偏移（T10 重写：整板 → 端部特写）
 *
 * 与 S07 同一块板、同一坐标系：f0 直接沿用 S07 末帧的 `1.55× / P2@(860,540)`，
 * 0–10 帧内把倍率推到 1.90×、同时把锚点从 P2 连续移到 P3（两点同在自由边上，
 * 所以板边 x 始终等于锚点 x，边缘不会出现横向漂移），10–56 帧定格，
 * 56–90 帧再推到 1.94× 交给 S09。
 *
 * 数值取自《逐镜头视觉方案 V1.5》§8：基准面 x=1054（y 340–740）、板端 x=1150、
 * Δ=96px、箭头 y=540、免责 y=860。96px 是为了看清而做的视觉放大，
 * 不是实测弯曲量，画面里不出现任何以英寸表示的弯曲值。
 * ------------------------------------------------------------------ */

/** 承接 S07 末帧：1.55×、P2@(860,540) */
const S08_S0 = 1.55;
const S08_AN0 = { x: 860, y: 540 };
/** 定格段：1.90×、P3@(1150,540) */
const S08_S1 = 1.9;
const S08_AN1 = { x: 1150, y: 540 };
/** 末帧交 S09：1.94×（同一 P3 锚点） */
const S08_S2 = 1.94;
const S08_P2 = { x: FREE_EDGE.x, y: (FREE_EDGE.y0 + FREE_EDGE.y1) / 2 };
const S08_P3 = { x: FREE_EDGE.x, y: FREE_EDGE.y1 };

/** 未弯基准面：竖虚线 x=1054、y 340–740；与板端相距 96px */
const BASE_X = 1054;
const BASE_Y0 = 340;
const BASE_LEN = 400;
/** Δ 箭头：y=540，长 96px（视觉放大） */
const DELTA_Y = 540;
const DELTA_LEN = 96;
/** 取景窗：沿用 S07 同一条左侧淡出（560→740），切点不跳、页眉不被板边穿过 */
const S08_VIEW = { x0: 560, fadeTo: 740, x1: 380, fadeTo1: 520 } as const;

export const Deflection: React.FC = () => {
  const frame = useCurrentFrame();

  // 相机：0–10 推近并移锚；10–56 定格；56–90 极缓推
  const tIn = animCam(frame, 0, 10);
  const tPush = animCam(frame, 56, 90);
  const cam: Camera = {
    scale: S08_S0 + (S08_S1 - S08_S0) * tIn + (S08_S2 - S08_S1) * tPush,
    anchorScreen: { x: S08_AN0.x + (S08_AN1.x - S08_AN0.x) * tIn, y: S08_AN0.y },
    anchorB0: { x: S08_P2.x, y: S08_P2.y + (S08_P3.y - S08_P2.y) * tIn },
  };

  // 自由边两端：S07 末帧那条 2.5px 琥珀跨度高亮在推近头 10 帧内淡出
  const edgeTop = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y0 }, cam);
  const edgeBot = projectB0({ x: FREE_EDGE.x, y: FREE_EDGE.y1 }, cam);
  const handoff = 1 - tIn;
  const p3s = projectB0(S08_P3, cam);

  // 取景窗：f0 与 S07 完全一致，随推近向左开到 500→660，端部露出更宽但不露出板左边
  const fadeX0 = S08_VIEW.x0 + (S08_VIEW.x1 - S08_VIEW.x0) * tIn;
  const fadeX1 = S08_VIEW.fadeTo + (S08_VIEW.fadeTo1 - S08_VIEW.fadeTo) * tIn;

  const baseGrow = anim(frame, 6, 24); // 基准面落下 0→400px
  const arrowGrow = anim(frame, 16, 34); // Δ 箭头生长 0→96px
  const spot = anim(frame, 16, 30); // 端点高亮
  const pulse = interpolate(frame, [34, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }); // 端点脉冲一次
  const sideIn = anim(frame, 24, 40); // 右侧说明
  const noteIn = anim(frame, 40, 56); // 箭头注 + 免责

  const tipX = BASE_X + DELTA_LEN * arrowGrow;

  return (
    <Sheet
      kicker="测量方法 ｜ MEASUREMENT METHOD"
      title="端部偏了多少，看这一个点"
      footnote="板端、基准面与 Δ 均为项目自绘的视觉说明，不是 NTSB 原始照片自带标记；Δ 的像素长度不代表任何实测弯曲量。"
      delay={-10}
    >
      {/* 左侧淡出：f0 与 S07 完全同一条渐变；随推近向左开到 500→660 */}
      <defs>
        <linearGradient
          id="s08EdgeReveal"
          gradientUnits="userSpaceOnUse"
          x1={fadeX0}
          y1={0}
          x2={fadeX1}
          y2={0}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
        </linearGradient>
        <mask
          id="s08PlateMask"
          maskUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={1920}
          height={1080}
        >
          <rect x={0} y={0} width={1920} height={1080} fill="url(#s08EdgeReveal)" />
        </mask>
      </defs>

      {/* 板件：与 S07 同一个 GussetB0、同一相机、同一灰色边（不重画）。
          两层遮罩叠加：左缘淡出（f0 与 S07 完全一致）+ 页眉带淡出（板顶越出画框后
          不压标题）。f0 时板顶在 y=307，页眉遮罩整体落在空处，切点不受影响 */}
      <defs>
        <linearGradient id="s08TopFade" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={240}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
        </linearGradient>
        <mask id="s08TopMask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect x={0} y={0} width={1920} height={1080} fill="url(#s08TopFade)" />
        </mask>
      </defs>
      <g mask="url(#s08TopMask)">
        <g mask="url(#s08PlateMask)">
          <GussetB0 camera={cam} bow={0} members={false} edgeColor={C.sub} />
        </g>
      </g>

      {/* S07 交接：跨度高亮淡出，端部点接管琥珀语义 */}
      <line
        x1={edgeTop.x}
        y1={edgeTop.y}
        x2={edgeBot.x}
        y2={edgeBot.y}
        stroke={C.amber}
        strokeWidth={2.5}
        strokeLinecap="butt"
        opacity={handoff}
      />

      {/* 未弯基准面 */}
      <line
        x1={BASE_X}
        y1={BASE_Y0}
        x2={BASE_X}
        y2={BASE_Y0 + BASE_LEN * baseGrow}
        stroke={C.sub}
        strokeWidth={1}
        strokeDasharray="4 4"
      />

      {/* Δ 箭头：自基准面向右，指向板端 */}
      <line
        x1={BASE_X}
        y1={DELTA_Y}
        x2={Math.max(BASE_X, tipX - 10)}
        y2={DELTA_Y}
        stroke={C.amber}
        strokeWidth={2.5}
        opacity={arrowGrow > 0 ? 1 : 0}
      />
      {arrowGrow > 0.02 ? (
        <path
          d={`M ${tipX} ${DELTA_Y} L ${tipX - 11} ${DELTA_Y - 5.5} L ${tipX - 11} ${DELTA_Y + 5.5} Z`}
          fill={C.amber}
        />
      ) : null}

      {/* 端点高亮：与板端 P3 重合（逐帧由相机投影求得，偏差 0） */}
      <circle cx={p3s.x} cy={p3s.y} r={12} fill="none" stroke={C.amber} strokeWidth={1.5} opacity={0.5 * spot} />
      <circle cx={p3s.x} cy={p3s.y} r={4} fill={C.amber} opacity={spot} />
      <circle
        cx={p3s.x}
        cy={p3s.y}
        r={12 + 14 * pulse}
        fill="none"
        stroke={C.amber}
        strokeWidth={1.5}
        opacity={pulse > 0 ? 0.85 * (1 - pulse) : 0}
      />

      {/* 箭头注：端部最大偏移 Δ（正文 15px，Δ 22px），置于箭头下方 24px 处，避开板下缘斜线 */}
      <g opacity={noteIn}>
        <text x={1062} y={602} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          端部最大偏移
        </text>
        <text x={1156} y={602} fontFamily={F.mono} fontSize={22} fill={C.amber}>
          Δ
        </text>
      </g>

      {/* 免责：板下方居中 */}
      <text
        x={945}
        y={860}
        textAnchor="middle"
        fontFamily={F.sans}
        fontSize={T.minFact}
        fill={C.sub}
        opacity={noteIn}
      >
        弯曲幅度已放大，非真实比例
      </text>

      {/* 右侧说明 */}
      <g opacity={sideIn}>
        <text x={1470} y={330} fontFamily={F.sans} fontSize={20} fontWeight={500} fill={C.text} letterSpacing={0.5}>
          04 / 端部最大偏移
        </text>
        <line x1={1470} y1={348} x2={1824} y2={348} stroke={C.rule} strokeWidth={0.75} />
        <text x={1470} y={382} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          放大只为让位移可见，不代表实际比例。
        </text>
      </g>
    </Sheet>
  );
};
