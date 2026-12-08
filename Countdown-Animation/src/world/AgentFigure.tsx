import {CharacterFigure} from '../characters/CharacterFigure';
import {sampleCharacterMotion} from '../characters/performance';
import {getCharacterAsset} from '../characters/types';
import {worldFrame} from '../lib/freeze';
import type {AgentSpec} from '../data/crowd';

const PALETTE: Record<AgentSpec['palette'], {body: string; legs: string}> = {
  warm: {body: '#7a5f52', legs: '#3d3330'},
  cool: {body: '#46586a', legs: '#2b323a'},
  dark: {body: '#2f343a', legs: '#22262b'},
  light: {body: '#9aa4ae', legs: '#4a5158'},
};

type AgentProps = {
  readonly spec: AgentSpec;
  readonly frame: number;
};

/**
 * 群演 / 目标女性：姿态由 worldFrame 驱动，330 后 worldFrame 恒定 → 冻结在各自相位。
 * 角色轮廓来自 character-assets.json 的 archetype，不再由本文件硬编码。
 */
export const AgentFigure = ({spec, frame}: AgentProps) => {
  const asset = getCharacterAsset(spec.archetype);
  const motion = sampleCharacterMotion(asset, frame, {
    stepPhase: spec.stepPhase,
    cadence: spec.cadence,
  });
  const colors = PALETTE[spec.palette];
  // 保留 worldFrame 读取，明确“冻结来自世界时钟”而不是组件内部状态。
  const frozen = worldFrame(frame) === worldFrame(449) && frame >= 330;

  return (
    <CharacterFigure
      asset={asset}
      motion={motion}
      position={[spec.x, 0, spec.z]}
      yaw={spec.yaw}
      scale={spec.height / 1.75}
      colors={{top: colors.body, bottom: colors.legs}}
      name={`agent-${spec.id}${frozen ? '-frozen' : ''}`}
    />
  );
};
