import {useMemo} from 'react';
import {DoubleSide, type Texture} from 'three';
import type {CharacterAsset, CharacterMotion} from '../../characters/types';
import {createShadowTexture} from './textures';

type CharacterColors = {
  readonly top?: string;
  readonly bottom?: string;
  readonly skin?: string;
  readonly hair?: string;
};

type CinematicFigureProps = {
  readonly asset: CharacterAsset;
  readonly motion: CharacterMotion;
  readonly position?: readonly [number, number, number];
  readonly yaw?: number;
  readonly scale?: number;
  readonly colors?: CharacterColors;
  readonly name?: string;
};

let sharedShadow: Texture | null = null;
const getShadow = (): Texture => {
  if (!sharedShadow) sharedShadow = createShadowTexture(0.46);
  return sharedShadow;
};

/**
 * 2.5D 电影动画的角色层。
 * 仍然只消费 CharacterAsset + CharacterMotion；没有在渲染层读 frame 做二次表演。
 * 和 ASSET-01 的占位几何体相比，增加了肩线、外套下摆、面部、头发层次、手/鞋与接触阴影，
 * 但仍保持低成本：所有部件都是 Three.js 原生几何体，不加载外部模型。
 */
export const CinematicFigure = ({
  asset,
  motion,
  position = [0, 0, 0],
  yaw = 0,
  scale,
  colors,
  name,
}: CinematicFigureProps) => {
  const p = asset.proportions;
  const finalScale = scale ?? asset.height / 1.75;
  const top = colors?.top ?? asset.topColor;
  const bottom = colors?.bottom ?? asset.bottomColor;
  const skin = colors?.skin ?? asset.skinColor;
  const hair = colors?.hair ?? asset.hairColor;
  const eyeOpen = Math.max(0.06, 1 - motion.blink);
  const shadow = useMemo(getShadow, []);
  const coatLength =
    asset.outfit === 'longcoat' ? 0.82 : asset.outfit === 'coat' ? 0.58 : asset.outfit === 'jacket' ? 0.34 : 0.28;
  const coatY = p.torsoY - 0.18 - coatLength * 0.15;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, yaw, 0]}
      scale={finalScale}
      name={name ?? `${asset.id}-root`}
    >
      {/* 接触阴影：贴地、跟随角色，330 后不额外漂移。 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} renderOrder={1}>
        <planeGeometry args={[0.86, 1.22]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={0.72} />
      </mesh>

      <group position={[0, motion.rootY, 0]} name="root-offset">
        <group rotation={[motion.chestPitch, 0, 0]} name="chest">
          {/* 肩线与躯干：上窄下宽，避免胶囊体的玩具感。 */}
          <mesh castShadow position={[0, p.shoulderY - 0.04, 0]} name="shoulders">
            <capsuleGeometry args={[p.torsoRadius * 0.96 * asset.build, p.shoulderX * 1.42, 5, 10]} />
            <meshStandardMaterial color={top} roughness={0.82} metalness={0.02} />
          </mesh>
          <mesh castShadow position={[0, p.torsoY, 0]} name="torso">
            <cylinderGeometry
              args={[
                p.torsoRadius * 0.88 * asset.build,
                p.torsoRadius * 1.18 * asset.build,
                p.torsoLength * 1.08,
                12,
                1,
              ]}
            />
            <meshStandardMaterial color={top} roughness={0.82} metalness={0.02} />
          </mesh>
          {asset.outfit === 'longcoat' || asset.outfit === 'coat' ? (
            <mesh position={[0, p.shoulderY - 0.07, p.torsoRadius * 0.83]}>
              <boxGeometry args={[p.torsoRadius * 1.8, 0.055, 0.032]} />
              <meshStandardMaterial color={asset.accentColor} roughness={0.8} />
            </mesh>
          ) : null}

          {/* 外套下摆与门襟。 */}
          <mesh castShadow position={[0, coatY, 0.005]}>
            <cylinderGeometry
              args={[
                p.torsoRadius * 1.1 * asset.build,
                p.torsoRadius * 1.34 * asset.build,
                coatLength,
                12,
                1,
                true,
              ]}
            />
            <meshStandardMaterial color={top} roughness={0.86} side={DoubleSide} />
          </mesh>
          {asset.outfit === 'longcoat' || asset.outfit === 'coat' ? (
            <>
              <mesh
                position={[0, p.torsoY - p.torsoLength * 0.36, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[p.torsoRadius * 1.18 * asset.build, 0.016, 7, 20]} />
                <meshStandardMaterial color="#3a2a23" roughness={0.86} />
              </mesh>
              {asset.id === 'target' ? (
                <mesh position={[0, p.torsoY - p.torsoLength * 0.36, p.torsoRadius * 1.2]}>
                  <boxGeometry args={[0.038, 0.03, 0.012]} />
                  <meshStandardMaterial color="#d8b26a" metalness={0.6} roughness={0.3} />
                </mesh>
              ) : null}
            </>
          ) : null}
          <mesh position={[0, p.torsoY - 0.02, p.torsoRadius * 0.94]} rotation={[0.03, 0, 0]}>
            <boxGeometry args={[p.torsoRadius * 0.06, p.torsoLength * 0.92, 0.012]} />
            <meshStandardMaterial color={asset.accentColor} roughness={0.8} />
          </mesh>

          {/* 手臂：上臂、前臂与手；肩部枢轴仍可被 motion.armL/armR 驱动。 */}
          {[1, -1].map((side) => {
            const arm = side === 1 ? motion.armR : motion.armL;
            return (
              <group
                key={`arm-${side}`}
                position={[side * p.shoulderX * asset.build, p.shoulderY, 0]}
                rotation={[arm, 0, side * 0.08]}
              >
                <mesh castShadow position={[0, -p.armLength * 0.36, 0]}>
                  <capsuleGeometry args={[0.058, p.armLength * 0.52, 4, 8]} />
                  <meshStandardMaterial color={top} roughness={0.86} />
                </mesh>
                <mesh castShadow position={[0, -p.armLength * 0.72, 0.012]}>
                  <capsuleGeometry args={[0.046, p.armLength * 0.38, 4, 8]} />
                  <meshStandardMaterial color={top} roughness={0.86} />
                </mesh>
                <mesh position={[0, -p.armLength * 0.86, 0.014]}>
                  <cylinderGeometry args={[0.052, 0.052, 0.022, 12]} />
                  <meshStandardMaterial color={top} roughness={0.82} />
                </mesh>
                <mesh castShadow position={[0, -p.armLength * 0.94, 0.018]} scale={[0.82, 1, 0.8]}>
                  <sphereGeometry args={[0.046, 18, 14]} />
                  <meshStandardMaterial color={skin} roughness={0.72} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* 腿与鞋。髋点接在躯干下沿，脚底落在 y=0，避免半截腿埋进地面。 */}
        {[1, -1].map((side) => {
          const leg = side === 1 ? motion.legR : motion.legL;
          const hipY = p.torsoY - p.torsoLength * 0.52;
          return (
            <group key={`leg-${side}`} position={[side * p.legX, hipY, 0]} rotation={[leg, 0, 0]}>
              <mesh castShadow position={[0, -p.legLength * 0.45, 0]}>
                <capsuleGeometry args={[0.066, Math.max(0.2, p.legLength - 0.12), 4, 8]} />
                <meshStandardMaterial color={bottom} roughness={0.92} />
              </mesh>
              <mesh castShadow position={[0, -p.legLength * 0.9, 0.055]}>
                <boxGeometry args={[0.15, 0.065, 0.28]} />
                <meshStandardMaterial color="#171b1f" roughness={0.58} metalness={0.08} />
              </mesh>
            </group>
          );
        })}

        <group position={[0, p.neckY, 0]} name="neck">
          <mesh castShadow position={[0, 0.035, 0]}>
            <cylinderGeometry args={[p.headRadius * 0.34, p.headRadius * 0.42, 0.12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.76} />
          </mesh>
          <group rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
            <mesh castShadow position={[0, p.headY, 0]} scale={[0.88, 1.02, 0.84]}>
              <sphereGeometry args={[p.headRadius, 22, 18]} />
              <meshStandardMaterial color={skin} roughness={0.72} />
            </mesh>
            {[1, -1].map((side) => (
              <mesh key={`ear-${side}`} position={[side * p.headRadius * 0.84, p.headY, 0]} scale={[0.5, 0.8, 0.55]}>
                <sphereGeometry args={[p.headRadius * 0.34, 10, 8]} />
                <meshStandardMaterial color={skin} roughness={0.78} />
              </mesh>
            ))}
            {asset.id === 'target'
              ? [1, -1].map((side) => (
                  <mesh
                    key={`earring-${side}`}
                    position={[side * p.headRadius * 0.87, p.headY - p.headRadius * 0.32, 0.01]}
                  >
                    <sphereGeometry args={[0.008, 8, 6]} />
                    <meshStandardMaterial color="#d8b26a" metalness={0.7} roughness={0.28} />
                  </mesh>
                ))
              : null}

            {/* 头发先画在头部后面/顶部，不遮住眼睛和鼻梁。 */}
            <Hair asset={asset} hairColor={hair} headRadius={p.headRadius} headY={p.headY} topColor={top} />

            {/* 眉、眼、鼻、嘴：只做可读的最低限度。 */}
            {[1, -1].map((side) => (
              <group
                key={`eye-${side}`}
                position={[
                  side * p.headRadius * 0.35 + motion.eyeShift * 0.015,
                  p.headY + p.headRadius * 0.08,
                  p.headRadius * 0.79,
                ]}
              >
                <mesh scale={[1, eyeOpen * 0.68, 0.4]}>
                  <sphereGeometry args={[p.headRadius * 0.16, 12, 10]} />
                  <meshStandardMaterial color="#ddd4c7" roughness={0.52} />
                </mesh>
                <mesh position={[0.004, 0, p.headRadius * 0.10]} scale={[1, eyeOpen * 0.58, 0.32]}>
                  <sphereGeometry args={[p.headRadius * 0.072, 10, 8]} />
                  <meshStandardMaterial color="#11161a" roughness={0.34} />
                </mesh>
                <mesh position={[0, p.headRadius * 0.17, p.headRadius * 0.035]}>
                  <boxGeometry args={[p.headRadius * 0.33, 0.010, 0.012]} />
                  <meshStandardMaterial color="#2a201c" roughness={0.8} />
                </mesh>
              </group>
            ))}
            <mesh
              position={[0, p.headY - p.headRadius * 0.08, p.headRadius * 0.82]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[p.headRadius * 0.12, p.headRadius * 0.38, 8]} />
              <meshStandardMaterial color={skin} roughness={0.72} />
            </mesh>
            <mesh position={[0, p.headY - p.headRadius * 0.66, p.headRadius * 0.81]}>
              <boxGeometry args={[p.headRadius * 0.32, 0.012, 0.01]} />
              <meshStandardMaterial color={asset.id === 'target' ? '#8a5650' : '#6b4540'} roughness={0.7} />
            </mesh>
          </group>
        </group>

        <Accessory asset={asset} topColor={top} accentColor={asset.accentColor} p={p} />
      </group>
    </group>
  );
};

const Hair = ({
  asset,
  hairColor,
  headRadius,
  headY,
  topColor,
}: {
  asset: CharacterAsset;
  hairColor: string;
  headRadius: number;
  headY: number;
  topColor: string;
}) => {
  if (asset.hair === 'short') {
    return (
      <>
        {/* 高顶发盖：顶面盖住头皮，发际线落在眉毛上方，不形成黑色眼罩。 */}
        <mesh position={[0, headY + headRadius * 0.02, -0.004]} scale={[1.03, 1.0, 1.03]}>
          <sphereGeometry args={[headRadius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.34]} />
          <meshStandardMaterial color={hairColor} roughness={0.94} />
        </mesh>
        <mesh position={[0, headY - headRadius * 0.02, -headRadius * 0.72]}>
          <boxGeometry args={[headRadius * 1.35, headRadius * 1.2, 0.035]} />
          <meshStandardMaterial color={hairColor} roughness={0.94} />
        </mesh>
      </>
    );
  }
  if (asset.hair === 'shoulder') {
    return (
      <>
        <mesh position={[0, headY + headRadius * 0.02, -0.004]} scale={[1.03, 1.0, 1.03]}>
          <sphereGeometry args={[headRadius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
          <meshStandardMaterial color={hairColor} roughness={0.94} />
        </mesh>
        <mesh position={[0, headY - headRadius * 0.52, -headRadius * 0.62]}>
          <boxGeometry args={[headRadius * 2.05, headRadius * 2.85, headRadius * 0.48]} />
          <meshStandardMaterial color={hairColor} roughness={0.94} />
        </mesh>
        {[1, -1].map((side) => (
          <mesh key={`side-hair-${side}`} position={[side * headRadius * 0.9, headY - headRadius * 0.46, -0.02]}>
            <boxGeometry args={[headRadius * 0.27, headRadius * 2.5, headRadius * 0.62]} />
            <meshStandardMaterial color={hairColor} roughness={0.94} />
          </mesh>
        ))}
      </>
    );
  }
  if (asset.hair === 'cap') {
    return (
      <>
        <mesh position={[0, headY + headRadius * 0.44, 0]}>
          <cylinderGeometry args={[headRadius * 1.04, headRadius * 1.08, headRadius * 0.42, 16]} />
          <meshStandardMaterial color={topColor} roughness={0.9} />
        </mesh>
        <mesh position={[0, headY + headRadius * 0.28, headRadius * 0.73]}>
          <boxGeometry args={[headRadius * 1.86, headRadius * 0.09, headRadius * 0.72]} />
          <meshStandardMaterial color={topColor} roughness={0.9} />
        </mesh>
      </>
    );
  }
  return (
    <>
      <mesh position={[0, headY + headRadius * 0.24, -headRadius * 0.16]} scale={[1.14, 1.08, 0.92]}>
        <sphereGeometry args={[headRadius * 1.09, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color={topColor} roughness={0.96} />
      </mesh>
      <mesh position={[0, headY - headRadius * 0.68, -headRadius * 0.7]}>
        <boxGeometry args={[headRadius * 1.7, headRadius * 1.55, headRadius * 0.5]} />
        <meshStandardMaterial color={topColor} roughness={0.96} />
      </mesh>
    </>
  );
};

const Accessory = ({
  asset,
  topColor,
  accentColor,
  p,
}: {
  asset: CharacterAsset;
  topColor: string;
  accentColor: string;
  p: CharacterAsset['proportions'];
}) => {
  if (asset.accessory === 'bag') {
    return (
      <>
        <mesh position={[p.shoulderX * 0.7, p.torsoY + 0.06, p.torsoRadius * 0.96]} rotation={[0, 0, -0.52]}>
          <boxGeometry args={[0.018, p.torsoLength * 1.6, 0.014]} />
          <meshStandardMaterial color={accentColor} roughness={0.84} />
        </mesh>
        <mesh castShadow position={[p.shoulderX + 0.12, p.torsoY - 0.08, 0.01]}>
          <boxGeometry args={[0.17, 0.25, 0.095]} />
          <meshStandardMaterial color={accentColor} roughness={0.88} />
        </mesh>
      </>
    );
  }
  if (asset.accessory === 'backpack') {
    return (
      <>
        <mesh castShadow position={[0, p.torsoY + 0.04, -p.torsoRadius * 1.03]}>
          <boxGeometry args={[p.torsoRadius * 1.45, p.torsoLength * 0.86, p.torsoRadius * 0.62]} />
          <meshStandardMaterial color={accentColor} roughness={0.92} />
        </mesh>
        <mesh position={[0, p.torsoY + 0.2, -p.torsoRadius * 1.36]}>
          <boxGeometry args={[p.torsoRadius * 1.1, 0.045, 0.025]} />
          <meshStandardMaterial color={topColor} roughness={0.78} />
        </mesh>
      </>
    );
  }
  if (asset.accessory === 'scarf') {
    return (
      <>
        <mesh castShadow position={[0, p.neckY - 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[p.headRadius * 1.05, 0.038, 8, 18]} />
          <meshStandardMaterial color={accentColor} roughness={0.94} />
        </mesh>
        <mesh position={[p.headRadius * 0.65, p.torsoY + 0.02, p.torsoRadius * 0.84]}>
          <boxGeometry args={[0.08, 0.34, 0.022]} />
          <meshStandardMaterial color={accentColor} roughness={0.94} />
        </mesh>
      </>
    );
  }
  return null;
};
