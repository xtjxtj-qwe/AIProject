import {clamp, easingByName, lerp} from '../../lib/math';

/**
 * VISUAL-02 等距摄影机。
 *
 * 与 2.5D 的 camera.json 不同，这里不是透视机位，而是**严格等距的正交摄影机**：
 * - 方位角固定 45°、俯角固定 atan(1/√2) ≈ 35.264°（真等距，三条轴在屏幕上等长）；
 * - 机位方向在 450 帧内**完全不变**（测试会验证），所以画面里不存在任何透视灭点；
 * - “运镜”只由两个量完成：屏幕中心对应的世界焦点 focus（平移）与正交视锥的缩放 zoom（推近/拉远）。
 *
 * 这样做的代价是无法绕到人物正面（2.5D 的 S05 是正面特写），
 * 换来的是真正可被验证的等距空间；取舍写在交付报告的“已知问题”里。
 */

export type Vec3 = readonly [number, number, number];

export type IsoPose = {
  /** 画面中心对应的世界坐标（米）。 */
  readonly focus: Vec3;
  /** 正交缩放：每米世界长度对应的屏幕像素数。可视高度 = height / zoom。 */
  readonly zoom: number;
};

type IsoKey = {
  readonly frame: number;
  readonly focus: number[];
  readonly zoom: number;
  readonly note?: string;
};

export type IsoSegment = {
  readonly shot: string;
  readonly from: number;
  readonly to: number;
  readonly easing: string;
  readonly keys: readonly IsoKey[];
};

const AZIMUTH = Math.PI / 4;
const ELEVATION = Math.atan(1 / Math.SQRT2);

const cosEl = Math.cos(ELEVATION);
const sinEl = Math.sin(ELEVATION);

/** 从焦点指向摄影机的单位向量：(0.5774, 0.5774, 0.5774)。 */
export const ISO_VIEW_OFFSET: Vec3 = [cosEl * Math.sin(AZIMUTH), sinEl, cosEl * Math.cos(AZIMUTH)];

/** 摄影机后退距离；正交投影下不影响缩放，只用于保证近/远裁剪面覆盖整个沙盘。 */
export const ISO_CAMERA_DISTANCE = 320;

export const ISO_NEAR = 1;
export const ISO_FAR = 720;

const norm = (v: Vec3): Vec3 => {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
};

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** 视线方向（从摄影机指向焦点）。 */
export const ISO_FORWARD: Vec3 = norm([
  -ISO_VIEW_OFFSET[0],
  -ISO_VIEW_OFFSET[1],
  -ISO_VIEW_OFFSET[2],
]);

/** 屏幕右方向：世界 +X 偏 -Z，所以目标女性（x 更小）仍在主角左侧，左右关系未被镜像。 */
export const ISO_RIGHT: Vec3 = norm(cross(ISO_FORWARD, [0, 1, 0]));

/** 屏幕上方向：+Y 向上，+X 与 +Z 都向下 → 标准等距菱形地面。 */
export const ISO_UP: Vec3 = cross(ISO_RIGHT, ISO_FORWARD);

export const ISO_SHOT_SEGMENTS: readonly IsoSegment[] = [
  {
    shot: 'S01',
    from: 0,
    to: 90,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 0, focus: [0, 1.2, -8], zoom: 24, note: '建立镜头：整块街区 + 十字路口，人物很小'},
      {frame: 30, focus: [0, 1.1, -4], zoom: 29, note: '推近，街区轮廓收紧'},
      {frame: 60, focus: [0.2, 1.0, 0], zoom: 35, note: '街道与人群成为主体'},
      {frame: 90, focus: [0.6, 0.95, 2], zoom: 41, note: 'S01 末帧：接近街面视距，准备硬切'},
    ],
  },
  {
    shot: 'S02',
    from: 90,
    to: 180,
    easing: 'easeOutCubic',
    keys: [
      {frame: 90, focus: [-8, 1, 2.5], zoom: 66, note: '硬切：横向滑轨起点，画面右侧留出人群'},
      {frame: 120, focus: [-3.5, 1, 2.2], zoom: 70, note: '掠过第一位路人（HUD-A）'},
      {frame: 150, focus: [1, 1, 2], zoom: 74, note: '滑轨中段，焦点随头顶数字右移（HUD-B）'},
      {frame: 180, focus: [4.2, 1, 1.6], zoom: 78, note: 'S02 末帧：目标女性落在画面左侧（HUD-C 入画）'},
    ],
  },
  {
    shot: 'S03',
    from: 180,
    to: 330,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 180, focus: [-1.2, 1.25, 0.6], zoom: 145, note: '锁定目标女性（00:05），数字与头同框'},
      {frame: 210, focus: [-1.6, 1.25, 0.4], zoom: 170, note: '正交推近（00:04）'},
      {frame: 240, focus: [-1.72, 1.25, 0.25], zoom: 195, note: '继续推近（00:03）'},
      {frame: 270, focus: [-1.76, 1.24, 0.12], zoom: 220, note: '数字与上半身同时可读（00:02）'},
      {frame: 300, focus: [-1.76, 1.24, 0.06], zoom: 245, note: '最紧构图（00:01）'},
      {frame: 330, focus: [-1.76, 1.24, 0], zoom: 265, note: '边界：与 S04 首帧完全一致'},
    ],
  },
  {
    shot: 'S04',
    from: 330,
    to: 390,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 330, focus: [-1.76, 1.24, 0], zoom: 265, note: '冻结点：与 S03 末帧一致，无跳切'},
      {frame: 348, focus: [-0.6, 1.22, 1.2], zoom: 263, note: '平移起幅：绕过冻结人群'},
      {frame: 366, focus: [0.6, 1.2, 3], zoom: 260, note: '沿等距轴滑向主角'},
      {frame: 390, focus: [0.85, 1.2, 4.3], zoom: 258, note: '边界：与 S05 首帧完全一致'},
    ],
  },
  {
    shot: 'S05',
    from: 390,
    to: 450,
    easing: 'easeInOutCubic',
    keys: [
      {frame: 390, focus: [0.85, 1.2, 4.3], zoom: 258, note: '承接 S04，空间连续'},
      {frame: 408, focus: [0.85, 1.3, 4.35], zoom: 315, note: '正交推近至上半身'},
      {frame: 426, focus: [0.85, 1.42, 4.4], zoom: 385, note: '头部与头顶数字同时可读（VO-02 止）'},
      {frame: 450, focus: [0.85, 1.5, 4.45], zoom: 465, note: '末帧：数字占据视觉重心'},
    ],
  },
];

