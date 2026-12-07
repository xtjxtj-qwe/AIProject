/**
 * T01 · B0 板件基准坐标与相机变换（纯几何模块，无 React 依赖）
 *
 * 坐标口径（与《镜头连续性设计 V1.2》§2.1 一致）：
 * - B0 坐标 = 默认相机下的画布坐标；板件局部坐标 = B0 − (300,150)。
 * - 默认相机：锚点 P2 落在屏幕 (760,430)、缩放 1.00，等价于对局部坐标做
 *   `translate(300,150) scale(1)`。
 * - 任意相机：屏幕 = (ax + (x−760)·s, ay + (y−430)·s)，ax/ay 为锚点屏幕位置。
 *
 * 注意：包围盒（BBOX）是板面 + 上弦 + 受压斜杆 + 下弦伸出段的像素并集，
 * 不是板面轮廓；板面轮廓只有 Q0 四边形。两者不得混用。
 */

export type Vec2 = { x: number; y: number };

/** 局部坐标原点在 B0 中的位置（默认相机 translate 值） */
export const B0_ORIGIN: Vec2 = { x: 300, y: 150 };

/** 板件包围盒（B0 坐标） */
export const BBOX = {
  x: 300,
  y: 150,
  w: 680,
  h: 620,
  get right() {
    return this.x + this.w;
  },
  get bottom() {
    return this.y + this.h;
  },
};

/** 板面轮廓 Q0 四顶点（B0 坐标）——唯一真实的板面轮廓 */
export const Q0 = {
  A: { x: 420, y: 288 },
  B: { x: 760, y: 280 },
  C: { x: 760, y: 580 },
  D: { x: 404, y: 636 },
} as const;

export type Q0Key = keyof typeof Q0;

/** 自由边 = Q0 的 B→C 边，保持竖直 */
export const FREE_EDGE = {
  x: 760,
  y0: 280,
  y1: 580,
  get h() {
    return this.y1 - this.y0;
  },
} as const;

/** 四个锚点（B0 坐标）：P1/P4 是杆件接入点，不是板角；P2 自由边中点；P3 自由边下端 */
export const ANCHORS = {
  P1: { x: 620, y: 300, role: "上弦接入点" },
  P2: { x: 760, y: 430, role: "自由边中点" },
  P3: { x: 760, y: 580, role: "端部最外点（自由边下端）" },
  P4: { x: 700, y: 640, role: "下弦接入点" },
} as const;

export type AnchorKey = keyof typeof ANCHORS;

export const ANCHOR_KEYS: AnchorKey[] = ["P1", "P2", "P3", "P4"];

/** 相机状态：倍率 + 锚点 B0 位置 + 锚点屏幕位置 */
export type Camera = {
  scale: number;
  /** 锚点的 B0 坐标，默认 P2 */
  anchorB0?: Vec2;
  /** 锚点在屏幕上的位置 */
  anchorScreen: Vec2;
};

/** 默认相机：等价于局部坐标 `translate(300,150) scale(1)` */
export const CAMERA_B0: Camera = {
  scale: 1,
  anchorB0: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
  anchorScreen: { x: ANCHORS.P2.x, y: ANCHORS.P2.y },
};

/** B0 → 屏幕 */
export const projectB0 = (p: Vec2, cam: Camera = CAMERA_B0): Vec2 => {
  const a = cam.anchorB0 ?? { x: ANCHORS.P2.x, y: ANCHORS.P2.y };
  return {
    x: cam.anchorScreen.x + (p.x - a.x) * cam.scale,
    y: cam.anchorScreen.y + (p.y - a.y) * cam.scale,
  };
};

/** B0 → 局部坐标 */
export const b0ToLocal = (p: Vec2): Vec2 => ({ x: p.x - B0_ORIGIN.x, y: p.y - B0_ORIGIN.y });

/** 局部坐标 → B0 */
export const localToB0 = (p: Vec2): Vec2 => ({ x: p.x + B0_ORIGIN.x, y: p.y + B0_ORIGIN.y });

/**
 * 作用在“局部坐标”上的 SVG transform。
 * 默认相机代入即得 `translate(300,150) scale(1)`。
 */
export const cameraTransform = (cam: Camera = CAMERA_B0): string => {
  const a = cam.anchorB0 ?? { x: ANCHORS.P2.x, y: ANCHORS.P2.y };
  const tx = cam.anchorScreen.x - a.x * cam.scale + B0_ORIGIN.x * cam.scale;
  const ty = cam.anchorScreen.y - a.y * cam.scale + B0_ORIGIN.y * cam.scale;
  return `translate(${round(tx)} ${round(ty)}) scale(${round(cam.scale)})`;
};

const round = (n: number) => Math.round(n * 1e6) / 1e6;

/** Q0 四顶点按 A→B→C→D 顺序（闭合多边形） */
export const q0Ring = (): Vec2[] => [Q0.A, Q0.B, Q0.C, Q0.D];

/** 射线法：点是否在 Q0 内（用于铆钉阵列裁剪） */
export const insideQ0 = (p: Vec2): boolean => {
  const ring = q0Ring();
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;
    const intersect = yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

/** 铆钉阵列（B0 坐标，确定性生成，只保留落在 Q0 内且离自由边 ≥18px 的点） */
export const rivetPoints = (): Vec2[] => {
  const pts: Vec2[] = [];
  const x0 = 330;
  const y0 = 190;
  const dx = 44;
  const dy = 34;
  for (let r = 0; r < 12; r++) {
    for (let c = 0; c < 9; c++) {
      const p = { x: x0 + c * dx, y: y0 + r * dy };
      if (p.y > BBOX.bottom - 24) continue;
      if (p.x > FREE_EDGE.x - 18) continue;
      if (!insideQ0(p)) continue;
      pts.push(p);
    }
  }
  return pts;
};
