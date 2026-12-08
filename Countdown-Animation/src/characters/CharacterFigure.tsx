import type {CharacterAsset, CharacterMotion} from './types';

type CharacterColors = {
  readonly top?: string;
  readonly bottom?: string;
  readonly skin?: string;
  readonly hair?: string;
};

type CharacterFigureProps = {
  readonly asset: CharacterAsset;
  readonly motion: CharacterMotion;
  readonly position?: readonly [number, number, number];
  readonly yaw?: number;
  readonly scale?: number;
  readonly colors?: CharacterColors;
  readonly name?: string;
};

/**
 * 通用角色渲染层：只消费 CharacterAsset + CharacterMotion。
 * 未来换成 2D 切片、Low Poly 或写实 glTF 时，替换本文件即可；身份与表演数据不变。
 * 节点命名保持 root / chest / neck / head，便于任何风格共用同一套枢轴语义。
 */
export const CharacterFigure = ({
  asset,
  motion,
  position = [0, 0, 0],
  yaw = 0,
  scale,
  colors,
  name,
}: CharacterFigureProps) => {
  const p = asset.proportions;
  const finalScale = scale ?? asset.height / 1.75;
  const top = colors?.top ?? asset.topColor;
  const bottom = colors?.bottom ?? asset.bottomColor;
  const skin = colors?.skin ?? asset.skinColor;
  const hairColor = colors?.hair ?? asset.hairColor;
  const eyeOpen = 1 - Math.min(1, motion.blink) * 0.9;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, yaw, 0]}
      scale={finalScale}
      name={name ?? `${asset.id}-root`}
    >
      <group position={[0, motion.rootY, 0]} name="root-offset">
        <group rotation={[motion.chestPitch, 0, 0]} name="chest">
          <mesh castShadow position={[0, p.torsoY, 0]} name="torso">
            <capsuleGeometry args={[p.torsoRadius * asset.build, p.torsoLength, 4, 10]} />
            <meshStandardMaterial color={top} roughness={0.88} />
          </mesh>

          {/* 服装识别：不追求建模，只保证剪影不同。 */}
          {asset.outfit === 'coat' ? (
            <mesh castShadow position={[0, p.torsoY - 0.3, 0]}>
              <boxGeometry args={[p.torsoRadius * 2.0 * asset.build, 0.42, 0.24]} />
              <meshStandardMaterial color={top} roughness={0.9} />
            </mesh>
          ) : null}
          {asset.outfit === 'longcoat' ? (
            <mesh castShadow position={[0, p.torsoY - 0.34, 0]}>
              <boxGeometry args={[p.torsoRadius * 2.1 * asset.build, 0.66, 0.25]} />
              <meshStandardMaterial color={top} roughness={0.92} />
            </mesh>
          ) : null}
          {asset.outfit === 'jacket' ? (
            <mesh castShadow position={[0, p.torsoY - 0.24, 0]}>
              <boxGeometry args={[p.torsoRadius * 2.15 * asset.build, 0.14, 0.24]} />
              <meshStandardMaterial color={asset.accentColor} roughness={0.85} />
            </mesh>
          ) : null}
          {asset.outfit === 'hoodie' ? (
            <mesh castShadow position={[0, p.torsoY - 0.18, 0.13]}>
              <boxGeometry args={[p.torsoRadius * 1.4, 0.16, 0.04]} />
              <meshStandardMaterial color={asset.accentColor} roughness={0.95} />
            </mesh>
          ) : null}

          {/* 手臂：本片主角固定下垂；群演绕肩摆动。 */}
          <group position={[p.shoulderX * asset.build, p.shoulderY, 0]} rotation={[motion.armR, 0, 0]}>
            <mesh castShadow position={[0, -p.armLength / 2, 0]}>
              <boxGeometry args={[0.08, p.armLength, 0.09]} />
              <meshStandardMaterial color={top} roughness={0.9} />
            </mesh>
          </group>
          <group position={[-p.shoulderX * asset.build, p.shoulderY, 0]} rotation={[motion.armL, 0, 0]}>
            <mesh castShadow position={[0, -p.armLength / 2, 0]}>
              <boxGeometry args={[0.08, p.armLength, 0.09]} />
              <meshStandardMaterial color={top} roughness={0.9} />
            </mesh>
          </group>
        </group>

        <group position={[0, p.neckY, 0]} name="neck">
          <group rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
            <mesh castShadow position={[0, p.headY, 0]} name="head-mesh">
              <sphereGeometry args={[p.headRadius, 20, 16]} />
              <meshStandardMaterial color={skin} roughness={0.72} />
            </mesh>

            {/* 眼睛：横移由 eyeShift，开合由 blink；没有真实眼球骨骼也能验收时点。 */}
            {[1, -1].map((side) => (
              <group key={`eye-${side}`} position={[side * 0.036 + motion.eyeShift * 0.012, p.headY - 0.025, p.headRadius * 0.87]}>
                <mesh scale={[1, eyeOpen * 0.72, 0.5]}>
                  <sphereGeometry args={[0.016, 12, 10]} />
                  <meshStandardMaterial color="#cfc6b8" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.011]} scale={[1, eyeOpen * 0.72, 0.4]}>
                  <sphereGeometry args={[0.008, 10, 8]} />
                  <meshStandardMaterial color="#0b0f13" roughness={0.3} />
                </mesh>
              </group>
            ))}

            {asset.hair === 'short' ? (
              <mesh position={[0, p.headY + 0.06, -0.005]}>
                <sphereGeometry args={[p.headRadius * 1.02, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color={hairColor} roughness={0.95} />
              </mesh>
            ) : null}
            {asset.hair === 'shoulder' ? (
              <>
                <mesh castShadow position={[0, p.headY + p.headRadius * 0.55, -p.headRadius * 0.35]} scale={[1.08, 0.62, 1.0]}>
                  <sphereGeometry args={[p.headRadius, 18, 14]} />
                  <meshStandardMaterial color={hairColor} roughness={0.94} />
                </mesh>
                <mesh castShadow position={[0, p.headY - 0.09, -0.075]}>
                  <boxGeometry args={[p.headRadius * 1.92, p.headRadius * 3.35, p.headRadius * 0.58]} />
                  <meshStandardMaterial color={hairColor} roughness={0.94} />
                </mesh>
                {[1, -1].map((side) => (
                  <mesh
                    key={`hair-side-${side}`}
                    castShadow
                    position={[side * p.headRadius * 1.04, p.headY - 0.16, 0.004]}
                  >
                    <boxGeometry args={[p.headRadius * 0.3, p.headRadius * 3.1, p.headRadius * 1.02]} />
                    <meshStandardMaterial color={hairColor} roughness={0.94} />
                  </mesh>
                ))}
              </>
            ) : null}
            {asset.hair === 'cap' ? (
              <>
                <mesh castShadow position={[0, p.headY + 0.09, 0]}>
                  <cylinderGeometry args={[p.headRadius * 1.02, p.headRadius * 1.02, 0.06, 16]} />
                  <meshStandardMaterial color={asset.accentColor} roughness={0.92} />
                </mesh>
                <mesh castShadow position={[0, p.headY + 0.07, p.headRadius * 0.72]}>
                  <boxGeometry args={[p.headRadius * 1.9, 0.015, p.headRadius * 0.9]} />
                  <meshStandardMaterial color={asset.accentColor} roughness={0.92} />
                </mesh>
              </>
            ) : null}
            {asset.hair === 'hood' ? (
              <mesh castShadow position={[0, p.headY + 0.015, -0.035]} scale={[1.1, 1.08, 0.82]}>
                <sphereGeometry args={[p.headRadius * 1.16, 18, 12]} />
                <meshStandardMaterial color={top} roughness={0.96} />
              </mesh>
            ) : null}
          </group>
        </group>

        {/* 腿：群演绕髋摆动；主角站立不迈步。 */}
        <group position={[p.legX, p.legY, 0]} rotation={[motion.legL, 0, 0]}>
          <mesh castShadow position={[0, -p.legLength / 2, 0]}>
            <boxGeometry args={[0.1, p.legLength, 0.11]} />
            <meshStandardMaterial color={bottom} roughness={0.95} />
          </mesh>
        </group>
        <group position={[-p.legX, p.legY, 0]} rotation={[motion.legR, 0, 0]}>
          <mesh castShadow position={[0, -p.legLength / 2, 0]}>
            <boxGeometry args={[0.1, p.legLength, 0.11]} />
            <meshStandardMaterial color={bottom} roughness={0.95} />
          </mesh>
        </group>

        {asset.accessory === 'bag' ? (
          <mesh castShadow position={[p.shoulderX + 0.09, p.torsoY - 0.08, 0.02]}>
            <boxGeometry args={[0.16, 0.24, 0.09]} />
            <meshStandardMaterial color={asset.accentColor} roughness={0.9} />
          </mesh>
        ) : null}
        {asset.accessory === 'backpack' ? (
          <mesh castShadow position={[0, p.torsoY + 0.02, -0.18]}>
            <boxGeometry args={[0.3, 0.38, 0.14]} />
            <meshStandardMaterial color={asset.accentColor} roughness={0.92} />
          </mesh>
        ) : null}
        {asset.accessory === 'scarf' ? (
          <mesh position={[0, p.neckY - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[p.headRadius * 0.9, 0.028, 8, 16]} />
            <meshStandardMaterial color={asset.accentColor} roughness={0.95} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};
