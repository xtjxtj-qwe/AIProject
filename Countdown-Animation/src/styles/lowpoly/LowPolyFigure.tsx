import type {CharacterAsset, CharacterMotion} from '../../characters/types';
import {LOWPOLY} from './theme';

export type LowPolyColors = {
  readonly coat?: string;
  readonly coatDark?: string;
  readonly trouser?: string;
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
  readonly colors?: LowPolyColors;
  readonly name?: string;
};

const flat = (color: string, roughness = 0.9) => (
  <meshStandardMaterial color={color} flatShading roughness={roughness} metalness={0.01} />
);

/** 低多边形人物的头发轮廓；每个人物只保留可辨认的大形，不做发丝。 */
const Hair = ({
  style,
  color,
  headRadius,
  coat,
}: {
  style: CharacterAsset['hair'];
  color: string;
  headRadius: number;
  coat: string;
}) => {
  if (style === 'shoulder') {
    return (
      <group name="lowpoly-hair-shoulder">
        <mesh castShadow position={[0, 0.075, -0.005]} scale={[1.04, 0.94, 1.06]}>
          <sphereGeometry args={[headRadius, 6, 3, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          {flat(color)}
        </mesh>
        <mesh castShadow position={[0, -0.045, -0.085]} scale={[1.08, 1.45, 0.72]}>
          <icosahedronGeometry args={[headRadius * 0.92, 0]} />
          {flat(color)}
        </mesh>
        {[1, -1].map((side) => (
          <mesh key={`side-lock-${side}`} castShadow position={[side * headRadius * 0.86, -0.11, 0.0]} rotation={[0, 0, side * 0.12]}>
            <cylinderGeometry args={[0.035, 0.06, 0.31, 4, 1]} />
            {flat(color)}
          </mesh>
        ))}
      </group>
    );
  }
  if (style === 'cap') {
    return (
      <group name="lowpoly-hair-cap">
        <mesh castShadow position={[0, 0.075, -0.01]} scale={[1.02, 0.72, 1.0]}>
          <sphereGeometry args={[headRadius, 6, 3, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          {flat(color)}
        </mesh>
        <mesh castShadow position={[0, 0.04, headRadius * 0.72]}>
          <boxGeometry args={[headRadius * 1.55, 0.045, headRadius * 0.66]} />
          {flat(coat)}
        </mesh>
      </group>
    );
  }
  if (style === 'hood') {
    return (
      <group name="lowpoly-hair-hood">
        <mesh castShadow position={[0, 0.02, -0.06]} scale={[1.12, 1.12, 1.02]}>
          <icosahedronGeometry args={[headRadius * 0.98, 0]} />
          {flat(coat)}
        </mesh>
        <mesh castShadow position={[0, 0.08, 0.015]} scale={[1.02, 0.8, 1.03]}>
          <sphereGeometry args={[headRadius * 0.8, 6, 2, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          {flat(color)}
        </mesh>
      </group>
    );
  }
  return (
    <group name="lowpoly-hair-short">
      <mesh castShadow position={[0, 0.105, -0.008]} scale={[1.02, 0.68, 1.03]}>
        <sphereGeometry args={[headRadius, 6, 3, 0, Math.PI * 2, 0, Math.PI * 0.57]} />
        {flat(color)}
      </mesh>
      <mesh castShadow position={[-headRadius * 0.18, 0.13, headRadius * 0.7]} rotation={[0.35, 0.15, 0.2]}>
        <tetrahedronGeometry args={[headRadius * 0.24, 0]} />
        {flat(color)}
      </mesh>
    </group>
  );
};

/**
 * 统一低多边形人物语言：
 * - 头是二十面体，躯干是六边收分棱柱，四肢是五边棱柱；
 * - 所有造型靠“几何 + 切面”成立，不使用圆润胶囊或贴图；
 * - 动作值只来自 ASSET-01 的 CharacterMotion，渲染层不二次解释时间。
 */
export const LowPolyFigure = ({
  asset,
  motion,
  position = [0, 0, 0],
  yaw = 0,
  scale,
  colors,
  name,
}: Props) => {
  const finalScale = scale ?? asset.height / 1.78;
  const coat = colors?.coat ?? asset.topColor;
  const coatDark = colors?.coatDark ?? asset.accentColor;
  const trouser = colors?.trouser ?? asset.bottomColor;
  const skin = colors?.skin ?? asset.skinColor;
  const hair = colors?.hair ?? asset.hairColor;
  const accent = colors?.accent ?? asset.accentColor;

  const build = asset.build;
  const torsoW = 0.22 * build;
  const headR = 0.185;
  const hip = 0.84;
  const legX = 0.1 * build;
  const coatLength = asset.outfit === 'longcoat' ? 0.5 : asset.outfit === 'coat' ? 0.34 : asset.outfit === 'jacket' ? 0.24 : 0.27;
  const eyeOpen = Math.max(0.06, 1 - Math.min(1, motion.blink) * 0.94);
  const eyeX = motion.eyeShift * 0.012;

  return (
    <group position={[position[0], position[1] + motion.rootY, position[2]]} rotation={[0, yaw, 0]} scale={finalScale} name={name}>
      {/* 无阴影贴图环境里的多边形接地影：只服务空间归属，不参与叙事。 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.03]}>
        <circleGeometry args={[0.3, 6]} />
        <meshBasicMaterial color="#172326" transparent opacity={0.24} depthWrite={false} />
      </mesh>

      {/* 腿：髋关节独立，腿是支撑，不跟躯干转。 */}
      {[1, -1].map((side) => {
        const swing = side === 1 ? motion.legR : motion.legL;
        return (
          <group key={`leg-${side}`} position={[side * legX, hip, 0]} rotation={[swing, 0, side * 0.035]}>
            <mesh castShadow position={[0, -0.36, 0]}>
              <cylinderGeometry args={[0.06, 0.085, 0.71, 5, 1]} />
              {flat(trouser)}
            </mesh>
            <mesh castShadow position={[0, -0.735, 0.05]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.15, 0.095, 0.27]} />
              {flat(LOWPOLY.ink)}
            </mesh>
          </group>
        );
      })}

      <group position={[0, 0.98, 0]} rotation={[motion.chestPitch, 0, 0]} name="chest">
        {/* 躯干与外套下摆，全部是切面棱柱。 */}
        <mesh castShadow position={[0, 0.27, 0]} scale={[1, 1, 0.82]}>
          <cylinderGeometry args={[torsoW * 0.96, torsoW * 1.08, 0.54, 6, 1]} />
          {flat(coat)}
        </mesh>
        <mesh castShadow position={[0, 0.02, 0]} scale={[1.02, 1, 0.95]}>
          <cylinderGeometry args={[torsoW * 1.06, torsoW * 1.2, coatLength, 6, 1]} />
          {flat(coatDark)}
        </mesh>
        <mesh castShadow position={[0, 0.43, 0.01]} scale={[1.06, 1, 0.9]}>
          <cylinderGeometry args={[torsoW * 1.06, torsoW * 0.95, 0.1, 6, 1]} />
          {flat(accent)}
        </mesh>

        {/* 手臂：肩部为枢轴，摆动只绕 X 轴。 */}
        {[1, -1].map((side) => {
          const swing = side === 1 ? motion.armR : motion.armL;
          return (
            <group
              key={`arm-${side}`}
              position={[side * (torsoW + 0.055), 0.42, 0]}
              rotation={[swing, 0, side * 0.09]}
            >
              <mesh castShadow position={[0, -0.23, 0]}>
                <cylinderGeometry args={[0.048, 0.062, 0.44, 5, 1]} />
                {flat(coat)}
              </mesh>
              <mesh castShadow position={[0, -0.47, 0.01]}>
                <dodecahedronGeometry args={[0.055, 0]} />
                {flat(skin)}
              </mesh>
            </group>
          );
        })}

        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.062, 0.075, 0.1, 5, 1]} />
          {flat(skin)}
        </mesh>

        <group position={[0, 0.61, 0]} rotation={[motion.headPitch, motion.headYaw, 0]} name="head">
          <mesh castShadow scale={[0.94, 1.04, 0.9]}>
            <icosahedronGeometry args={[headR, 0]} />
            {flat(skin)}
          </mesh>

          {/* 眼睛：低面数三角眼白，眨眼只压缩纵向。 */}
          {[1, -1].map((side) => (
            <group key={`eye-${side}`} position={[side * headR * 0.34 + eyeX, headR * 0.04, headR * 0.81]}>
              <mesh scale={[1, eyeOpen, 1]}>
                <circleGeometry args={[headR * 0.145, 3]} />
                <meshBasicMaterial color="#f4eedb" side={2} />
              </mesh>
              <mesh position={[eyeX * 0.3, 0, 0.003]} scale={[1, eyeOpen, 1]}>
                <circleGeometry args={[headR * 0.062, 4]} />
                <meshBasicMaterial color="#1b2022" side={2} />
              </mesh>
            </group>
          ))}

          {/* 鼻、嘴只用小三角/楔块，不做表情系统。 */}
          <mesh position={[0, -headR * 0.08, headR * 0.92]} rotation={[0.2, 0.8, 0]}>
            <tetrahedronGeometry args={[headR * 0.12, 0]} />
            {flat('#a87d66')}
          </mesh>
          <mesh position={[0, -headR * 0.38, headR * 0.84]}>
            <boxGeometry args={[headR * 0.34, headR * 0.055, headR * 0.06]} />
            {flat('#6f403c')}
          </mesh>

          <Hair style={asset.hair} color={hair} headRadius={headR} coat={coat} />
        </group>

        {asset.accessory === 'scarf' ? (
          <mesh position={[0, 0.49, 0.015]}>
            <cylinderGeometry args={[0.12, 0.14, 0.09, 6, 1]} />
            {flat(accent)}
          </mesh>
        ) : null}
        {asset.accessory === 'bag' ? (
          <group>
            <mesh position={[0.19, 0.03, 0.06]} rotation={[0, 0, -0.28]}>
              <boxGeometry args={[0.035, 0.62, 0.045]} />
              {flat(accent)}
            </mesh>
            <mesh castShadow position={[0.25, -0.08, 0.1]}>
              <boxGeometry args={[0.13, 0.2, 0.22]} />
              {flat(accent)}
            </mesh>
          </group>
        ) : null}
        {asset.accessory === 'backpack' ? (
          <mesh castShadow position={[0, 0.28, -0.21]}>
            <cylinderGeometry args={[0.13, 0.17, 0.36, 4, 1]} />
            {flat(accent)}
          </mesh>
        ) : null}
      </group>
    </group>
  );
};
