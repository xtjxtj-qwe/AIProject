/**
 * 表演层：把“走位 + 姿态”变成每帧可采样的数据。
 * 主角用原始帧（世界冻结后仍可动），其他角色用世界时间（13.0s 后彻底停住）。
 */

import {Group} from 'three';
import {buildFigure, emptyPose, type Figure, type Pose} from './figure';
import {
  clamp,
  clamp01,
  easeInOut,
  FREEZE_FRAME,
  lerp,
  noise1,
  STAGE,
  smoothstep,
  worldSeconds,
} from '../spec';

type RootKey = {readonly f: number; readonly x: number; readonly z: number; readonly yaw: number; readonly speed: number};

const MAN_PATH: readonly RootKey[] = [
  {f: 0, x: 0.05, z: 21.5, yaw: Math.PI, speed: 1.45},
  {f: 60, x: 0.32, z: 18.0, yaw: Math.PI, speed: 1.45},
  {f: 90, x: 0.5, z: 16.1, yaw: Math.PI - 0.04, speed: 1.4},
  {f: 130, x: 0.62, z: 13.9, yaw: Math.PI - 0.08, speed: 1.35},
  {f: 165, x: 0.8, z: 11.6, yaw: Math.PI - 0.18, speed: 1.1},
  {f: 179, x: 0.88, z: 10.6, yaw: Math.PI - 0.26, speed: 0.85},
  {f: 200, x: 1.2, z: 9.9, yaw: Math.PI - 0.42, speed: 1.2},
  {f: 240, x: 2.05, z: 8.2, yaw: Math.PI - 0.6, speed: 1.6},
  {f: 280, x: 3.0, z: 6.0, yaw: 2.5, speed: 1.5},
  {f: 310, x: 3.4, z: 4.9, yaw: 2.42, speed: 1.1},
  {f: 350, x: 3.34, z: 4.05, yaw: 2.45, speed: 0.65},
  {f: 375, x: 3.15, z: 3.7, yaw: 2.52, speed: 0.32},
  {f: 390, x: 3.05, z: 3.55, yaw: 2.56, speed: 0.1},
  {f: 600, x: 3.05, z: 3.55, yaw: 2.62, speed: 0},
];

const sampleRoot = (keys: readonly RootKey[], frame: number): {x: number; z: number; yaw: number; speed: number} => {
  let a = keys[0]!;
  let b = keys[keys.length - 1]!;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const k0 = keys[i]!;
    const k1 = keys[i + 1]!;
    if (frame >= k0.f && frame <= k1.f) {
      a = k0;
      b = k1;
      break;
    }
  }
  const raw = clamp01((frame - a.f) / Math.max(1, b.f - a.f));
  const t = easeInOut(raw);
  return {
    x: lerp(a.x, b.x, t),
    z: lerp(a.z, b.z, t),
    yaw: lerp(a.yaw, b.yaw, t),
    speed: lerp(a.speed, b.speed, t),
  };
};

/** 预积分步幅相位：保证脚不会因为速度变化而“滑步”。 */
const buildGait = (keys: readonly RootKey[]): {phase: number[]; dist: number[]; roots: {x: number; z: number; yaw: number; speed: number}[]} => {
  const roots: {x: number; z: number; yaw: number; speed: number}[] = [];
  const dist: number[] = [];
  const phase: number[] = [];
  let total = 0;
  for (let frame = 0; frame < 601; frame += 1) {
    const root = sampleRoot(keys, frame);
    roots.push(root);
    if (frame > 0) {
      const prev = roots[frame - 1]!;
      total += Math.hypot(root.x - prev.x, root.z - prev.z);
    }
    dist.push(total);
    phase.push((total / 1.42) * Math.PI * 2);
  }
  return {phase, dist, roots};
};

const MAN_GAIT = buildGait(MAN_PATH);

const idle = (): Pose => {
  const pose = emptyPose();
  pose.armLX = 0.02;
  pose.armRX = 0.02;
  pose.armLZ = 0.05;
  pose.armRZ = 0.05;
  pose.elbowL = 0.16;
  pose.elbowR = 0.16;
  pose.thighLZ = 0.03;
  pose.thighRZ = 0.03;
  return pose;
};

const walk = (pose: Pose, phase: number, amount: number): void => {
  const s = Math.sin(phase);
  const s2 = Math.sin(phase + Math.PI);
  const c = Math.cos(phase);
  pose.thighLX = s * 0.52 * amount;
  pose.thighRX = s2 * 0.52 * amount;
  pose.kneeL = (0.14 + Math.max(0, -Math.sin(phase + 0.9)) * 0.95) * amount + 0.04;
  pose.kneeR = (0.14 + Math.max(0, -Math.sin(phase + 0.9 + Math.PI)) * 0.95) * amount + 0.04;
  pose.footL = -0.12 * c * amount;
  pose.footR = 0.12 * c * amount;
  pose.armLX = -s * 0.42 * amount - 0.02;
  pose.armRX = -s2 * 0.42 * amount - 0.02;
  pose.elbowL = 0.18 + 0.22 * amount;
  pose.elbowR = 0.18 + 0.22 * amount;
  pose.rootY = (-0.012 + 0.012 * Math.cos(phase * 2)) * amount;
  pose.hipsYaw = s * 0.09 * amount;
  pose.chestYaw = -s * 0.06 * amount;
  pose.hipsRoll = c * 0.03 * amount;
  pose.spinePitch = 0.05 * amount;
};

