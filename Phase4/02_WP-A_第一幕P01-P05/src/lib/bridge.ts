/**
 * WP-A 全桥立面共享几何。
 *
 * 只表达拓扑与相对长度关系，不按真实桥跨逐跨复刻：
 * - 全桥 1,907 ft（581 m）
 * - 桥面桁架（deck truss）约 1,000 ft（305 m），由三跨组成
 * - 其中主跨约 456 ft（139 m）
 * - 坍塌落差约 108 ft（33 m）
 *
 * P02、P03、P04 的切点依赖同一组常量，禁止在各场景内另写一套坐标。
 */
export const BR = {
  x: 140,
  totalW: 1640,
  deckY: 600,
  trussH: 150,
  trussBottom: 750,
  riverTop: 800,
  riverBottom: 980,

  totalFt: 1907,
  trussFt: 1000,
  mainFt: 456,
  sideFt: 272,
  dropFt: 108,

  leftApproachW: 420,
  trussW: 860,
  rightApproachW: 360,

  trussX0: 560,
  trussX1: 1420,
  mainX0: 794,
  mainX1: 1186,
  mainW: 392,
  sideW: 234,

  mainPanels: 5,
  sidePanels: 3,
} as const;

export const PX_PER_FT = BR.totalW / BR.totalFt; // ≈ 0.860
export const DROP_PX = BR.dropFt * PX_PER_FT; // ≈ 92.9
export const TRUSS_RANGE_M = 305;
export const MAIN_RANGE_M = 139;

/** 一跨桁架的竖杆 x 坐标 */
export const panelXs = (x: number, w: number, panels: number) =>
  Array.from({ length: panels + 1 }, (_, i) => x + (i * w) / panels);

/** 桁架斜杆线段：奇偶交替，保证拓扑连续 */
export const diagonalSegments = (x: number, w: number, panels: number, top: number, bottom: number) => {
  const step = w / panels;
  return Array.from({ length: panels }, (_, i) => {
    const x1 = x + i * step;
    const x2 = x1 + step;
    const up = i % 2 === 0;
    return {
      x1: up ? x1 : x2,
      y1: top,
      x2: up ? x2 : x1,
      y2: bottom,
    };
  });
};

/** 主跨中心，用于旋转与落水动画 */
export const MAIN_CENTER = (BR.mainX0 + BR.mainX1) / 2;
