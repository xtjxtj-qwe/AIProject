import {Composition} from 'remotion';
import {CharacterSheet} from './characters/CharacterSheet';
import {Countdown15} from './Countdown15';
import {Countdown25D} from './styles/twoPointFiveD/Countdown25D';
import {DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH} from './lib/timeline';

/**
 * Countdown15 是 ASSET-01 的基准合成；Countdown25D 是 VISUAL-01 的 2.5D 电影动画版本。
 * CharacterSheet 只用于静帧核对，不参与 15 秒成片。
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
      id="Countdown25D"
      component={Countdown25D}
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
