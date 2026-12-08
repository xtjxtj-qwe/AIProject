import {CinematicFigure} from './CinematicFigure';
import {getCharacterAsset} from '../../characters/types';
import {sampleCharacterMotion} from '../../characters/performance';
import {CROWD, PROTAGONIST, type AgentSpec} from '../../data/crowd';
import {worldFrame} from '../../lib/freeze';
import {FOREGROUND_PEDESTRIANS} from './data';
import {CINEMA} from './theme';

const PALETTE: Record<AgentSpec['palette'], {top: string; bottom: string}> = {
  warm: {top: '#7c5847', bottom: '#3a302b'},
  cool: {top: '#445967', bottom: '#283138'},
  dark: {top: '#30363c', bottom: '#20262b'},
  light: {top: '#747b7e', bottom: '#3e4448'},
};

const Agent25D = ({spec, frame, foreground = false}: {spec: AgentSpec; frame: number; foreground?: boolean}) => {
  const asset = getCharacterAsset(spec.archetype);
  const motionFrame = worldFrame(frame);
  const motion = sampleCharacterMotion(asset, motionFrame, {
    stepPhase: spec.stepPhase,
    cadence: spec.cadence,
  });
  const palette = spec.id === 'c04' ? PALETTE.dark : PALETTE[spec.palette];
  const frozen = frame >= 330;
  const colors =
    spec.isTarget
      ? {top: CINEMA.targetCoat, bottom: '#3d302b'}
      : {top: foreground ? `${palette.top}` : palette.top, bottom: palette.bottom};

  return (
    <CinematicFigure
      asset={asset}
      motion={motion}
      position={[spec.x, 0, spec.z]}
      yaw={spec.yaw}
      scale={spec.height / 1.75}
      colors={colors}
      name={`${foreground ? 'foreground' : 'agent'}-${spec.id}${frozen ? '-frozen' : ''}`}
    />
  );
};

export const Protagonist25D = ({frame}: {frame: number}) => {
  const asset = getCharacterAsset('protagonist');
  const motion = sampleCharacterMotion(asset, frame);

  return (
    <CinematicFigure
      asset={asset}
      motion={motion}
      position={[PROTAGONIST.x, 0, PROTAGONIST.z]}
      yaw={PROTAGONIST.yaw}
      scale={PROTAGONIST.height / 1.75}
      colors={{top: CINEMA.protagonistCoat, bottom: '#20262c'}}
      name="protagonist-root"
    />
  );
};

/**
 * 中景/远景人群与前景遮挡人群共用同一套角色资产和表演接口。
 * 前景行人只在 S01/S02 起遮挡作用；他们的运动也只读 worldFrame，330 后冻结。
 */
export const Crowd25D = ({frame}: {frame: number}) => (
  <group name="crowd-25d">
    {CROWD.map((spec) => (
      <Agent25D key={spec.id} spec={spec} frame={frame} />
    ))}
    {FOREGROUND_PEDESTRIANS.map((spec) => (
      <Agent25D key={spec.id} spec={spec} frame={frame} foreground />
    ))}
  </group>
);
