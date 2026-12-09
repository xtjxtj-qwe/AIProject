/**
 * VISUAL-08 主角近景的五段表演曲线。
 *
 * 135 帧 / 4.5 秒 / 30fps：
 *   0–18   中性（含一次自然眨眼）
 *   18–52  惊讶（眉、眼、嘴、头一起给反应）
 *   52–86  紧张/犹豫（眉压、眼收、嘴唇抿紧、头略低）
 *   86–110 视线转移（眼睛先走，头随后跟）
 *   110–134 回到稳定中性
 *
 * 所有值都是帧的确定性函数，不使用随机数、不读外部模型。
 */

export type CloseupMotion = {
  readonly headYaw: number;
  readonly headPitch: number;
  readonly headRoll: number;
  readonly eyeYaw: number;
  readonly eyePitch: number;
  readonly eyeOpen: number;
  readonly blink: number;
  readonly browRaise: number;
  readonly browAngle: number;
  readonly mouthOpen: number;
  readonly mouthPress: number;
  readonly mouthCorner: number;
  readonly jawOpen: number;
  readonly breath: number;
};

export const CLOSEUP_DURATION = 135;
export const CLOSEUP_FPS = 30;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const segment = (frame: number, start: number, end: number): number =>
  smooth((frame - start) / Math.max(1, end - start));

export const sampleCloseupMotion = (frame: number): CloseupMotion => {
  const f = clamp(frame, 0, CLOSEUP_DURATION - 1);

  // 惊讶：18–30 起，30–46 保持，46–56 落回。
  const surpriseIn = segment(f, 18, 30);
  const surpriseOut = segment(f, 46, 56);
  const surprise = clamp(surpriseIn - surpriseOut, 0, 1);

  // 紧张：56–68 起，68–84 保持，84–96 放松。
  const tensionIn = segment(f, 56, 68);
  const tensionOut = segment(f, 84, 96);
  const tension = clamp(tensionIn - tensionOut, 0, 1);

  // 视线：眼睛 86 先走，头 92 跟上；102 后回正。
  const gazeIn = segment(f, 86, 94);
  const gazeOut = segment(f, 102, 112);
  const gaze = clamp(gazeIn - gazeOut, 0, 1);
  const gazeSide = Math.sin(clamp((f - 86) / 26, 0, 1) * Math.PI);

  // 两次眨眼：8–12、120–124。
  const blink = Math.max(
    1 - Math.abs(clamp((f - 8) / 4, 0, 1) * 2 - 1),
    1 - Math.abs(clamp((f - 120) / 4, 0, 1) * 2 - 1),
  );

  const neutralEye = 1;
  const eyeOpen =
    mix(neutralEye, 1.34, surprise) * mix(1, 0.70, tension) * (1 - blink * 0.94);

  return {
    headYaw: mix(mix(0.02, 0.075, surprise), -0.10, tension) + gaze * 0.15,
    headPitch: mix(mix(0.0, -0.062, surprise), 0.062, tension) + gaze * 0.015,
    headRoll: mix(0.0, -0.035, surprise) + tension * 0.028,
    eyeYaw: gaze * 0.52 * gazeSide + surprise * 0.05 - tension * 0.06,
    eyePitch: surprise * -0.05 + tension * 0.08,
    eyeOpen,
    blink,
    browRaise: surprise * 1.38 - tension * 0.55,
    browAngle: -surprise * 0.30 + tension * 0.62,
    mouthOpen: mix(0.05, 0.58, surprise) * (1 - tension * 0.70),
    mouthPress: tension * 0.82,
    mouthCorner: -tension * 0.46 + surprise * 0.06,
    jawOpen: surprise * 0.36,
    breath: Math.sin((f / CLOSEUP_FPS) * Math.PI * 2 * 0.22) * 0.5 + 0.5,
  };
};
