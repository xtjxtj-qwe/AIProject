import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from '../../audio/AudioLayer';
import {sampleCamera} from '../../lib/camera';
import {SubtitleLayer} from '../../overlay/SubtitleLayer';
import {DebugOverlay} from '../../overlay/DebugOverlay';
import {CameraRig} from '../../world/CameraRig';
import {AmbientLife} from './AmbientLife';
import {Atmosphere} from './Atmosphere';
import {CinematicHud} from './CinematicHud';
import {CinematicLighting} from './CinematicLighting';
import {CityStatics} from './CityStatics';
import {Crowd25D, Protagonist25D} from './Crowd25D';
import {CINEMA} from './theme';
import {Traffic} from './Traffic';

export type Countdown25DProps = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * VISUAL-01 的 15 秒 2.5D 电影动画版本。
 * 剧情、五段切点、数字时点、字幕和声音完全复用现有数据；
 * 与 Countdown15 的区别只在“世界层”：真实前后景、街道纵深、角色材质、灯光和 HUD 造型。
 */
export const Countdown25D = ({debug, subtitleLang, audioMix = 'master'}: Countdown25DProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const startPose = sampleCamera(0);

  return (
    <AbsoluteFill style={{backgroundColor: CINEMA.skyHorizon}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{
          fov: startPose.fov,
          near: 0.1,
          far: 400,
          position: [startPose.position[0], startPose.position[1], startPose.position[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[CINEMA.fog]} />
        <fog attach="fog" args={[CINEMA.fog, CINEMA.fogNear, CINEMA.fogFar]} />
        <CameraRig />
        <CinematicLighting />
        <CityStatics />
        <Traffic frame={frame} />
        <Crowd25D frame={frame} />
        <Protagonist25D frame={frame} />
        <AmbientLife frame={frame} />
      </ThreeCanvas>

      <Atmosphere />
      <CinematicHud frame={frame} />
      <SubtitleLayer frame={frame} lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
