import {useMemo} from 'react';
import type {AgentSpec} from '../../data/crowd';
import type {CharacterAsset, CharacterMotion} from '../../characters/types';
import {HUD} from './theme';

type Props = {
  readonly asset: CharacterAsset;
  readonly motion: CharacterMotion;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly height: number;
  readonly build: number;
  readonly role: 'protagonist' | 'target' | 'extra';
  readonly spec?: AgentSpec;
};

const tint = (
  role: Props['role'],
  asset: CharacterAsset,
  spec?: AgentSpec,
): {coat: string; trouser: string; skin: string; hair: string} => {
  if (role === 'target') {
    return {coat: '#6f4a30', trouser: '#17262d', skin: asset.skinColor, hair: '#241b18'};
  }
  if (role === 'protagonist') {
    return {coat: '#1a2026', trouser: '#101419', skin: asset.skinColor, hair: '#17191a'};
  }
  const coatByPalette = {
    warm: '#48392b',
    cool: '#253c47',
    dark: '#20282e',
    light: '#536571',
  } as const;
  return {
    coat: spec ? coatByPalette[spec.palette] : '#263a43',
    trouser: '#17232a',
    skin: asset.skinColor,
    hair: asset.hairColor,
  };
};

/**
 * HUD 风格的暗色角色。几何比例直接读 CharacterAsset，运动量直接读 CharacterMotion。
 * 层级保持 root / chest / neck / head 语义，与通用 CharacterFigure 一致，避免身高错位。
 */
