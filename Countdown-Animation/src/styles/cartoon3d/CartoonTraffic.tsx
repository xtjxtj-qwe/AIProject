import {ISO_PARKED, ISO_TRAFFIC, isoGroundHeight} from '../isometric/data';
import {worldFrame} from '../../lib/freeze';
import {CARTOON} from './theme';

const wrap = (value: number, min: number, max: number) => {
  const span = max - min;
  return ((((value - min) % span) + span) % span) + min;
};

const Car = ({
  color,
  roof,
  position,
  yaw,
}: {
  color: string;
  roof: string;
  position: readonly [number, number, number];
  yaw: number;
}) => (
  <group position={position} rotation={[0, yaw, 0]} name="cartoon-car">
    <mesh castShadow position={[0, 0.42, 0]}>
      <boxGeometry args={[1.75, 0.55, 3.3]} />
      <meshToonMaterial color={color} />
    </mesh>
    <mesh castShadow position={[0, 0.78, -0.15]}>
      <boxGeometry args={[1.45, 0.52, 1.65]} />
      <meshToonMaterial color={roof} />
    </mesh>
    {/* 前后风挡 + 侧窗 */}
    <mesh position={[0, 0.82, -1.01]} rotation={[0.28, 0, 0]}>
      <boxGeometry args={[1.25, 0.42, 0.05]} />
      <meshToonMaterial color={CARTOON.window} />
    </mesh>
    <mesh position={[0, 0.82, 0.71]} rotation={[-0.28, 0, 0]}>
      <boxGeometry args={[1.25, 0.42, 0.05]} />
      <meshToonMaterial color={CARTOON.window} />
    </mesh>
    {[1, -1].map((side) => (
      <mesh key={`side-window-${side}`} position={[side * 0.73, 0.82, -0.15]}>
        <boxGeometry args={[0.04, 0.36, 1.25]} />
        <meshToonMaterial color={CARTOON.window} />
      </mesh>
    ))}
    {/* 车轮 */}
    {[1, -1].map((sideX) =>
      [1, -1].map((sideZ) => (
        <mesh key={`wheel-${sideX}-${sideZ}`} castShadow position={[sideX * 0.86, 0.25, sideZ * 1.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.25, 0.25, 0.18, 10]} />
          <meshToonMaterial color="#20262b" />
        </mesh>
      )),
    )}
    <mesh position={[0, 0.48, 1.68]}>
      <boxGeometry args={[0.9, 0.12, 0.04]} />
      <meshToonMaterial color="#ffe9a8" emissive="#ffdd88" emissiveIntensity={1.2} />
    </mesh>
    <mesh position={[0, 0.48, -1.68]}>
      <boxGeometry args={[0.9, 0.12, 0.04]} />
      <meshToonMaterial color="#f07a6a" emissive="#d44030" emissiveIntensity={1.1} />
    </mesh>
  </group>
);

export const CartoonTraffic = ({frame}: {frame: number}) => {
  const t = worldFrame(frame) / 30;
  return (
    <group name="cartoon-traffic">
      {ISO_TRAFFIC.map((car) => {
        if (car.axis === 'z') {
          const z = wrap(car.start + car.speed * t, -92, 58);
          return (
            <Car
              key={car.id}
              color={car.color}
              roof={car.roof}
              position={[car.lane, isoGroundHeight(car.lane, z) + 0.04, z]}
              yaw={car.speed >= 0 ? 0 : Math.PI}
            />
          );
        }
        const x = wrap(car.start + car.speed * t, -42, 42);
        return (
          <Car
            key={car.id}
            color={car.color}
            roof={car.roof}
            position={[x, isoGroundHeight(x, car.lane) + 0.04, car.lane]}
            yaw={Math.PI / 2}
          />
        );
      })}
      {ISO_PARKED.map((car) => (
        <Car
          key={car.id}
          color={car.color}
          roof={car.roof}
          position={[car.x, isoGroundHeight(car.x, car.z) + 0.04, car.z]}
          yaw={car.yaw}
        />
      ))}
    </group>
  );
};
