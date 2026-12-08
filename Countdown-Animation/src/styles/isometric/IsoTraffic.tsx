import {useMemo} from 'react';
import {worldFrame} from '../../lib/freeze';
import {FPS} from '../../lib/timeline';
import {ISO_PARKED, ISO_TRAFFIC, ROAD_HEIGHT} from './data';
import {createShadowTexture} from './textures';

const CarBody = ({color, roof}: {color: string; roof: string}) => (
  <group name="iso-car">
    <mesh castShadow position={[0, 0.56, 0]}>
      <boxGeometry args={[1.78, 0.52, 3.7]} />
      <meshStandardMaterial color={color} roughness={0.52} metalness={0.18} flatShading />
    </mesh>
    <mesh castShadow position={[0, 0.98, -0.18]}>
      <boxGeometry args={[1.56, 0.44, 2.0]} />
      <meshStandardMaterial color={roof} roughness={0.48} metalness={0.14} flatShading />
    </mesh>
    <mesh position={[0, 0.98, 0.84]}>
      <boxGeometry args={[1.36, 0.3, 0.04]} />
      <meshStandardMaterial color="#1d2a33" roughness={0.22} metalness={0.3} />
    </mesh>
    {[1, -1].map((side) => (
      <mesh key={`win-${side}`} position={[side * 0.79, 0.99, -0.2]}>
        <boxGeometry args={[0.03, 0.3, 1.66]} />
        <meshStandardMaterial color="#22323c" roughness={0.2} metalness={0.3} />
      </mesh>
    ))}
    {[1, -1].map((side) =>
      [1.16, -1.16].map((offset) => (
        <mesh
          key={`wheel-${side}-${offset}`}
          position={[side * 0.83, 0.32, offset]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.3, 0.3, 0.16, 10]} />
          <meshStandardMaterial color="#12171a" roughness={0.85} flatShading />
        </mesh>
      )),
    )}
    <mesh position={[0, 0.58, 1.87]}>
      <boxGeometry args={[1.3, 0.1, 0.06]} />
      <meshStandardMaterial color="#ffe6bb" emissive="#ffd9a2" emissiveIntensity={0.9} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.58, -1.87]}>
      <boxGeometry args={[1.22, 0.09, 0.06]} />
      <meshStandardMaterial color="#8d2a30" emissive="#c9363b" emissiveIntensity={0.6} roughness={0.4} />
    </mesh>
  </group>
);

/**
 * 行驶车辆：位置只由 worldFrame 决定 → 330 之后世界时钟恒定，车原地停住。
 * 等距版不加运动模糊、不做拖尾，保持“沙盘模型”的硬边读数。
 */
export const IsoTraffic = ({frame}: {frame: number}) => {
  const seconds = worldFrame(frame) / FPS;
  const shadow = useMemo(() => createShadowTexture(0.4), []);

  return (
    <group name="iso-traffic">
      {ISO_TRAFFIC.map((car) => {
        const travel = car.start + car.speed * seconds;
        if (car.axis === 'z') {
          const z = ((((travel + 112) % 142) + 142) % 142) - 112;
          return (
            <group key={car.id} position={[car.lane, ROAD_HEIGHT, z]} rotation={[0, car.speed >= 0 ? 0 : Math.PI, 0]}>
              <CarBody color={car.color} roof={car.roof} />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
                <planeGeometry args={[2.9, 4.8]} />
                <meshBasicMaterial map={shadow} transparent opacity={0.55} depthWrite={false} />
              </mesh>
            </group>
          );
        }
        const x = ((((travel + 56) % 112) + 112) % 112) - 56;
        return (
          <group key={car.id} position={[x, ROAD_HEIGHT, car.lane]} rotation={[0, car.speed >= 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <CarBody color={car.color} roof={car.roof} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
              <planeGeometry args={[2.9, 4.8]} />
              <meshBasicMaterial map={shadow} transparent opacity={0.55} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {ISO_PARKED.map((car) => (
        <group key={car.id} position={[car.x, ROAD_HEIGHT, car.z]} rotation={[0, car.yaw, 0]}>
          <CarBody color={car.color} roof={car.roof} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
            <planeGeometry args={[2.9, 4.8]} />
            <meshBasicMaterial map={shadow} transparent opacity={0.5} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
