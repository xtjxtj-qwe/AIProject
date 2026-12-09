import type {Vec3} from '../../../lib/camera';

export type ShotMode = 'street' | 'store' | 'cctv';

export type ShotCamera09 = {
  readonly posStart: readonly [number, number, number];
  readonly posEnd: readonly [number, number, number];
  readonly targetStart: readonly [number, number, number];
  readonly targetEnd: readonly [number, number, number];
  readonly fovStart: number;
  readonly fovEnd: number;
};

export type Shot09 = {
  readonly id: string;
  readonly seq: string;
  readonly from: number;
  readonly to: number;
  readonly size: string;
  readonly camera: string;
  readonly scene: string;
  readonly action: string;
  readonly expression: string;
  readonly fx: string;
  readonly sound: string;
  readonly transition: string;
  readonly sceneMode: ShotMode;
  readonly cameraData: ShotCamera09;
};

export type Timeline09 = {
  readonly fps: number;
  readonly width: number;
  readonly height: number;
  readonly durationInFrames: number;
  readonly zeroFrame: number;
  readonly sequences: readonly {id: string; title: string; from: number; to: number; func: string}[];
};

export type ActorPose09 = {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly gait: number;
};

export type CameraPose09 = {
  readonly position: Vec3;
  readonly target: Vec3;
  readonly fov: number;
};
