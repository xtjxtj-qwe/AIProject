/**
 * CHARACTER-03 身体网格构建。
 *
 * 与 CHARACTER-02 的路线区别：
 *  - 主体是一个 THREE.SkinnedMesh，顶点带骨骼索引与权重；关节弯曲由线性混合蒙皮(LBS)完成；
 *  - 网格由若干平滑皮肤壳叠合（躯干/头/四肢），壳在关节处按蒙皮权重融合；
 *  - 面部五官由头网格顶点位移形成，并带 3 个 Morph Target（微笑 / 张口 / 抬眉）。
 *
 * 已知边界（写进技术路线文档）：
 *  - 各壳拓扑尚未在 Blender 中做体素重拓扑合一；当前是"壳融合 + 蒙皮"，不是单一流形；
 *  - 无纹理贴图、无毛发系统、无布料解算。
 */

import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Skeleton,
  SkinnedMesh,
  SphereGeometry,
  Vector3,
  type Bone,
} from 'three';
import {BONE_RADIUS, REST_POS, type BoneMap, type BoneName} from './skeleton';

interface Shell {
  verts: number[];
  faces: number[][];
}

const SEG_RING = 16;

/** 距离点到线段的距离。 */
const distToSegment = (p: Vector3, a: Vector3, b: Vector3): number => {
  const ab = new Vector3().subVectors(b, a);
  const t = Math.max(0, Math.min(1, new Vector3().subVectors(p, a).dot(ab) / ab.lengthSq()));
  const proj = new Vector3().copy(a).addScaledVector(ab, t);
  return p.distanceTo(proj);
};

/** 椭球壳。 */
const ellipsoid = (
  shell: Shell,
  c: Vector3,
  rx: number, ry: number, rz: number,
  u: number, v: number,
  deform?: (p: Vector3, out: Vector3) => void,
): void => {
  const start = shell.verts.length / 3;
  for (let i = 0; i <= v; i++) {
    const phi = (Math.PI * i) / v;
    for (let j = 0; j < u; j++) {
      const theta = (2 * Math.PI * j) / u;
      const p = new Vector3(
        rx * Math.sin(phi) * Math.cos(theta),
        ry * Math.cos(phi),
        rz * Math.sin(phi) * Math.sin(theta),
      ).add(c);
      if (deform) deform(p, p);
      shell.verts.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < v; i++) {
    for (let j = 0; j < u; j++) {
      const a = start + i * u + j;
      const b = start + i * u + ((j + 1) % u);
      const c2 = start + (i + 1) * u + j;
      const d = start + (i + 1) * u + ((j + 1) % u);
      shell.faces.push([a, b, d], [a, d, c2]);
    }
  }
};

/** 沿 a→b 的锥度肢体壳。 */
const limb = (
  shell: Shell,
  a: Vector3, b: Vector3,
  r0: number, r1: number,
  u: number, rings: number,
): void => {
  const dir = new Vector3().subVectors(b, a).normalize();
  const ref = Math.abs(dir.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const x = new Vector3().crossVectors(dir, ref).normalize();
  const y = new Vector3().crossVectors(dir, x).normalize();
  const start = shell.verts.length / 3;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const center = new Vector3().copy(a).lerp(b, t);
    const r = r0 + (r1 - r0) * t;
    for (let j = 0; j < u; j++) {
      const theta = (2 * Math.PI * j) / u;
      const p = new Vector3().copy(center)
        .addScaledVector(x, r * Math.cos(theta))
        .addScaledVector(y, r * Math.sin(theta));
      shell.verts.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < u; j++) {
      const a0 = start + i * u + j;
      const b0 = start + i * u + ((j + 1) % u);
      const c0 = start + (i + 1) * u + j;
      const d0 = start + (i + 1) * u + ((j + 1) % u);
      shell.faces.push([a0, b0, d0], [a0, d0, c0]);
    }
  }
  // 端盖：避免开口露出壳体内壁
  const topCenter = shell.verts.length / 3;
  shell.verts.push(a.x, a.y, a.z);
  const botCenter = shell.verts.length / 3;
  shell.verts.push(b.x, b.y, b.z);
  for (let j = 0; j < u; j++) {
    const j2 = (j + 1) % u;
    shell.faces.push([topCenter, start + j2, start + j]);
    shell.faces.push([botCenter, start + rings * u + j, start + rings * u + j2]);
  }
};

/** 躯干/颈部堆叠环壳。 */
const ringStack = (
  shell: Shell,
  sections: {y: number; rx: number; rz: number}[],
  u: number,
): void => {
  const start = shell.verts.length / 3;
  sections.forEach((s) => {
    for (let j = 0; j < u; j++) {
      const theta = (2 * Math.PI * j) / u;
      shell.verts.push(s.rx * Math.cos(theta), s.y, s.rz * Math.sin(theta));
    }
  });
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < u; j++) {
      const a = start + i * u + j;
      const b = start + i * u + ((j + 1) % u);
      const c = start + (i + 1) * u + j;
      const d = start + (i + 1) * u + ((j + 1) % u);
      shell.faces.push([a, b, d], [a, d, c]);
    }
  }
  // 端盖：封闭环壳空腔，避免正面看到内壁暗腔
  const topSec = sections[sections.length - 1]!;
  const botSec = sections[0]!;
  const topC = shell.verts.length / 3;
  shell.verts.push(0, topSec.y, 0);
  const botC = shell.verts.length / 3;
  shell.verts.push(0, botSec.y, 0);
  for (let j = 0; j < u; j++) {
    const j2 = (j + 1) % u;
    shell.faces.push([topC, start + (sections.length - 1) * u + j2, start + (sections.length - 1) * u + j]);
    shell.faces.push([botC, start + j, start + j2]);
  }
};

