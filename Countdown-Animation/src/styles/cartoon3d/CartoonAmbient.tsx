import {BIRDS} from '../../data/crowd';
import {worldFrame} from '../../lib/freeze';
import {CARTOON} from './theme';

const LEAVES = Array.from({length: 18}, (_, index) => ({
  x: -12 + ((index * 7.3) % 24),
  z: -4 + ((index * 11.7) % 26),
  y: 1.4 + ((index * 3.1) % 4),
  phase: index * 0.73,
}));

const Cloud = ({position, scale}: {position: readonly [number, number, number]; scale: number}) => (
  <group position={position} scale={scale}>
    <mesh>
      <sphereGeometry args={[4.2, 12, 8]} />
      <meshBasicMaterial color="#fff6e8" transparent opacity={0.92} />
    </mesh>
    <mesh position={[4.2, 0.2, 0]}>
      <sphereGeometry args={[3.0, 12, 8]} />
      <meshBasicMaterial color="#fff6e8" transparent opacity={0.92} />
    </mesh>
    <mesh position={[-3.8, -0.2, 0]}>
      <sphereGeometry args={[2.8, 12, 8]} />
      <meshBasicMaterial color="#fff6e8" transparent opacity={0.9} />
    </mesh>
  </group>
);

const Bird = ({frame, radius, height, speed, phase}: {frame: number; radius: number; height: number; speed: number; phase: number}) => {
  const angle = worldFrame(frame) * speed + phase;
  return (
    <group position={[Math.cos(angle) * radius, height + Math.sin(angle * 2.2) * 0.8, -18 + Math.sin(angle) * 8]}>
      <mesh rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.62, 0.06, 0.18]} />
        <meshBasicMaterial color={CARTOON.outline} />
      </mesh>
      <mesh position={[0.3, 0.02, 0]} rotation={[0, 0, 0.55]}>
        <boxGeometry args={[0.4, 0.05, 0.15]} />
        <meshBasicMaterial color={CARTOON.outline} />
      </mesh>
    </group>
  );
};

export const CartoonAmbient = ({frame}: {frame: number}) => {
  const t = worldFrame(frame) / 30;
  return (
    <group name="cartoon-ambient">
      <Cloud position={[-26, 23, -54]} scale={1.1} />
      <Cloud position={[13, 27, -66]} scale={0.8} />
      <Cloud position={[34, 20, -40]} scale={0.65} />
      <Cloud position={[-8, 30, 74]} scale={0.75} />

      {BIRDS.map((bird) => (
        <Bird key={bird.id} frame={frame} {...bird} />
      ))}

      {/* 固定 seed 的树叶：330 后停在半空，强化世界静止 */}
      {LEAVES.map((leaf, index) => (
        <mesh key={`leaf-${index}`} position={[leaf.x + Math.sin(t * 0.8 + leaf.phase) * 0.25, leaf.y + Math.sin(t * 1.1 + leaf.phase) * 0.18, leaf.z]}>
          <boxGeometry args={[0.16, 0.04, 0.1]} />
          <meshBasicMaterial color={index % 2 === 0 ? CARTOON.treeLight : CARTOON.tree} />
        </mesh>
      ))}
    </group>
  );
};
