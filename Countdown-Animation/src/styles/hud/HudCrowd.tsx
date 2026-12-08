import {useCurrentFrame} from 'remotion';
import {CROWD, PROTAGONIST} from '../../data/crowd';
import {ISO_EXTRAS} from '../isometric/data';
import {sampleCharacterMotion} from '../../characters/performance';
import {getCharacterAsset} from '../../characters/types';
import {worldFrame} from '../../lib/freeze';
import {HudFigure} from './HudFigure';

/** 群演只消费 worldFrame；主角消费真实 frame —— 归零后前者冻结、后者继续表演。 */
export const HudCrowd = () => {
  const frame = useCurrentFrame();
  const frozenFrame = worldFrame(frame);
  // S03 起摄影机贴近目标女性，最近处的群演会以巨块压住画面；
  // 从锁定段落开始只保留有叙事作用的群演，近景让给主角与目标女性。
  const closeShot = frame >= 180;
  const soloShot = frame >= 390;
  const hiddenNearCamera = (id: string): boolean =>
    (closeShot && (id === 'c01' || id === 'c02' || id === 'c09')) || (frame >= 330 && id === 'c04');
  return (
    <group>
      {soloShot
        ? null
        : CROWD.filter((person) => !hiddenNearCamera(person.id)).map((person) => {
        const asset = getCharacterAsset(person.isTarget ? 'target' : person.archetype);
        return (
          <HudFigure
            key={`crowd-${person.id}`}
            asset={asset}
            motion={sampleCharacterMotion(asset, frozenFrame, {
              stepPhase: person.stepPhase,
              cadence: person.cadence,
            })}
            x={person.x}
            z={person.z}
            yaw={person.yaw}
            height={person.height}
            build={person.build}
            role={person.isTarget ? 'target' : 'extra'}
            spec={person}
          />
        );
      })}
      {closeShot
        ? null
        : ISO_EXTRAS.map((person) => {
            const asset = getCharacterAsset(person.archetype);
            return (
              <HudFigure
                key={`extra-${person.id}`}
                asset={asset}
                motion={sampleCharacterMotion(asset, frozenFrame, {stepPhase: person.stepPhase, cadence: person.cadence})}
                x={person.x}
                z={person.z}
                yaw={person.yaw}
                height={person.height}
                build={person.build}
                role="extra"
                spec={person}
              />
            );
          })}
      <HudFigure
        asset={getCharacterAsset('protagonist')}
        motion={sampleCharacterMotion(getCharacterAsset('protagonist'), frame)}
        x={PROTAGONIST.x}
        z={PROTAGONIST.z}
        yaw={PROTAGONIST.yaw}
        height={PROTAGONIST.height}
        build={PROTAGONIST.build}
        role="protagonist"
      />
    </group>
  );
};
