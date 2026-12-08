import {CharacterFigure} from '../characters/CharacterFigure';
import {sampleCharacterMotion} from '../characters/performance';
import {getCharacterAsset} from '../characters/types';
import {PROTAGONIST} from '../data/crowd';

/**
 * 主角占位 rig（ASSET-01 起由通用 CharacterFigure 承担）。
 * 节点语义仍是 root / chest / neck / head；表演只来自 performance.ts。
 * 未来 2D / glTF 版本只要消费同一个 CharacterMotion，就不需要改表演时点。
 */
export const Protagonist = ({frame}: {frame: number}) => {
  const asset = getCharacterAsset('protagonist');
  const motion = sampleCharacterMotion(asset, frame);

  return (
    <CharacterFigure
      asset={asset}
      motion={motion}
      position={[PROTAGONIST.x, 0, PROTAGONIST.z]}
      yaw={PROTAGONIST.yaw}
      scale={PROTAGONIST.height / 1.75}
      name="protagonist-root"
    />
  );
};
