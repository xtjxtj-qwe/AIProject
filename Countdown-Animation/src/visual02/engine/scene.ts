/**
 * 成片引擎：场景装配 + 逐帧更新 + 后期调用。
 * Remotion 的 useCurrentFrame 提供帧号，这里同步绘制一帧，保证确定性。
 */

import {
  Color,
  DirectionalLight,
  FogExp2,
  HemisphereLight,
  NoToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  SpotLight,
  Vector3,
  WebGLRenderer,
} from 'three';
import {sampleCamera} from '../camera';
import {buildPerformers} from '../chars/performance';
import {
  countdownSeconds,
  FREEZE_FRAME,
  FREEZE_SECONDS,
  smoothstep,
  STAGE,
  worldSeconds,
} from '../spec';
import {buildTaxi} from '../world/car';
import {buildCity} from '../world/city';
import {createFinalHud, createHud} from '../world/hud';
import {buildRain} from '../world/rain';
import {PostPipeline} from './post';

export type FilmEngine = {
  readonly renderFrame: (frame: number) => void;
  readonly dispose: () => void;
  readonly canvas: HTMLCanvasElement;
};

export type EngineOptions = {
  /** 调试用：按层隐藏（street / buildings / signs / lamps / props / taxi / people / rain / hud / finalhud）。 */
  readonly hide?: readonly string[];
  /** 雨的强度倍率，默认 1。 */
  readonly rain?: number;
};

