/**
 * CHARACTER-03 验证场景引擎。
 *
 * 裸 WebGLRenderer + 逐帧 renderFrame(frame) 的确定性渲染范式，与现有 Remotion 工程一致；
 * 不依赖 @remotion/three 的 React 场景，保证后续可以直接接入现有合成。
 */

import {
  AmbientLight,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three';
import {buildSkeleton} from './skeleton';
import {buildCharacter03, type Character03Build} from './body';
import {solvePose} from './animation';

export type C3Shot = 'near' | 'mid' | 'far' | 'close';

export interface C3Props {
  angle: number; // 度：0 正面 / 45 / 90 侧 / 180 背
  shot: C3Shot;
}

const SHOT_PRESET: Record<C3Shot, {dist: number; fov: number; targetY: number}> = {
  near: {dist: 1.06, fov: 33, targetY: 1.565},
  mid: {dist: 3.65, fov: 30, targetY: 0.95},
  far: {dist: 6.9, fov: 25, targetY: 0.90},
  close: {dist: 0.62, fov: 28, targetY: 1.63},
};

export interface Character03Engine {
  renderFrame: (frame: number) => void;
  dispose: () => void;
  build: Character03Build;
  scene: Scene;
  camera: PerspectiveCamera;
}

export const createCharacter03Engine = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  props: C3Props,
): Character03Engine => {
  const renderer = new WebGLRenderer({canvas, antialias: true, alpha: false});
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = 2; // PCFSoftShadowMap
  renderer.toneMapping = 4; // ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15;

  const scene = new Scene();
  scene.background = new Color(0x101418);

  const camera = new PerspectiveCamera(SHOT_PRESET[props.shot].fov, width / height, 0.1, 50);

  // 三点棚光
  const key = new DirectionalLight(0xfff1e0, 2.6);
  key.position.set(1.6, 2.4, 1.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -1;
  key.shadow.camera.right = 1;
  key.shadow.camera.top = 2;
  key.shadow.camera.bottom = -0.5;
  const fill = new DirectionalLight(0xcfe0ff, 1.4);
  fill.position.set(-1.8, 1.2, 1.2);
  const rim = new DirectionalLight(0xbfd4ff, 1.4);
  rim.position.set(0, 2.0, -2.0);
  scene.add(key, fill, rim, new AmbientLight(0xffffff, 0.45));

  // 地面
  const ground = new Mesh(
    new PlaneGeometry(20, 20),
    new MeshStandardMaterial({color: 0x2a2e33, roughness: 0.9, metalness: 0}),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 角色
  const skeleton = buildSkeleton();
  const build = buildCharacter03(skeleton);
  scene.add(build.mesh);

  const placeCamera = () => {
    const preset = SHOT_PRESET[props.shot];
    const rad = (props.angle * Math.PI) / 180;
    camera.position.set(
      Math.sin(rad) * preset.dist,
      preset.targetY,
      Math.cos(rad) * preset.dist,
    );
    camera.lookAt(0, preset.targetY, 0);
    camera.fov = preset.fov;
    camera.updateProjectionMatrix();
  };

  const renderFrame = (frame: number) => {
    const morphs = solvePose(build.skeleton.bones, frame);
    build.mesh.morphTargetInfluences?.forEach((_v, i) => {
      const name = build.morphNames[i] ?? '';
      const value = morphs[name as keyof typeof morphs] ?? 0;
      if (build.mesh.morphTargetInfluences) build.mesh.morphTargetInfluences[i] = value;
    });
    placeCamera();
    renderer.render(scene, camera);
  };

  const dispose = () => {
    scene.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as MeshStandardMaterial | MeshStandardMaterial[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    renderer.dispose();
  };

  return {renderFrame, dispose, build, scene, camera};
};