const asVec3 = (values: readonly number[]): Vec3 => [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0];

export const sampleIsoSegment = (segment: IsoSegment, frame: number): IsoPose => {
  const keys = segment.keys;
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) {
    throw new Error(`iso segment ${segment.shot} has no keys`);
  }

  const f = clamp(frame, first.frame, last.frame);
  let prev = first;
  let next = last;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (a && b && f >= a.frame && f <= b.frame) {
      prev = a;
      next = b;
      break;
    }
  }

  const span = next.frame - prev.frame;
  const raw = span === 0 ? 0 : (f - prev.frame) / span;
  const t = easingByName(segment.easing)(clamp(raw, 0, 1));

  return {
    focus: [
      lerp(prev.focus[0] ?? 0, next.focus[0] ?? 0, t),
      lerp(prev.focus[1] ?? 0, next.focus[1] ?? 0, t),
      lerp(prev.focus[2] ?? 0, next.focus[2] ?? 0, t),
    ],
    zoom: lerp(prev.zoom, next.zoom, t),
  };
};

export const isoSegmentForFrame = (frame: number): IsoSegment => {
  const found = ISO_SHOT_SEGMENTS.find((segment) => frame >= segment.from && frame < segment.to);
  const fallback = ISO_SHOT_SEGMENTS[ISO_SHOT_SEGMENTS.length - 1];
  if (!fallback) {
    throw new Error('ISO_SHOT_SEGMENTS is empty');
  }
  return found ?? fallback;
};

/** 唯一等距机位采样入口。 */
export const sampleIsoCamera = (frame: number): IsoPose =>
  sampleIsoSegment(isoSegmentForFrame(frame), frame);

/** 焦点沿固定方向后退，得到正交摄影机的世界位置。 */
export const isoCameraPosition = (pose: IsoPose): Vec3 => [
  pose.focus[0] + ISO_VIEW_OFFSET[0] * ISO_CAMERA_DISTANCE,
  pose.focus[1] + ISO_VIEW_OFFSET[1] * ISO_CAMERA_DISTANCE,
  pose.focus[2] + ISO_VIEW_OFFSET[2] * ISO_CAMERA_DISTANCE,
];

export type IsoProjected = {
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
};

/**
 * 与 Three.js OrthographicCamera 完全一致的手工投影。
 * 用途：SVG/HTML 层的倒计时数字必须和 3D 里的头部位姿共用同一套机位，
 * 否则数字会“漂”到无关位置。可视世界高度 = height / zoom。
 */
export const projectIso = (
  world: Vec3,
  pose: IsoPose,
  width: number,
  height: number,
): IsoProjected => {
  const dx = world[0] - pose.focus[0];
  const dy = world[1] - pose.focus[1];
  const dz = world[2] - pose.focus[2];

  const sx = dx * ISO_RIGHT[0] + dy * ISO_RIGHT[1] + dz * ISO_RIGHT[2];
  const sy = dx * ISO_UP[0] + dy * ISO_UP[1] + dz * ISO_UP[2];

  const x = width / 2 + sx * pose.zoom;
  const y = height / 2 - sy * pose.zoom;
  return {x, y, visible: x > -width * 0.5 && x < width * 1.5 && y > -height * 0.5 && y < height * 1.5};
};

/** 调试/测试用：某个世界点相对焦点的屏幕偏移（米），不换算像素。 */
export const isoOffset = (world: Vec3, pose: IsoPose): readonly [number, number] => {
  const dx = world[0] - pose.focus[0];
  const dy = world[1] - pose.focus[1];
  const dz = world[2] - pose.focus[2];
  return [
    dx * ISO_RIGHT[0] + dy * ISO_RIGHT[1] + dz * ISO_RIGHT[2],
    dx * ISO_UP[0] + dy * ISO_UP[1] + dz * ISO_UP[2],
  ];
};

export const isoFocusDistance = (a: IsoPose, b: IsoPose): number =>
  Math.hypot(a.focus[0] - b.focus[0], a.focus[1] - b.focus[1], a.focus[2] - b.focus[2]);

export {asVec3};
