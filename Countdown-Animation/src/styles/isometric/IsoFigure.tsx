import {useMemo} from 'react';
import type {CharacterAsset, CharacterMotion} from '../../characters/types';
import {createShadowTexture} from './textures';

export type IsoFigureColors = {
  readonly top?: string;
  readonly bottom?: string;
  readonly skin?: string;
  readonly hair?: string;
};

type IsoFigureProps = {
  readonly asset: CharacterAsset;
  readonly motion: CharacterMotion;
  readonly position?: readonly [number, number, number];
  readonly yaw?: number;
  readonly scale?: number;
  readonly colors?: IsoFigureColors;
  readonly name?: string;
};

let sharedShadow: ReturnType<typeof createShadowTexture> | null = null;
const getShadow = () => {
  if (!sharedShadow) sharedShadow = createShadowTexture(0.44);
  return sharedShadow;
};

/**
 * 等距版角色：低面数色块造型，但保留“头 / 躯干 / 四肢 / 服装轮廓”的可辨认结构。
 *
 * 仍然只消费 ASSET-01 的 `CharacterAsset + CharacterMotion`：
 * 渲染层不读 frame、不自己算动作，330 之后是否冻结由调用方（IsoCrowd）决定。
 */
export const IsoFigure = ({
  asset,
  motion,
  position = [0, 0, 0],
  yaw = 0,
  scale,
  colors,
  name,
}: IsoFigureProps) => {
  const p = asset.proportions;
  const finalScale = scale ?? asset.height / 1.75;
  const top = colors?.top ?? asset.topColor;
  const bottom = colors?.bottom ?? asset.bottomColor;
  const skin = colors?.skin ?? asset.skinColor;
  const hair = colors?.hair ?? asset.hairColor;
  const shadow = useMemo(getShadow, []);

  const hip = p.legLength;
  const at = (y: number) => y - hip;
  const eyeOpen = Math.max(0.08, 1 - motion.blink);
  const coatLength =
    asset.outfit === 'longcoat' ? 0.58 : asset.outfit === 'coat' ? 0.44 : asset.outfit === 'jacket' ? 0.26 : 0.24;
  const legWidth = p.legX * 1.2;
  const torsoWidth = p.torsoRadius * 2 * asset.build;

  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, yaw, 0]} scale={finalScale} name={name}>
      {/* 贴地软阴影：等距视角下这是“人站在地上”的主要读数，比实时阴影更稳。 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[0.92, 1.12]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={0.62} />
      </mesh>

      <group position={[0, motion.rootY, 0]}>
        {/* 腿 + 鞋 */}
        {[1, -1].map((side) => {
          const swing = side === 1 ? motion.legR : motion.legL;
          return (
            <group key={`leg-${side}`} position={[side * p.legX, hip, 0]} rotation={[swing, 0, 0]}>
              <mesh castShadow position={[0, -p.legLength / 2, 0]}>
                <boxGeometry args={[legWidth, p.legLength, legWidth * 1.1]} />
                <meshStandardMaterial color={bottom} roughness={0.94} flatShading />
              </mesh>
              <mesh castShadow position={[0, -p.legLength + 0.04, 0.05]}>
                <boxGeometry args={[legWidth * 1.1, 0.08, 0.24]} />
                <meshStandardMaterial color="#161b1f" roughness={0.7} flatShading />
              </mesh>
            </group>
          );
        })}

        <group position={[0, hip, 0]} rotation={[motion.chestPitch, 0, 0]} name="chest">
          {/* 外套下摆：六棱锥台，等距俯视时有明确的 A 字轮廓；上口比肩窄，手臂才不会被吞进衣服。 */}
          <mesh castShadow position={[0, at(hip + coatLength / 2 - 0.08), 0]}>
            <cylinderGeometry args={[torsoWidth * 0.46, torsoWidth * 0.64, coatLength, 6, 1]} />
            <meshStandardMaterial color={top} roughness={0.9} flatShading />
          </mesh>

          {/* 躯干 + 肩线 */}
          <mesh castShadow position={[0, at(p.torsoY), 0]}>
            <boxGeometry args={[torsoWidth * 0.96, p.torsoLength * 0.94, p.torsoRadius * 1.34]} />
            <meshStandardMaterial color={top} roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0, at(p.shoulderY + 0.015), 0]}>
            <boxGeometry args={[p.shoulderX * 2.02 * asset.build, 0.095, p.torsoRadius * 1.46]} />
            <meshStandardMaterial color={top} roughness={0.9} flatShading />
          </mesh>
          {/* 领口/围巾的色块：等距远看时靠这一条区分角色。 */}
          <mesh position={[0, at(p.shoulderY + 0.075), 0]}>
            <boxGeometry args={[p.shoulderX * 0.86 * asset.build, 0.07, p.torsoRadius * 1.24]} />
            <meshStandardMaterial color={asset.accentColor} roughness={0.92} flatShading />
          </mesh>

          {/* 手臂 */}
          {[1, -1].map((side) => {
            const swing = side === 1 ? motion.armR : motion.armL;
            return (
              <group
                key={`arm-${side}`}
                position={[side * p.shoulderX * asset.build, at(p.shoulderY), 0]}
                rotation={[swing, 0, side * 0.07]}
              >
                <mesh castShadow position={[0, -p.armLength / 2, 0]}>
                  <boxGeometry args={[0.082, p.armLength, 0.094]} />
                  <meshStandardMaterial color={top} roughness={0.92} flatShading />
                </mesh>
                <mesh castShadow position={[0, -p.armLength - 0.012, 0.004]}>
                  <boxGeometry args={[0.072, 0.092, 0.08]} />
                  <meshStandardMaterial color={skin} roughness={0.78} flatShading />
                </mesh>
              </group>
            );
          })}

          {/* 颈 + 头 */}
          <mesh position={[0, at(p.neckY + 0.02), 0]}>
            <boxGeometry args={[p.headRadius * 0.7, 0.1, p.headRadius * 0.7]} />
            <meshStandardMaterial color={skin} roughness={0.78} flatShading />
          </mesh>

          <group position={[0, at(p.neckY), 0]} rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
            <mesh castShadow position={[0, p.headY, 0]} scale={[0.94, 1.04, 0.9]}>
              <sphereGeometry args={[p.headRadius, 12, 10]} />
              <meshStandardMaterial color={skin} roughness={0.76} flatShading />
            </mesh>

            <Hair asset={asset} hairColor={hair} topColor={top} headRadius={p.headRadius} headY={p.headY} />

            {/* 眼睛：等距俯视下要略微凸出球面才看得见，眨眼仍用同一份 motion.blink。 */}
            {[1, -1].map((side) => (
              <mesh
                key={`eye-${side}`}
                position={[
                  side * p.headRadius * 0.34 + motion.eyeShift * 0.012,
                  p.headY + p.headRadius * 0.02,
                  p.headRadius * 0.94,
                ]}
                scale={[1, eyeOpen, 1]}
              >
                <boxGeometry args={[p.headRadius * 0.26, p.headRadius * 0.19, p.headRadius * 0.1]} />
                <meshStandardMaterial color="#141a1f" roughness={0.5} />
              </mesh>
            ))}
          </group>

          {/* Accessory 内部用的是“从脚底算起”的绝对高度，所以这里要抵消 chest 组的 hip 偏移。 */}
          <group position={[0, -hip, 0]}>
            <Accessory asset={asset} topColor={top} accentColor={asset.accentColor} />
          </group>
        </group>
      </group>
    </group>
  );
};

