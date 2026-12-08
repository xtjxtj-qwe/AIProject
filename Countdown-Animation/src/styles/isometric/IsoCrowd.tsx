import {getCharacterAsset} from '../../characters/types';
import {sampleCharacterMotion} from '../../characters/performance';
import {CROWD, PROTAGONIST, type AgentSpec} from '../../data/crowd';
import {worldFrame} from '../../lib/freeze';
import {ISO_EXTRAS, isoGroundHeight} from './data';
import {IsoFigure} from './IsoFigure';
import {ISO} from './theme';

const PALETTE: Record<AgentSpec['palette'], {top: string; bottom: string}> = {
  warm: {top: '#9a7053', bottom: '#463a32'},
  cool: {top: '#587184', bottom: '#313b44'},
  dark: {top: '#3d454d', bottom: '#262c32'},
  light: {top: '#8f979b', bottom: '#4a5055'},
};

/**
 * 群演：表演时钟显式过 `worldFrame`，所以 330 之后世界时钟恒定，姿态原地冻结。
 * 这一层只做“谁站在哪里、穿什么颜色”，动作全部来自 ASSET-01 的 sampleCharacterMotion。
 */
const IsoAgent = ({spec, frame}: {spec: AgentSpec; frame: number}) => {
  const asset = getCharacterAsset(spec.archetype);
  const motionFrame = worldFrame(frame);
  const motion = sampleCharacterMotion(asset, motionFrame, {
    stepPhase: spec.stepPhase,
    cadence: spec.cadence,
  });
  const palette = PALETTE[spec.palette];
  const colors = spec.isTarget
    ? {top: ISO.targetCoat, bottom: ISO.targetBottom}
    : {top: palette.top, bottom: palette.bottom};

  return (
    <IsoFigure
      asset={asset}
      motion={motion}
      position={[spec.x, isoGroundHeight(spec.x, spec.z), spec.z]}
      yaw={spec.yaw}
      scale={spec.height / 1.75}
      colors={colors}
      name={`iso-agent-${spec.id}${frame >= 330 ? '-frozen' : ''}`}
    />
  );
};

/** 主角：只读真实 frame，330–333 零动作、334 眨眼、412 抬头，全部来自 performance.ts。 */
export const IsoProtagonist = ({frame}: {frame: number}) => {
  const asset = getCharacterAsset('protagonist');
  const motion = sampleCharacterMotion(asset, frame);

  return (
    <IsoFigure
      asset={asset}
      motion={motion}
      position={[PROTAGONIST.x, isoGroundHeight(PROTAGONIST.x, PROTAGONIST.z), PROTAGONIST.z]}
      yaw={PROTAGONIST.yaw}
      scale={PROTAGONIST.height / 1.75}
      colors={{top: ISO.protagonistCoat, bottom: ISO.protagonistBottom}}
      name="iso-protagonist-root"
    />
  );
};

export const IsoCrowd = ({frame}: {frame: number}) => (
  <group name="iso-crowd">
    {CROWD.map((spec) => (
      <IsoAgent key={spec.id} spec={spec} frame={frame} />
    ))}
    {ISO_EXTRAS.map((spec) => (
      <IsoAgent key={spec.id} spec={spec} frame={frame} />
    ))}
    <IsoProtagonist frame={frame} />
  </group>
);
