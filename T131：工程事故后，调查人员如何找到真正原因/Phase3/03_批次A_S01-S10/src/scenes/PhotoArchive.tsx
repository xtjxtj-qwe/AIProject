import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, H, T, W } from "../theme";
import { Sheet } from "../components/Sheet";

/** 素材槽几何（设计基准，1920×1080） */
export const SLOT = { x: 296, y: 240, w: 640, h: 480 } as const;

/** 档案表几何 */
const TABLE = { x: 1000, w: 620, rowH: 46, top: 240 } as const;

/** 推镜：只给呼吸感，不制造假细节 */
const PUSH = { from: 20, to: 78, start: 1.0, end: 1.022, ox: 760, oy: 540 } as const;

/** 档案表内容：全部取自 NTSB #38 Figure 3 与《S01_S02_原始照片定位报告》 */
export const FIELDS: ReadonlyArray<readonly [string, string]> = [
  ["拍摄时间", "1999-08"],
  ["摄制单位", "University of Minnesota"],
  ["对象", "U10 East 节点（东桁架）"],
  ["来源", "NTSB HWY07MH024 报告内嵌影像"],
  ["内嵌图像尺寸", "640 × 480 px"],
  ["当前画面状态", "仅保留素材槽，照片待授权置入"],
];

/** 单行档案：12px 上移 + 淡入，行间 2 帧 */
const Row: React.FC<{ index: number; label: string; value: string }> = ({ index, label, value }) => {
  const frame = useCurrentFrame();
  const start = 8 + index * 2;
  const p = interpolate(frame, [start, start + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const y = TABLE.top + index * TABLE.rowH;

  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 12})`}>
      <text x={TABLE.x} y={y + 29} fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
        {label}
      </text>
      <text x={TABLE.x + TABLE.w} y={y + 29} textAnchor="end" fontFamily={F.sans} fontSize={17} fill={C.text}>
        {value}
      </text>
      <line x1={TABLE.x} y1={y + TABLE.rowH} x2={TABLE.x + TABLE.w} y2={y + TABLE.rowH} stroke={C.rule} strokeWidth={0.75} />
    </g>
  );
};

/** 素材槽：虚线框 + 四角 8px 标记（0–14 帧后淡出）+ 单行待置入说明 */
const Slot: React.FC = () => {
  const frame = useCurrentFrame();

  const slotIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const cornerIn = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const cornerOut = interpolate(frame, [10, 14], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  const { x, y, w, h } = SLOT;
  const corners: ReadonlyArray<readonly [number, number, number, number]> = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];

  return (
    <>
      <g opacity={slotIn}>
        <rect x={x} y={y} width={w} height={h} fill={C.panel} stroke={C.rule} strokeWidth={1} strokeDasharray="8 6" />
        <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontFamily={F.sans} fontSize={T.minFact} fill={C.sub}>
          C1 档案照片 · 待置入
        </text>
      </g>

      <g opacity={cornerIn * cornerOut}>
        {corners.map(([cx, cy, sx, sy], i) => (
          <path key={i} d={`M ${cx + sx * 8} ${cy} L ${cx} ${cy} L ${cx} ${cy + sy * 8}`} fill="none" stroke={C.sub} strokeWidth={1} />
        ))}
      </g>

      <text x={x} y={y + h + 36} fontFamily={F.sans} fontSize={T.note} fill={C.sub} opacity={slotIn}>
        MVC-010F · Figure 3
      </text>
    </>
  );
};

/**
 * S01 ｜ 档案卡镜头（90 帧）
 * 左侧 640×480 素材槽（不嵌照片），右侧六行档案表，底部来源说明；
 * 0–12 槽与细框淡入、8–22 六行逐行落位、20–78 极缓推、78–90 定格。
 */
export const PhotoArchive: React.FC = () => {
  const frame = useCurrentFrame();

  const push = interpolate(frame, [PUSH.from, PUSH.to], [PUSH.start, PUSH.end], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${PUSH.ox}px ${PUSH.oy}px`,
          scale: push,
        }}
      >
        <Sheet
          kicker="档案影像 ｜ ARCHIVE"
          title="1999 年现场照片 · 档案信息卡"
          subtitle="候选影像尺寸 640 × 480 px（NTSB PDF 内嵌 JPEG）"
          footnote="当前仅显示档案信息与素材占位框，照片尚未置入；画面文字与表格为项目整理。"
        >
          <Slot />
          {FIELDS.map(([label, value], i) => (
            <Row key={label} index={i} label={label} value={value} />
          ))}
        </Sheet>
      </div>
    </AbsoluteFill>
  );
};
