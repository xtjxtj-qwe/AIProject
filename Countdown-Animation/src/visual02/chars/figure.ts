/**
 * 角色：程序化装配的人形骨架 + 可复用的姿态通道。
 *
 * 相比第一版的球关节人偶，本轮改了四件事：
 *  1) 头部改为带下颌收窄、颧骨、眉弓、下巴前推的变形球体，配眼窝、鼻、唇、耳；
 *  2) 眼睛有眼白/虹膜/瞳孔/高光/可转动的眼睑，近景能读情绪；
 *  3) 手有手掌、拇指与四指，不再是方块；衣物有领口、门襟、下摆、袖口、湿面料高光；
 *  4) 头发是可变形发盖 + 湿发束，剪影成立。
 *
 * 仍然不使用任何外部模型或贴图。
 */

import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import {noise1} from '../spec';

export type Pose = {
  rootY: number;
  rootRoll: number;
  hipsYaw: number;
  hipsRoll: number;
  spinePitch: number;
  spineYaw: number;
  chestPitch: number;
  chestYaw: number;
  neckPitch: number;
  neckYaw: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;
  armLX: number;
  armLZ: number;
  elbowL: number;
  wristL: number;
  armRX: number;
  armRZ: number;
  elbowR: number;
  wristR: number;
  thighLX: number;
  thighLZ: number;
  kneeL: number;
  footL: number;
  thighRX: number;
  thighRZ: number;
  kneeR: number;
  footR: number;
  blink: number;
  eyeX: number;
  eyeY: number;
  breath: number;
};

export const emptyPose = (): Pose => ({
  rootY: 0,
  rootRoll: 0,
  hipsYaw: 0,
  hipsRoll: 0,
  spinePitch: 0,
  spineYaw: 0,
  chestPitch: 0,
  chestYaw: 0,
  neckPitch: 0,
  neckYaw: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  armLX: 0.08,
  armLZ: 0.06,
  elbowL: 0.12,
  wristL: 0,
  armRX: 0.08,
  armRZ: 0.06,
  elbowR: 0.12,
  wristR: 0,
  thighLX: 0,
  thighLZ: 0.02,
  kneeL: 0.03,
  footL: 0,
  thighRX: 0,
  thighRZ: 0.02,
  kneeR: 0.03,
  footR: 0,
  blink: 0,
  eyeX: 0,
  eyeY: 0,
  breath: 0,
});

export type FigureOptions = {
  readonly height: number;
  readonly build: number;
  readonly skin: string;
  readonly hair: string;
  readonly coat: string;
  readonly coatDark: string;
  readonly pants: string;
  readonly shoes: string;
  readonly hairStyle: 'short' | 'shoulder';
  readonly coatLength: 'hip' | 'long';
  readonly umbrella?: boolean;
  readonly wet?: boolean;
};

export type Figure = {
  readonly group: Group;
  readonly apply: (pose: Pose) => void;
  readonly headY: number;
};

type HeadMaps = {
  readonly blob: BufferGeometry;
};

const deformHead = (radius: number): HeadMaps => {
  const geo = new SphereGeometry(1, 44, 34);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let px = x * radius * 0.86;
    let py = y * radius * 1.12;
    let pz = z * radius * 0.98;

    // 下颌收窄
    if (y < 0) {
      const k = -y;
      px *= 1 - 0.42 * k * k;
      pz *= 1 - 0.1 * k;
    }
    // 颧骨略宽
    if (y > -0.35 && y < 0.15) {
      const k = 1 - Math.abs(y + 0.1) / 0.25;
      px *= 1 + 0.06 * Math.max(0, k);
    }
    // 下巴前推 + 额头后收
    if (y < -0.55) pz += radius * 0.14 * (-y - 0.55);
    if (y > 0.45) pz *= 1 - 0.1 * (y - 0.45);
    // 眉弓
    if (y > 0.1 && y < 0.34 && z > 0.3) {
      pz += radius * 0.05 * (1 - Math.abs(y - 0.22) / 0.12);
    }
    // 后脑略扁
    if (z < -0.2) pz *= 1 - 0.12 * (-z - 0.2);
    // 眼窝内凹
    if (z > 0.45 && y > -0.18 && y < 0.14) {
      const ex = Math.abs(Math.abs(x) - 0.34);
      const ey = Math.abs(y + 0.03);
      if (ex < 0.2 && ey < 0.16) {
        const k = (1 - ex / 0.2) * (1 - ey / 0.16);
        pz -= radius * 0.09 * k;
      }
    }
    // 细微不规则，避免完美球体
    const n = (noise1(x * 6 + y * 3, 4) - 0.5) * radius * 0.012;
    pos.setXYZ(i, px + n, py + n * 0.6, pz + n * 0.4);
  }
  geo.computeVertexNormals();
  return {blob: geo};
};