export const HudFigure = ({asset, motion, x, z, yaw, height, build, role, spec}: Props) => {
  const p = asset.proportions;
  const colors = useMemo(() => tint(role, asset, spec), [role, asset, spec]);
  const scale = height / asset.height;
  const accent = role === 'target' ? HUD.amber : role === 'protagonist' ? HUD.cyan : HUD.cyanSoft;
  const coatLength = asset.outfit === 'longcoat' ? p.torsoLength * 1.8 : asset.outfit === 'coat' ? p.torsoLength * 1.4 : p.torsoLength * 1.08;
  const coatCenterY = -p.torsoLength * 0.32 - coatLength * 0.22;

  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]} scale={[scale, scale, scale]}>
      <group position={[0, motion.rootY, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <circleGeometry args={[0.32 * build, 18]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.42} />
        </mesh>
        {role !== 'extra' ? (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
            <ringGeometry args={[0.28, 0.33 * build, 28]} />
            <meshBasicMaterial color={accent} transparent opacity={role === 'target' ? 0.5 : 0.28} side={2} />
          </mesh>
        ) : null}
        {/* 腿：世界高度 legY；髋部为枢轴 */}
        {[-1, 1].map((side) => (
          <group key={`leg-${side}`} position={[side * p.legX, p.legY, 0]} rotation={[side < 0 ? motion.legL : motion.legR, 0, 0]}>
            <mesh position={[0, -p.legLength / 2, 0]}>
              <capsuleGeometry args={[p.torsoRadius * 0.3, p.legLength * 0.78, 3, 5]} />
              <meshStandardMaterial color={colors.trouser} roughness={0.8} metalness={0.1} />
            </mesh>
          </group>
        ))}

        {/* 躯干：chest 枢轴位于 torsoY，角色总高度由 neck/head 决定 */}
        <group position={[0, p.torsoY, 0]} rotation={[motion.chestPitch, 0, 0]} name="chest">
          <mesh scale={[1, 1, 0.78]}>
            <capsuleGeometry args={[p.torsoRadius * build, p.torsoLength * 0.86, 4, 8]} />
            <meshStandardMaterial
              color={colors.coat}
              roughness={0.58}
              metalness={0.22}
              emissive={accent}
              emissiveIntensity={role === 'extra' ? 0.02 : 0.06}
            />
          </mesh>
          <mesh position={[0, coatCenterY, 0.01]} scale={[1.08, 1, 0.9]}>
            <boxGeometry args={[p.shoulderX * 1.22, coatLength, p.torsoRadius * 1.28]} />
            <meshStandardMaterial color={colors.coat} roughness={0.72} metalness={0.12} />
          </mesh>
          <mesh position={[0, p.torsoLength * 0.23, p.torsoRadius * 0.83]}>
            <boxGeometry args={[p.shoulderX * 0.9, 0.012, 0.018]} />
            <meshBasicMaterial color={accent} transparent opacity={role === 'extra' ? 0.25 : 0.72} />
          </mesh>
          <mesh position={[0, p.torsoLength * 0.02, p.torsoRadius * 0.84]}>
            <circleGeometry args={[role === 'target' ? 0.013 : 0.022, 8]} />
            <meshBasicMaterial color={accent} transparent opacity={role === 'extra' ? 0.2 : role === 'target' ? 0.45 : 0.8} />
          </mesh>

          {role === 'target' ? (
            <>
              {[-1, 1].map((side) => (
                <mesh key={`lapel-${side}`} position={[side * 0.055, p.torsoLength * 0.12, p.torsoRadius * 0.85]} rotation={[0, 0, side * 0.18]}>
                  <boxGeometry args={[0.035, 0.3, 0.018]} />
                  <meshBasicMaterial color="#7a5334" transparent opacity={0.42} />
                </mesh>
              ))}
              <mesh position={[0, -p.torsoLength * 0.14, p.torsoRadius * 0.86]}>
                <boxGeometry args={[p.shoulderX * 1.3, 0.028, 0.018]} />
                <meshBasicMaterial color="#2a1c15" transparent opacity={0.7} />
              </mesh>
            </>
          ) : null}

          {/* 手臂：肩部枢轴，向下垂；群演读 armL/armR */}
          {[-1, 1].map((side) => (
            <group
              key={`arm-${side}`}
              position={[side * p.shoulderX, p.shoulderY - p.torsoY, 0]}
              rotation={[side < 0 ? motion.armL : motion.armR, 0, side * -0.08]}
            >
              <mesh position={[0, -p.armLength / 2, 0]}>
                <capsuleGeometry args={[p.torsoRadius * 0.2, p.armLength * 0.76, 3, 5]} />
                <meshStandardMaterial color={colors.coat} roughness={0.72} metalness={0.12} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 颈/头：neck 位于世界 1.44–1.50m，head 只做局部旋转 */}
        <group position={[0, p.neckY, 0]} rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
          <mesh position={[0, p.headY, 0]} scale={[0.86, 1.02, 0.9]}>
            <sphereGeometry args={[p.headRadius, 14, 12]} />
            <meshStandardMaterial color={colors.skin} emissive="#4a2a1e" emissiveIntensity={0.28} roughness={0.72} metalness={0.02} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={`eye-${side}`} position={[side * p.headRadius * 0.34, p.headY + 0.018, p.headRadius * 0.82]}>
              <mesh>
                <sphereGeometry args={[0.018, 8, 6]} />
                <meshBasicMaterial color={role === 'extra' ? '#7ca4b4' : '#e8fdff'} />
              </mesh>
              <mesh position={[0, 0, 0.012]}>
                <sphereGeometry args={[0.008, 6, 5]} />
                <meshBasicMaterial color="#07141a" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, p.headY - 0.05, p.headRadius * 0.84]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.024, 0.07, 6]} />
            <meshStandardMaterial color={colors.skin} roughness={0.8} />
          </mesh>

          {asset.hair === 'short' ? (
            <mesh position={[0, p.headY + p.headRadius * 0.52, -0.008]} scale={[1.02, 0.62, 1.03]}>
              <sphereGeometry args={[p.headRadius * 0.94, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color={colors.hair} roughness={0.9} />
            </mesh>
          ) : null}
          {asset.hair === 'shoulder' ? (
            <>
              <mesh position={[0, p.headY + p.headRadius * 0.66, -0.02]} scale={[1.05, 0.55, 1.08]}>
                <sphereGeometry args={[p.headRadius * 0.96, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                <meshStandardMaterial color={colors.hair} roughness={0.9} />
              </mesh>
              <mesh position={[0, p.headY - p.headRadius * 0.56, -p.headRadius * 0.42]} scale={[1.28, 1.7, 0.42]}>
                <boxGeometry args={[p.headRadius, p.headRadius, p.headRadius]} />
                <meshStandardMaterial color={colors.hair} roughness={0.92} />
              </mesh>
              {[-1, 1].map((side) => (
                <mesh
                  key={`hair-strand-${side}`}
                  position={[side * p.headRadius * 0.76, p.headY - p.headRadius * 0.86, p.headRadius * 0.22]}
                  scale={[0.3, 1.16, 0.38]}
                >
                  <boxGeometry args={[p.headRadius, p.headRadius * 1.7, p.headRadius]} />
                  <meshStandardMaterial color={colors.hair} roughness={0.9} />
                </mesh>
              ))}
            </>
          ) : null}
          {asset.hair === 'hood' ? (
            <mesh position={[0, p.headY + 0.03, -p.headRadius * 0.18]} scale={[1.2, 1.12, 1.1]}>
              <sphereGeometry args={[p.headRadius, 12, 9]} />
              <meshStandardMaterial color={colors.coat} roughness={0.85} />
            </mesh>
          ) : null}
          {asset.hair === 'cap' ? (
            <mesh position={[0, p.headY + p.headRadius * 0.62, 0]}>
              <cylinderGeometry args={[p.headRadius * 0.9, p.headRadius * 1.04, 0.06, 12]} />
              <meshStandardMaterial color="#1a2b33" roughness={0.8} />
            </mesh>
          ) : null}
        </group>
      </group>
    </group>
  );
};
