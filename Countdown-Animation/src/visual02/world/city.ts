/**
 * 雨夜街道。全部为程序化几何 + Canvas 贴图。
 * 前景（雨棚、路牌、栏杆）— 中景（斑马线、车道、人物）— 远景（楼群、天际线）三层明确分开，
 * 保证每个镜头都有可读的空间纵深。
 */

import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  Vector2,
  Vector3,
} from 'three';
import {mulberry32} from '../spec';
import {
  createAsphaltTexture,
  createEnvironmentTexture,
  createFacadeMaps,
  createGlowTexture,
  createNeonSignTexture,
  createRippleNormalTexture,
  createSidewalkTexture,
  createSkylineTexture,
  createSteamTexture,
  createWetRoughnessTexture,
  type SignSpec,
} from './textures';

const ROAD_HALF = 5.0;
const SIDEWALK_OUTER = 9.2;
const SIDEWALK_Y = 0.14;
const STREET_FROM = -70;
const STREET_TO = 46;

type BuildingDef = {
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly variant: number;
  readonly side: -1 | 1;
};

const BUILDINGS: readonly BuildingDef[] = [
  // 右侧（x > 0）
  {x: 9.4, z: 40, w: 14, d: 10, h: 18, variant: 1, side: 1},
  {x: 9.4, z: 27, w: 12, d: 10, h: 24, variant: 2, side: 1},
  {x: 9.4, z: 16.5, w: 9, d: 10, h: 13, variant: 3, side: 1},
  {x: 9.4, z: 7.5, w: 8, d: 10, h: 15, variant: 0, side: 1},
  {x: 9.4, z: -1.5, w: 10, d: 10, h: 11, variant: 3, side: 1},
  {x: 9.4, z: -12.5, w: 10, d: 10, h: 20, variant: 4, side: 1},
  {x: 9.4, z: -24, w: 12, d: 10, h: 16, variant: 1, side: 1},
  {x: 9.4, z: -37, w: 12, d: 10, h: 22, variant: 2, side: 1},
  {x: 9.4, z: -50, w: 14, d: 10, h: 14, variant: 0, side: 1},
  // 左侧（x < 0）
  {x: -9.4, z: 38, w: 15, d: 10, h: 21, variant: 4, side: -1},
  {x: -9.4, z: 25, w: 11, d: 10, h: 14, variant: 0, side: -1},
  {x: -9.4, z: 14, w: 10, d: 10, h: 19, variant: 2, side: -1},
  {x: -9.4, z: 4, w: 9, d: 10, h: 12, variant: 3, side: -1},
  {x: -9.4, z: -6, w: 10, d: 10, h: 17, variant: 1, side: -1},
  {x: -9.4, z: -18, w: 12, d: 10, h: 23, variant: 2, side: -1},
  {x: -9.4, z: -31, w: 12, d: 10, h: 15, variant: 0, side: -1},
  {x: -9.4, z: -44, w: 13, d: 10, h: 20, variant: 4, side: -1},
];

const SIGNS: readonly (SignSpec & {readonly x: number; readonly y: number; readonly z: number; readonly side: -1 | 1; readonly w: number; readonly h: number; readonly glow: string})[] = [
  {text: '深夜食堂', color: '#ffd9a8', bg: '#1a0f0a', x: 9.2, y: 4.6, z: 6.2, side: 1, w: 1.0, h: 3.4, vertical: true, glow: '#ffb066'},
  {text: '唱片', sub: 'RECORDS · 24H', color: '#ffe0b8', bg: '#140d0b', x: 9.2, y: 3.5, z: 14.2, side: 1, w: 3.6, h: 1.1, glow: '#ffbd7a'},
  {text: 'HOTEL', color: '#9fd8ff', bg: '#080c12', x: 9.2, y: 8.2, z: -8.5, side: 1, w: 3.2, h: 1.0, glow: '#5ab6ff'},
  {text: '拉面', color: '#ffb3a0', bg: '#150909', x: 9.2, y: 3.1, z: -18.5, side: 1, w: 1.1, h: 3.0, vertical: true, glow: '#ff7a5c'},
  {text: '药', color: '#c6ffd9', bg: '#06120c', x: -9.2, y: 3.6, z: 9.5, side: -1, w: 1.0, h: 1.8, vertical: true, glow: '#5affa0'},
  {text: '当铺', sub: 'PAWN', color: '#e8d7a8', bg: '#0d0b07', x: -9.2, y: 4.2, z: -1.5, side: -1, w: 3.0, h: 1.0, glow: '#e0c070'},
  {text: 'BAR', color: '#ff9ecb', bg: '#0d0609', x: -9.2, y: 3.2, z: -14.0, side: -1, w: 1.0, h: 2.6, glow: '#ff5fa0'},
  {text: '24H', color: '#a8f0ff', bg: '#050c10', x: -9.2, y: 6.4, z: 20.0, side: -1, w: 1.6, h: 0.9, glow: '#4fd8ff'},
];

