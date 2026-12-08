import {worldFrame} from '../lib/freeze';
import {FPS} from '../lib/timeline';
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
 * 群演占位：躯干 + 头 + 四肢，全部由 worldFrame 驱动。
 * 330 之后 worldFrame 不再前进 → 每个人停在自己那一帧的相位上（姿态自然不同）。
 */
export const AgentFigure = ({spec, frame}: AgentProps) => {
  const t = worldFrame(frame);
  const phase = (t / FPS) * spec.cadence * Math.PI * 2 + spec.stepPhase * Math.PI * 2;
  const swing = Math.sin(phase);
  const bob = Math.abs(swing) * 0.015;
  const scale = spec.height / 1.75;
  const colors = PALETTE[spec.palette];

  return (
    <group position={[spec.x, 0, spec.z]} rotation={[0, spec.yaw, 0]} scale={scale}>
      <group position={[0, bob, 0]}>
        {/* 躯干 */}
        <mesh castShadow position={[0, 1.15, 0]}>
          <capsuleGeometry args={[0.17 * spec.build, 0.5, 4, 10]} />
          <meshStandardMaterial color={colors.body} roughness={0.85} />
        </mesh>
        {/* 头 */}
        <mesh castShadow position={[0, 1.62, 0]}>
          <sphereGeometry args={[0.105, 18, 14]} />
          <meshStandardMaterial color="#b99a83" roughness={0.7} />
        </mesh>
        {/* 目标女性：肩长发 */}
        {spec.isTarget ? (
          <mesh castShadow position={[0, 1.56, -0.03]}>
            <boxGeometry args={[0.24, 0.34, 0.16]} />
            <meshStandardMaterial color="#211b1a" roughness={0.9} />
          </mesh>
        ) : null}
        {/* 双臂（绕肩摆动） */}
        <group position={[0.2 * spec.build, 1.36, 0]} rotation={[swing * 0.45, 0, 0]}>
          <mesh castShadow position={[0, -0.3, 0]}>
            <boxGeometry args={[0.075, 0.6, 0.075]} />
            <meshStandardMaterial color={colors.body} roughness={0.9} />
          </mesh>
        </group>
        <group position={[-0.2 * spec.build, 1.36, 0]} rotation={[-swing * 0.45, 0, 0]}>
          <mesh castShadow position={[0, -0.3, 0]}>
            <boxGeometry args={[0.075, 0.6, 0.075]} />
            <meshStandardMaterial color={colors.body} roughness={0.9} />
          </mesh>
        </group>
        {/* 双腿（绕髋摆动）——冻结时各自停在不同的摆动相位 */}
        <group position={[0.09, 0.88, 0]} rotation={[swing * 0.5, 0, 0]}>
          <mesh castShadow position={[0, -0.44, 0]}>
            <boxGeometry args={[0.085, 0.88, 0.09]} />
            <meshStandardMaterial color={colors.legs} roughness={0.95} />
          </mesh>
        </group>
        <group position={[-0.09, 0.88, 0]} rotation={[-swing * 0.5, 0, 0]}>
          <mesh castShadow position={[0, -0.44, 0]}>
            <boxGeometry args={[0.085, 0.88, 0.09]} />
            <meshStandardMaterial color={colors.legs} roughness={0.95} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
