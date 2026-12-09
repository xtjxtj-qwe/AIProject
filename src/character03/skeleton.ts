/**
 * CHARACTER-03 骨骼定义。
 *
 * 18 根骨骼，网格空间原点在两脚之间、y=0。
 * 骨骼层级与 REST 姿态在此固定；动画层只写旋转，不写位移（根位移除外）。
 * 与 visual02 的区别：这是真正的 THREE.SkinnedMesh，关节变形由线性混合蒙皮完成，
 * 不再是"每根骨头一根刚体圆柱、关节处靠球体遮挡"。
 */

import {Bone, Vector3} from 'three';

export type BoneName =
  | 'hips'
  | 'spine'
  | 'chest'
  | 'neck'
  | 'head'
  | 'shoulderL' | 'upperArmL' | 'lowerArmL' | 'handL'
  | 'shoulderR' | 'upperArmR' | 'lowerArmR' | 'handR'
  | 'thighL' | 'shinL' | 'footL'
  | 'thighR' | 'shinR' | 'footR';

/** 各骨骼在 REST 姿态下的世界（网格）位置。 */
export const REST_POS: Record<BoneName, Vector3> = {
  hips: new Vector3(0, 0.95, 0),
  spine: new Vector3(0, 1.18, 0),
  chest: new Vector3(0, 1.36, 0),
  neck: new Vector3(0, 1.50, 0),
  head: new Vector3(0, 1.63, 0),
  shoulderL: new Vector3(-0.195, 1.34, 0),
  upperArmL: new Vector3(-0.195, 1.24, 0),
  lowerArmL: new Vector3(-0.195, 0.99, 0),
  handL: new Vector3(-0.195, 0.91, 0),
  shoulderR: new Vector3(0.195, 1.34, 0),
  upperArmR: new Vector3(0.195, 1.24, 0),
  lowerArmR: new Vector3(0.195, 0.99, 0),
  handR: new Vector3(0.195, 0.91, 0),
  thighL: new Vector3(-0.105, 0.86, 0),
  shinL: new Vector3(-0.105, 0.48, 0),
  footL: new Vector3(-0.105, 0.06, 0),
  thighR: new Vector3(0.105, 0.86, 0),
  shinR: new Vector3(0.105, 0.48, 0),
  footR: new Vector3(0.105, 0.06, 0),
};

/** 每根骨骼的蒙皮半径：落在半径内的顶点按距离衰减分给该骨骼。 */
export const BONE_RADIUS: Record<BoneName, number> = {
  hips: 0.17,
  spine: 0.17,
  chest: 0.18,
  neck: 0.075,
  head: 0.125,
  shoulderL: 0.09, upperArmL: 0.10, lowerArmL: 0.09, handL: 0.06,
  shoulderR: 0.09, upperArmR: 0.10, lowerArmR: 0.09, handR: 0.06,
  thighL: 0.12, shinL: 0.10, footL: 0.07,
  thighR: 0.12, shinR: 0.10, footR: 0.07,
};

const PARENT: Record<BoneName, BoneName | null> = {
  hips: null,
  spine: 'hips',
  chest: 'spine',
  neck: 'chest',
  head: 'neck',
  shoulderL: 'chest',
  upperArmL: 'shoulderL',
  lowerArmL: 'upperArmL',
  handL: 'lowerArmL',
  shoulderR: 'chest',
  upperArmR: 'shoulderR',
  lowerArmR: 'upperArmR',
  handR: 'lowerArmR',
  thighL: 'hips',
  shinL: 'thighL',
  footL: 'shinL',
  thighR: 'hips',
  shinR: 'thighR',
  footR: 'shinR',
};

export type BoneMap = Record<BoneName, Bone>;

/** 按层级建好骨骼，返回骨骼表与根骨骼。 */
export const buildSkeleton = (): {bones: BoneMap; root: Bone; list: Bone[]} => {
  const bones = {} as BoneMap;
  (Object.keys(REST_POS) as BoneName[]).forEach((name) => {
    const bone = new Bone();
    bone.name = name;
    bone.position.copy(REST_POS[name]);
    bones[name] = bone;
  });
  (Object.keys(PARENT) as BoneName[]).forEach((name) => {
    const parent = PARENT[name];
    if (parent) bones[parent].add(bones[name]);
  });
  const list = Object.values(bones);
  return {bones, root: bones.hips, list};
};