const SHOP_LIGHTS: readonly {readonly x: number; readonly y: number; readonly z: number; readonly color: string; readonly intensity: number}[] = [
  {x: 7.4, y: 2.6, z: 6.0, color: '#ffb066', intensity: 26},
  {x: 7.6, y: 2.4, z: 13.8, color: '#ffc48a', intensity: 18},
  {x: 7.2, y: 2.2, z: -1.8, color: '#ffd0a0', intensity: 22},
  {x: -7.8, y: 2.5, z: 9.2, color: '#7dffc0', intensity: 12},
  {x: -7.8, y: 2.4, z: -13.6, color: '#ff6aa8', intensity: 10},
];

const LAMPS: readonly {readonly x: number; readonly z: number; readonly dir: number}[] = [
  {x: 5.6, z: 12.6, dir: 1},
  {x: -5.6, z: 3.0, dir: -1},
  {x: 5.6, z: -8.2, dir: 1},
  {x: -5.6, z: -19.4, dir: -1},
  {x: 5.6, z: -30.6, dir: 1},
  {x: -5.6, z: 24.0, dir: -1},
];

let cachedEnv: Texture | null = null;
const getEnv = (): Texture => {
  if (!cachedEnv) cachedEnv = createEnvironmentTexture();
  return cachedEnv;
};

// ---------------------------------------------------------------- 路面与街道

