import {CloseupPortrait} from './CloseupPortrait';
import type {CloseupMotion} from './performance';

/**
 * VISUAL-08 的主角近景：整身 Canvas 肖像 bust 放在既有 2.5D 城市里。
 * 角色 1.78m，头高 0.256m，约 6.95 头身；头、颈、肩胸在同一张画布上，
 * 避免 2.5D 头和 3D 身体之间的接缝。
 */
export const CloseupProtagonist = ({
  motion,
  viewYaw = -0.18,
}: {
  motion: CloseupMotion;
  viewYaw?: number;
}) => {
  return (
    <group position={[0.78, 0, 1.25]} name="visual08-protagonist">
      {/* 整身 2.5D bust：头、脖子、肩胸在同一张画布上。
          只让画布随头做很小的整体倾斜，避免肩线被 3D 头颈接缝切断。 */}
      <group
        position={[0, 1.498, 0]}
        rotation={[motion.headPitch * 0.45, motion.headYaw * 0.55, motion.headRoll * 0.5]}
      >
        <group position={[0, 0, 0.05]}>
          <CloseupPortrait motion={motion} viewYaw={viewYaw} />
        </group>
      </group>
    </group>
  );
};
