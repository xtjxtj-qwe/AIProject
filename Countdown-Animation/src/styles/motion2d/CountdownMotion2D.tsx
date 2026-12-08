import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AudioLayer} from '../../audio/AudioLayer';
import {motion2DShotAt, sampleMotion2DCamera} from './camera';
import {Motion2DChrome} from './Motion2DChrome';
import {Motion2DCountdowns} from './Motion2DCountdowns';
import {Motion2DCuts} from './Motion2DCuts';
import {Motion2DSubtitles} from './Motion2DSubtitles';
import {Shot01City, Shot02Street, ShotTableau} from './Motion2DCity';
import {M2} from './theme';

type Props = {
  readonly debug?: boolean;
  readonly subtitleLang?: 'zh' | 'en';
  readonly audioMix?: 'master' | 'stems';
};

const PaperTexture = () => (
  <defs>
    <pattern id="m2-paper-dots" width={7} height={7} patternUnits="userSpaceOnUse">
      <circle cx={1.2} cy={1.2} r={0.75} fill={M2.ink} opacity={0.17} />
    </pattern>
    <pattern id="m2-paper-lines" width={48} height={48} patternUnits="userSpaceOnUse">
      <path d="M 0 0 L 0 48" stroke={M2.ink} strokeWidth={0.35} opacity={0.12} />
      <path d="M 0 0 L 48 0" stroke={M2.ink} strokeWidth={0.35} opacity={0.08} />
    </pattern>
  </defs>
);

/**
 * VISUAL-05：2D Motion Graphics。
 *
 * 整个画面是原生 SVG / React 的平面排版与图形动画：
 * - 没有 Three.js、没有相机透视、没有视频生成模型；
 * - 角色是有限关节的二维色块木偶，目标与主角靠发型/大衣/色相区分；
 * - 场景、人物、数字和版式全部读同一 timeline/subtitles/audio 数据。
 */
export const CountdownMotion2D = ({subtitleLang = 'zh', audioMix = 'master'}: Props) => {
  const frame = useCurrentFrame();
  const shot = motion2DShotAt(frame).shot;
  const pose = sampleMotion2DCamera(frame);

  return (
    <AbsoluteFill style={{backgroundColor: M2.paper, overflow: 'hidden'}}>
      <svg
        width={M2.width}
        height={M2.height}
        viewBox={`0 0 ${M2.width} ${M2.height}`}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block'}}
        shapeRendering="geometricPrecision"
      >
        <PaperTexture />
        <rect width={M2.width} height={M2.height} fill={M2.paper} />
        {shot === 'S01' ? <Shot01City frame={frame} pose={pose} /> : null}
        {shot === 'S02' ? <Shot02Street frame={frame} pose={pose} /> : null}
        {shot === 'S03' || shot === 'S04' || shot === 'S05' ? <ShotTableau frame={frame} pose={pose} /> : null}

        {/* 细纸纹只叠在场景上，不参与相机变换；避免把平面图形做成 3D 材质。 */}
        <rect width={M2.width} height={M2.height} fill="url(#m2-paper-dots)" opacity={0.2} pointerEvents="none" />
        <rect width={M2.width} height={M2.height} fill="url(#m2-paper-lines)" opacity={0.2} pointerEvents="none" />

        <Motion2DCountdowns frame={frame} pose={pose} />
        <Motion2DCuts frame={frame} />
        <Motion2DChrome />
      </svg>
      <Motion2DSubtitles lang={subtitleLang} />
      <AudioLayer frame={frame} mix={audioMix} />
    </AbsoluteFill>
  );
};
