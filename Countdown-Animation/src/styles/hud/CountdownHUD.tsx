import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from '../../audio/AudioLayer';
import {DebugOverlay} from '../../overlay/DebugOverlay';
import {HudAmbient} from './HudAmbient';
import {HudBackdrop} from './HudBackdrop';
import {HudCameraRig} from './HudCameraRig';
import {HudCity} from './HudCity';
import {HudCrowd} from './HudCrowd';
import {HudInterface} from './HudInterface';
import {HudLighting} from './HudLighting';
import {HudTraffic} from './HudTraffic';
import {HUD} from './theme';
import {sampleHudCamera} from './camera';

export type CountdownHUDProps = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * VISUAL-04：15 秒科幻 HUD / 未来界面风格测试。
 *
 * 复用：timeline / hud / cues / subtitles / character assets / performance / worldFrame。
 * 独立：透视相机、深色城市、暗色角色、空间识别框、扫描界面与信息层。
 * 声音只读既有 master，不重新生成、不重混。
 */
export const CountdownHUD = ({debug, subtitleLang, audioMix = 'master'}: CountdownHUDProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const start = sampleHudCamera(0);
  return (
    <AbsoluteFill style={{backgroundColor: HUD.void}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={false}
        dpr={1}
        camera={{
          fov: start.fov,
          near: 0.08,
          far: 420,
          position: [start.position[0], start.position[1], start.position[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[HUD.void]} />
        <fog attach="fog" args={['#02070b', 32, 168]} />
        <HudCameraRig />
        <HudLighting />
        <HudCity />
        <HudAmbient />
        <HudTraffic />
        <HudCrowd />
      </ThreeCanvas>
      <HudBackdrop />
      <HudInterface lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
