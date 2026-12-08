import {Composition} from 'remotion';
import {Countdown15} from './Countdown15';
import {DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH} from './lib/timeline';

/**
 * 只注册一个合成：Countdown15。
 * 450 帧 / 30fps / 1920×1080 全部来自 timeline.json，禁止在这里手写数字。
 */
export const RemotionRoot = () => (
  <Composition
    id="Countdown15"
    component={Countdown15}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{debug: false, subtitleLang: 'zh' as const}}
  />
);
