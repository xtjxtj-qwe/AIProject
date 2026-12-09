/**
 * 出租车：程序化装配，车灯是 S04 归零事件的主要光源之一。
 * 位置由世界时间驱动，13.0s 随世界一起停住。
 */

import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  SphereGeometry,
  SpotLight,
} from 'three';
import {FREEZE_SECONDS, worldSeconds} from '../spec';
import {createGlowTexture, createNeonSignTexture} from './textures';

const START_Z = -58;
const END_Z = 2.4;
const LANE_X = -2.35;

export type Taxi = {
  readonly group: Group;
  readonly update: (frame: number) => void;
};

const wheel = (x: number, z: number, material: MeshStandardMaterial): Group => {
  const g = new Group();
  const tyre = new Mesh(new CylinderGeometry(0.34, 0.34, 0.24, 18), material);
  tyre.rotation.z = Math.PI / 2;
  tyre.castShadow = true;
  g.add(tyre);
  const rim = new Mesh(
    new CylinderGeometry(0.19, 0.19, 0.26, 12),
    new MeshStandardMaterial({color: 0x9aa0a4, roughness: 0.32, metalness: 0.9}),
  );
  rim.rotation.z = Math.PI / 2;
  g.add(rim);
  g.position.set(x, 0.34, z);
  return g;
};

