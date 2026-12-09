import {Composition} from 'remotion';
import {CharacterSheet} from './characters/CharacterSheet';
import {Countdown15} from './Countdown15';
import {CountdownIsometric} from './styles/isometric/CountdownIsometric';
import {CountdownCartoon3D} from './styles/cartoon3d/CountdownCartoon3D';
import {CountdownHUD} from './styles/hud/CountdownHUD';
import {CountdownLowPoly} from './styles/lowpoly/CountdownLowPoly';
import {CountdownMotion2D} from './styles/motion2d/CountdownMotion2D';
import {Countdown25D} from './styles/twoPointFiveD/Countdown25D';
import {Countdown09} from './styles/twoPointFiveD/countdown09/Countdown09';
import {TIMELINE09} from './styles/twoPointFiveD/countdown09/shots09';
import {CountdownCloseup} from './styles/twoPointFiveD/closeup/CountdownCloseup';
import {CLOSEUP_DURATION} from './styles/twoPointFiveD/closeup/performance';
import {Visual08Sheet} from './Visual08Sheet';
import {DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH} from './lib/timeline';

/**
 * Countdown15 是 ASSET-01 的基准合成；Countdown25D 是 VISUAL-01 的 2.5D 电影动画版本；
 * CountdownIsometric 是 VISUAL-02 的等距 3D 风格测试版本；
 * CountdownCartoon3D 是 VISUAL-03 的 3D 卡通风格测试版本。
 * CountdownHUD 是 VISUAL-04 的科幻 HUD / 未来界面风格测试版本。
 * Countdown15Motion2D 是 VISUAL-05 的 2D 动态图形风格测试版本。
 * Countdown15LowPoly 是 VISUAL-06 的 Low Poly 低多边形风格测试版本。
 * Countdown15Closeup 是 VISUAL-08 的 2.5D 主角近景角色表演测试。
 * Visual08Sheet 只用于联系表核对。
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
      id="Countdown15Isometric"
      component={CountdownIsometric}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{debug: false, subtitleLang: 'zh' as const, audioMix: 'master' as const}}
    />
    <Composition
      id="Countdown15Cartoon3D"
      component={CountdownCartoon3D}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{debug: false, subtitleLang: 'zh' as const, audioMix: 'master' as const}}
    />
    <Composition
      id="Countdown15HUD"
      component={CountdownHUD}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{debug: false, subtitleLang: 'zh' as const, audioMix: 'master' as const}}
    />
    <Composition
      id="Countdown15Motion2D"
      component={CountdownMotion2D}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{debug: false, subtitleLang: 'zh' as const, audioMix: 'master' as const}}
    />
    <Composition
      id="Countdown15LowPoly"
      component={CountdownLowPoly}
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
    <Composition
      id="Countdown15Closeup"
      component={CountdownCloseup}
      durationInFrames={CLOSEUP_DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{viewYaw: -0.18}}
    />
    <Composition
      id="Visual08Sheet"
      component={Visual08Sheet}
      durationInFrames={1}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="Countdown09"
      component={Countdown09}
      durationInFrames={TIMELINE09.durationInFrames}
      fps={TIMELINE09.fps}
      width={TIMELINE09.width}
      height={TIMELINE09.height}
    />
  </>
);
