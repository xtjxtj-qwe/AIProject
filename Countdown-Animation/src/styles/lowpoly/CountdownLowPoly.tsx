import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from '../../audio/AudioLayer';
import {DebugOverlay} from '../../overlay/DebugOverlay';
import {SubtitleLayer} from '../../overlay/SubtitleLayer';
import {LowPolyAmbient} from './LowPolyAmbient';
import {LowPolyAtmosphere} from './LowPolyAtmosphere';
import {sampleLowPolyCamera} from './camera';
import {LowPolyCameraRig} from './LowPolyCameraRig';
import {LowPolyCity} from './LowPolyCity';
import {LowPolyCrowd} from './LowPolyCrowd';
import {LowPolyHud} from './LowPolyHud';
import {LowPolyLighting} from './LowPolyLighting';
import {LowPolyBirds, LowPolyTraffic} from './LowPolyTraffic';
import {LOWPOLY} from './theme';

export type CountdownLowPolyProps = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * VISUAL-06：15 秒 Low Poly 低多边形风格测试版。
 *
 * 独立实现边界：
 * - 复用 timeline / performance / crowd / character-assets / hud / subtitles / cues / master 音频；
 * - 视觉层全部新写：透视街景、低面数棱柱建筑、二十面体人物、实体石块数字；
 * - 不覆盖、不修改基准版和 VISUAL-01～05 任何 Composition。
 */
export const CountdownLowPoly = ({debug, subtitleLang, audioMix = 'master'}: CountdownLowPolyProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const start = sampleLowPolyCamera(0);

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #14262d 0%, #35545a 42%, #7e998f 72%, #b3b69d 100%)',
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows={false}
        gl={{alpha: true, antialias: true}}
        camera={{
          fov: start.fov,
          near: 0.08,
          far: 300,
          position: [start.position[0], start.position[1], start.position[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <fog attach="fog" args={[LOWPOLY.fog, LOWPOLY.fogNear, LOWPOLY.fogFar]} />
        <LowPolyCameraRig />
        <LowPolyLighting />
        <LowPolyCity />
        <LowPolyAmbient frame={frame} />
        <LowPolyBirds frame={frame} />
        <LowPolyTraffic frame={frame} />
        <LowPolyCrowd frame={frame} />
      </ThreeCanvas>
      <LowPolyAtmosphere />
      <LowPolyHud frame={frame} />
      <SubtitleLayer frame={frame} lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
