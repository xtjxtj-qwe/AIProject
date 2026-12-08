import type {CharacterAsset, CharacterMotion} from '../../characters/types';

export type CartoonColors = {
  readonly top?: string;
  readonly bottom?: string;
  readonly skin?: string;
  readonly hair?: string;
  readonly accent?: string;
};

type Props = {
  readonly asset: CharacterAsset;
  readonly motion: CharacterMotion;
  readonly position?: readonly [number, number, number];
  readonly yaw?: number;
  readonly scale?: number;
  readonly colors?: CartoonColors;
  readonly name?: string;
};

/**
 * 风格化 3D 卡通角色：
 * - 约 4.5 头身、头略大、胶囊四肢、圆肩；
 * - 只用 ASSET-01 的 CharacterAsset + CharacterMotion，不在渲染层读 frame；
 * - 330 之后是否冻结由调用方决定。
 */
export const CartoonFigure = ({
  asset,
  motion,
  position = [0, 0, 0],
  yaw = 0,
  scale,
  colors,
  name,
}: Props) => {
  const finalScale = scale ?? asset.height / 1.78;
  const top = colors?.top ?? asset.topColor;
  const bottom = colors?.bottom ?? asset.bottomColor;
  const skin = colors?.skin ?? asset.skinColor;
  const hair = colors?.hair ?? asset.hairColor;
  const accent = colors?.accent ?? asset.accentColor;
  const headR = 0.2;
  const hip = 0.86;
  const shoulderY = 1.36;
  const neckY = 1.47;
  const headCenter = neckY + headR * 0.8;
  const torsoW = 0.24 * asset.build;
  const coatLength = asset.outfit === 'longcoat' ? 0.54 : asset.outfit === 'coat' ? 0.37 : 0.26;

  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, yaw, 0]} scale={finalScale} name={name}>
      {/* 腿 */}
      {[1, -1].map((side) => {
        const swing = side === 1 ? motion.legR : motion.legL;
        return (
          <group key={`leg-${side}`} position={[side * 0.1, hip, 0]} rotation={[swing, 0, 0]}>
            <mesh castShadow position={[0, -0.4, 0]}>
              <capsuleGeometry args={[0.075, 0.62, 6, 10]} />
              <meshToonMaterial color={bottom} />
            </mesh>
            <mesh castShadow position={[0, -0.8, 0.055]}>
              <boxGeometry args={[0.16, 0.1, 0.26]} />
              <meshToonMaterial color="#20262b" />
            </mesh>
          </group>
        );
      })}

      <group position={[0, 0, 0]} rotation={[motion.chestPitch, 0, 0]}>
        {/* 躯干与外套 */}
        <mesh castShadow position={[0, 1.12, 0]}>
          <capsuleGeometry args={[torsoW, 0.34, 7, 12]} />
          <meshToonMaterial color={top} />
        </mesh>
        <mesh castShadow position={[0, 0.87, 0]} scale={[1.18, coatLength * 2.6, 1.1]}>
          <cylinderGeometry args={[torsoW * 0.98, torsoW * 1.26, 0.26, 8]} />
          <meshToonMaterial color={top} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[torsoW * 2.05, 0.08, torsoW * 1.3]} />
          <meshToonMaterial color={accent} />
        </mesh>

        {/* 手臂 */}
        {[1, -1].map((side) => {
          const swing = side === 1 ? motion.armR : motion.armL;
          return (
            <group key={`arm-${side}`} position={[side * torsoW * 1.28, shoulderY, 0]} rotation={[swing, 0, side * 0.1]}>
              <mesh castShadow position={[0, -0.28, 0]}>
                <capsuleGeometry args={[0.062, 0.44, 5, 9]} />
                <meshToonMaterial color={top} />
              </mesh>
              <mesh castShadow position={[0, -0.55, 0.01]}>
                <sphereGeometry args={[0.055, 9, 8]} />
                <meshToonMaterial color={skin} />
              </mesh>
            </group>
          );
        })}

        {/* 颈 + 头 */}
        <mesh position={[0, neckY - 0.03, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 0.12, 8]} />
          <meshToonMaterial color={skin} />
        </mesh>
        <group position={[0, headCenter, 0]} rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
          <mesh castShadow scale={[1, 1.03, 0.96]}>
            <sphereGeometry args={[headR, 18, 14]} />
            <meshToonMaterial color={skin} />
          </mesh>

          {/* 眼睛：大眼白 + 深色瞳孔，眨眼由 motion.blink 驱动 */}
          {[1, -1].map((side) => {
            const eyeOpen = Math.max(0.08, 1 - motion.blink);
            return (
              <group key={`eye-${side}`} position={[side * headR * 0.33, headR * 0.04, headR * 0.88]}>
                <mesh scale={[1, eyeOpen, 0.52]}>
                  <sphereGeometry args={[headR * 0.23, 14, 12]} />
                  <meshBasicMaterial color="#fffdf0" />
                </mesh>
                <mesh position={[side * headR * 0.02 + motion.eyeShift * headR * 0.07, 0, headR * 0.12]} scale={[1, Math.max(0.12, eyeOpen), 0.62]}>
                  <sphereGeometry args={[headR * 0.095, 10, 8]} />
                  <meshBasicMaterial color="#1c262c" />
                </mesh>
                {asset.id === 'target' ? (
                  <mesh position={[0, headR * 0.27, headR * 0.13]} rotation={[0, 0, side * -0.08]}>
                    <boxGeometry args={[headR * 0.28, headR * 0.035, headR * 0.05]} />
                    <meshBasicMaterial color={hair} />
                  </mesh>
                ) : null}
              </group>
            );
          })}

          {/* 鼻与嘴 */}
          <mesh position={[0, -headR * 0.05, headR * 1.02]}>
            <sphereGeometry args={[headR * 0.06, 8, 6]} />
            <meshToonMaterial color="#a77d66" />
          </mesh>
          <mesh position={[0, -headR * 0.32, headR * 1.0]}>
            <boxGeometry args={[headR * 0.34, headR * 0.07, headR * 0.06]} />
            <meshBasicMaterial color="#6e3d38" />
          </mesh>

          {/* 头发 */}
          {asset.hair === 'shoulder' ? (
            <>
              <mesh castShadow position={[0, headR * 0.1, -headR * 0.08]} scale={[1.04, 1, 1.02]}>
                <sphereGeometry args={[headR, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshToonMaterial color={hair} />
              </mesh>
              <mesh castShadow position={[0, -headR * 0.7, -headR * 0.5]}>
                <boxGeometry args={[headR * 1.85, headR * 2.3, headR * 0.5]} />
                <meshToonMaterial color={hair} />
              </mesh>
              {[1, -1].map((side) => (
                <mesh key={`hair-side-${side}`} castShadow position={[side * headR * 0.88, -headR * 0.45, 0]}>
                  <boxGeometry args={[headR * 0.28, headR * 2.05, headR * 0.8]} />
                  <meshToonMaterial color={hair} />
                </mesh>
              ))}
            </>
          ) : asset.hair === 'cap' ? (
            <>
              <mesh castShadow position={[0, headR * 0.4, 0]}>
                <sphereGeometry args={[headR * 1.03, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshToonMaterial color={top} />
              </mesh>
              <mesh position={[0, headR * 0.18, headR * 0.78]}>
                <boxGeometry args={[headR * 1.65, headR * 0.09, headR * 0.6]} />
                <meshToonMaterial color={top} />
              </mesh>
            </>
          ) : asset.hair === 'hood' ? (
            <mesh castShadow position={[0, headR * 0.1, -headR * 0.1]} scale={[1.08, 1.04, 1]}>
              <sphereGeometry args={[headR, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshToonMaterial color={top} />
            </mesh>
          ) : (
            <>
              <mesh castShadow position={[0, headR * 0.14, -headR * 0.06]} scale={[1.03, 1, 1.01]}>
                <sphereGeometry args={[headR, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshToonMaterial color={hair} />
              </mesh>
            </>
          )}
        </group>
      </group>

      {/* 配饰：只用简单色块，保留角色区分 */}
      {asset.accessory === 'backpack' ? (
        <mesh castShadow position={[0, 1.08, -0.2]}>
          <boxGeometry args={[0.3, 0.4, 0.18]} />
          <meshToonMaterial color={accent} />
        </mesh>
      ) : asset.accessory === 'bag' ? (
        <mesh castShadow position={[0.2, 0.96, 0.08]}>
          <boxGeometry args={[0.15, 0.2, 0.11]} />
          <meshToonMaterial color={accent} />
        </mesh>
      ) : asset.accessory === 'scarf' ? (
        <mesh position={[0, 1.42, 0.02]}>
          <boxGeometry args={[0.28, 0.08, 0.2]} />
          <meshToonMaterial color={accent} />
        </mesh>
      ) : null}
    </group>
  );
};
