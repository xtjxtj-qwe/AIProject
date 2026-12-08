import {worldFrame} from '../../lib/freeze';

const Cloud = ({position, scale, color}: {position: readonly [number, number, number]; scale: number; color: string}) => (
  <group position={position} scale={scale}>
    <mesh>
      <icosahedronGeometry args={[3.8, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={1} transparent opacity={0.82} />
    </mesh>
    <mesh position={[3.2, -0.25, 0.3]} scale={[0.68, 0.62, 0.75]}>
      <icosahedronGeometry args={[3.0, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={1} transparent opacity={0.82} />
    </mesh>
    <mesh position={[-3.1, -0.4, -0.2]} scale={[0.55, 0.55, 0.65]}>
      <icosahedronGeometry args={[2.9, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={1} transparent opacity={0.8} />
    </mesh>
  </group>
);

const LEAVES = Array.from({length: 16}, (_, index) => ({
  x: -12 + ((index * 7.3) % 24),
  z: -2 + ((index * 11.7) % 30),
  y: 1.5 + ((index * 3.1) % 4),
  phase: index * 0.73,
}));

export const LowPolyAmbient = ({frame}: {frame: number}) => {
  const t = worldFrame(frame) / 30;
  return (
    <group name="lowpoly-ambient">
      <Cloud position={[-30, 24, -58]} scale={1.1} color="#b9c7b2" />
      <Cloud position={[18, 28, -73]} scale={0.85} color="#c8d1b9" />
      <Cloud position={[40, 21, -28]} scale={0.65} color="#a8b9ad" />
      <Cloud position={[-4, 30, 58]} scale={0.75} color="#c4ceb9" />

      {LEAVES.map((leaf, index) => (
        <mesh
          key={`leaf-${index}`}
          position={[
            leaf.x + Math.sin(t * 0.8 + leaf.phase) * 0.3,
            leaf.y + Math.sin(t * 1.1 + leaf.phase) * 0.2,
            leaf.z,
          ]}
          rotation={[leaf.phase, t * 0.5, leaf.phase * 0.6]}
        >
          <tetrahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#b6aa72' : '#859a70'} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
};