// ---------------------------------------------------------------- 主角表演

const manPose = (frame: number): Pose => {
  const pose = emptyPose();
  const root = MAN_GAIT.roots[clamp(frame, 0, 600)] ?? MAN_GAIT.roots[0]!;
  const phase = MAN_GAIT.phase[clamp(frame, 0, 600)] ?? 0;

  const walkAmount = smoothstep(0, 0.5, root.speed) * (1 - smoothstep(390, 402, frame));
  walk(pose, phase, walkAmount);

  // 停止：重心落到前脚，肩膀放松
  const stop = smoothstep(360, 392, frame);
  pose.thighLX = lerp(pose.thighLX, 0.16, stop * 0.7);
  pose.kneeL = lerp(pose.kneeL, 0.2, stop * 0.7);
  pose.thighRX = lerp(pose.thighRX, -0.12, stop * 0.7);
  pose.kneeR = lerp(pose.kneeR, 0.16, stop * 0.7);
  pose.rootY = lerp(pose.rootY, -0.035, stop);
  pose.spinePitch = lerp(pose.spinePitch, 0.04, stop);

  // 抬头看数字（10.4s 起）
  const lookUp = smoothstep(300, 335, frame);
  pose.headPitch = -0.42 * lookUp;
  pose.neckPitch = -0.12 * lookUp;

  // 伸手（10.9s 起）
  const reach = smoothstep(322, 368, frame) * (1 - smoothstep(392, 418, frame));
  pose.armRX = lerp(pose.armRX, -1.62, reach);
  pose.armRZ = lerp(pose.armRZ, -0.14, reach);
  pose.elbowR = lerp(pose.elbowR, 0.28, reach);
  pose.wristR = lerp(pose.wristR, -0.25, reach);
  pose.chestYaw = lerp(pose.chestYaw, -0.16, reach);

  // 归零：被冲击震到，手臂落回，身体后仰
  const recoil = smoothstep(390, 400, frame) * (1 - smoothstep(404, 440, frame));
  pose.chestPitch = -0.2 * recoil;
  pose.headPitch += -0.08 * recoil;
  pose.rootY -= 0.03 * recoil;
  pose.armRX = lerp(pose.armRX, 0.2, recoil);

  // 归零后把头放平：特写要让观众看到正脸，而不是下巴
  const relieve = smoothstep(404, 440, frame);
  pose.headPitch = lerp(pose.headPitch, -0.03, relieve);
  pose.neckPitch = lerp(pose.neckPitch, 0, relieve);

  // 特写段：呼吸、吞咽、视线转移
  if (frame > 405) {
    const breath = 0.5 + 0.5 * Math.sin((frame - 405) * 0.075);
    pose.breath = breath;
    pose.chestPitch += 0.012 * breath;
    pose.spinePitch += 0.008 * breath;
    pose.rootY += 0.004 * Math.sin((frame - 405) * 0.075);
    pose.headPitch += 0.03 * Math.sin((frame - 405) * 0.052);
    pose.headYaw = 0.06 * Math.sin((frame - 405) * 0.031);

    // 眼睛：先看前方，再抬眼看数字
    const eyeUp = smoothstep(466, 492, frame);
    pose.headPitch -= 0.08 * eyeUp;
    pose.neckPitch -= 0.03 * eyeUp;
    pose.eyeY = 0.35 * eyeUp;
    pose.eyeX = 0.35 * Math.sin(frame * 0.018) * (1 - eyeUp);
  }

  // 结尾：抬头看天，肩膀松下来
  const finalLook = smoothstep(520, 566, frame);
  pose.headPitch -= 0.5 * finalLook;
  pose.neckPitch -= 0.16 * finalLook;
  pose.chestPitch -= 0.05 * finalLook;
  pose.armLZ = lerp(pose.armLZ, 0.14, finalLook);
  pose.armRZ = lerp(pose.armRZ, 0.14, finalLook);

  // 眨眼（原始帧，世界冻结后仍然发生）
  const blinks = [446, 470, 494];
  let blink = 0;
  for (const b of blinks) {
    const d = frame - b;
    if (d >= 0 && d < 7) blink = Math.max(blink, 1 - Math.abs(d - 3) / 3.2);
  }
  pose.blink = clamp01(blink);

  // 手持感：轻微的重心游移
  pose.hipsRoll += (noise1(frame * 0.03, 11) - 0.5) * 0.02;
  pose.headRoll += (noise1(frame * 0.045, 5) - 0.5) * 0.02;

  return pose;
};

// ---------------------------------------------------------------- 苏晚

