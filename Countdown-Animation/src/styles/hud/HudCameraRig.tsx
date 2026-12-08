import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {sampleHudCamera} from './camera';

/** 每帧写入透视相机；与 HUD 的 projectHudPoint 使用同一 pose。 */
export const HudCameraRig = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const pose = sampleHudCamera(frame);

  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  if ('fov' in camera) {
    camera.fov = pose.fov;
    camera.near = 0.08;
    camera.far = 420;
    camera.updateProjectionMatrix();
  }
  return null;
};
