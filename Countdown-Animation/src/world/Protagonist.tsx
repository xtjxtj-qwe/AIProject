import {breathValue, partValue} from '../lib/performance';
import {PROTAGONIST} from '../data/crowd';
import {PLACEHOLDER} from '../theme/tokens';

/**
 * 主角占位 rig。刻意拆成可替换的部件组（root / chest / neck / head / eyes），
 * 未来换成 glTF 角色时，只需保持同名节点与同名驱动量（eyes / headYaw / headPitch / chest / blink）。
 * 注意：这里没有任何 useFrame，也没有真实时间 —— 动作全部来自 performance.ts 的帧区间表。
 */
export const Protagonist = ({frame}: {frame: number}) => {
  const breath = breathValue(frame);
  const eyes = partValue(frame, 'eyes');
  const headYaw = partValue(frame, 'headYaw');
  const headPitch = partValue(frame, 'headPitch');
  const chest = partValue(frame, 'chest');
  const blink = partValue(frame, 'blink');

  const yawRad = headYaw * 0.44; // ≈25°
  const pitchRad = headPitch * -0.32; // 负值 = 抬头
  const chestRad = chest * -0.07;
  const eyeOpen = 1 - Math.min(1, blink) * 0.9;
  const scale = PROTAGONIST.height / 1.75;

  return (
    <group
      position={[PROTAGONIST.x, 0, PROTAGONIST.z]}
      rotation={[0, PROTAGONIST.yaw, 0]}
      scale={scale}
      name="protagonist-root"
    >
      <group name="chest" rotation={[chestRad + breath * 0.006, 0, 0]}>
        <mesh castShadow position={[0, 1.17, 0]} name="torso">
          <capsuleGeometry args={[0.18 * PROTAGONIST.build, 0.5, 4, 10]} />
          <meshStandardMaterial color={PLACEHOLDER.protagonistCoat} roughness={0.88} />
        </mesh>
        {/* 手臂保持自然下垂，冻结段只有极轻微随躯干的变化 */}
        <mesh castShadow position={[0.22, 1.02, 0.02]} rotation={[0.06, 0, 0.05]}>
          <boxGeometry args={[0.08, 0.62, 0.09]} />
          <meshStandardMaterial color={PLACEHOLDER.protagonistCoat} roughness={0.9} />
        </mesh>
        <mesh castShadow position={[-0.22, 1.02, 0.02]} rotation={[0.06, 0, -0.05]}>
          <boxGeometry args={[0.08, 0.62, 0.09]} />
          <meshStandardMaterial color={PLACEHOLDER.protagonistCoat} roughness={0.9} />
        </mesh>
      </group>

      {/* 颈：所有头部动作的枢轴都在这里，保证转头时脖子与头一起动 */}
      <group position={[0, 1.5, 0]} name="neck">
        <group rotation={[pitchRad, yawRad, 0]} name="head">
          <mesh castShadow position={[0, 0.11, 0]} name="head-mesh">
            <sphereGeometry args={[0.115, 20, 16]} />
            <meshStandardMaterial color={PLACEHOLDER.protagonistSkin} roughness={0.72} />
          </mesh>
          {/* 短发 */}
          <mesh position={[0, 0.17, -0.01]}>
            <sphereGeometry args={[0.118, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#1d1f22" roughness={0.95} />
          </mesh>
          {/* 眼睛：xz 偏移由 eyes 驱动，y 缩放由 blink 驱动 */}
          {/* 眼睛：半球形嵌在面部（骨架占位）；y 缩放由 blink 驱动 */}
          <mesh position={[0.036 + eyes * 0.012, 0.085, 0.1]} scale={[1, eyeOpen * 0.72, 0.5]}>
            <sphereGeometry args={[0.016, 12, 10]} />
            <meshStandardMaterial color="#cfc6b8" roughness={0.5} />
          </mesh>
          <mesh position={[0.036 + eyes * 0.012, 0.085, 0.111]} scale={[1, eyeOpen * 0.72, 0.4]}>
            <sphereGeometry args={[0.008, 10, 8]} />
            <meshStandardMaterial color="#0b0f13" roughness={0.3} />
          </mesh>
          <mesh position={[-0.036 + eyes * 0.012, 0.085, 0.1]} scale={[1, eyeOpen * 0.72, 0.5]}>
            <sphereGeometry args={[0.016, 12, 10]} />
            <meshStandardMaterial color="#cfc6b8" roughness={0.5} />
          </mesh>
          <mesh position={[-0.036 + eyes * 0.012, 0.085, 0.111]} scale={[1, eyeOpen * 0.72, 0.4]}>
            <sphereGeometry args={[0.008, 10, 8]} />
            <meshStandardMaterial color="#0b0f13" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* 腿：站立，不做走位，避免“原地踏步”的廉价感 */}
      <mesh castShadow position={[0.1, 0.45, 0]}>
        <boxGeometry args={[0.1, 0.9, 0.11]} />
        <meshStandardMaterial color="#23282e" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[-0.1, 0.45, 0]}>
        <boxGeometry args={[0.1, 0.9, 0.11]} />
        <meshStandardMaterial color="#23282e" roughness={0.95} />
      </mesh>
    </group>
  );
};