const womanPose = (seconds: number): Pose => {
  const pose = idle();
  const t = seconds;
  pose.breath = 0.5 + 0.5 * Math.sin(t * 1.5);
  pose.chestPitch = -0.02 + 0.012 * Math.sin(t * 1.5);
  pose.spinePitch = 0.02;
  pose.armLZ = 0.1;
  pose.armRZ = 0.1;
  pose.elbowL = 0.35;
  pose.elbowR = 0.3;
  pose.armLX = -0.18;
  pose.armRX = -0.16;
  pose.hipsRoll = 0.03 * Math.sin(t * 0.55);

  // 低头看手机 → 抬眼看他
  const lookUp = smoothstep(6.2, 7.6, t);
  pose.headPitch = lerp(0.2, -0.06, lookUp);
  pose.neckPitch = lerp(0.12, 0.0, lookUp);
  pose.headYaw = lerp(0.22, -0.3, lookUp);
  pose.eyeX = lerp(-0.4, -0.6, lookUp);

  // 倒计时剩 3 秒：手抬到胸前，护住自己
  const guard = smoothstep(10.0, 11.2, t);
  pose.armLX = lerp(pose.armLX, -0.75, guard);
  pose.armLZ = lerp(pose.armLZ, 0.32, guard);
  pose.elbowL = lerp(pose.elbowL, 1.35, guard);
  pose.armRX = lerp(pose.armRX, -0.5, guard);
  pose.elbowR = lerp(pose.elbowR, 0.95, guard);

  // 最后一秒：后退半步（世界冻结时正好停在半步中间）
  const step = smoothstep(11.6, 13.0, t);
  pose.rootY = -0.01 * step;
  pose.thighLX = 0.12 * step;
  pose.kneeL = 0.16 * step;
  pose.thighRX = -0.16 * step;
  pose.spinePitch = 0.02 - 0.09 * step;
  pose.headPitch -= 0.12 * step;

  // 眨眼
  const cycle = 3.2;
  const phase = ((t + 0.8) % cycle) / cycle;
  pose.blink = phase > 0.94 ? Math.sin((phase - 0.94) * Math.PI * 16.6) : 0;
  return pose;
};

// ---------------------------------------------------------------- 前景路人

const extraPose = (seconds: number): Pose => {
  const pose = idle();
  pose.breath = 0.5 + 0.5 * Math.sin(seconds * 1.2 + 2);
  pose.armRZ = 0.55;
  pose.armRX = -1.15;
  pose.elbowR = 0.5;
  pose.headPitch = 0.05;
  pose.headYaw = -0.4;
  pose.hipsRoll = 0.02 * Math.sin(seconds * 0.6);
  return pose;
};

export type Performers = {
  readonly group: Group;
  readonly man: Figure;
  readonly woman: Figure;
  readonly extra: Figure;
  readonly update: (frame: number) => void;
};

export const buildPerformers = (): Performers => {
  const man = buildFigure({
    height: 1.79,
    build: 1.04,
    skin: '#b58a6d',
    hair: '#14161a',
    coat: '#2d353e',
    coatDark: '#3b444f',
    pants: '#232a31',
    shoes: '#101315',
    hairStyle: 'short',
    coatLength: 'hip',
    wet: true,
  });

  const woman = buildFigure({
    height: 1.68,
    build: 0.92,
    skin: '#c39b80',
    hair: '#17120f',
    coat: '#5a4038',
    coatDark: '#3a2822',
    pants: '#2c2523',
    shoes: '#1a1512',
    hairStyle: 'shoulder',
    coatLength: 'long',
    wet: true,
  });

  const extra = buildFigure({
    height: 1.74,
    build: 0.98,
    skin: '#8f6c57',
    hair: '#0f1113',
    coat: '#151a1f',
    coatDark: '#1d2429',
    pants: '#12161a',
    shoes: '#0b0d0f',
    hairStyle: 'short',
    coatLength: 'hip',
    umbrella: true,
    wet: true,
  });

  // 场景摆位
  woman.group.position.set(STAGE.woman.x, 0.145, STAGE.woman.z);
  woman.group.rotation.y = -Math.PI / 2 + 0.35;
  extra.group.position.set(7.35, 0.145, 10.8);
  extra.group.rotation.y = Math.PI * 0.92;

  const holder = new Group();
  holder.add(man.group);
  holder.add(woman.group);
  holder.add(extra.group);

  const update = (frame: number): void => {
    const root = MAN_GAIT.roots[clamp(frame, 0, 600)] ?? MAN_GAIT.roots[0]!;
    man.group.position.set(root.x, 0, root.z);
    man.group.rotation.y = root.yaw;
    man.apply(manPose(frame));

    const wseconds = worldSeconds(frame);
    woman.apply(womanPose(wseconds));

    const esec = worldSeconds(frame);
    extra.apply(extraPose(esec));
    // 冻结后不再有任何余动
    const frozen = frame > FREEZE_FRAME;
    extra.group.rotation.z = frozen ? 0 : Math.sin(esec * 0.7) * 0.004;
  };

  return {group: holder, man, woman, extra, update};
};