export const buildTaxi = (): Taxi => {
  const group = new Group();

  const bodyMat = new MeshPhysicalMaterial({
    color: 0x1d2f3c,
    roughness: 0.22,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.4,
  });
  const glassMat = new MeshPhysicalMaterial({
    color: 0x060a0d,
    roughness: 0.06,
    metalness: 0.4,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.86,
  });
  const rubber: MeshStandardMaterial = new MeshStandardMaterial({color: 0x0b0c0d, roughness: 0.95});

  const body = new Mesh(new BoxGeometry(1.86, 0.62, 4.5), bodyMat);
  body.position.y = 0.66;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 前后保险杠与侧面腰线，避免纯方块
  const bumperMat = new MeshStandardMaterial({color: 0x11181d, roughness: 0.5, metalness: 0.4});
  for (const z of [2.22, -2.22]) {
    const bumper = new Mesh(new BoxGeometry(1.9, 0.26, 0.16), bumperMat);
    bumper.position.set(0, 0.5, z);
    group.add(bumper);
  }
  const skirt = new Mesh(new BoxGeometry(1.88, 0.14, 3.9), new MeshStandardMaterial({color: 0x0d1317, roughness: 0.6}));
  skirt.position.y = 0.38;
  group.add(skirt);

  // 座舱
  const cabin = new Mesh(new BoxGeometry(1.62, 0.56, 2.35), bodyMat);
  cabin.position.set(0, 1.16, -0.16);
  cabin.castShadow = true;
  group.add(cabin);

  const roof = new Mesh(new BoxGeometry(1.5, 0.1, 2.0), bodyMat);
  roof.position.set(0, 1.46, -0.2);
  group.add(roof);

  // 车窗
  const windshield = new Mesh(new PlaneGeometry(1.44, 0.5), glassMat);
  windshield.position.set(0, 1.2, 1.02);
  windshield.rotation.x = -0.34;
  group.add(windshield);
  const rear = new Mesh(new PlaneGeometry(1.4, 0.46), glassMat);
  rear.position.set(0, 1.2, -1.36);
  rear.rotation.x = 0.28;
  group.add(rear);
  for (const side of [-1, 1] as const) {
    const win = new Mesh(new PlaneGeometry(1.9, 0.42), glassMat);
    win.position.set(side * 0.815, 1.2, -0.2);
    win.rotation.y = side * Math.PI * 0.5;
    group.add(win);
  }

  // 出租车顶灯
  const sign = new Mesh(
    new BoxGeometry(0.72, 0.22, 0.3),
    new MeshBasicMaterial({map: createNeonSignTexture({text: 'TAXI', color: '#ffe9c2', bg: '#241208'}), toneMapped: false}),
  );
  sign.position.set(0, 1.62, 0.1);
  group.add(sign);
  const signGlow = new Mesh(
    new PlaneGeometry(1.5, 1.5),
    new MeshBasicMaterial({map: createGlowTexture(), color: new Color('#ffbf72'), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false}),
  );
  signGlow.position.set(0, 1.62, 0.1);
  group.add(signGlow);

  // 车灯
  const headMat = new MeshBasicMaterial({color: new Color('#fff6e2'), toneMapped: false});
  const tailMat = new MeshBasicMaterial({color: new Color('#ff2a1c'), toneMapped: false});
  const tailHalos: Mesh[] = [];
  const headPositions: readonly [number, number][] = [
    [0.66, 2.26],
    [-0.66, 2.26],
  ];
  headPositions.forEach(([x, z]) => {
    const lamp = new Mesh(new SphereGeometry(0.12, 12, 10), headMat);
    lamp.position.set(x, 0.74, z);
    group.add(lamp);

    const halo = new Mesh(
      new PlaneGeometry(2.4, 2.4),
      new MeshBasicMaterial({map: createGlowTexture(), color: new Color('#fff1d6'), transparent: true, opacity: 0.72, blending: AdditiveBlending, depthWrite: false, toneMapped: false}),
    );
    halo.position.set(x, 0.74, z + 0.05);
    group.add(halo);
  });
  for (const x of [0.7, -0.7]) {
    const tail = new Mesh(new BoxGeometry(0.34, 0.12, 0.06), tailMat);
    tail.position.set(x, 0.78, -2.3);
    group.add(tail);
    const tailHalo = new Mesh(
      new PlaneGeometry(1.1, 0.7),
      new MeshBasicMaterial({map: createGlowTexture(), color: new Color('#ff3a22'), transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false}),
    );
    tailHalo.position.set(x, 0.78, -2.36);
    group.add(tailHalo);
    tailHalos.push(tailHalo);
  }

  // 车头两侧的雾灯光锥（沿 +Z 射出）
  for (const x of [0.68, -0.68]) {
    const geo = new CylinderGeometry(0.06, 1.5, 9.0, 16, 1, true);
    const mat = new MeshBasicMaterial({
      color: new Color('#ffe6c0'),
      transparent: true,
      opacity: 0.09,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
      toneMapped: false,
    });
    const cone = new Mesh(geo, mat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(x, 0.72, 6.8);
    group.add(cone);
  }

  const headlight = new SpotLight(new Color('#fff0d8'), 260, 34, 0.62, 0.55, 1.6);
  headlight.position.set(0, 0.8, 2.3);
  headlight.target.position.set(0, 0.2, 16);
  group.add(headlight);
  group.add(headlight.target);

  const fill = new PointLight(new Color('#ffe2b8'), 8, 8, 2.0);
  fill.position.set(0, 1.1, 2.6);
  group.add(fill);

  // 车轮
  const wheels: Group[] = [];
  const wheelDefs: readonly [number, number][] = [
    [0.86, 1.42],
    [-0.86, 1.42],
    [0.86, -1.46],
    [-0.86, -1.46],
  ];
  wheelDefs.forEach(([x, z]) => {
    const w = wheel(x, z, rubber);
    group.add(w);
    wheels.push(w);
  });

  const update = (frame: number): void => {
    const t = worldSeconds(frame);
    const u = Math.min(1, t / FREEZE_SECONDS);
    // 先快后慢，13.0s 正好停在斑马线前
    const eased = 1 - Math.pow(1 - u, 2.6);
    const z = START_Z + (END_Z - START_Z) * eased;
    group.position.z = z;
    const travel = z - START_Z;
    const spin = travel / 0.34;
    wheels.forEach((w) => {
      w.rotation.x = spin;
    });
    // 刹车灯在最后 1.4 秒（世界时间）逐渐变亮
    const brake = Math.min(1, Math.max(0, (t - (FREEZE_SECONDS - 1.4)) / 1.1));
    tailHalos.forEach((halo) => {
      const mat = halo.material as MeshBasicMaterial;
      mat.opacity = 0.32 + brake * 0.55;
      halo.scale.setScalar(1 + brake * 0.35);
    });
  };

  const target = new Object3D();
  target.position.set(LANE_X, 0.8, END_Z + 2);
  group.add(target);

  group.position.set(LANE_X, 0, START_Z);
  group.rotation.y = Math.PI;

  return {group, update};
};
