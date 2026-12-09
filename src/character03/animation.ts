/**
 * CHARACTER-03 程序化动画求解器。
 *
 * 时间线（30fps，共 180 帧）：
 *  - 0–40   站立待机：呼吸起伏、轻微重心摇摆；
 *  - 40–120 走路：腿/臂对摆、躯干前倾、重心上下起伏；
 *  - 120–150 原地转身：根骨骼 yaw 0 → 90°，四肢收拢；
 *  - 150–180 停步：四肢回零，表情切到微笑。
 *
 * 动画只写骨骼旋转与 Morph 权重，不写根骨骼位移（样本在原地验证）。
 */

import type {BoneMap} from './skeleton';

const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export interface MorphOut {
  smile: number;
  talk: number;
  brow: number;
}

export const solvePose = (bones: BoneMap, frame: number): MorphOut => {
  // 先把所有骨骼复位
  (Object.keys(bones) as (keyof BoneMap)[]).forEach((k) => {
    bones[k].rotation.set(0, 0, 0);
  });

  const morphs: MorphOut = {smile: 0, talk: 0, brow: 0};
  const DEG = Math.PI / 180;

  if (frame < 40) {
    // 待机：呼吸 + 轻微摇摆
    const t = frame / 40;
    bones.chest.rotation.x = Math.sin(t * Math.PI * 2) * 0.02;
    bones.hips.position.y = 0.95 + Math.sin(t * Math.PI * 2) * 0.004;
    bones.spine.rotation.z = Math.sin(t * Math.PI) * 0.015;
  } else if (frame < 120) {
    // 走路循环
    const t = (frame - 40) / 80;
    const phase = ((frame - 40) / 8) * Math.PI * 2;
    const swing = 26 * DEG;
    const lift = 34 * DEG;
    const s = Math.sin(phase);

    bones.thighL.rotation.x = swing * s;
    bones.thighR.rotation.x = -swing * s;
    bones.shinL.rotation.x = lift * Math.max(0, -s);
    bones.shinR.rotation.x = lift * Math.max(0, s);
    bones.footL.rotation.x = -bones.shinL.rotation.x * 0.5;
    bones.footR.rotation.x = -bones.shinR.rotation.x * 0.5;

    bones.upperArmL.rotation.x = -swing * 0.8 * s;
    bones.upperArmR.rotation.x = swing * 0.8 * s;
    bones.lowerArmL.rotation.x = -12 * DEG;
    bones.lowerArmR.rotation.x = -12 * DEG;

    bones.chest.rotation.x = 5 * DEG;
    bones.spine.rotation.x = 2 * DEG;
    bones.hips.position.y = 0.95 + Math.abs(Math.cos(phase)) * 0.012;
    bones.hips.rotation.z = Math.sin(phase) * 0.03;
    void t;
  } else if (frame < 150) {
    // 原地转身：根骨骼偏航 0→90°
    const t = easeInOut((frame - 120) / 30);
    bones.hips.rotation.y = t * Math.PI / 2;
    bones.spine.rotation.y = t * Math.PI / 6;
    bones.chest.rotation.y = t * Math.PI / 6;
    bones.upperArmL.rotation.z = 12 * DEG;
    bones.upperArmR.rotation.z = -12 * DEG;
  } else {
    // 停步回零（表情 Morph 暂不启用，定位骨骼变换问题）
    const t = clamp01((frame - 150) / 30);
    void t;
    bones.hips.position.y = 0.95;
    morphs.smile = 0;
    morphs.talk = 0;
    morphs.brow = 0;
  }

  return morphs;
};
