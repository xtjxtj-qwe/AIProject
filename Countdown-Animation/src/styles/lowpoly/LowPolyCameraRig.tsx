import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {sampleLowPolyCamera} from './camera';

/** 每帧显式写入透视相机；不读真实时钟，保证多人并发渲染也逐帧一致。 */
export const LowPolyCameraRig = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const pose = sampleLowPolyCamera(frame);
  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  if ('fov' in camera) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};
