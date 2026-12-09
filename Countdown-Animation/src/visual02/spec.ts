/**
 * COUNTDOWN-VISUAL-02 时间轴与舞台设定（唯一数据源）
 *
 * 20.000s / 30fps / 600 帧 / 1920×1080。
 * 六镜结构：建立 → 人物 → 互动 → 事件 → 特写 → 收束。
 * 13.000s（帧 390）倒计时归零，世界进入冻结；摄影机与主角不受冻结影响。
 */

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION = 600;
export const FREEZE_FRAME = 390;
export const FREEZE_SECONDS = FREEZE_FRAME / FPS; // 13.0
export const ZERO_SECONDS = FREEZE_SECONDS;

export type ShotSpec = {
  readonly id: string;
  readonly title: string;
  readonly from: number;
  readonly to: number;
  readonly size: string;
  readonly move: string;
  readonly purpose: string;
};

/** 左闭右开：镜头 [from, to + 1)。 */
export const SHOTS: readonly ShotSpec[] = [
  {
    id: 'S01',
    title: '雨夜长街',
    from: 0,
    to: 89,
    size: '大远景 / 高角',
    move: '24m 高空下降 + 穿楼前推',
    purpose: '交代空间、天气与倒计时的存在，建立压迫性的城市纵深',
  },
  {
    id: 'S02',
    title: '迎面而来',
    from: 90,
    to: 179,
    size: '低角度全景',
    move: '贴地后撤跟拍，机位低于腰线',
    purpose: '把观众放到陈默的视点上，让人物第一次成为主体',
  },
  {
    id: 'S03',
    title: '隔街相望',
    from: 180,
    to: 299,
    size: '中景 / 环绕',
    move: '150° 环绕苏晚，前景两次遮挡',
    purpose: '建立两人关系与倒计时归属，制造被围观的焦虑',
  },
  {
    id: 'S04',
    title: '归零',
    from: 300,
    to: 419,
    size: '过肩 → 冲击推镜',
    move: '过肩跟移 + 归零瞬间的快速推进与震击',
    purpose: '把 13 秒的悬念一次性引爆，时间在镜头里停住',
  },
  {
    id: 'S05',
    title: '只有他还活着',
    from: 420,
    to: 509,
    size: '面部特写',
    move: '长焦微漂移，焦点从眼睛拉到悬浮雨滴',
    purpose: '用呼吸、眨眼和雨声证明：世界停了，他还在',
  },
  {
    id: 'S06',
    title: '轮到你了',
    from: 510,
    to: 599,
    size: '大远景 / 升镜',
    move: '从人物拉远并升起，露出冻结的雨穹',
    purpose: '给出视觉记忆点：整条街的雨停在半空，数字重新亮起',
  },
] as const;

export const shotAt = (frame: number): ShotSpec => {
  const found = SHOTS.find((shot) => frame >= shot.from && frame <= shot.to);
  return found ?? SHOTS[SHOTS.length - 1]!;
};

/**
 * 世界时间：0–12s 正常流逝，12–13s 三次缓出减速，13s 归零后锁死。
 * 冻结后仍然返回 13，用于雨、车、群演的“世界时钟”。
 */
export const worldSeconds = (frame: number): number => {
  const t = frame / FPS;
  if (t <= 12) return t;
  if (t >= FREEZE_SECONDS) return FREEZE_SECONDS;
  const u = (t - 12) / 1;
  return 12 + (1 - Math.pow(1 - u, 3));
};

/** 倒计时数值：13 → 0，与冻结同帧归零。 */
export const countdownSeconds = (frame: number): number => {
  const remaining = ZERO_SECONDS - worldSeconds(frame);
  return Math.max(0, Math.ceil(remaining - 1e-6));
};

/** 冻结后经过的秒数（用于冲击波、悬停雨滴与结尾数字）。 */
export const frozenFor = (frame: number): number => Math.max(0, (frame - FREEZE_FRAME) / FPS);

// ---------------------------------------------------------------- 舞台坐标

export const STAGE = {
  /** 苏晚：右侧人行道，便利店雨棚下。 */
  woman: {x: 5.35, z: 0.9, yaw: -0.55},
  /** 陈默：从街心走向她，冻结那一刻在她两米外。 */
  man: {x: 3.05, z: 3.55, yaw: -1.15},
  /** 出租车：左侧车道朝 +Z 驶来，冻结时停在斑马线前。 */
  taxi: {x: -2.35, z: 2.4},
  /** 冲击波中心：数字归零的位置。 */
  shock: {x: 5.35, y: 3.05, z: 0.9},
} as const;

// ---------------------------------------------------------------- 数学工具

export const clamp = (value: number, low: number, high: number): number =>
  value < low ? low : value > high ? high : value;

export const clamp01 = (value: number): number => clamp(value, 0, 1);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const easeInOut = (t: number): number => {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

export const easeOut = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);

export const easeIn = (t: number): number => Math.pow(clamp01(t), 2.2);

export const hash01 = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** 平滑一维噪声，用于手持感与呼吸层。 */
export const noise1 = (x: number, seed = 0): number => {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash01(i + seed * 57.3);
  const b = hash01(i + 1 + seed * 57.3);
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

export const fbm1 = (x: number, seed = 0): number => {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i += 1) {
    sum += amp * noise1(x * freq, seed + i * 13);
    amp *= 0.5;
    freq *= 2.07;
  }
  return sum;
};

/** 确定性序列（同一帧多次调用结果一致）。 */
export const seededRange = (index: number, seed: number): number => hash01(index * 1.618 + seed * 97.1);
