import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from '../../audio/AudioLayer';
import {DebugOverlay} from '../../overlay/DebugOverlay';
import {SubtitleLayer} from '../../overlay/SubtitleLayer';
import {CartoonAmbient} from './CartoonAmbient';
import {CartoonAtmosphere} from './CartoonAtmosphere';
import {CartoonCameraRig} from './CartoonCameraRig';
import {CartoonCity} from './CartoonCity';
import {CartoonCrowd} from './CartoonCrowd';
import {CartoonHud} from './CartoonHud';
import {CartoonLighting} from './CartoonLighting';
import {CartoonTraffic} from './CartoonTraffic';
import {CARTOON} from './theme';
import {sampleCartoonCamera} from './camera';

export type CountdownCartoon3DProps = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * VISUAL-03：15 秒 3D 卡通（Stylized 3D Cartoon）风格测试版。
 *
 * 与基准版 / 2.5D / 等距版的关系：
 * - 剧情、五段切点、数字时点、字幕与声音完全复用现有数据；
 * - 视觉层是独立实现：透视相机 + 有体积的街区 + 约 4.5 头身卡通角色 + 卡通 HUD；
 * - 不覆盖任何旧 Composition。
 */
export const CountdownCartoon3D = ({debug, subtitleLang, audioMix = 'master'}: CountdownCartoon3DProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const start = sampleCartoonCamera(0);
  return (
    <AbsoluteFill style={{backgroundColor: CARTOON.skyTop}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{
          fov: start.fov,
          near: 0.08,
          far: 260,
          position: [start.position[0], start.position[1], start.position[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[CARTOON.skyTop]} />
        <fog attach="fog" args={[CARTOON.fog, CARTOON.fogNear, CARTOON.fogFar]} />
        <CartoonCameraRig />
        <CartoonLighting />
        <CartoonCity />
        <CartoonAmbient frame={frame} />
        <CartoonTraffic frame={frame} />
        <CartoonCrowd frame={frame} />
      </ThreeCanvas>
      <CartoonAtmosphere />
      <CartoonHud frame={frame} />
      <SubtitleLayer frame={frame} lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
