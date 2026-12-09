/**
 * 人物核对引擎：把 buildPerformers() 里的人物单独放进一个中性摄影棚，
 * 用于生成转面图（正面/侧面/背面/45°）与近/中/远景核对图。
 *
 * 与成片引擎共用同一套 model / material / 灯光色温，差别只有环境与机位，
 * 目的是让“人物本体”在没有街景干扰的条件下被看清，而不是另一套美化过的资产。
 */

import {
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SpotLight,
  WebGLRenderer,
} from 'three';
import {buildPerformers} from '../chars/performance';
import {emptyPose} from '../chars/figure';
import {PostPipeline} from '../engine/post';

export type SheetShot = 'near' | 'mid' | 'far';

export type SheetOptions = {
  /** 机位绕人物的方位角（度）。0 = 正面，90 = 右侧，180 = 背面，45 = 四分之三。 */
  readonly angle: number;
  readonly shot: SheetShot;
  /** stand = 中立站姿（转面图用，排除动作干扰）；perf = 第 N 帧的表演姿态。 */
  readonly pose?: 'stand' | 'perf';
  /** 采样动作帧，用于“定格某一姿态”与连续动作演示。 */
  readonly frame?: number;
};

export type SheetEngine = {
  readonly renderFrame: (frame: number) => void;
  readonly dispose: () => void;
};

const PRESETS: Record<SheetShot, {distance: number; fov: number; height: number; targetY: number; aperture: number}> = {
  // 近景：胸像，检查脸、发盖、脖颈接缝
  near: {distance: 1.06, fov: 33, height: 1.575, targetY: 1.565, aperture: 0.08},
  // 中景：半身，检查大衣版型、肩肘衔接
  mid: {distance: 3.65, fov: 30, height: 1.02, targetY: 0.95, aperture: 0.05},
  // 远景：全身 + 空间，检查比例与重心
  far: {distance: 6.9, fov: 25, height: 0.92, targetY: 0.90, aperture: 0.02},
};

export const createSheetEngine = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  options: SheetOptions,
): SheetEngine => {
  const renderer = new WebGLRenderer({canvas, antialias: false, alpha: false, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = 0 as never;
  renderer.outputColorSpace = 'srgb';

  const scene = new Scene();
  scene.background = new Color('#0b1014');
  scene.fog = new FogExp2(new Color('#0b1014'), 0.035);

  const camera = new PerspectiveCamera(PRESETS[options.shot].fov, width / height, 0.02, 120);
  scene.add(camera);

  // ---------------------------------------------------------------- 棚内灯光（沿用成片的色温关系）
  const rig = new Group();
  scene.add(rig);
  scene.add(new HemisphereLight(new Color('#4d6c8c'), new Color('#0c1014'), 1.55));

  const key = new DirectionalLight(new Color('#ffe4c6'), 3.4);
  key.position.set(-2.4, 3.1, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3;
  key.shadow.camera.right = 3;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -1;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 14;
  key.shadow.bias = -0.001;
  key.shadow.normalBias = 0.015;
  rig.add(key);
  rig.add(key.target);
  key.target.position.set(0, 0.9, 0);

  const fill = new DirectionalLight(new Color('#8fb2d4'), 0.95);
  fill.position.set(3.4, 1.9, 2.2);
  rig.add(fill);

  const rim = new SpotLight(new Color('#a8d8ff'), 26, 12, 0.95, 0.9, 1.7);
  rim.position.set(0.6, 2.5, -3.2);
  rim.target.position.set(0, 1.15, 0);
  rig.add(rim);
  rig.add(rim.target);

  // 地胶与背景板
  const floor = new Mesh(
    new PlaneGeometry(26, 26),
    new MeshStandardMaterial({color: 0x1c2429, roughness: 0.95, metalness: 0.0}),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------------------------------------------------------- 人物
  const performers = buildPerformers();
  const man = performers.man;
  performers.group.remove(man.group);
  man.group.position.set(0, 0, 0);
  man.group.rotation.y = 0; // 模型默认面朝 +z
  scene.add(man.group);

  // ---------------------------------------------------------------- 机位
  const preset = PRESETS[options.shot];
  const theta = (options.angle * Math.PI) / 180;
  // 灯光跟随机位旋转：四个角度的受光关系一致，才可比
  rig.rotation.y = theta;
  camera.position.set(Math.sin(theta) * preset.distance, preset.height, Math.cos(theta) * preset.distance);
  camera.lookAt(0, preset.targetY, 0);

  const post = new PostPipeline(renderer, width, height);

  const renderFrame = (frame: number): void => {
    if ((options.pose ?? 'perf') === 'stand') {
      man.apply(emptyPose());
    } else {
      performers.update(frame);
    }
    // update() 会把主角摆回街上，这里重新归位到棚中心
    man.group.position.set(0, 0, 0);
    man.group.rotation.y = 0;

    post.render(
      scene,
      camera,
      {
        focus: preset.distance,
        aperture: preset.aperture,
        blur: 0,
        exposure: 1.62,
        energy: 0,
        shockPos: [0.5, 0.5],
        shockRadius: 0,
        shockAmp: 0,
        time: frame / 30,
        flash: 0,
        saturation: 1.06,
        grain: 0.006,
        aberration: 0.00012,
        vignette: 0.24,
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

  return {renderFrame, dispose};
};




