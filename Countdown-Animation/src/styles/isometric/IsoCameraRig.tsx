import {useThree} from '@react-three/fiber';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {OrthographicCamera} from 'three';
import {ISO_FAR, ISO_NEAR, isoCameraPosition, sampleIsoCamera} from './isoCamera';

/**
 * 等距摄影机接口：每帧由 isoCamera.ts 采样写入 Three.js **正交**相机。
 *
 * 关键约束（测试会锁）：
 * - 方向恒定：position = focus + 固定方向 × 距离，lookAt(focus)；
 * - 只有 focus（平移）与 zoom（正交视锥缩放）随时间变化；
 * - 不订阅真实时间、不使用 useFrame → 同一 frame 永远得到同一机位。
 */
export const IsoCameraRig = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const pose = sampleIsoCamera(frame);
  const position = isoCameraPosition(pose);

  camera.position.set(position[0], position[1], position[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(pose.focus[0], pose.focus[1], pose.focus[2]);

  // 显式写死左右上下，保证 zoom 是唯一缩放变量（不依赖 R3F 的 resize 默认值）。
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = height / 2;
  camera.bottom = -height / 2;
  camera.near = ISO_NEAR;
  camera.far = ISO_FAR;
  camera.zoom = pose.zoom;
  camera.updateProjectionMatrix();

  return null;
};