/** 头壳顶点位移：眼窝、鼻梁、嘴唇、眉脊。返回需要记录 morph 标记的索引。 */
const deformHead = (p: Vector3, _out: Vector3): void => {
  // 眼窝内收
  const eyes = [new Vector3(-0.038, 1.655, 0.082), new Vector3(0.038, 1.655, 0.082)];
  for (const e of eyes) {
    const d = p.distanceTo(e);
    if (d < 0.024) p.addScaledVector(new Vector3().subVectors(e, p).normalize(), (0.024 - d) * 0.25);
  }
  // 鼻梁前推
  if (Math.abs(p.x) < 0.02 && p.y > 1.61 && p.y < 1.65 && p.z > 0.08) p.z += 0.018;
  // 鼻尖
  if (Math.abs(p.x) < 0.015 && p.y > 1.62 && p.y < 1.64 && p.z > 0.09) p.z += 0.014;
  // 嘴唇微凸
  if (Math.abs(p.x) < 0.028 && p.y > 1.595 && p.y < 1.612 && p.z > 0.085) p.z += 0.008;
  // 眉脊
  if (p.y > 1.668 && p.y < 1.682 && Math.abs(p.x) < 0.055 && p.z > 0.06) p.z += 0.004;
};

export interface Character03Build {
  mesh: SkinnedMesh;
  headPivot: Object3D;
  skeleton: {bones: BoneMap; root: Bone; list: Bone[]};
  morphNames: string[];
}

