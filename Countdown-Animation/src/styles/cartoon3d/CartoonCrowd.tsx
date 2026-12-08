import {CROWD, PROTAGONIST, type AgentSpec} from '../../data/crowd';
import {sampleCharacterMotion} from '../../characters/performance';
import {getCharacterAsset, type CharacterId} from '../../characters/types';
import {worldFrame} from '../../lib/freeze';
import {isoGroundHeight, ISO_EXTRAS} from '../isometric/data';
import {CartoonFigure, type CartoonColors} from './CartoonFigure';
import {CARTOON, CROWD_PALETTE} from './theme';

const assetFor = (spec: AgentSpec): CharacterId => (spec.isTarget ? 'target' : spec.archetype);

const paletteFor = (spec: AgentSpec): CartoonColors => {
  if (spec.isTarget) {
    return {top: CARTOON.targetCoat, bottom: CARTOON.targetBottom, hair: CARTOON.targetHair};
  }
  return CROWD_PALETTE[spec.palette];
};

const CartoonAgent = ({spec, frame}: {spec: AgentSpec; frame: number}) => {
  const asset = getCharacterAsset(assetFor(spec));
  // 330 之后非主角全部冻结在同一世界帧。
  const motionFrame = worldFrame(frame);
  const motion = sampleCharacterMotion(asset, motionFrame, {
    stepPhase: spec.stepPhase,
    cadence: spec.cadence,
  });
  const ground = isoGroundHeight(spec.x, spec.z);
  return (
    <CartoonFigure
      name={`cartoon-${spec.id}`}
      asset={asset}
      motion={motion}
      position={[spec.x, ground, spec.z]}
      yaw={spec.yaw}
      scale={spec.height / asset.height}
      colors={paletteFor(spec)}
    />
  );
};

/** 主角不冻结：仍按 ASSET-01 / performance.ts 在 330 之后继续眨眼、转头、抬头。 */
export const CartoonProtagonist = ({frame}: {frame: number}) => {
  const asset = getCharacterAsset('protagonist');
  const motion = sampleCharacterMotion(asset, frame, {stepPhase: 0.18, cadence: 1.35});
  return (
    <CartoonFigure
      name="cartoon-protagonist"
      asset={asset}
      motion={motion}
      position={[PROTAGONIST.x, isoGroundHeight(PROTAGONIST.x, PROTAGONIST.z), PROTAGONIST.z]}
      yaw={PROTAGONIST.yaw}
      colors={{
        top: CARTOON.protagonistCoat,
        bottom: CARTOON.protagonistBottom,
        hair: CARTOON.protagonistHair,
      }}
    />
  );
};

export const CartoonCrowd = ({frame}: {frame: number}) => (
  <group name="cartoon-crowd">
    {CROWD.map((spec) => (
      <CartoonAgent key={spec.id} spec={spec} frame={frame} />
    ))}
    {ISO_EXTRAS.slice(0, 5).map((spec) => (
      <CartoonAgent key={spec.id} spec={spec} frame={frame} />
    ))}
    <CartoonProtagonist frame={frame} />
  </group>
);
