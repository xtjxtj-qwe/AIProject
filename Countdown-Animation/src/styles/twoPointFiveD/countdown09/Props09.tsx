export const Props09 = ({frame}: {frame: number}) => (
  <group name="props-09">
    {frame >= 2400 ? (
      <group position={[2.25, 0, 4.72]} name="coffee-can">
        <mesh castShadow position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.055, 0.05, 0.15, 12]} />
          <meshStandardMaterial color="#8e3f33" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.148, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.012, 12]} />
          <meshStandardMaterial color="#c9b28b" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.18, 0.012, 0.02]}>
          <circleGeometry args={[0.18, 18]} />
          <meshStandardMaterial color="#2b1a16" roughness={0.25} metalness={0.15} transparent opacity={0.55} />
        </mesh>
      </group>
    ) : null}

    {frame >= 3060 ? (
      <group position={[-4.02, 0, 4.66]} rotation={[0, 0.7, 0]} name="phone-on-ground">
        <mesh castShadow position={[0, 0.012, 0]}>
          <boxGeometry args={[0.09, 0.018, 0.17]} />
          <meshStandardMaterial color="#1b2228" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.022, 0]}>
          <planeGeometry args={[0.075, 0.15]} />
          <meshStandardMaterial color="#b8e8d5" emissive="#79d4b1" emissiveIntensity={1.5} />
        </mesh>
      </group>
    ) : null}
  </group>
);
