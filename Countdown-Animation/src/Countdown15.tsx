import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from './audio/AudioLayer';
import {CountdownHud} from './overlay/CountdownHud';
import {DebugOverlay} from './overlay/DebugOverlay';
import {SubtitleLayer} from './overlay/SubtitleLayer';
import {CityWorld} from './world/CityWorld';
import {CameraRig} from './world/CameraRig';
import {Lighting} from './world/Lighting';
import {Protagonist} from './world/Protagonist';
import {sampleCamera} from './lib/camera';
import {PLACEHOLDER} from './theme/tokens';

export type Countdown15Props = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * 15 秒统一骨架合成。
 * 这里只负责“把四层叠起来”：Three.js 世界 / 数字 HUD / 字幕 / 声音。
 * 任何具体镜头内容都不写在这个文件里，全部来自 timeline.json + camera.json + cues.json。
 */
export const Countdown15 = ({debug, subtitleLang, audioMix = 'master'}: Countdown15Props) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const startPose = sampleCamera(0);

  return (
    <AbsoluteFill style={{backgroundColor: PLACEHOLDER.sky}}>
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
        <color attach="background" args={[PLACEHOLDER.sky]} />
        <fog attach="fog" args={[PLACEHOLDER.sky, PLACEHOLDER.fogNear, PLACEHOLDER.fogFar]} />
        <CameraRig />
        <Lighting />
        <CityWorld frame={frame} />
        <Protagonist frame={frame} />
      </ThreeCanvas>

      <CountdownHud frame={frame} />
      <SubtitleLayer frame={frame} lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
