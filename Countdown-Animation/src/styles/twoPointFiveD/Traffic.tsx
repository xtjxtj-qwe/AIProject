import {useMemo} from 'react';
import {AdditiveBlending} from 'three';
import {worldFrame} from '../../lib/freeze';
import {FPS} from '../../lib/timeline';
import {PARKED_CARS, TRAFFIC_25D, type ParkedCar} from './data';
import {createGlowTexture, createShadowTexture} from './textures';

const CarMesh = ({
  color,
  roof,
  direction,
  parked = false,
}: {
  color: string;
  roof: string;
  direction: 1 | -1;
  parked?: boolean;
}) => (
  <group rotation={[0, direction === 1 ? 0 : Math.PI, 0]} name="car-body">
    {/* 车身、车顶、前后玻璃，全部沿 Z 轴长向。 */}
    <mesh castShadow position={[0, 0.55, 0]}>
      <boxGeometry args={[1.74, 0.5, 3.7]} />
      <meshStandardMaterial color={color} metalness={0.42} roughness={0.3} />
    </mesh>
    <mesh castShadow position={[0, 0.94, -0.2]}>
      <boxGeometry args={[1.48, 0.42, 1.95]} />
      <meshStandardMaterial color={roof} metalness={0.35} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.94, 0.79]}>
      <boxGeometry args={[1.28, 0.3, 0.035]} />
      <meshStandardMaterial color="#20313c" metalness={0.2} roughness={0.16} />
    </mesh>
    <mesh position={[0, 0.94, -1.2]}>
      <boxGeometry args={[1.25, 0.28, 0.035]} />
      <meshStandardMaterial color="#17262f" metalness={0.2} roughness={0.16} />
    </mesh>
    {[1, -1].map((side) => (
      <mesh key={`side-window-${side}`} position={[side * 0.755, 0.96, -0.17]}>
        <boxGeometry args={[0.03, 0.31, 1.62]} />
        <meshStandardMaterial color="#263b46" metalness={0.28} roughness={0.15} />
      </mesh>
    ))}
    {[1, -1].map((side) => (
      <group key={`wheels-${side}`}>
        <mesh castShadow position={[side * 0.82, 0.32, 1.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.16, 14]} />
          <meshStandardMaterial color="#12171a" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[side * 0.82, 0.32, -1.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.16, 14]} />
          <meshStandardMaterial color="#12171a" roughness={0.8} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.55, 1.87]}>
      <boxGeometry args={[1.32, 0.09, 0.07]} />
      <meshStandardMaterial color="#c7b28e" emissive="#ffd29a" emissiveIntensity={0.72} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.55, -1.87]}>
      <boxGeometry args={[1.25, 0.08, 0.07]} />
      <meshStandardMaterial color="#8f2930" emissive="#c9363b" emissiveIntensity={0.55} roughness={0.35} />
    </mesh>
    {!parked ? (
      <>
        <mesh position={[0, 0.82, 1.72]}>
          <boxGeometry args={[0.06, 0.2, 0.02]} />
          <meshStandardMaterial color="#f7e3b2" emissive="#ffe2aa" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0.82, -1.72]}>
          <boxGeometry args={[0.05, 0.15, 0.02]} />
          <meshStandardMaterial color="#c94343" emissive="#e04747" emissiveIntensity={0.7} />
        </mesh>
      </>
    ) : null}
  </group>
);

/** 车辆仍只读 worldFrame；330 后 worldFrame 恒定，车辆停在原地。 */
export const Traffic = ({frame}: {frame: number}) => {
  const seconds = worldFrame(frame) / FPS;
  const glow = useMemo(createGlowTexture, []);
  const shadow = useMemo(() => createShadowTexture(0.38), []);

  return (
    <group name="traffic">
      {TRAFFIC_25D.map((car) => {
        const raw = car.startZ + car.speed * seconds;
        const z = ((((raw + 62) % 80) + 80) % 80) - 62;
        return (
          <group key={car.id} position={[car.laneX, 0, z]}>
            <CarMesh color={car.color} roof={car.roof} direction={car.speed >= 0 ? 1 : -1} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <planeGeometry args={[2.8, 4.7]} />
              <meshBasicMaterial map={shadow} transparent opacity={0.6} depthWrite={false} />
            </mesh>
            <sprite position={[0, 0.62, car.speed >= 0 ? 2.2 : -2.2]} scale={[1.7, 1.7, 1]}>
              <spriteMaterial map={glow} color="#ffe0af" transparent opacity={0.26} blending={AdditiveBlending} depthWrite={false} />
            </sprite>
          </group>
        );
      })}
      {PARKED_CARS.map((car) => (
        <ParkedCarView key={car.id} car={car} shadow={shadow} />
      ))}
    </group>
  );
};

const ParkedCarView = ({car, shadow}: {car: ParkedCar; shadow: ReturnType<typeof createShadowTexture>}) => (
  <group position={[car.x, 0, car.z]} rotation={[0, car.yaw, 0]}>
    <CarMesh color={car.color} roof={car.roof} direction={1} parked />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
      <planeGeometry args={[2.8, 4.7]} />
      <meshBasicMaterial map={shadow} transparent opacity={0.52} depthWrite={false} />
    </mesh>
  </group>
);