export const buildCharacter03 = (
  skeleton: {bones: BoneMap; root: Bone; list: Bone[]},
): Character03Build => {
  const shell: Shell = {verts: [], faces: []};

  // 骨盆
  ellipsoid(shell, new Vector3(0, 0.95, 0), 0.145, 0.11, 0.12, 16, 10);
  // 躯干：胸腰到肩颈过渡
  ringStack(shell, [
    {y: 0.95, rx: 0.145, rz: 0.12},
    {y: 1.05, rx: 0.148, rz: 0.118},
    {y: 1.18, rx: 0.145, rz: 0.115},
    {y: 1.28, rx: 0.175, rz: 0.128},
    {y: 1.36, rx: 0.185, rz: 0.128},
    {y: 1.42, rx: 0.115, rz: 0.09},
  ], SEG_RING);
  // 颈
  ringStack(shell, [
    {y: 1.40, rx: 0.055, rz: 0.055},
    {y: 1.46, rx: 0.052, rz: 0.052},
    {y: 1.53, rx: 0.065, rz: 0.06},
  ], 12);
  // 头（高细分，带面部位移）
  ellipsoid(shell, new Vector3(0, 1.63, 0), 0.10, 0.108, 0.102, 20, 14, deformHead);

  // 四肢
  const limbPair = (side: 1 | -1, part: 'arm' | 'leg') => {
    const s = side === -1 ? 'L' : 'R';
    if (part === 'arm') {
      const shoulder = REST_POS[`shoulder${s}` as BoneName];
      const upper = REST_POS[`upperArm${s}` as BoneName];
      const lower = REST_POS[`lowerArm${s}` as BoneName];
      const hand = REST_POS[`hand${s}` as BoneName];
      limb(shell, shoulder, upper, 0.062, 0.052, 10, 3);
      limb(shell, upper, lower, 0.052, 0.04, 10, 4);
      ellipsoid(shell, hand.clone(), 0.036, 0.055, 0.03, 10, 6);
    } else {
      const hip = REST_POS[`thigh${s}` as BoneName];
      const knee = REST_POS[`shin${s}` as BoneName];
      const foot = REST_POS[`foot${s}` as BoneName];
      limb(shell, hip, knee, 0.08, 0.058, 12, 4);
      limb(shell, knee, foot, 0.055, 0.038, 12, 4);
      ellipsoid(shell, foot.clone().add(new Vector3(0, -0.018, 0.04)), 0.048, 0.032, 0.085, 10, 6);
    }
  };
  limbPair(-1, 'arm'); limbPair(1, 'arm');
  limbPair(-1, 'leg'); limbPair(1, 'leg');

  // 肩三角肌壳：盖住手臂顶口并与胸壳融合
  for (const side of [-1, 1]) {
    ellipsoid(shell, new Vector3(0.195 * side, 1.315, 0), 0.062, 0.07, 0.058, 12, 8);
  }

  // ---- 汇总为 BufferGeometry ----
  const geo = new BufferGeometry();
  const pos = new Float32Array(shell.verts);
  const index: number[] = [];
  shell.faces.forEach((f) => index.push(...f));
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setIndex(index);

  // 自动翻转朝向错误的三角面：以人体竖直轴为参照，法线朝内的面交换两个顶点
  const centerRef = new Vector3(0, 1.0, 0);
  const idx = geo.index!;
  const va = new Vector3(), vb = new Vector3(), vc = new Vector3();
  const ab = new Vector3(), ac = new Vector3(), nrm = new Vector3(), radial = new Vector3();
  for (let f = 0; f < idx.count; f += 3) {
    const ia = idx.getX(f), ib = idx.getX(f + 1), ic = idx.getX(f + 2);
    va.set(pos[ia * 3] ?? 0, pos[ia * 3 + 1] ?? 0, pos[ia * 3 + 2] ?? 0);
    vb.set(pos[ib * 3] ?? 0, pos[ib * 3 + 1] ?? 0, pos[ib * 3 + 2] ?? 0);
    vc.set(pos[ic * 3] ?? 0, pos[ic * 3 + 1] ?? 0, pos[ic * 3 + 2] ?? 0);
    ab.subVectors(vb, va);
    ac.subVectors(vc, va);
    nrm.crossVectors(ab, ac);
    radial.copy(va).add(vb).add(vc).divideScalar(3).sub(centerRef);
    // 水平径向为主；轴线上的面退化为竖直方向
    if (Math.hypot(radial.x, radial.z) < 1e-4) radial.set(0, radial.y, 0);
    else radial.set(radial.x, 0, radial.z);
    if (nrm.dot(radial) < 0) {
      idx.setX(f + 1, ic);
      idx.setX(f + 2, ib);
    }
  }
  geo.computeVertexNormals();

  const vertexCount = pos.length / 3;
  const boneNames = Object.keys(REST_POS) as BoneName[];
  const skinIndex = new Float32Array(vertexCount * 4);
  const skinWeight = new Float32Array(vertexCount * 4);

  // ---- 程序化蒙皮权重：每顶点取得分最高的两根骨骼，按距离衰减归一化 ----
  const scores: number[] = new Array(boneNames.length).fill(0);
  for (let i = 0; i < vertexCount; i++) {
    const px = pos[i * 3] ?? 0;
    const py = pos[i * 3 + 1] ?? 0;
    const pz = pos[i * 3 + 2] ?? 0;
    const p = new Vector3(px, py, pz);
    boneNames.forEach((name, bi) => {
      const bone: Bone = skeleton.bones[name];
      const parent = bone.parent as Bone | null;
      const a = parent ? parent.position : bone.position;
      const b = bone.position;
      const d = distToSegment(p, a, b);
      scores[bi] = Math.max(0, 1 - d / BONE_RADIUS[name]);
    });
    const order = boneNames.map((_, bi) => bi).sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
    const top = order.slice(0, 2).filter((bi) => (scores[bi] ?? 0) > 0);
    let w = top.map((bi) => scores[bi] ?? 0);
    const sum = w.reduce((x, y) => x + y, 0) || 1;
    w = w.map((x) => x / sum);
    top.forEach((bi, k) => {
      skinIndex[i * 4 + k] = bi;
      skinWeight[i * 4 + k] = w[k] ?? 0;
    });
  }
  geo.setAttribute('skinIndex', new BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new BufferAttribute(skinWeight, 4));

  // ---- Morph Targets（微笑 / 张口 / 抬眉）----
  const smile = new Float32Array(pos.length);
  const talk = new Float32Array(pos.length);
  const brow = new Float32Array(pos.length);
  for (let i = 0; i < vertexCount; i++) {
    const x = pos[i * 3] ?? 0;
    const y = pos[i * 3 + 1] ?? 0;
    const z = pos[i * 3 + 2] ?? 0;
    const isHead = y > 1.5 && Math.abs(x) < 0.12 && Math.abs(z) < 0.12;
    if (!isHead) continue;
    const mouthCorner = Math.abs(x) > 0.018 && Math.abs(x) < 0.05 && y > 1.595 && y < 1.615 && z > 0.07;
    const cheek = Math.abs(x) > 0.03 && Math.abs(x) < 0.075 && y > 1.60 && y < 1.64 && z > 0.06;
    const mouthCenter = Math.abs(x) < 0.02 && y > 1.595 && y < 1.612 && z > 0.08;
    const browRidge = y > 1.668 && y < 1.682 && Math.abs(x) < 0.055 && z > 0.06;
    if (mouthCorner) {
      smile[i * 3] = (smile[i * 3] ?? 0) + Math.sign(x) * 0.006;
      smile[i * 3 + 1] = (smile[i * 3 + 1] ?? 0) + 0.008;
    }
    if (cheek) smile[i * 3 + 2] = (smile[i * 3 + 2] ?? 0) + 0.006;
    if (mouthCenter) {
      talk[i * 3 + 1] = (talk[i * 3 + 1] ?? 0) - 0.014;
      talk[i * 3 + 2] = (talk[i * 3 + 2] ?? 0) + 0.004;
    }
    if (browRidge) brow[i * 3 + 1] = (brow[i * 3 + 1] ?? 0) + 0.008;
  }
  geo.morphAttributes.position = [
    new BufferAttribute(smile, 3),
    new BufferAttribute(talk, 3),
    new BufferAttribute(brow, 3),
  ];

  const skinMat = new MeshStandardMaterial({
    color: 0xd9a98c,
    roughness: 0.62,
    metalness: 0.0,
    side: 2, // DoubleSide：环壳接缝处避免外墙面被剔除后露出内壁
  });
  const mesh = new SkinnedMesh(geo, skinMat);
  mesh.name = 'Character03Body';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  skeleton.list.forEach((b) => mesh.add(b));
  mesh.bind(new Skeleton(skeleton.list));
  mesh.updateMorphTargets();

  // ---- 眼球 / 虹膜：挂在头骨骼下，随头转动 ----
  const headPivot = new Object3D();
  skeleton.bones.head.add(headPivot);
  const whiteMat = new MeshStandardMaterial({color: 0xf2f0ea, roughness: 0.3});
  const irisMat = new MeshStandardMaterial({color: 0x3a2a1e, roughness: 0.25});
  for (const side of [-1, 1]) {
    const white = new Mesh(new SphereGeometry(0.018, 12, 10), whiteMat);
    white.position.set(0.038 * side, 0.022, 0.098);
    const iris = new Mesh(new SphereGeometry(0.008, 10, 8), irisMat);
    iris.position.set(0.038 * side, 0.022, 0.110);
    headPivot.add(white, iris);
  }

  // ---- 头发壳：头后方与顶部，挂在头骨骼下 ----
  const hairGeo = new SphereGeometry(0.108, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const hairMat = new MeshStandardMaterial({color: 0x2b1d16, roughness: 0.85});
  const hair = new Mesh(hairGeo, hairMat);
  hair.position.set(0, 1.635 - 1.63, -0.012);
  hair.scale.set(1.04, 1.02, 1.06);
  headPivot.add(hair);

  return {mesh, headPivot, skeleton, morphNames: ['smile', 'talk', 'brow']};
};
