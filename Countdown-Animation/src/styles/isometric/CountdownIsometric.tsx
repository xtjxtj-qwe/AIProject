import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioLayer, type AudioMixMode} from '../../audio/AudioLayer';
import {DebugOverlay} from '../../overlay/DebugOverlay';
import {SubtitleLayer} from '../../overlay/SubtitleLayer';
import {IsoAmbient} from './IsoAmbient';
import {IsoAtmosphere} from './IsoAtmosphere';
import {IsoCameraRig} from './IsoCameraRig';
import {IsoCity} from './IsoCity';
import {IsoCrowd} from './IsoCrowd';
import {IsoHud} from './IsoHud';
import {IsoLighting} from './IsoLighting';
import {IsoTraffic} from './IsoTraffic';
import {ISO} from './theme';
import {ISO_CAMERA_DISTANCE, isoCameraPosition, sampleIsoCamera} from './isoCamera';

export type CountdownIsometricProps = {
  readonly debug: boolean;
  readonly subtitleLang: 'zh' | 'en';
  readonly audioMix?: AudioMixMode;
};

/**
 * VISUAL-02：15 秒等距 3D（Isometric）风格测试版。
 *
 * 与 Countdown15 / Countdown25D 的关系：
 * - 剧情、五段切点、数字时点、字幕与声音**完全复用**现有数据（timeline / hud / cues / performance）；
 * - 视觉层是独立实现：正交等距摄影机 + 模块化街区 + 色块角色；
 * - 保留 2.5D 与基准版，不做任何覆盖。
 */
export const CountdownIsometric = ({
  debug,
  subtitleLang,
  audioMix = 'master',
}: CountdownIsometricProps) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const start = sampleIsoCamera(0);
  const startPosition = isoCameraPosition(start);

  return (
    <AbsoluteFill style={{backgroundColor: ISO.board}}>
      <ThreeCanvas
        width={width}
        height={height}
        orthographic
        shadows
        camera={{
          zoom: start.zoom,
          near: 1,
          far: ISO_CAMERA_DISTANCE + 400,
          position: [startPosition[0], startPosition[1], startPosition[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[ISO.haze]} />
        <fog attach="fog" args={[ISO.haze, ISO.fogNear, ISO.fogFar]} />
        <IsoCameraRig />
        <IsoLighting />
        <IsoCity />
        <IsoTraffic frame={frame} />
        <IsoCrowd frame={frame} />
        <IsoAmbient frame={frame} />
      </ThreeCanvas>

      <IsoAtmosphere />
      <IsoHud frame={frame} />
      <SubtitleLayer frame={frame} lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
      {debug ? <DebugOverlay frame={frame} /> : null}
    </AbsoluteFill>
  );
};