export const createFilmEngine = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  options: EngineOptions = {},
): FilmEngine => {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = 'srgb';

  const scene = new Scene();
  scene.fog = new FogExp2(new Color('#1a2530'), 0.0092);
  scene.background = new Color('#0a1118');

  const camera = new PerspectiveCamera(45, width / height, 0.08, 220);
  scene.add(camera);

  // ---------------------------------------------------------------- 灯光

  const hemi = new HemisphereLight(new Color('#4a6a88'), new Color('#101418'), 2.1);
  scene.add(hemi);

  const key = new DirectionalLight(new Color('#c8d9ee'), 2.4);
  key.position.set(-9, 15, 13);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -14;
  key.shadow.camera.right = 14;
  key.shadow.camera.top = 16;
  key.shadow.camera.bottom = -8;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 48;
  key.shadow.bias = -0.0012;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  scene.add(key.target);
  key.target.position.set(3, 0, 2);

  // 背后暖色轮廓光：把人物从街景里“剥”出来
  const rim = new DirectionalLight(new Color('#ffb479'), 1.5);
  rim.position.set(9, 3.6, -8);
  scene.add(rim);
  scene.add(rim.target);
  rim.target.position.set(3.5, 1.2, 3.2);

  // 正面极弱的冷补光，避免脸部全黑
  const fill = new DirectionalLight(new Color('#7f9dbb'), 0.95);
  fill.position.set(-4, 3, 14);
  scene.add(fill);

  // 人物专用光：把主角从雨夜背景里“挖”出来的影院式布光
  const actorKey = new SpotLight(new Color('#ffd2a6'), 5.5, 16, 0.9, 0.92, 1.6);
  actorKey.position.set(1.9, 3.15, 9.2);
  actorKey.target.position.set(3.2, 1.2, 3.7);
  scene.add(actorKey);
  scene.add(actorKey.target);

  // 人物背后的冷调轮廓（浅景深下会化成一道边光）
  const actorRim = new SpotLight(new Color('#a8d8ff'), 72, 18, 1.0, 0.95, 1.5);
  actorRim.position.set(4.4, 3.1, -2.2);
  actorRim.target.position.set(3.1, 1.35, 3.6);
  scene.add(actorRim);
  scene.add(actorRim.target);

  // ---------------------------------------------------------------- 世界

  const city = buildCity();
  scene.add(city.group);

  const taxi = buildTaxi();
  taxi.group.name = 'taxi';
  scene.add(taxi.group);

  const performers = buildPerformers();
  performers.group.name = 'people';
  scene.add(performers.group);

  const rain = buildRain();
  rain.group.forEach((mesh) => {
    mesh.name = 'rain';
    scene.add(mesh);
  });

  const hud = createHud(2.2, 0.82, '#8fd0ff');
  hud.group.name = 'hud';
  hud.group.position.set(STAGE.woman.x, 3.02, STAGE.woman.z);
  scene.add(hud.group);

  const finalHud = createFinalHud();
  finalHud.group.name = 'finalhud';
  finalHud.group.position.set(2.4, 7.4, -13.5);
  scene.add(finalHud.group);
  finalHud.update({value: 9, alpha: 0, scale: 1, energy: 0, label: 'T‑MINUS', progress: 0.7});

  const hidden = new Set(options.hide ?? []);
  ['street', 'buildings', 'signs', 'lamps', 'props', 'taxi', 'people', 'rain', 'hud', 'finalhud'].forEach((name) => {
    if (!hidden.has(name)) return;
    const target = scene.getObjectByName(name);
    if (target) target.visible = false;
  });

  // 地面涟漪：让法线贴图缓慢漂移，读起来像雨点在水面上不断生成
  const roadNormal = city.roadNormalOffset;

  const post = new PostPipeline(renderer, width, height);

  const shockWorld = new Vector3(STAGE.shock.x, STAGE.shock.y, STAGE.shock.z);
  const projected = new Vector3();

  const renderFrame = (frame: number): void => {
    const pose = sampleCamera(frame);

    camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
    camera.fov = pose.fov;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
    camera.rotateZ(pose.roll);

    // 灯光跟随人物区域，保证影子不会跑出 shadow camera
    key.target.position.set(3.2, 0.6, 3.2);

    const seconds = worldSeconds(frame);
    city.update(seconds, 0.6 + 0.4 * Math.sin(frame * 0.03));

    if (roadNormal) {
      roadNormal.x = Math.sin(seconds * 1.7) * 0.004;
      roadNormal.y = seconds * 0.012;
    }

    taxi.update(frame);
    performers.update(frame);
    rain.update(frame);

    // 头顶倒计时
    const value = countdownSeconds(frame);
    const remaining = Math.max(0, FREEZE_SECONDS - worldSeconds(frame));
    const progress = remaining / FREEZE_SECONDS;
    const appear = smoothstep(0, 18, frame);
    const hudFade = appear * (1 - smoothstep(500, 520, frame));
    const tickPhase = (frame % 30) / 30;
    const pulse = value > 0 ? 1 + 0.05 * Math.exp(-tickPhase * 7) : 1 + 0.02 * Math.sin(frame * 0.2);
    hud.update({
      value,
      alpha: hudFade,
      scale: pulse,
      energy: pose.energy,
      label: value > 0 ? 'T‑MINUS' : 'TIME OUT',
      progress,
    });
    hud.group.position.set(STAGE.woman.x, 3.02 + Math.sin(frame * 0.03) * 0.01, STAGE.woman.z);
    hud.group.lookAt(camera.position);

    // 结尾的 00:09
    const finalAlpha = smoothstep(542, 582, frame) * 0.9;
    finalHud.update({value: 9, alpha: finalAlpha, scale: 1, energy: 0, label: 'T‑MINUS', progress: 0.7});
    finalHud.group.lookAt(camera.position);
    finalHud.group.position.y = 7.4 + Math.sin(frame * 0.02) * 0.05;

    // 冲击波在屏幕上的位置
    projected.copy(shockWorld).project(camera);
    const shockUv: [number, number] = [projected.x * 0.5 + 0.5, projected.y * 0.5 + 0.5];
    const sinceFreeze = frame - FREEZE_FRAME;
    const shockAmp = sinceFreeze >= 0 && sinceFreeze < 34 ? Math.pow(1 - sinceFreeze / 34, 1.6) : 0;
    const shockRadius = sinceFreeze >= 0 ? Math.min(0.9, (sinceFreeze / 30) * 0.62) : 0;

    const flash = sinceFreeze >= 0 && sinceFreeze < 22 ? Math.exp(-sinceFreeze / 4.2) * 0.55 : 0;

    post.render(
      scene,
      camera,
      {
        focus: pose.focus,
        aperture: pose.aperture,
        blur: pose.blur,
        exposure: 1.62 + pose.energy * 0.3,
        energy: pose.energy,
        shockPos: shockUv,
        shockRadius,
        shockAmp,
        time: frame / 30,
        flash,
        saturation: 1.1,
        grain: 0.016,
        aberration: 0.00022 + pose.energy * 0.004,
        vignette: 0.36,
      },
      width,
      height,
    );
  };

  const dispose = (): void => {
    post.dispose();
    scene.traverse((obj) => {
      const mesh = obj as unknown as {geometry?: {dispose?: () => void}; material?: {dispose?: () => void} | {dispose?: () => void}[]};
      mesh.geometry?.dispose?.();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((m) => m.dispose?.());
      else material?.dispose?.();
    });
    renderer.dispose();
  };

  return {renderFrame, dispose, canvas};
};