const Hair = ({
  asset,
  hairColor,
  topColor,
  headRadius,
  headY,
}: {
  asset: CharacterAsset;
  hairColor: string;
  topColor: string;
  headRadius: number;
  headY: number;
}) => {
  if (asset.hair === 'cap') {
    return (
      <>
        <mesh castShadow position={[0, headY + headRadius * 0.4, 0]}>
          <cylinderGeometry args={[headRadius * 0.98, headRadius * 1.04, headRadius * 0.42, 10]} />
          <meshStandardMaterial color={topColor} roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, headY + headRadius * 0.24, headRadius * 0.7]}>
          <boxGeometry args={[headRadius * 1.7, headRadius * 0.1, headRadius * 0.66]} />
          <meshStandardMaterial color={topColor} roughness={0.9} flatShading />
        </mesh>
      </>
    );
  }
  if (asset.hair === 'hood') {
    return (
      <>
        <mesh castShadow position={[0, headY + headRadius * 0.12, -headRadius * 0.12]} scale={[1.12, 1.06, 1.02]}>
          <sphereGeometry args={[headRadius, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={topColor} roughness={0.96} flatShading />
        </mesh>
        <mesh position={[0, headY - headRadius * 0.4, -headRadius * 0.72]}>
          <boxGeometry args={[headRadius * 1.5, headRadius * 1.3, headRadius * 0.4]} />
          <meshStandardMaterial color={topColor} roughness={0.96} flatShading />
        </mesh>
      </>
    );
  }
  if (asset.hair === 'shoulder') {
    return (
      <>
        <mesh castShadow position={[0, headY + headRadius * 0.02, -headRadius * 0.1]} scale={[1.04, 1.0, 1.04]}>
          <sphereGeometry args={[headRadius, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
          <meshStandardMaterial color={hairColor} roughness={0.95} flatShading />
        </mesh>
        {/* 肩长发：背后一整片 + 两侧，等距俯视下能明显区别于短发群演。 */}
        <mesh castShadow position={[0, headY - headRadius * 0.62, -headRadius * 0.5]}>
          <boxGeometry args={[headRadius * 2.0, headRadius * 2.5, headRadius * 0.52]} />
          <meshStandardMaterial color={hairColor} roughness={0.95} flatShading />
        </mesh>
        {[1, -1].map((side) => (
          <mesh key={`side-hair-${side}`} position={[side * headRadius * 0.86, headY - headRadius * 0.5, 0]}>
            <boxGeometry args={[headRadius * 0.3, headRadius * 2.2, headRadius * 0.9]} />
            <meshStandardMaterial color={hairColor} roughness={0.95} flatShading />
          </mesh>
        ))}
      </>
    );
  }
  return (
    <>
      <mesh castShadow position={[0, headY + headRadius * 0.02, -headRadius * 0.1]} scale={[1.02, 1.0, 1.02]}>
        <sphereGeometry args={[headRadius, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
        <meshStandardMaterial color={hairColor} roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, headY - headRadius * 0.1, -headRadius * 0.66]}>
        <boxGeometry args={[headRadius * 1.25, headRadius * 1.1, headRadius * 0.34]} />
        <meshStandardMaterial color={hairColor} roughness={0.95} flatShading />
      </mesh>
    </>
  );
};

const Accessory = ({
  asset,
  topColor,
  accentColor,
}: {
  asset: CharacterAsset;
  topColor: string;
  accentColor: string;
}) => {
  const p = asset.proportions;
  if (asset.accessory === 'bag') {
    return (
      <>
        <mesh position={[p.shoulderX * 0.5, p.torsoY - 0.02, p.torsoRadius * 0.8]} rotation={[0, 0, -0.34]}>
          <boxGeometry args={[0.026, p.torsoLength * 1.05, 0.026]} />
          <meshStandardMaterial color={accentColor} roughness={0.88} />
        </mesh>
        <mesh castShadow position={[p.shoulderX + 0.06, p.torsoY - 0.16, -0.02]}>
          <boxGeometry args={[0.13, 0.2, 0.09]} />
          <meshStandardMaterial color={accentColor} roughness={0.9} flatShading />
        </mesh>
      </>
    );
  }
  if (asset.accessory === 'backpack') {
    return (
      <mesh castShadow position={[0, p.torsoY + 0.02, -p.torsoRadius * 1.02]}>
        <boxGeometry args={[p.torsoRadius * 1.4, p.torsoLength * 0.82, p.torsoRadius * 0.6]} />
        <meshStandardMaterial color={accentColor} roughness={0.92} flatShading />
      </mesh>
    );
  }
  if (asset.accessory === 'scarf') {
    return (
      <>
        <mesh position={[0, p.shoulderY + 0.1, 0]}>
          <boxGeometry args={[p.shoulderX * 1.1, 0.1, p.torsoRadius * 1.36]} />
          <meshStandardMaterial color={accentColor} roughness={0.94} flatShading />
        </mesh>
        <mesh position={[p.headRadius * 0.6, p.torsoY + 0.06, p.torsoRadius * 0.82]}>
          <boxGeometry args={[0.09, 0.3, 0.03]} />
          <meshStandardMaterial color={accentColor} roughness={0.94} flatShading />
        </mesh>
      </>
    );
  }
  return <mesh position={[0, p.torsoY, p.torsoRadius * 0.72]}>
    <boxGeometry args={[0.03, p.torsoLength * 0.8, 0.02]} />
    <meshStandardMaterial color={topColor} roughness={0.86} />
  </mesh>;
};
