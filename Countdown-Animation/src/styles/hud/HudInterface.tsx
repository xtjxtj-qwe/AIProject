import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HudChrome} from './HudChrome';
import {HudPanels} from './HudPanels';
import {HudScan} from './HudScan';
import {HudTracking} from './HudTracking';
import {HudSubtitles} from './HudSubtitles';

/** 信息层总装：扫描 → 面板 → 目标框 → 顶栏 → 字幕。 */
export const HudInterface = ({lang = 'zh'}: {lang?: 'zh' | 'en' | 'both'}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <HudScan frame={frame} />
      <HudPanels frame={frame} />
      <HudTracking frame={frame} />
      <HudChrome frame={frame} />
      <HudSubtitles lang={lang} />
    </AbsoluteFill>
  );
};
