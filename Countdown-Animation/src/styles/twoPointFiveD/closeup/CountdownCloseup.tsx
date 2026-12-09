import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AmbientLife} from '../AmbientLife';
import {Atmosphere} from '../Atmosphere';
import {CinematicLighting} from '../CinematicLighting';
import {CityStatics} from '../CityStatics';
import {CINEMA} from '../theme';
import {Traffic} from '../Traffic';
import {CloseupProtagonist} from './CloseupProtagonist';
import {CLOSEUP_DURATION, sampleCloseupMotion} from './performance';

/**
 * VISUAL-08｜2.5D 主角近景角色表演测试。
 *
 * 135 帧 / 4.5 秒。只做一件事：证明 2.5D 电影动画可以拥有自然、
 * 稳定、能表达情绪的主角近景。场景仍然复用 2.5D 的城市、灯光和
 * 空气层；角色头部是逐帧 Canvas 肖像，不是 3D 玩偶头。
 */

const CameraRig = ({frame}: {frame: number}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const t = frame / Math.max(1, CLOSEUP_DURATION - 1);
    camera.position.set(0.62 - 0.02 * t, 1.668 - 0.004 * t, 2.72 - 0.10 * t);
    camera.lookAt(0.78, 1.596, 1.29);
    if ('fov' in camera) {
      camera.fov = 26.0 - 0.6 * t;
      camera.updateProjectionMatrix();
    }
  }, [camera, frame]);
  return null;
};

export const CountdownCloseup = ({viewYaw = -0.18}: {viewYaw?: number}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const motion = sampleCloseupMotion(frame);

  return (
    <AbsoluteFill style={{backgroundColor: CINEMA.fog}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 26.0, near: 0.05, far: 240, position: [0.62, 1.668, 2.72]}}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[CINEMA.fog]} />
        <fog attach="fog" args={[CINEMA.fog, 26, 120]} />
        <CameraRig frame={frame} />
        <CinematicLighting />
        {/* 近景补光：让脸和肩线有立体感，同时不改变城市灯光。 */}
        <directionalLight color="#ffd7b0" intensity={2.4} position={[-0.8, 2.05, 2.8]} />
        <directionalLight color="#9dc0dc" intensity={0.7} position={[1.6, 1.75, 2.2]} />
        <CityStatics />
        <Traffic frame={frame} />
        <AmbientLife frame={frame} />
        <CloseupProtagonist motion={motion} viewYaw={viewYaw} />
      </ThreeCanvas>

      <Atmosphere />

      {/* 很轻的上下遮幅，让近景更像电影镜头而不是角色编辑器。 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(4,7,10,0.55) 0%, rgba(4,7,10,0) 12%, rgba(4,7,10,0) 86%, rgba(4,7,10,0.55) 100%)',
        }}
      />

      {/* 测试标识：只在画面角落，不抢脸。 */}
      <div
        style={{
          position: 'absolute',
          left: 54,
          bottom: 42,
          color: 'rgba(243,240,230,0.52)',
          fontFamily: 'monospace',
          fontSize: 17,
          letterSpacing: '0.18em',
        }}
      >
        VISUAL-08 · 2.5D CLOSE-UP · 4.5S
      </div>

      <Audio
        src={staticFile('audio/amb-01.wav')}
        volume={(f) =>
          interpolate(f, [0, 14, CLOSEUP_DURATION - 16, CLOSEUP_DURATION - 1], [0, 0.22, 0.22, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
    </AbsoluteFill>
  );
};
