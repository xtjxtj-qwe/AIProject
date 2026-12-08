import {CROWD, PROTAGONIST, type AgentSpec} from '../../data/crowd';
import {sampleCharacterMotion} from '../../characters/performance';
import {getCharacterAsset, type CharacterId} from '../../characters/types';
import {worldFrame} from '../../lib/freeze';
import {LP_EXTRAS, LP_GROUND_HEIGHT} from './layout';
import {LowPolyFigure, type LowPolyColors} from './LowPolyFigure';
import {LOWPOLY, LOWPOLY_PALETTES} from './theme';

const assetFor = (spec: AgentSpec): CharacterId => (spec.isTarget ? 'target' : spec.archetype);

const colorsFor = (spec: AgentSpec): LowPolyColors => {
  if (spec.isTarget) {
    return {
      coat: LOWPOLY.targetCoat,
      coatDark: LOWPOLY.targetCoatLight,
      trouser: LOWPOLY.targetTrouser,
      skin: LOWPOLY.targetSkin,
      hair: LOWPOLY.targetHair,
      accent: LOWPOLY.ochreLight,
    };
  }
  const palette = LOWPOLY_PALETTES[spec.palette];
  return {
    coat: palette.coat,
    coatDark: palette.trouser,
    trouser: palette.trouser,
    skin: palette.skin,
    hair: palette.hair,
    accent: palette.accent,
  };
};

const Agent = ({spec, frame}: {spec: AgentSpec; frame: number}) => {
  const asset = getCharacterAsset(assetFor(spec));
  // 非主角只读 worldFrame：330 后世界帧停住，每个人保持自己的步态瞬间。
  const motion = sampleCharacterMotion(asset, worldFrame(frame), {
    stepPhase: spec.stepPhase,
    cadence: spec.cadence,
  });
  return (
    <LowPolyFigure
      name={`lowpoly-${spec.id}`}
      asset={asset}
      motion={motion}
      position={[spec.x, LP_GROUND_HEIGHT(spec.x, spec.z), spec.z]}
      yaw={spec.yaw}
      scale={spec.height / asset.height}
      colors={colorsFor(spec)}
    />
  );
};

/** 主角只读真实 frame：330 后仍按 performance.ts 眨眼、转眼、转头、抬头。 */
export const LowPolyProtagonist = ({frame}: {frame: number}) => {
  const asset = getCharacterAsset('protagonist');
  const motion = sampleCharacterMotion(asset, frame, {stepPhase: 0.18, cadence: 1.35});
  return (
    <LowPolyFigure
      name="lowpoly-protagonist"
      asset={asset}
      motion={motion}
      position={[PROTAGONIST.x, LP_GROUND_HEIGHT(PROTAGONIST.x, PROTAGONIST.z), PROTAGONIST.z]}
      yaw={PROTAGONIST.yaw}
      colors={{
        coat: LOWPOLY.protagonistCoat,
        coatDark: LOWPOLY.protagonistCoatDark,
        trouser: LOWPOLY.protagonistTrouser,
        skin: LOWPOLY.protagonistSkin,
        hair: LOWPOLY.protagonistHair,
        accent: '#6f8f8b',
      }}
    />
  );
};

export const LowPolyCrowd = ({frame}: {frame: number}) => (
  <group name="lowpoly-crowd">
    {CROWD.map((spec) => (
      <Agent key={spec.id} spec={spec} frame={frame} />
    ))}
    {LP_EXTRAS.map((spec) => (
      <Agent key={spec.id} spec={spec} frame={frame} />
    ))}
    <LowPolyProtagonist frame={frame} />
  </group>
);
