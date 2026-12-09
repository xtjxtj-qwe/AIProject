import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import type {PerspectiveCamera} from 'three';
import {useCurrentFrame} from 'remotion';
import {sampleCamera09} from './camera09';

export const CameraRig09 = () => {
  const frame = useCurrentFrame();
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const pose = sampleCamera09(frame);

  useLayoutEffect(() => {
    camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
    camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
    camera.fov = pose.fov;
    camera.near = 0.08;
    camera.far = 320;
    camera.updateProjectionMatrix();
  }, [camera, pose.position[0], pose.position[1], pose.position[2], pose.target[0], pose.target[1], pose.target[2], pose.fov]);

  return null;
};
