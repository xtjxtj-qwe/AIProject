import {Composition} from 'remotion';
import {CharacterSheet} from './characters/CharacterSheet';
import {Countdown15} from './Countdown15';
import {DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH} from './lib/timeline';

/**
 * Countdown15 是唯一正片合成；CharacterSheet 是 ASSET-01 的角色资产检查图，
 * 只用于静帧核对，不参与 15 秒成片，也不是风格版本。
 */
export const RemotionRoot = () => (
  <>
    <Composition
      id="Countdown15"
      component={Countdown15}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{debug: false, subtitleLang: 'zh' as const, audioMix: 'master' as const}}
    />
    <Composition
      id="CharacterSheet"
      component={CharacterSheet}
      durationInFrames={1}
      fps={FPS}
      width={1600}
      height={900}
    />
  </>
);
