/**
 * 雨。三层结构 + 地面溅射 + 冻结位移。
 *
 * - 视觉雨幕：9000 条实例化的长短雨丝，世界坐标锚定，镜头运动时不会“跟着走”。
 * - 近景雨帘：另 1200 条更粗更慢的雨丝，只出现在镜头前方 6m 内，制造前景质感。
 * - 溅射：420 个地面涟漪环，跟随世界时间循环；冻结时全部停在半途。
 * - 冲击波：归零后以数字为中心把雨丝向外推开，形成一个被“定住”的雨穹。
 */

import {
  AdditiveBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from 'three';
import {FREEZE_FRAME, mulberry32, seededRange, worldSeconds} from '../spec';

const COUNT = 5200;
const NEAR_COUNT = 700;
const BOX_W = 30;
const BOX_D = 42;
const BOX_H = 15;

const rainVertex = `
  attribute vec3 aOffset;
  attribute vec3 aRand;
  uniform float uTime;
  uniform float uStreak;
  uniform vec3 uShock;
  uniform float uShockAmp;
  uniform float uShockR;
  uniform vec3 uLightDir;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vWarm;

  void main() {
    float speed = 11.0 + aRand.y * 8.0;
    // 冻结后雨丝从“拉长的运动轨迹”塌缩成一颗颗悬停的水珠
    float len = (0.32 + aRand.z * 0.85) * uStreak;
    float y = mod(aOffset.y - uTime * speed, ${BOX_H.toFixed(1)});
    vec3 base = vec3(
      aOffset.x + sin(uTime * 0.35 + aRand.x * 12.0) * 0.35,
      y,
      aOffset.z
    );

    // 归零冲击：以数字为中心向外推，越近推得越远；推动后永久悬停。
    vec2 d = base.xz - uShock.xz;
    float r = length(d) + 0.0001;
    float push = smoothstep(uShockR * 1.25, uShockR * 0.1, r) * uShockAmp;
    base.xz += (d / r) * push * (0.6 + aRand.z * 0.9);
    base.y += push * 0.55;

    vec3 top = base + vec3(0.0, len, 0.0);
    vec3 toCam = normalize(cameraPosition - base);
    vec3 dir = normalize(top - base);
    vec3 side = normalize(cross(dir, toCam));
    float width = (0.004 + aRand.z * 0.009) * mix(1.0, 3.4, 1.0 - uStreak);
    vec3 pos = mix(base, top, uv.y) + side * (uv.x - 0.5) * width * 2.0;

    vUv = uv;
    vec4 mv = viewMatrix * vec4(pos, 1.0);
    float dist = -mv.z;
    float nearFade = smoothstep(0.9, 2.6, dist);
    float farFade = 1.0 - smoothstep(30.0, 52.0, dist);
    vAlpha = nearFade * farFade;

    // 逆光时雨丝更亮
    float back = pow(max(0.0, dot(normalize(base - cameraPosition), normalize(uLightDir))), 1.6);
    vWarm = 0.25 + back * 0.75 + smoothstep(6.0, 2.0, abs(base.x - 6.0)) * 0.25;
    gl_Position = projectionMatrix * mv;
  }
`;

const rainFragment = `
  uniform vec3 uTint;
  uniform float uIntensity;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float edgeX = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
    float edgeY = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
    float a = edgeX * edgeY * vAlpha * uIntensity;
    if (a < 0.002) discard;
    vec3 tint = mix(uTint, vec3(1.0, 0.83, 0.62), clamp(vWarm - 0.5, 0.0, 1.0));
    gl_FragColor = vec4(tint, a);
  }
`;

const makeRainGeometry = (count: number, nearLayer: boolean): InstancedBufferGeometry => {
  const base = new PlaneGeometry(1, 1, 1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute('position', base.getAttribute('position'));
  geometry.setAttribute('uv', base.getAttribute('uv'));

  const offsets = new Float32Array(count * 3);
  const rands = new Float32Array(count * 3);
  const random = mulberry32(nearLayer ? 7331 : 1999);
  for (let i = 0; i < count; i += 1) {
    const r = nearLayer ? 2.2 + random() * 4.0 : random();
    const angle = random() * Math.PI * 2;
    const x = nearLayer ? Math.cos(angle) * r : (random() - 0.5) * BOX_W;
    const z = nearLayer ? Math.sin(angle) * r + 4.0 : (random() - 0.5) * BOX_D - 6.0;
    offsets[i * 3] = x;
    offsets[i * 3 + 1] = random() * BOX_H;
    offsets[i * 3 + 2] = z;
    rands[i * 3] = random();
    rands[i * 3 + 1] = random();
    rands[i * 3 + 2] = random();
  }
  geometry.setAttribute('aOffset', new InstancedBufferAttribute(offsets, 3));
  geometry.setAttribute('aRand', new InstancedBufferAttribute(rands, 3));
  geometry.instanceCount = count;
  geometry.boundingSphere = null;
  return geometry;
};

export type RainSystem = {
  readonly group: Mesh[];
  readonly update: (frame: number) => void;
};

export const buildRain = (): RainSystem => {
  const sharedUniforms = {
    uTime: {value: 0},
    uStreak: {value: 1},
    uShock: {value: new Vector3(6.05, 3.0, 0.85)},
    uShockAmp: {value: 0},
    uShockR: {value: 3.2},
    uLightDir: {value: new Vector3(0.2, 3.0, -4.0)},
    uTint: {value: new Vector3(0.72, 0.82, 0.95)},
    uIntensity: {value: 0.5},
  };

  const makeMaterial = (intensity: number): ShaderMaterial =>
    new ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
        uStreak: sharedUniforms.uStreak,
        uShock: sharedUniforms.uShock,
        uShockAmp: sharedUniforms.uShockAmp,
        uShockR: sharedUniforms.uShockR,
        uLightDir: sharedUniforms.uLightDir,
        uTint: sharedUniforms.uTint,
        uIntensity: {value: intensity},
      },
      vertexShader: rainVertex,
      fragmentShader: rainFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

  const main = new Mesh(makeRainGeometry(COUNT, false), makeMaterial(0.3));
  main.frustumCulled = false;
  main.renderOrder = 8;

  const near = new Mesh(makeRainGeometry(NEAR_COUNT, true), makeMaterial(0.16));
  near.frustumCulled = false;
  near.renderOrder = 9;

  // 地面溅射
  const splashGeo = new InstancedBufferGeometry();
  const plane = new PlaneGeometry(1, 1);
  splashGeo.index = plane.index;
  splashGeo.setAttribute('position', plane.getAttribute('position'));
  splashGeo.setAttribute('uv', plane.getAttribute('uv'));
  const SPLASH = 420;
  const sOffsets = new Float32Array(SPLASH * 3);
  const sRands = new Float32Array(SPLASH * 2);
  for (let i = 0; i < SPLASH; i += 1) {
    sOffsets[i * 3] = (seededRange(i, 3) - 0.5) * 22;
    sOffsets[i * 3 + 1] = 0.015;
    sOffsets[i * 3 + 2] = (seededRange(i, 5) - 0.5) * 26 - 2;
    sRands[i * 2] = seededRange(i, 9);
    sRands[i * 2 + 1] = seededRange(i, 11);
  }
  splashGeo.setAttribute('aOffset', new InstancedBufferAttribute(sOffsets, 3));
  splashGeo.setAttribute('aRand', new InstancedBufferAttribute(sRands, 2));
  splashGeo.instanceCount = SPLASH;
  splashGeo.boundingSphere = null;

  const splashMat = new ShaderMaterial({
    uniforms: {uTime: sharedUniforms.uTime},
    vertexShader: `
      attribute vec3 aOffset;
      attribute vec2 aRand;
      uniform float uTime;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        float rate = 0.9 + aRand.x * 1.4;
        float t = fract(uTime * rate + aRand.y);
        float size = 0.12 + t * 0.5;
        vAlpha = (1.0 - t) * (1.0 - t) * 0.7;
        vUv = uv;
        vec3 pos = aOffset + vec3(position.x * size, 0.0, position.y * size);
        gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float d = length(p);
        float ring = smoothstep(0.55, 0.86, d) * smoothstep(1.0, 0.9, d);
        float a = ring * vAlpha;
        if (a < 0.002) discard;
        gl_FragColor = vec4(vec3(0.78, 0.86, 0.95), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const splash = new Mesh(splashGeo, splashMat);
  splash.frustumCulled = false;
  splash.renderOrder = 7;

  const update = (frame: number): void => {
    const t = worldSeconds(frame);
    sharedUniforms.uTime.value = t;
    const frozen = frame > FREEZE_FRAME;
    // 归零后 0.5s 内推到最大，之后保持——雨被“定”在半空。
    const since = (frame - FREEZE_FRAME) / 30;
    sharedUniforms.uShockAmp.value = frozen ? Math.min(1, since / 0.45) : 0;
    sharedUniforms.uShockR.value = frozen ? 2.4 + Math.min(1, since / 0.8) * 3.6 : 2.4;
    // 雨丝 → 水珠：0.18s 内完成塌缩
    sharedUniforms.uStreak.value = frozen ? 1 - 0.86 * Math.min(1, since / 0.18) : 1;
  };

  return {group: [main, near, splash], update};
};