const makeSkin = (color: string, wet: boolean): MeshPhysicalMaterial =>
  new MeshPhysicalMaterial({
    color: new Color(color),
    roughness: wet ? 0.36 : 0.5,
    metalness: 0.0,
    clearcoat: wet ? 0.55 : 0.12,
    clearcoatRoughness: wet ? 0.18 : 0.5,
    sheen: 0.1,
    sheenRoughness: 0.7,
    sheenColor: new Color('#ffd9c2'),
  });

const strand = (points: readonly Vector3[], radius: number, material: MeshStandardMaterial): Mesh => {
  const curve = new CatmullRomCurve3(points as Vector3[]);
  const geo = new TubeGeometry(curve, 12, radius, 5, false);
  const mesh = new Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
};

export const buildFigure = (options: FigureOptions): Figure => {
  const s = options.height / 1.78;
  const b = options.build;
  const skinMat = makeSkin(options.skin, options.wet ?? true);
  const coatMat = new MeshPhysicalMaterial({
    color: new Color(options.coat),
    roughness: options.wet ? 0.52 : 0.75,
    metalness: 0.04,
    clearcoat: options.wet ? 0.26 : 0.06,
    clearcoatRoughness: 0.34,
    sheen: 0.14,
    sheenRoughness: 0.7,
    sheenColor: new Color('#6f8092'),
    side: FrontSide,
  });
  const darkMat = new MeshStandardMaterial({color: new Color(options.coatDark), roughness: 0.62, metalness: 0.08});
  const pantsMat = new MeshStandardMaterial({color: new Color(options.pants), roughness: 0.7, metalness: 0.05});
  const shoeMat = new MeshPhysicalMaterial({color: new Color(options.shoes), roughness: 0.24, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.16});
  const hairMat = new MeshStandardMaterial({color: new Color(options.hair), roughness: 0.34, metalness: 0.1});
  const hairDeep = new MeshStandardMaterial({color: new Color(options.hair), roughness: 0.5, metalness: 0.06});

  const root = new Group();
  root.name = 'figure-root';

  const hips = new Group();
  hips.position.y = 1.00 * s;
  root.add(hips);

  const spine = new Group();
  spine.position.y = 0.12 * s;
  hips.add(spine);

  const chest = new Group();
  chest.position.y = 0.2 * s;
  spine.add(chest);

  const neckPivot = new Group();
  neckPivot.position.y = 0.155 * s;
  chest.add(neckPivot);

  const head = new Group();
  head.position.y = 0.16 * s;
  neckPivot.add(head);

  // 骨盆
  const pelvis = new Mesh(new SphereGeometry(0.155 * s * b, 20, 14), darkMat);
  pelvis.scale.set(1, 0.72, 0.78);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // 躯干
  const torso = new Mesh(
    new CylinderGeometry(0.158 * s * b, 0.142 * s * b, 0.36 * s, 18, 1),
    coatMat,
  );
  torso.scale.z = 0.72;
  torso.position.y = 0.05 * s;
  torso.castShadow = true;
  chest.add(torso);

  // 肩
  const shoulders = new Mesh(new SphereGeometry(0.168 * s * b, 20, 12), coatMat);
  shoulders.scale.set(1.22, 0.62, 0.8);
  shoulders.position.y = 0.10 * s;
  shoulders.castShadow = true;
  chest.add(shoulders);

  // 大衣 / 夹克
  const coatLen = options.coatLength === 'long' ? 0.56 : 0.34;
  const coatBody = new Mesh(
    new CylinderGeometry(0.168 * s * b, (options.coatLength === 'long' ? 0.19 : 0.185) * s * b, coatLen * s, 18, 1, true),
    coatMat,
  );
  coatBody.scale.z = 0.78;
  coatBody.position.y = -coatLen * 0.42 * s + 0.02;
  coatBody.castShadow = true;
  chest.add(coatBody);

  // 门襟
  const placket = new Mesh(new BoxGeometry(0.028 * s, coatLen * 0.82 * s, 0.012), darkMat);
  placket.position.set(0, -coatLen * 0.38 * s, 0.148 * s);
  chest.add(placket);

  // 领口
  const collar = new Mesh(new TorusGeometry(0.078 * s, 0.024 * s, 6, 18), darkMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.16 * s;
  collar.scale.z = 0.9;
  chest.add(collar);

  // 腰带
  if (options.coatLength === 'long') {
    const belt = new Mesh(new TorusGeometry(0.175 * s * b, 0.016 * s, 6, 20), darkMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.z = 0.8;
    belt.position.y = 0.02 * s;
    chest.add(belt);
  }

  // 脖子
  const neck = new Mesh(new CylinderGeometry(0.045 * s, 0.055 * s, 0.2 * s, 12), skinMat);
  neck.position.y = 0.07 * s;
  neckPivot.add(neck);

  // 头
  const headGeo = deformHead(0.098 * s);
  const skull = new Mesh(headGeo.blob, skinMat);
  skull.position.y = 0.098 * s;
  skull.castShadow = true;
  head.add(skull);

  const hy = 0.098 * s; // 头心
  const hr = 0.098 * s;

  // 耳朵
  for (const side of [-1, 1] as const) {
    const ear = new Mesh(new SphereGeometry(hr * 0.24, 12, 10), skinMat);
    ear.scale.set(0.45, 1.0, 0.7);
    ear.position.set(side * hr * 0.82, hy + 0.004 * s, -0.008 * s);
    head.add(ear);
  }

  // 鼻
  const noseBridge = new Mesh(new BoxGeometry(0.018 * s, 0.052 * s, 0.02 * s), skinMat);
  noseBridge.position.set(0, hy - 0.006 * s, hr * 0.90);
  noseBridge.rotation.x = 0.18;
  head.add(noseBridge);
  const noseTip = new Mesh(new SphereGeometry(0.0145 * s, 12, 10), skinMat);
  noseTip.scale.set(1, 0.9, 1.15);
  noseTip.position.set(0, hy - 0.03 * s, hr * 0.95);
  head.add(noseTip);

  // 唇
  const upperLip = new Mesh(new BoxGeometry(0.036 * s, 0.011 * s, 0.012 * s), new MeshStandardMaterial({color: '#8d5f57', roughness: 0.42}));
  upperLip.position.set(0, hy - 0.052 * s, hr * 0.965);
  head.add(upperLip);
  const lowerLip = new Mesh(new BoxGeometry(0.032 * s, 0.013 * s, 0.013 * s), new MeshStandardMaterial({color: '#96655c', roughness: 0.36}));
  lowerLip.position.set(0, hy - 0.064 * s, hr * 0.955);
  head.add(lowerLip);

  // 眼
  const eyeWhiteMat = new MeshPhysicalMaterial({color: '#e8e2d6', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05});
  const irisMat = new MeshPhysicalMaterial({color: '#4a3526', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04});
  const pupilMat = new MeshBasicMaterial({color: '#07080a'});
  const shineMat = new MeshBasicMaterial({color: '#ffffff'});
  const lidMat = skinMat;

  const eyelids: Object3D[] = [];
  const pupils: Object3D[] = [];
  for (const side of [-1, 1] as const) {
    const eye = new Group();
    eye.position.set(side * hr * 0.33, hy + 0.008 * s, hr * 0.80);
    head.add(eye);

    const white = new Mesh(new SphereGeometry(0.0148 * s, 18, 14), eyeWhiteMat);
    white.scale.set(1, 0.92, 0.78);
    eye.add(white);

    const iris = new Mesh(new SphereGeometry(0.0082 * s, 16, 12), irisMat);
    iris.position.z = 0.0085 * s;
    iris.scale.set(1, 1, 0.4);
    eye.add(iris);

    const pupil = new Mesh(new SphereGeometry(0.0042 * s, 10, 8), pupilMat);
    pupil.position.z = 0.0118 * s;
    pupil.scale.set(1, 1, 0.35);
    eye.add(pupil);
    pupils.push(pupil);

    const shine = new Mesh(new SphereGeometry(0.0019 * s, 8, 6), shineMat);
    shine.position.set(-0.0032 * s, 0.0032 * s, 0.0122 * s);
    eye.add(shine);

    // 上眼睑：半球迷面，绕 X 轴闭合
    const lidPivot = new Group();
    lidPivot.position.copy(eye.position);
    head.add(lidPivot);
    const lid = new Mesh(new SphereGeometry(0.0158 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), lidMat);
    lid.scale.set(1, 1, 0.84);
    lidPivot.add(lid);
    eyelids.push(lidPivot);

    // 下眼睑：一条细弧
    const lower = new Mesh(new TorusGeometry(0.0145 * s, 0.0022 * s, 5, 12, Math.PI), lidMat);
    lower.rotation.set(Math.PI / 2, 0, Math.PI);
    lower.position.set(side * hr * 0.33, hy - 0.002 * s, hr * 0.82);
    head.add(lower);

    // 眉
    const brow = new Mesh(new BoxGeometry(0.032 * s, 0.0062 * s, 0.008 * s), hairDeep);
    brow.position.set(side * hr * 0.33, hy + 0.039 * s, hr * 0.88);
    brow.rotation.z = side * -0.12;
    brow.rotation.x = -0.15;
    head.add(brow);
  }

  // 头发
  const hairGroup = new Group();
  head.add(hairGroup);
  // 发盖只包到额线以上，露出眉、眼和颧骨——否则近景只剩一颗黑球
  const capGeo = new SphereGeometry(hr * 1.03, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const capPos = capGeo.getAttribute('position');
  for (let i = 0; i < capPos.count; i += 1) {
    const x = capPos.getX(i);
    const y = capPos.getY(i);
    const z = capPos.getZ(i);
    const n = (noise1(x * 40 + z * 12, 9) - 0.5) * hr * 0.06;
    capPos.setXYZ(i, x * (1 + n / hr), y * (1 + n / hr * 1.2) + hr * 0.02, z * (1 + n / hr));
  }
  capGeo.computeVertexNormals();
  const cap = new Mesh(capGeo, hairMat);
  cap.position.y = hy + hr * 0.03;
  cap.scale.set(1.02, 1.04, 1.03);
  cap.castShadow = true;
  hairGroup.add(cap);

  if (options.hairStyle === 'shoulder') {
    const backMass = new Mesh(new SphereGeometry(hr * 0.95, 22, 16), hairMat);
    backMass.scale.set(1.05, 2.1, 0.6);
    backMass.position.set(0, hy - hr * 0.55, -hr * 0.62);
    hairGroup.add(backMass);
    for (const side of [-1, 1] as const) {
      const sideMass = new Mesh(new SphereGeometry(hr * 0.45, 16, 12), hairMat);
      sideMass.scale.set(0.7, 2.0, 0.9);
      sideMass.position.set(side * hr * 0.82, hy - hr * 0.5, -hr * 0.1);
      hairGroup.add(sideMass);
    }
    // 湿发束
    for (let i = 0; i < 7; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const x = side * hr * (0.55 + (i % 3) * 0.12);
      hairGroup.add(
        strand(
          [
            new Vector3(x, hy + hr * 0.55, hr * 0.55),
            new Vector3(x * 1.12, hy - hr * 0.4, hr * 0.5),
            new Vector3(x * 1.05, hy - hr * 1.5, hr * 0.25),
          ],
          hr * 0.035,
          hairDeep,
        ),
      );
    }
  } else {
    // 短发：后颈与鬓角
    const nape = new Mesh(new SphereGeometry(hr * 0.7, 16, 12), hairMat);
    nape.scale.set(1.1, 0.8, 0.55);
    nape.position.set(0, hy - hr * 0.35, -hr * 0.65);
    hairGroup.add(nape);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      hairGroup.add(
        strand(
          [
            new Vector3(Math.cos(a) * hr * 0.55, hy + hr * 0.62, Math.sin(a) * hr * 0.45),
            new Vector3(Math.cos(a) * hr * 0.75, hy + hr * 0.2, Math.sin(a) * hr * 0.62),
            new Vector3(Math.cos(a) * hr * 0.62, hy - hr * 0.1, Math.sin(a) * hr * 0.55),
          ],
          hr * 0.028,
          hairDeep,
        ),
      );
    }
  }

  // 脸上的雨珠：近景真实感的关键小物
  if (options.wet) {
    const dropMat = new MeshPhysicalMaterial({
      color: '#dfeaf2',
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.55,
      clearcoat: 1,
    });
    const drops: readonly [number, number, number, number][] = [
      [0.045, 0.03, 0.075, 0.006],
      [-0.038, -0.015, 0.082, 0.005],
      [0.06, -0.03, 0.06, 0.004],
      [-0.055, 0.045, 0.065, 0.0045],
      [0.012, -0.075, 0.085, 0.0035],
    ];
    drops.forEach(([x, y, z, r]) => {
      const drop = new Mesh(new SphereGeometry(r * s, 10, 8), dropMat);
      drop.scale.set(1, 1.5, 0.7);
      drop.position.set(x * s, hy + y * s, z * s);
      head.add(drop);
    });
  }

  // ---------------------------------------------------------------- 手臂

  const buildArm = (side: -1 | 1): {upper: Object3D; fore: Object3D; hand: Object3D} => {
    const shoulder = new Group();
    shoulder.position.set(side * 0.175 * s * b, 0.13 * s, 0);
    chest.add(shoulder);

    const upper = new Group();
    shoulder.add(upper);

    const upperMesh = new Mesh(new CapsuleGeometry(0.05 * s * b, 0.2 * s, 5, 12), coatMat);
    upperMesh.position.y = -0.13 * s;
    upperMesh.castShadow = true;
    upper.add(upperMesh);

    const fore = new Group();
    fore.position.y = -0.265 * s;
    upper.add(fore);

    const foreMesh = new Mesh(new CapsuleGeometry(0.042 * s * b, 0.185 * s, 5, 12), coatMat);
    foreMesh.position.y = -0.115 * s;
    foreMesh.castShadow = true;
    fore.add(foreMesh);

    // 袖口
    const cuff = new Mesh(new CylinderGeometry(0.05 * s, 0.047 * s, 0.035 * s, 12), darkMat);
    cuff.position.y = -0.225 * s;
    fore.add(cuff);

    const hand = new Group();
    hand.position.y = -0.255 * s;
    fore.add(hand);

    const palm = new Mesh(new BoxGeometry(0.052 * s, 0.072 * s, 0.028 * s), skinMat);
    palm.position.y = -0.03 * s;
    palm.castShadow = true;
    hand.add(palm);

    // 四指
    for (let i = 0; i < 4; i += 1) {
      const finger = new Mesh(new CapsuleGeometry(0.0075 * s, 0.036 * s, 3, 6), skinMat);
      finger.position.set((i - 1.5) * 0.0125 * s, -0.086 * s, 0.002 * s);
      finger.rotation.x = 0.16;
      hand.add(finger);
    }
    // 拇指
    const thumb = new Mesh(new CapsuleGeometry(0.0085 * s, 0.03 * s, 3, 6), skinMat);
    thumb.position.set(-side * 0.032 * s, -0.04 * s, 0.012 * s);
    thumb.rotation.z = -side * 0.7;
    hand.add(thumb);

    return {upper, fore, hand};
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // ---------------------------------------------------------------- 腿

  const buildLeg = (side: -1 | 1): {thigh: Object3D; shin: Object3D; foot: Object3D} => {
    const thigh = new Group();
    thigh.position.set(side * 0.088 * s * b, -0.04 * s, 0);
    hips.add(thigh);

    const thighMesh = new Mesh(new CapsuleGeometry(0.068 * s * b, 0.29 * s, 5, 12), pantsMat);
    thighMesh.position.y = -0.2 * s;
    thighMesh.castShadow = true;
    thigh.add(thighMesh);

    const shin = new Group();
    shin.position.y = -0.415 * s;
    thigh.add(shin);

    const shinMesh = new Mesh(new CapsuleGeometry(0.053 * s * b, 0.28 * s, 5, 12), pantsMat);
    shinMesh.position.y = -0.185 * s;
    shinMesh.castShadow = true;
    shin.add(shinMesh);

    const foot = new Group();
    foot.position.y = -0.4 * s;
    shin.add(foot);

    const shoe = new Mesh(new BoxGeometry(0.092 * s, 0.075 * s, 0.245 * s), shoeMat);
    shoe.position.set(0, -0.02 * s, 0.055 * s);
    shoe.castShadow = true;
    foot.add(shoe);
    const toe = new Mesh(new BoxGeometry(0.084 * s, 0.06 * s, 0.06 * s), shoeMat);
    toe.position.set(0, -0.028 * s, 0.175 * s);
    foot.add(toe);

    return {thigh, shin, foot};
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // 雨伞（前景路人）
  if (options.umbrella) {
    const pole = new Mesh(new CylinderGeometry(0.008 * s, 0.008 * s, 1.05 * s, 6), new MeshStandardMaterial({color: 0x2a2f33, metalness: 0.6, roughness: 0.4}));
    pole.position.set(0.26 * s, 1.42 * s, 0.05 * s);
    root.add(pole);
    const canopy = new Mesh(new SphereGeometry(0.62 * s, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), new MeshPhysicalMaterial({color: 0x14181c, roughness: 0.3, metalness: 0.1, clearcoat: 0.6, side: DoubleSide}));
    canopy.position.set(0.26 * s, 1.92 * s, 0.05 * s);
    canopy.scale.y = 0.55;
    root.add(canopy);
  }

  const apply = (pose: Pose): void => {
    root.position.y = pose.rootY;
    hips.rotation.set(0, pose.hipsYaw, pose.hipsRoll);
    spine.rotation.set(pose.spinePitch, pose.spineYaw, 0);
    chest.rotation.set(pose.chestPitch + pose.breath * 0.012, pose.chestYaw, 0);
    neckPivot.rotation.set(pose.neckPitch, pose.neckYaw, 0);
    head.rotation.set(pose.headPitch, pose.headYaw, pose.headRoll);

    armL.upper.rotation.set(pose.armLX, 0, -pose.armLZ);
    armL.fore.rotation.x = -pose.elbowL;
    armL.hand.rotation.x = pose.wristL;
    armR.upper.rotation.set(pose.armRX, 0, pose.armRZ);
    armR.fore.rotation.x = -pose.elbowR;
    armR.hand.rotation.x = pose.wristR;

    legL.thigh.rotation.set(pose.thighLX, 0, -pose.thighLZ);
    legL.shin.rotation.x = pose.kneeL;
    legL.foot.rotation.x = pose.footL;
    legR.thigh.rotation.set(pose.thighRX, 0, -pose.thighRZ);
    legR.shin.rotation.x = pose.kneeR;
    legR.foot.rotation.x = pose.footR;

    const blink = Math.max(0, Math.min(1, pose.blink));
    eyelids.forEach((lid) => {
      lid.rotation.x = -blink * 1.35;
    });
    pupils.forEach((pupil) => {
      pupil.position.x = pose.eyeX * 0.004;
      pupil.position.y = pose.eyeY * 0.003;
    });
  };

  return {group: root, apply, headY: 1.63 * s};
};


