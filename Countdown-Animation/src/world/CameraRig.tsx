import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {sampleCamera} from '../lib/camera';
import type {PerspectiveCamera} from 'three';

/**
 * 摄像机接口：每帧由 camera.json 采样写入 Three.js 相机。
 * 关键约束：不订阅真实时间、不使用 useFrame —— 同一个 frame 永远得到同一个机位。
 */
export const CameraRig = () => {
  const frame = useCurrentFrame();
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const pose = sampleCamera(frame);

  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  if (Math.abs(camera.fov - pose.fov) > 0.001) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }

  return null;
};
