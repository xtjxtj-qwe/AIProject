import {clamp, easeInOutCubic} from '../../lib/math';

/**
 * 2D 虚拟摄影机：没有透视、FOV 或景深，只有画面中心与缩放。
 * 五段镜头与统一时间轴完全一致；330 / 390 两侧使用同一个关键帧，
 * 因此冻结和转向都不靠剪辑，而靠连续的重构图。
 */
export type Motion2DCameraPose = {
  readonly cx: number;
  readonly cy: number;
  readonly zoom: number;
};

export type Motion2DCameraKey = {
  readonly frame: number;
  readonly pose: Motion2DCameraPose;
};

export type Motion2DShotSegment = {
  readonly shot: 'S01' | 'S02' | 'S03' | 'S04' | 'S05';
  readonly from: number;
  readonly to: number;
  readonly keys: readonly Motion2DCameraKey[];
};

const P = (cx: number, cy: number, zoom: number): Motion2DCameraPose => ({cx, cy, zoom});

export const MOTION2D_SHOT_SEGMENTS: readonly Motion2DShotSegment[] = [
  {
    shot: 'S01',
    from: 0,
    to: 90,
    keys: [
      {frame: 0, pose: P(960, 430, 1.2)},
      {frame: 12, pose: P(966, 452, 1.18)},
      {frame: 60, pose: P(990, 500, 1.09)},
      {frame: 89, pose: P(1000, 518, 1.04)},
    ],
  },
  {
    shot: 'S02',
    from: 90,
    to: 180,
    keys: [
      {frame: 90, pose: P(650, 540, 1.0)},
      {frame: 120, pose: P(830, 540, 1.03)},
      {frame: 150, pose: P(1040, 540, 1.07)},
      {frame: 179, pose: P(1160, 540, 1.1)},
    ],
  },
  {
    shot: 'S03',
    from: 180,
    to: 330,
    keys: [
      {frame: 180, pose: P(620, 500, 1.16)},
      {frame: 240, pose: P(625, 500, 1.2)},
      {frame: 300, pose: P(630, 500, 1.24)},
      {frame: 315, pose: P(650, 500, 1.12)},
      {frame: 329, pose: P(700, 500, 1.0)},
      {frame: 330, pose: P(700, 500, 1.0)},
    ],
  },
  {
    shot: 'S04',
    from: 330,
    to: 390,
    keys: [
      {frame: 330, pose: P(700, 500, 1.0)},
      {frame: 345, pose: P(780, 505, 1.05)},
      {frame: 360, pose: P(950, 515, 1.1)},
      {frame: 375, pose: P(1080, 520, 1.15)},
      {frame: 390, pose: P(1150, 520, 1.2)},
    ],
  },
  {
    shot: 'S05',
    from: 390,
    to: 450,
    keys: [
      {frame: 390, pose: P(1150, 520, 1.2)},
      {frame: 405, pose: P(1220, 480, 1.28)},
      {frame: 420, pose: P(1340, 450, 1.34)},
      {frame: 449, pose: P(1380, 450, 1.4)},
    ],
  },
];

const sampleKeys = (keys: readonly Motion2DCameraKey[], frame: number): Motion2DCameraPose => {
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) return {cx: 960, cy: 540, zoom: 1};
  if (frame <= first.frame) return first.pose;
  if (frame >= last.frame) return last.pose;
  for (let index = 0; index < keys.length - 1; index += 1) {
    const left = keys[index];
    const right = keys[index + 1];
    if (!left || !right) continue;
    if (frame >= left.frame && frame <= right.frame) {
      const raw = (frame - left.frame) / (right.frame - left.frame);
      const t = easeInOutCubic(clamp(raw, 0, 1));
      return {
        cx: left.pose.cx + (right.pose.cx - left.pose.cx) * t,
        cy: left.pose.cy + (right.pose.cy - left.pose.cy) * t,
        zoom: left.pose.zoom + (right.pose.zoom - left.pose.zoom) * t,
      };
    }
  }
  return last.pose;
};

export const motion2DShotAt = (frame: number): Motion2DShotSegment => {
  for (let index = 0; index < MOTION2D_SHOT_SEGMENTS.length; index += 1) {
    const segment = MOTION2D_SHOT_SEGMENTS[index];
    if (!segment) continue;
    const isLast = index === MOTION2D_SHOT_SEGMENTS.length - 1;
    if (frame >= segment.from && (frame < segment.to || (isLast && frame <= segment.to))) {
      return segment;
    }
  }
  return MOTION2D_SHOT_SEGMENTS[MOTION2D_SHOT_SEGMENTS.length - 1]!;
};

export const sampleMotion2DCamera = (frame: number): Motion2DCameraPose => {
  const segment = motion2DShotAt(clamp(frame, 0, 449));
  return sampleKeys(segment.keys, frame);
};

/**
 * SVG 场景层的 2D 摄影机变换。depth 是版式图层深度：
 * 1 = 主场景（人物/地面），0.2–0.6 = 背景/远景，用较小的位移与缩放做视差。
 */
export const cameraTransform = (pose: Motion2DCameraPose, depth = 1): string => {
  const zoom = 1 + (pose.zoom - 1) * depth;
  const centerX = 960 + (pose.cx - 960) * depth;
  const centerY = 540 + (pose.cy - 540) * depth;
  return `translate(960 540) scale(${zoom.toFixed(5)}) translate(${(-centerX).toFixed(3)} ${(-centerY).toFixed(3)})`;
};

export type Motion2DPoint = {readonly x: number; readonly y: number};

/** 与 cameraTransform 同几何的屏幕坐标，用于把数字/标签锚到人物头顶。 */
export const projectMotion2DPoint = (
  point: readonly [number, number],
  pose: Motion2DCameraPose,
): Motion2DPoint => ({
  x: 960 + (point[0] - pose.cx) * pose.zoom,
  y: 540 + (point[1] - pose.cy) * pose.zoom,
});

export const cameraDistance = (
  a: Motion2DCameraPose,
  b: Motion2DCameraPose,
): number => Math.hypot(a.cx - b.cx, a.cy - b.cy, (a.zoom - b.zoom) * 1000);
