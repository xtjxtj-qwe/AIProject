import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, EASE, F, H, T, W } from "../theme";
import { Sheet } from "../components/Sheet";

/** 素材槽几何（设计基准，1920×1080） */
export const SLOT = { x: 296, y: 240, w: 640, h: 480 } as const;

/** 档案表几何 */
const TABLE = { x: 1000, w: 620, rowH: 46, top: 240 } as const;

/** 开场淡入专用缓动：复用项目既有的 EASE_OP 曲线（与 NodeLayers.tsx:92 同一支 0.4,0,0.25,1），
 *  两端收得平缓，避免 0–12 帧淡入的首帧跳变 */
const EASE_IN = Easing.bezier(0.4, 0, 0.25, 1);

/** 推镜：只给呼吸感，不制造假细节 */
const PUSH = { from: 20, to: 78, start: 1.0, end: 1.022, ox: 760, oy: 540 } as const;

/**
 * 素材：USGS 2004 城市正射影像（R-01）
 * 由 2048×2048 原图按原生像素 1:1 裁 640×480（无放大、无重采样），压暗已烘焙进文件。
 * 原始件与裁切件的 SHA256 记录见 report/素材使用记录_T16.2.md。
 */
const AERIAL = staticFile("t16/usgs_2004_bridge_640x480.jpg");

/** 示意圆点在槽内的相对位置（0–1），不是影像识别出的节点位置 */
const MARK = { x: 0.616, y: 0.563 } as const;

/** 比例尺：影像 0.3 m/px → 30 m 恰好 100 原生像素 */
const RULER = { len: 100, label: "约 30 m" } as const;

/**
 * 档案表内容：影像为 USGS 2004 正射影像（R-01，公有领域）。
 * 对象一律写「主跨区域（非节点识别）」——0.3 m/px 的俯视影像看不到桥面下桁架，
 * 不能、也不得暗示由影像识别出 U10 East 节点。
 */
export const FIELDS: ReadonlyArray<readonly [string, string]> = [
  ["影像时间", "2004-04"],
  ["摄制单位", "U.S. Geological Survey"],
  ["对象", "I-35W 主跨区域（非节点识别）"],
  ["来源", "USGS 城市正射影像（公有领域）"],
  ["原始分辨率", "2048 × 2048 px（本槽原生裁 640×480）"],
  ["标注说明", "圆点为项目示意，非影像识别"],
];

/** 单行档案：12px 上移 + 淡入，行间 2 帧 */
const Row: React.FC<{ index: number; label: string; value: string }> = ({ index, label, value }) => {
  const frame = useCurrentFrame();
  const start = 8 + index * 2;
  const p = interpolate(frame, [start, start + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN,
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

/**
 * 素材槽：USGS 正射影像 + 三个项目标注（示意圆点 / 比例尺 / 说明条）
 * 0–12 帧整体淡入；标注与影像同属一个坐标组，随 S01 的推镜一起缩放。
 */
const Slot: React.FC = () => {
  const frame = useCurrentFrame();

  const slotIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN,
  });

  const { x, y, w, h } = SLOT;
  const barH = 76;
  const dotR = 7;
  const rulerX = x + w - 20 - RULER.len;
  const rulerY = y + h - barH - 22;

  return (
    <g opacity={slotIn}>
      <image href={AERIAL} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.rule} strokeWidth={1} />

      {/* 项目示意圆点：纯标注，不是影像识别结果 */}
      <circle cx={x + w * MARK.x} cy={y + h * MARK.y} r={dotR} fill="none" stroke={C.blue} strokeWidth={3} />

      {/* 比例尺：100 px = 30 m（0.3 m/px） */}
      <line x1={rulerX} y1={rulerY} x2={rulerX + RULER.len} y2={rulerY} stroke={C.text} strokeWidth={3} />
      <line x1={rulerX} y1={rulerY - 6} x2={rulerX} y2={rulerY + 6} stroke={C.text} strokeWidth={2} />
      <line
        x1={rulerX + RULER.len}
        y1={rulerY - 6}
        x2={rulerX + RULER.len}
        y2={rulerY + 6}
        stroke={C.text}
        strokeWidth={2}
      />
      <text x={rulerX} y={rulerY - 14} fontFamily={F.sans} fontSize={T.note} fill={C.text}>
        {RULER.label}
      </text>

      {/* 影像内说明条 */}
      <rect x={x} y={y + h - barH} width={w} height={barH} fill="rgba(8,10,14,0.80)" />
      <text x={x + 12} y={y + h - barH + 30} fontFamily={F.sans} fontSize={T.note} fill={C.text}>
        USGS 0.3 m/px ｜ 无法识别单块节点板
      </text>
      <text x={x + 12} y={y + h - barH + 52} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
        圆点为项目示意标注，非影像识别结果
      </text>

      <text x={x} y={y + h + 36} fontFamily={F.sans} fontSize={T.note} fill={C.sub}>
        USGS 正射影像（裁切）｜ 圆点与比例尺为项目示意
      </text>
    </g>
  );
};

/**
 * S01 ｜ 档案卡镜头（90 帧）
 * 左侧 640×480 USGS 2004 正射影像槽（主跨区域定位，非节点识别），右侧六行影像信息，底部来源说明；
 * 0–12 槽与影像淡入、8–22 六行逐行落位、20–78 极缓推、78–90 定格。
 * SLOT / TABLE / PUSH 与 T13 锁定值一致，未改。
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
          title="主跨定位档案 · 影像信息卡"
          subtitle="USGS 0.3 m 正射影像（2004-04）· 主跨区域与项目示意标注"
          footnote="影像：U.S. Geological Survey（联邦机构作品，公有领域）；圆点、比例尺与文字均为项目示意标注，不是影像识别结果，也不指认任何具体节点。"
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