const buildStreet = (): Group => {
  const group = new Group();
  group.name = 'street';
  const asphalt = createAsphaltTexture();
  const rough = createWetRoughnessTexture();
  const normal = createRippleNormalTexture();

  const road = new Mesh(
    new PlaneGeometry(ROAD_HALF * 2, STREET_TO - STREET_FROM),
    new MeshStandardMaterial({
      map: asphalt,
      roughnessMap: rough,
      normalMap: normal,
      normalScale: new Vector2(0.2, 0.2),
      color: 0x6f767d,
      roughness: 0.52,
      metalness: 0.46,
      envMap: getEnv(),
      envMapIntensity: 0.55,
    }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, (STREET_FROM + STREET_TO) / 2);
  road.receiveShadow = true;
  road.name = 'road';
  group.add(road);

  // 人行道
  const sidewalkTex = createSidewalkTexture();
  for (const side of [-1, 1] as const) {
    const width = SIDEWALK_OUTER - ROAD_HALF;
    const walk = new Mesh(
      new BoxGeometry(width, SIDEWALK_Y, STREET_TO - STREET_FROM),
      new MeshStandardMaterial({
        map: sidewalkTex,
        color: 0x8b9297,
        roughness: 0.62,
        metalness: 0.28,
        envMap: getEnv(),
        envMapIntensity: 0.6,
      }),
    );
    walk.position.set(side * (ROAD_HALF + width / 2), SIDEWALK_Y / 2, (STREET_FROM + STREET_TO) / 2);
    walk.receiveShadow = true;
    group.add(walk);

    const curb = new Mesh(
      new BoxGeometry(0.22, 0.18, STREET_TO - STREET_FROM),
      new MeshStandardMaterial({color: 0x5c6165, roughness: 0.7, metalness: 0.1}),
    );
    curb.position.set(side * (ROAD_HALF + 0.11), 0.09, (STREET_FROM + STREET_TO) / 2);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // 车道虚线
  const dashMat = new MeshStandardMaterial({color: 0xbfb49c, roughness: 0.55, metalness: 0.05, emissive: 0x141210, emissiveIntensity: 0.4});
  for (let z = STREET_FROM + 3; z < STREET_TO; z += 6) {
    const dash = new Mesh(new BoxGeometry(0.14, 0.012, 2.6), dashMat);
    dash.position.set(0, 0.008, z);
    dash.receiveShadow = true;
    group.add(dash);
  }

  // 斑马线：z = -3.4
  const stripeMat = new MeshStandardMaterial({color: 0x8d887c, roughness: 0.62, metalness: 0.05});
  for (let i = 0; i < 7; i += 1) {
    const stripe = new Mesh(new BoxGeometry(0.62, 0.012, 3.6), stripeMat);
    stripe.position.set(-4.2 + i * 1.4, 0.01, -3.4);
    stripe.receiveShadow = true;
    group.add(stripe);
  }

  // 井盖
  const manhole = new Mesh(
    new CylinderGeometry(0.42, 0.42, 0.02, 24),
    new MeshStandardMaterial({color: 0x2c3134, roughness: 0.45, metalness: 0.9, envMap: getEnv(), envMapIntensity: 1.2}),
  );
  manhole.position.set(-1.7, 0.012, 6.6);
  group.add(manhole);

  // 水洼不做独立面片：湿路面由 roughnessMap 的高低差 + 灯光高光表达，
  // 独立透明面片在仰俯角变化时会露出硬边，反而破坏真实感。

  return group;
};

// ---------------------------------------------------------------- 建筑

const buildBuildings = (): Group => {
  const group = new Group();
  group.name = 'buildings';
  const sideMat = new MeshStandardMaterial({color: 0x0c1116, roughness: 0.92, metalness: 0.05});
  const roofMat = new MeshStandardMaterial({color: 0x080b0e, roughness: 0.95});

  BUILDINGS.forEach((def, index) => {
    const box = new Mesh(new BoxGeometry(def.d, def.h, def.w), [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat]);
    // 盒子沿街面向内收 0.3m，立面板贴在盒子外侧，避免被盒子自身墙面挡住。
    box.position.set(def.x + (def.side * def.d) / 2 + def.side * 0.3, def.h / 2, def.z);
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);

    const maps = createFacadeMaps(def.variant, 1300 + index * 37);
    const facade = new Mesh(
      new PlaneGeometry(def.w, def.h),
      new MeshStandardMaterial({
        map: maps.map,
        emissiveMap: maps.emissiveMap,
        emissive: new Color(0xffffff),
        emissiveIntensity: 0.85,
        roughness: 0.78,
        metalness: 0.12,
        envMap: getEnv(),
        envMapIntensity: 0.35,
      }),
    );
    facade.position.set(def.x - def.side * 0.06, def.h / 2, def.z);
    facade.rotation.y = def.side === 1 ? -Math.PI / 2 : Math.PI / 2;
    facade.receiveShadow = true;
    group.add(facade);
  });

  // 远景天际线：三个深度层，越远越暗
  const rand = mulberry32(909);
  const layers: readonly {readonly z: number; readonly count: number; readonly scale: number; readonly dim: number}[] = [
    {z: -78, count: 13, scale: 1.0, dim: 0.5},
    {z: -105, count: 15, scale: 1.3, dim: 0.34},
    {z: -138, count: 16, scale: 1.7, dim: 0.22},
  ];
  layers.forEach((layer, li) => {
    const tex = createSkylineTexture(2000 + li * 61);
    for (let i = 0; i < layer.count; i += 1) {
      const w = (8 + rand() * 14) * layer.scale;
      const h = (16 + rand() * 26) * layer.scale;
      const x = (rand() - 0.5) * 130;
      const mat = new MeshBasicMaterial({
        map: tex,
        color: new Color(layer.dim, layer.dim, layer.dim),
        fog: true,
      });
      const plane = new Mesh(new PlaneGeometry(w, h), mat);
      plane.position.set(x, h / 2 - 2, layer.z - rand() * 12);
      group.add(plane);
    }
  });

  return group;
};

// ---------------------------------------------------------------- 招牌与店招

const buildSigns = (): Group => {
  const group = new Group();
  group.name = 'signs';
  const glowTex = createGlowTexture();
  const frameMat = new MeshStandardMaterial({color: 0x14181b, roughness: 0.7, metalness: 0.5});

  SIGNS.forEach((spec) => {
    const texture = createNeonSignTexture({...spec});
    const plane = new Mesh(
      new PlaneGeometry(spec.w, spec.h),
      new MeshBasicMaterial({map: texture, transparent: true, toneMapped: false, side: DoubleSide}),
    );
    plane.position.set(spec.x - spec.side * 0.12, spec.y, spec.z);
    plane.rotation.y = spec.side === 1 ? -Math.PI / 2 : Math.PI / 2;
    group.add(plane);

    const frame = new Mesh(new BoxGeometry(0.1, spec.h + 0.14, spec.w + 0.14), frameMat);
    frame.position.set(spec.x - spec.side * 0.06, spec.y, spec.z);
    frame.castShadow = false;
    group.add(frame);

    // 灯管外的柔光
    const halo = new Mesh(
      new PlaneGeometry(spec.w * 2.1, spec.h * 1.6),
      new MeshBasicMaterial({
        map: glowTex,
        color: new Color(spec.glow),
        transparent: true,
        opacity: 0.42,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    halo.position.set(spec.x - spec.side * 0.4, spec.y, spec.z);
    halo.rotation.y = spec.side === 1 ? -Math.PI / 2 : Math.PI / 2;
    group.add(halo);

    // 湿地面上的竖向反光（沿 z 拉长）
    const streak = new Mesh(
      new PlaneGeometry(spec.w * 1.1, 7.5),
      new MeshBasicMaterial({
        map: glowTex,
        color: new Color(spec.glow),
        transparent: true,
        opacity: 0.3,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    streak.rotation.x = -Math.PI / 2;
    streak.position.set(spec.side * (ROAD_HALF - 0.6), 0.02, spec.z);
    group.add(streak);
  });

  // 便利店雨棚（苏晚站在下面）
  const canopy = new Mesh(
    new BoxGeometry(4.0, 0.16, 5.4),
    new MeshStandardMaterial({color: 0x2a2f33, roughness: 0.7, metalness: 0.3}),
  );
  canopy.position.set(7.15, 3.05, 6.4);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  group.add(canopy);
  const canopyLight = new Mesh(
    new PlaneGeometry(3.8, 5.2),
    new MeshBasicMaterial({color: new Color('#ffc48a'), transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false, toneMapped: false}),
  );
  canopyLight.rotation.x = Math.PI / 2;
  canopyLight.position.set(7.15, 2.96, 6.4);
  group.add(canopyLight);

  // 雨棚支杆
  for (const z of [4.0, 8.8]) {
    const pole = new Mesh(new CylinderGeometry(0.035, 0.035, 3.0, 8), frameMat);
    pole.position.set(5.3, 1.5, z);
    group.add(pole);
  }

  return group;
};

// ---------------------------------------------------------------- 路灯与体积光

const makeShaftMaterial = (color: string): ShaderMaterial =>
  new ShaderMaterial({
    uniforms: {
      uColor: {value: new Color(color)},
      uOpacity: {value: 0.5},
    },
    vertexShader: `
      uniform float uHeight;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      varying float vH;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosW = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vH = clamp((position.y + uHeight * 0.5) / uHeight, 0.0, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      varying float vH;
      void main() {
        vec3 V = normalize(cameraPosition - vPosW);
        // 注意：pow() 的底数必须严格 >= 0，否则会产出 NaN，
        // 在 FP16 目标里会污染整帧并塌成黑色矩形。
        float facing = clamp(abs(dot(normalize(vNormalW), V)), 0.0, 1.0);
        float edge = clamp(1.0 - facing, 0.0, 1.0);
        float body = pow(edge, 2.6);
        float h = clamp(vH, 0.0, 1.0);
        float falloff = pow(h, 2.2) * (0.35 + 0.65 * smoothstep(0.0, 0.15, h));
        float a = clamp(body * falloff * uOpacity, 0.0, 1.0);
        if (!(a > 0.002)) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    toneMapped: false,
  });

const buildShaft = (x: number, y: number, z: number, radius: number, height: number, color: string): Mesh => {
  const geo = new CylinderGeometry(0.1, radius, height, 24, 1, true);
  const mat = makeShaftMaterial(color);
  mat.uniforms.uHeight = {value: height};
  const mesh = new Mesh(geo, mat);
  mesh.position.set(x, y - height / 2, z);
  mesh.renderOrder = 4;
  return mesh;
};

const buildLamps = (): Group => {
  const group = new Group();
  group.name = 'lamps';
  const poleMat = new MeshStandardMaterial({color: 0x1b2024, roughness: 0.55, metalness: 0.75, envMap: getEnv(), envMapIntensity: 0.8});

  LAMPS.forEach((lamp) => {
    const pole = new Mesh(new CylinderGeometry(0.07, 0.1, 6.0, 10), poleMat);
    pole.position.set(lamp.x, 3.0, lamp.z);
    pole.castShadow = true;
    group.add(pole);

    const arm = new Mesh(new CylinderGeometry(0.055, 0.055, 1.7, 8), poleMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(lamp.x - lamp.dir * 0.85, 5.95, lamp.z);
    group.add(arm);

    const head = new Mesh(new BoxGeometry(0.55, 0.16, 0.3), poleMat);
    head.position.set(lamp.x - lamp.dir * 1.7, 5.9, lamp.z);
    group.add(head);

    const bulb = new Mesh(
      new SphereGeometry(0.16, 12, 10),
      new MeshBasicMaterial({color: new Color('#ffe3b0'), toneMapped: false}),
    );
    bulb.position.set(lamp.x - lamp.dir * 1.7, 5.78, lamp.z);
    group.add(bulb);

    const light = new PointLight(new Color('#ffce94'), 30, 26, 1.7);
    light.position.set(lamp.x - lamp.dir * 1.7, 5.6, lamp.z);
    group.add(light);

    // 雨中的体积光锥
    const shaft = buildShaft(lamp.x - lamp.dir * 1.7, 5.7, lamp.z, 2.5, 5.6, '#ffc98f');
    group.add(shaft);

    const pool = new Mesh(
      new PlaneGeometry(6.0, 7.0),
      new MeshBasicMaterial({
        map: createGlowTexture(),
        color: new Color('#ffc98f'),
        transparent: true,
        opacity: 0.1,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lamp.x - lamp.dir * 1.2, 0.02, lamp.z);
    group.add(pool);
  });

  return group;
};

// ---------------------------------------------------------------- 街道细节

const buildStreetProps = (): Group => {
  const group = new Group();
  group.name = 'props';
  const metal = new MeshStandardMaterial({color: 0x23282c, roughness: 0.5, metalness: 0.8, envMap: getEnv(), envMapIntensity: 1.0});

  // 隔离柱
  for (let z = -2; z <= 10; z += 2.4) {
    const bollard = new Mesh(new CylinderGeometry(0.07, 0.08, 0.85, 10), metal);
    bollard.position.set(4.75, SIDEWALK_Y + 0.42, z);
    bollard.castShadow = true;
    group.add(bollard);
    const cap = new Mesh(new SphereGeometry(0.075, 10, 8), new MeshStandardMaterial({color: 0x9aa0a4, roughness: 0.35, metalness: 0.9}));
    cap.position.set(4.75, SIDEWALK_Y + 0.86, z);
    group.add(cap);
  }

  // 垃圾桶
  const bin = new Mesh(new CylinderGeometry(0.3, 0.34, 0.9, 14), new MeshStandardMaterial({color: 0x2a3134, roughness: 0.65, metalness: 0.35}));
  bin.position.set(8.3, SIDEWALK_Y + 0.45, 2.4);
  bin.castShadow = true;
  group.add(bin);

  // A 字广告牌（前景遮挡物）
  const boardGroup = new Group();
  const boardMat = new MeshStandardMaterial({color: 0x14181b, roughness: 0.8});
  for (const s of [-1, 1] as const) {
    const board = new Mesh(new BoxGeometry(0.06, 0.9, 0.62), boardMat);
    board.position.set(0, 0.45, s * 0.16);
    board.rotation.x = s * 0.18;
    boardGroup.add(board);
  }
  const boardFace = new Mesh(
    new PlaneGeometry(0.55, 0.8),
    new MeshBasicMaterial({map: createNeonSignTexture({text: 'OPEN', sub: 'LATE NIGHT', color: '#ffe6bf', bg: '#101416'}), toneMapped: false}),
  );
  boardFace.position.set(-0.04, 0.48, 0.28);
  boardFace.rotation.y = Math.PI / 2;
  boardGroup.add(boardFace);
  boardGroup.position.set(4.55, SIDEWALK_Y, 11.2);
  boardGroup.rotation.y = 0.4;
  group.add(boardGroup);

  // 电话亭式灯箱（前景）
  const kiosk = new Mesh(new BoxGeometry(0.9, 2.2, 0.7), new MeshStandardMaterial({color: 0x161b1f, roughness: 0.6, metalness: 0.4}));
  kiosk.position.set(-4.6, SIDEWALK_Y + 1.1, 16.5);
  kiosk.castShadow = true;
  group.add(kiosk);
  const kioskLight = new Mesh(
    new PlaneGeometry(0.7, 1.6),
    new MeshBasicMaterial({map: createNeonSignTexture({text: '電話', color: '#a9e8ff', bg: '#050a0e'}), toneMapped: false}),
  );
  kioskLight.position.set(-4.6, SIDEWALK_Y + 1.2, 16.86);
  group.add(kioskLight);

  // 架空电线
  const wireMat = new LineBasicMaterial({color: 0x05080a, transparent: true, opacity: 0.85});
  for (let i = 0; i < 5; i += 1) {
    const pts: Vector3[] = [];
    const y0 = 8.4 + i * 0.32;
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      pts.push(new Vector3(-9 + t * 18, y0 - Math.sin(t * Math.PI) * 1.1, 34 - i * 3.5));
    }
    const geo = new BufferGeometry().setFromPoints(pts);
    const line = new Line(geo, wireMat);
    group.add(line);
  }

  // 蒸汽排口
  const vent = new Mesh(new BoxGeometry(0.9, 0.12, 0.9), new MeshStandardMaterial({color: 0x1a1e21, roughness: 0.8}));
  vent.position.set(-3.4, 0.06, -0.6);
  group.add(vent);
  const steamTex = createSteamTexture();
  for (let i = 0; i < 3; i += 1) {
    const puff = new Mesh(
      new PlaneGeometry(1.8 + i * 0.5, 1.8 + i * 0.5),
      new MeshBasicMaterial({map: steamTex, transparent: true, opacity: 0.16 - i * 0.03, depthWrite: false, blending: AdditiveBlending, toneMapped: false}),
    );
    puff.position.set(-3.4, 0.9 + i * 1.1, -0.6);
    puff.name = `steam-${i}`;
    group.add(puff);
  }

  // 便利店货架剪影（雨棚下，让苏晚有“依靠”的环境）
  const shelf = new Mesh(new BoxGeometry(0.5, 1.6, 2.4), new MeshStandardMaterial({color: 0x241d18, roughness: 0.9}));
  shelf.position.set(8.7, SIDEWALK_Y + 0.8, 6.0);
  group.add(shelf);

  return group;
};

// ---------------------------------------------------------------- 主入口

export type CityWorld = {
  readonly group: Group;
  readonly env: Texture;
  readonly roadNormalOffset: Vector2 | null;
  readonly update: (seconds: number, flicker: number) => void;
};

export const buildCity = (): CityWorld => {
  const group = new Group();
  const street = buildStreet();
  group.add(street);
  group.add(buildBuildings());
  group.add(buildSigns());
  group.add(buildLamps());
  group.add(buildStreetProps());

  const roadMesh = street.getObjectByName('road') as Mesh | undefined;
  const roadMaterial = roadMesh?.material as MeshStandardMaterial | undefined;
  const roadNormalOffset = roadMaterial?.normalMap ? roadMaterial.normalMap.offset : null;

  SHOP_LIGHTS.forEach((spec) => {
    const light = new PointLight(new Color(spec.color), spec.intensity, 18, 1.9);
    light.position.set(spec.x, spec.y, spec.z);
    group.add(light);
  });

  // 远处路口的红绿光，给纵深一个颜色锚点
  const farRed = new PointLight(new Color('#ff3a2a'), 14, 24, 2.0);
  farRed.position.set(-6.5, 5.2, -34);
  group.add(farRed);
  const farCyan = new PointLight(new Color('#3ad8ff'), 10, 20, 2.0);
  farCyan.position.set(6.2, 4.2, -44);
  group.add(farCyan);

  const steamPuffs: Mesh[] = [];
  group.traverse((obj) => {
    if (obj.name.startsWith('steam-')) steamPuffs.push(obj as Mesh);
  });

  const update = (seconds: number, flicker: number): void => {
    steamPuffs.forEach((puff, index) => {
      const phase = (seconds * 0.22 + index * 0.33) % 1;
      puff.position.y = 0.7 + phase * 3.2;
      const scale = 0.7 + phase * 1.3;
      puff.scale.setScalar(scale);
      const mat = puff.material as MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.18 * (1 - phase) * (0.7 + flicker * 0.3));
      puff.position.x = -3.4 + Math.sin(phase * 3.0 + index) * 0.25;
    });
  };

  return {group, env: getEnv(), roadNormalOffset, update};
};
