import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {sampleCartoonCamera} from './camera';

/** 每帧显式写入透视相机，不读真实时钟，保证确定性渲染。 */
export const CartoonCameraRig = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const pose = sampleCartoonCamera(frame);
  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  if ('fov' in camera) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};
