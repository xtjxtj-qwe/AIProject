import {useMemo} from 'react';
import {AdditiveBlending} from 'three';
import {createGlowTexture, createShadowTexture} from '../textures';
import {PARKED_CARS, TRAFFIC_25D} from '../data';

const wheelPositions: readonly [number, number][] = [
  [-0.84, 1.15],
  [0.84, 1.15],
  [-0.84, -1.15],
  [0.84, -1.15],
];

export const Car09 = ({
  color,
  roof,
  taxi = false,
}: {
  color: string;
  roof: string;
  taxi?: boolean;
}) => (
  <group name={taxi ? 'taxi-body' : 'car-09-body'}>
    <mesh castShadow position={[0, 0.55, 0]}>
      <boxGeometry args={[1.78, 0.52, 3.7]} />
      <meshStandardMaterial color={color} metalness={0.35} roughness={0.32} />
    </mesh>
    <mesh castShadow position={[0, 0.94, -0.18]}>
      <boxGeometry args={[1.5, 0.46, 1.85]} />
      <meshStandardMaterial color={roof} metalness={0.3} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.94, 0.78]}>
      <boxGeometry args={[1.3, 0.3, 0.035]} />
      <meshStandardMaterial color="#1f313b" metalness={0.2} roughness={0.16} />
    </mesh>
    <mesh position={[0, 0.94, -1.12]}>
      <boxGeometry args={[1.28, 0.28, 0.035]} />
      <meshStandardMaterial color="#17262f" metalness={0.2} roughness={0.16} />
    </mesh>
    {[1, -1].map((side) => (
      <mesh key={`side-${side}`} position={[side * 0.9, 0.96, -0.18]}>
        <boxGeometry args={[0.03, 0.3, 1.5]} />
        <meshStandardMaterial color="#263b46" metalness={0.28} roughness={0.15} />
      </mesh>
    ))}
    {wheelPositions.map(([x, z], index) => (
      <mesh key={`wheel-${index}`} castShadow position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 14]} />
        <meshStandardMaterial color="#12171a" roughness={0.82} />
      </mesh>
    ))}
    {/* 前保险杠与车灯；保险杠是 S09-27 空间关系的定位原点。 */}
    <mesh position={[0, 0.43, 1.88]}>
      <boxGeometry args={[1.78, 0.16, 0.08]} />
      <meshStandardMaterial color="#2a2d2f" metalness={0.65} roughness={0.3} />
    </mesh>
    {[0.52, -0.52].map((x) => (
      <mesh key={`headlight-${x}`} position={[x, 0.63, 1.86]}>
        <boxGeometry args={[0.34, 0.16, 0.05]} />
        <meshStandardMaterial color="#fff3cc" emissive="#ffe0a0" emissiveIntensity={3.2} roughness={0.2} />
      </mesh>
    ))}
    <mesh position={[0, 0.56, -1.86]}>
      <boxGeometry args={[1.3, 0.09, 0.05]} />
      <meshStandardMaterial color="#7d1f24" emissive="#c9363b" emissiveIntensity={0.8} />
    </mesh>
    {taxi ? (
      <>
        <mesh position={[0, 1.26, -0.05]}>
          <boxGeometry args={[0.62, 0.2, 0.34]} />
          <meshStandardMaterial color="#f6d27a" emissive="#ffcf6e" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.86, 1.2]}>
          <boxGeometry args={[0.34, 0.18, 0.02]} />
          <meshStandardMaterial color="#1b2226" roughness={0.6} />
        </mesh>
      </>
    ) : null}
  </group>
);

export const taxiFrontZ09 = (frame: number): number => {
  if (frame < 2400) return -40;
  if (frame < 2520) return -30 + (12 * (frame - 2400)) / 120;
  if (frame < 2640) return -18 + (10 * (frame - 2520)) / 120;
  if (frame < 2880) return -8 + (8 * (frame - 2640)) / 240;
  if (frame < 3000) return 1.6 * ((frame - 2880) / 120);
  if (frame < 3120) return 1.6 + 1.0 * ((frame - 3000) / 120);
  if (frame < 3240) return 2.6 + 0.6 * ((frame - 3120) / 120);
  return 3.2;
};

export const Taxi09 = ({frame}: {frame: number}) => {
  const glow = useMemo(createGlowTexture, []);
  const shadow = useMemo(() => createShadowTexture(0.42), []);
  if (frame < 2380) return null;
  const frontZ = taxiFrontZ09(frame);
  return (
    <group position={[-4.2, 0, frontZ - 1.85]} name="taxi-09">
      <Car09 color="#c99a36" roof="#e2b64e" taxi />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <planeGeometry args={[2.9, 4.8]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.64} depthWrite={false} />
      </mesh>
      {[0.52, -0.52].map((x) => (
        <sprite key={`glow-${x}`} position={[x, 0.7, 2.15]} scale={[2.2, 2.2, 1]}>
          <spriteMaterial map={glow} color="#ffe0af" transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

export const Traffic09 = ({frame}: {frame: number}) => {
  const t = Math.min(frame, 3240) / 30;
  const shadow = useMemo(() => createShadowTexture(0.38), []);
  return (
    <group name="traffic-09">
      {TRAFFIC_25D.map((car) => {
        const raw = car.startZ + car.speed * t;
        const z = ((((raw + 62) % 80) + 80) % 80) - 62;
        return (
          <group key={car.id} position={[car.laneX, 0, z]} rotation={[0, car.speed >= 0 ? 0 : Math.PI, 0]}>
            <Car09 color={car.color} roof={car.roof} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
              <planeGeometry args={[2.8, 4.7]} />
              <meshBasicMaterial map={shadow} transparent opacity={0.55} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      {PARKED_CARS.map((car) => (
        <group key={car.id} position={[car.x, 0, car.z]} rotation={[0, car.yaw, 0]}>
          <Car09 color={car.color} roof={car.roof} />
        </group>
      ))}
    </group>
  );
};
